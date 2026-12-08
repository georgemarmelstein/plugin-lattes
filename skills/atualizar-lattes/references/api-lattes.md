# API do Currículo Lattes — contrato da aplicação

Engenharia reversa feita em 02/08/2026 sobre sessão autenticada real do titular de
origem do plugin (identificadores substituídos por `<idLattes>` nos exemplos).

**Estado da verificação:** o fluxo completo — navegação, leitura, preenchimento e
**gravação** — foi exercitado em sessão real em 03/08/2026, com **12 itens efetivamente
criados** em quatro módulos (apresentação/palestra, curso ministrado, livro, artigo).
O que continua **não funcionando pela automação**: a rotina de publicação
(`pkg_publicar.mostrar_cv`) e o módulo `PRC_BIB_OUTRAPROD` (outra produção bibliográfica).

## 1. Arquitetura

Oracle **mod_plsql / PL-SQL Web Toolkit**. Cada tela é um *procedure* de um *package* PL/SQL
exposto direto na URL:

```
BASE_URL = https://wwws.cnpq.br/cvlattesweb/
padrão   = <PACKAGE>.<PROCEDURE>?param1=...
```

Sem REST, sem JSON: **todas as respostas são HTML** em **windows-1252**. Se você for buscar
conteúdo fora do navegador, decodifique explicitamente ou os acentos quebram. Front em
jQuery 1.6.4 (2011), modais em `<iframe>` de mesma origem.

## 2. Autenticação

| Camada | Como funciona |
|---|---|
| Login | **Keycloak / OpenID Connect** em `login.cnpq.br/auth/realms/cnpq` — mesmo SSO gov.br/egov |
| Sessão | Cookie **HttpOnly** em `wwws.cnpq.br` + cookie de balanceador F5 `BIGipServerpool_wwws_cnpq_br` (sticky — precisa ser preservado) |
| Token de tela | `f_cod` de 32 hex na URL do menu (`PKG_MENU.menu?f_cod=...`) |
| CSRF | **Não existe** |

Ordem de decisão para obter sessão: (1) teste se já existe; (2) se não, e houver `.env`
preenchido, faça o **login automático** (§2-A); (3) sem `.env`, peça ao usuário para logar
na aba aberta e avisar quando terminar.

## 2-A. Login automático (credenciais gov.br em `.env`)

As credenciais ficam num arquivo `lattes.env` em `~/.claude/` (local canônico — sobrevive
a atualizações do plugin; template em `.env.example` na raiz desta skill). Alternativa de
desenvolvimento: um `.env` na raiz da skill. O arquivo é do titular, criado na máquina
dele, e **jamais versionado** — o `.gitignore` do plugin ignora `**/.env`.

```
GOVBR_CPF=...
GOVBR_SENHA=...
TITULAR_NOME=...
TITULAR_NOME_CITACAO=...
```

(`TITULAR_NOME`/`TITULAR_NOME_CITACAO` alimentam o `LT.AUTOR` do driver — ver
`scripts/lattes-driver.js`.)

**Passo a passo (verificado em sessão real, 05/08/2026 — dois logins completos):**

1. **Teste a sessão primeiro.** Abra `https://wwws.cnpq.br/cvlattesweb/PKG_MENU.menu`
   numa **aba nova** (a URL base `/cvlattesweb/` retorna **404**; e nunca navegue pela
   barra de endereço de uma aba de trabalho já aberta — ver §3). Menu do CV carregado
   (redireciona para `PKG_MENU.menu?f_cod=...`) = logado, **não toque em credencial**.
   Sem sessão, ele **não abre login**: devolve ao portal `lattes.cnpq.br`.
2. **Não entre pelo portal** (`lattes.cnpq.br` → "Atualizar currículo"): esse caminho
   passa por `pkg_login.prc_form`, que dispara um **`alert()` nativo no carregamento**
   ("Você será redirecionado para Single Sign-On CNPq") **em aba nova onde nenhum
   interceptador chega antes** — congela a extensão inteira (screenshot, rede, tudo) e
   só um humano destrava clicando OK.
3. **Entre direto pela URL de autorização do Keycloak** (é o bypass do alert, testado):

   ```
   https://login.cnpq.br/auth/realms/cnpq/protocol/openid-connect/auth?client_id=lattes&redirect_uri=https%3A%2F%2Fwwws.cnpq.br%2Fcvlattesweb%2Fpkg_login.oauth2_redirect&response_mode=fragment&response_type=code&scope=openid&state=<uuid>&nonce=<uuid>
   ```

   `state` e `nonce` **não são validados** contra sessão prévia — a reutilização de
   valores antigos foi aceita; qualquer UUID serve.
4. Na tela "Entrar em Login Único CNPq", clique o **botão** "Entrar com gov.br"
   (`<button>` com esse texto; clique **pelo elemento** — clique por coordenada falhou
   em sessão real). A tela também aceita CPF+senha CNPq direto, não usado pela skill.
5. Em `sso.acesso.gov.br`: leia o `.env` (só agora, nunca antes). Campo **CPF**
   (placeholder "Digite seu CPF", aceita só dígitos, máscara automática) → botão
   **Continuar** → campo **Senha** (mascarado) → botão **Entrar**. Se o gov.br ainda
   tiver sessão SSO própria (ela sobrevive ao "Sair" do CNPq), essas duas telas são
   **puladas** e nenhuma credencial é pedida.
6. **Tela de consentimento aparece em todo login** ("Autorização para compartilhamento
   de Dados Pessoais" — identidade, nome/foto, e-mail): o broker CNPq usa
   `prompt=consent`, então ela não é só da primeira vez. Botão **Autorizar** (submit).
   Informe o titular na primeira execução; nas seguintes, o consentimento é parte do
   login que ele já autorizou ao fornecer o `.env`.
7. O SSO devolve para `PKG_MENU.menu?f_cod=<token novo>`. Confirme que o menu carregou
   antes de seguir.

**Sintoma de congelamento por alert** (passo 2): toda ferramenta da aba falha por
timeout ("Script injection timed out", CDP screenshot timeout), com as demais abas
respondendo normalmente. Se acontecer, peça ao titular que clique OK — e prefira o
passo 3 na próxima vez.

**Regras que não se negociam:**

- **Confira o domínio antes de digitar qualquer credencial.** CPF e senha só entram em
  `sso.acesso.gov.br` (ou `login.cnpq.br`, no login CNPq direto). URL diferente disso:
  pare e mostre a tela ao titular.
- **A senha nunca aparece em saída.** Não a inclua em retorno de `javascript_tool`, não
  tire screenshot com a senha visível no campo, não a escreva em log, relatório ou
  memória. Ela transita pelo contexto ao ser digitada — inevitável —, por isso o `.env`
  é lido apenas no momento do login.
- **Captcha ou verificação em duas etapas interrompem a automação.** hCaptcha, código por
  aplicativo/SMS, QR code: peça ao titular que resolva na própria aba e avise; **não
  tente contornar**.
- **Senha recusada uma vez: pare e pergunte.** Não insista — o gov.br bloqueia a conta
  por tentativas repetidas.
- **Não persista a credencial em nenhum outro lugar** — nem em script, nem em memória de
  projeto, nem em outro arquivo.

### `f_cod` é sobrecarregado — a pegadinha central

O mesmo nome de parâmetro significa três coisas diferentes:

- `PKG_MENU.menu?f_cod=<32 hex>` → **token de sessão**
- `pkg_artigo.lista?f_cod=<idLattes>` → **ID Lattes** do currículo
- `form_metadata_ajax?f_cod=10.54795/...` → **DOI** consultado

## 3. Dirigindo a interface

**Deep link não funciona.** Navegar direto para `https://.../cvlattesweb/pkg_evento.lista`
faz o sistema redirecionar ao menu e **emitir um novo token de sessão** — você perde o
estado.

**Montar a URL do modal na mão também não é confiável.** Nem todo módulo se contenta com
`f_cod`: `prc_tec_demais_lista` exige também `f_cod_tipo`, e sem ele o modal fica girando
num spinner para sempre, sem erro. Como cada módulo tem seus próprios parâmetros, o método
robusto é **clicar o link do menu** e deixar a página montar a query (`LT.abrir(rótulo)`).
A forma abaixo serve para entender o mecanismo, não como receita:

```js
modalCV1.setarUrl('pkg_evento.lista?f_cod=<idLattes>', true)   // abre a lista
// dentro da lista, o link "Incluir novo item" chama:
self.parent.modalCV2.setarUrl('prc_tec_apres', true)           // abre o formulário
```

Hierarquia: `modalCV1` = lista do módulo · `modalCV2` = formulário de inclusão/edição.
Ambos são iframes de mesma origem, então JS do topo alcança os dois — mas você precisa
**descer recursivamente por `window.frames`**, porque a profundidade varia por módulo.

Fechar sem gravar: `modalCV2.fechar()` e depois `modalCV1.fechar()`.

`scripts/lattes-driver.js` encapsula tudo isso.

## 4. Campos de controle comuns a quase todos os formulários

| Campo | Significado |
|---|---|
| `f_ctr` | `I` incluir · `U` alterar (confirmado em POST real: `f_ctr=U&f_seq=299`) · `D` a partir de DOI |
| `f_cod` | ID Lattes do currículo |
| `f_seq` | sequencial do item; **vazio = novo** |
| `f_tipo_privacidade` | `1` = público |
| `F_RELEV` | radio sim/não — "é uma das 10 produções mais relevantes" |
| `F_STA_DIVULGACAO_CIENTIFICA` | radio sim/não — produção para educação e popularização de C&T |
| `f_autores_l`, `f_plv_l`, `f_area_l`, `f_setor_l` | listas serializadas em campos hidden (autores, palavras-chave, áreas, setores) |
| `*_h` | campos-espelho: guardam o valor original vindo de fonte externa; o backend compara com o editado para detectar divergência |

## 5. Mapa de módulos

| Seção do currículo | Lista | Formulário / POST |
|---|---|---|
| Resumo / texto inicial | — | `pkg_resume.form` |
| **Livros e capítulos** | `pkg_lvr_cap.lista` | `POST PKG_LVR_CAP.FORM_LVR` |
| Outra produção bibliográfica (prefácio, posfácio) | — | `POST PRC_BIB_OUTRAPROD` — **instável, ver §8-A** |
| **Apresentação de trabalho e palestra** | `prc_tec_demais_lista` | `prc_tec_apres` → `POST PRC_TEC_APRES` |
| **Curso de curta duração ministrado** | (rótulo do menu) | `POST PRC_TEC_CURSO` |
| **Participação em eventos e congressos** | `pkg_evento.lista` | `POST PKG_EVENTO.FORM` |
| **Formação complementar** (cursos feitos) | `pkg_formacao_compl.lista` | `POST PKG_FORMACAO_COMPL.FORM2` |
| **Atuação profissional / atividades** | `pkg_ativ.lista` | `POST PKG_ATIV.INCLUI` |
| Artigos completos em periódicos | `pkg_artigo.lista` | `POST PKG_ARTIGO.FORM` |
| Artigos aceitos para publicação | `pkg_artigo_pr.lista` | — |
| Trabalhos em anais de eventos | `pkg_trabalho.lista` | — |
| Texto em jornal ou revista | `pkg_texto.lista` | — |
| Demais trabalhos | `pkg_demais.lista` | — |
| Trabalhos técnicos | `pkg_relatorio.lista` | — |
| Assessoria e consultoria | `pkg_assessoria_consultoria.lista` | — |
| Extensão tecnológica | `pkg_extensao_tecnologica.lista` | — |
| Processos ou técnicas | `pkg_processo.lista` | — |
| Produtos | `pkg_produto.lista` | — |
| Patentes, marcas, software, cultivares | `pkg_patente_registro.lista` | — |
| Produção artística | `pkg_arte_nova.lista` | — |
| Formação acadêmica / pós-doc | `pkg_formacao.lista` | — |
| Linhas de pesquisa | `pkg_linhapesq.lista` | — |
| Idiomas | `pkg_idioma.lista` | — |
| Projetos (pesquisa, ensino, extensão, tecnológico) | `pkg_projeto.lista` | — |
| Orientações e supervisões | `pkg_orient.lista` | — |
| Bancas de trabalhos de conclusão | `pkg_banca_trab.lista` | — |
| Bancas de comissões julgadoras | `pkg_banca_julg.lista` | — |
| Revisor / corpo editorial / comitê | `pkg_revisor.lista` | — |
| **Prêmios e títulos** | `pkg_premio.lista` | `POST PKG_PREMIO.FORM` |
| Licença maternidade/paternidade/adoção | `pkg_licenca.lista` | — |
| Identificação de coautores | `pkg_identificacao_coautor.form` | — |
| Foto do currículo | — | `POST PRC_UPLOAD_FOTO` (multipart) |
| **Publicar o CV** | — | `pkg_publicar.mostrar_cv` |
| Identificação (dados básicos) | — | — |
| Endereço | — | — |
| Áreas de atuação | — | — |
| Outras informações relevantes | — | — |
| Citações no Web of Science / SciELO / SCOPUS / Google Scholar / outra base bibliográfica | — | — (cinco rótulos de menu distintos, métricas externas de citação) |
| Assistente de importação | `PKG_IMPORT_ASSISTENTE.lista` | — (fonte Oasisbr/Ibict, teses e dissertações — ver §6) |
| Importação de produção | `pkg_import_cv.lista` | — (importação de produção em coautoria — ver §6) |
| Cartas, mapas ou similares | — | — |
| Desenvolvimento de material didático ou instrucional | — | — |
| Editoração | — | — |
| Entrevistas, mesas redondas, programas e comentários na mídia | — | — |
| Manutenção de obra artística | — | — |
| Maquete | — | — |
| Organização de eventos, congressos, exposições, feiras e olimpíadas | — | — (distinto de "Participação em eventos e congressos" acima) |
| Outra produção técnica | — | — |
| Redes sociais, websites e blogs | — | — |
| Relatório de pesquisa | — | — (distinto de "Trabalhos técnicos" acima — ambos são rótulos de menu próprios) |
| Partitura musical | — | — (junto com "Outra produção bibliográfica" e "Prefácio, posfácio" acima, e "Tradução" — os quatro são itens de menu distintos, não agrupados na UI) |
| Tradução | — | — |
| Pós-doutorado e/ou livre-docência | — | — (rótulo de menu próprio, distinto de "Formação acadêmica / pós-doc" acima) |
| Outros projetos / Outros tipos de projetos | — | — (dois rótulos de menu distintos e semelhantes — "a confirmar" se mapeiam para o mesmo POST) |

Linhas acrescentadas em 04/08/2026 (Task 2 do plano "varrer-producao-academica"): cruzamento
de `LT.modulos()` — 74 rótulos de menu únicos, confirmados via sessão real — contra esta
tabela. 26 rótulos (contando os 5 de "Citações" e os 2 de "Outros projetos/tipos"
separadamente) não tinham linha correspondente e foram incluídos com "—" (nenhum formulário
foi aberto para descobri-los, por restrição de leitura-apenas da tarefa).

Módulos marcados com "—" no formulário não tiveram o esquema extraído. Descubra o padrão
abrindo a lista e lendo o `onclick` do link "Incluir novo item" — todos seguem a mesma
convenção.

## 6. Importação em lote: não serve

Os dois mecanismos foram inspecionados e nenhum cobre cursos, palestras ou atividades:

- `PKG_IMPORT_ASSISTENTE.lista` — fonte única: **Oasisbr/Ibict, teses e dissertações**.
- `pkg_import_cv.lista` — lista coautores que já citaram o titular e permite puxar as
  publicações em coautoria. Só produção bibliográfica.

Não há importação por BibTeX, XML ou planilha. Para cursos, palestras e atividades o
caminho é o POST item a item.

## 7. Atalho que vale ouro: inclusão de artigo por DOI

Para artigo em periódico, informar o DOI preenche o registro inteiro. Sequência:

1. `GET pkg_artigo.lista?f_cod=<idLattes>`
2. `GET pkg_artigo.informar_dados_artigo` — sub-modal que pede DOI/ISSN/nome do periódico
3. `POST pkg_artigo.verifica_doi_duplicado` — checa se já consta
4. `POST pkg_artigo.tipodoi` — classifica o identificador (`f_tpo=11` = DOI)
5. `GET PKG_ARTIGO.form?F_COD_DOI=<doi>&F_CTR=D&F_COD=<idLattes>`
6. `GET PKG_ARTIGO.form_metadata_ajax?f_seq=&f_tpo=11&f_codr=<idLattes>&f_cod=<doi>`
   — busca metadados no Crossref e pré-preenche título, ano, periódico, ISSN, volume,
   páginas e autores
7. `POST PKG_ARTIGO.FORM`

O sistema avisa quando o nome do autor no DOI não bate com o "Nome em citações
bibliográficas" do currículo.

## 8. O gargalo: dicionário de instituições

**Formação complementar** e **Atuação profissional** não aceitam instituição como texto
livre. O nome digitado é resolvido contra um dicionário, que preenche os hidden
`f_cod_inst` / `f_cod_curso`. Endpoints identificados, protocolo **não mapeado**:

- `pkg_dic_instituicao_nova.lista` — busca no dicionário
- `prc_inst_ativ` — vincula a instituição escolhida à atividade

Consequência prática: **palestras, cursos ministrados e eventos são muito mais baratos de
automatizar** que formação complementar e atuação profissional. Se estiver montando um lote
grande, comece por eles.

**Atalho que evita o dicionário:** um curso que o titular *ministrou* pertence a "Curso de
curta duração ministrado" (`PRC_TEC_CURSO`), cuja instituição é texto livre — não a
"Atuação profissional". Só recorra a `PKG_ATIV.INCLUI` quando o que se quer registrar for
de fato um **vínculo funcional**, não uma ação de ensino pontual.

## 8-A. Instabilidades do servidor (não são erro seu)

Observadas em sessão real, todas com o resto do sistema respondendo normalmente:

| Sintoma | Onde |
|---|---|
| **HTTP 503** na primeira carga do menu | `PKG_MENU.menu` — recarregar resolve |
| **HTTP 503** na gravação | `POST PRC_BIB_OUTRAPROD` |
| Modal abre e **gira para sempre**, iframe sem conteúdo | `pkg_publicar.mostrar_cv` (Enviar) e `Outra produção bibliográfica` |

Antes de concluir que a automação está errada, verifique se é isto. O sinal característico
é o iframe do modal existir mas nunca receber corpo. Nesses casos **pare e peça ao titular
que tente pelo botão** — reclicar às cegas em rotina de publicação arrisca versão pública
parcial.

## 9. Ordem de ataque recomendada

1. **Palestras** (`PRC_TEC_APRES`) — maior volume esperado, formulário simples, instituição
   em texto livre.
2. **Participação em eventos** (`PKG_EVENTO.FORM`) — também sem dicionário.
3. **Artigos por DOI** — quase automático (seção 7).
4. **Formação complementar** e **Atuação profissional** — só depois de resolver o dicionário
   de instituições.
5. **Publicar** (`pkg_publicar.mostrar_cv`).
