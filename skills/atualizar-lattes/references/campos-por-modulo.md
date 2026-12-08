# Campos por módulo

**Sumário:** Apresentação de trabalho e palestra (inclui `f_autores_l`, como submeter e
diálogos) · Participação em eventos · Curso de curta duração ministrado (convenção de
título) · Formação complementar · Atuação profissional · Livro publicado/organizado ·
Artigo em periódico · Descobrindo um módulo não mapeado.

Esquemas extraídos do DOM em 02/08/2026. Campos de controle comuns (`f_ctr`, `f_cod`,
`f_seq`, `f_tipo_privacidade`, `F_RELEV`, `F_STA_DIVULGACAO_CIENTIFICA`, listas `_l`,
espelhos `_h`) estão explicados em `api-lattes.md` seção 4 — aqui só o que é próprio de
cada módulo.

---

## Apresentação de trabalho e palestra

**Lista** `prc_tec_demais_lista` · **Formulário** `prc_tec_apres` · **POST** `PRC_TEC_APRES`
· form `GN_TEC` · 31 campos

O módulo mais fácil: instituição é **texto livre**, sem dicionário.

| Campo | Tipo | Observação |
|---|---|---|
| `F_COD_PROD` | radio | natureza — ver tabela abaixo |
| `f_titulo` | text | título da apresentação |
| `f_ano` | text | |
| `f_pais` | select (244) | |
| `F_IDIOMA` | select (152) | |
| `f_meio` | select | meio de divulgação — ver tabela |
| `f_homepage` | text | URL da gravação/programação, quando houver |
| `f_nme_evento` | text | nome do evento |
| `f_inst` | text | instituição promotora — **texto livre** |
| `f_local` | text | local (auditório, campus) |
| `f_cidade` | text | |
| `f_ref` | textarea | referência formatada |
| `f_titulo_en` / `f_ref_en` | text / textarea | versão em inglês, opcional |

**`F_COD_PROD` — natureza da apresentação**

| Código | Natureza |
|---|---|
| `2J1` | Comunicação |
| `2J2` | **Conferência ou palestra** |
| `2J3` | Congresso |
| `2J4` | Seminário |
| `2J5` | Simpósio |
| `2J9` | Outra |

**`f_meio` — meio de divulgação**

| Código | Meio |
|---|---|
| `I` | Impresso |
| `M` | Meio magnético |
| `D` | Meio digital |
| `F` | Filme |
| `H` | Hipertexto |
| `O` | Outro |
| `V` | Impresso e mídia eletrônica |

Para uma palestra presencial sem material publicado, `2J2` + `f_meio` vazio ou `D` (se houve
transmissão/gravação online) é a combinação usual.

### RESOLVIDO: `f_autores_l` e como gravar sem a widget

O servidor recusa a gravação com **"O seu nome deverá ser incluído na lista de autores"**
enquanto o titular não constar como autor. A aba Autores é um widget de autocomplete
(um `<input>` **sem atributo `name`**) que não responde a eventos sintéticos — digitar,
disparar `input`/`keyup`/`change` e clicar na sugestão faz o nome aparecer na tela, mas não
alimenta o modelo interno. Beco sem saída; **não tente por aí.**

Também não adianta abrir um registro existente para ler o formato: `f_autores_l` **vem
vazio ao abrir**, porque só é serializado no instante do envio. A única forma de descobrir
o formato é capturar um HAR do DevTools durante uma gravação feita à mão.

#### O formato

```
NOME COMPLETO|código|NOME EM CITAÇÃO        ← um autor
autores separados por @, na ordem de autoria
```

- `-2` identifica o **próprio titular**
- números positivos são códigos do **dicionário de coautores** do currículo (ex.: `7`)
- **código vazio** = autor ainda não cadastrado no dicionário; o servidor aceita e resolve

Exemplos reais capturados:

```
# autor único
George Marmelstein Lima|-2|MARMELSTEIN, GEORGE

# dois autores, coautor já no dicionário
George Marmelstein Lima|-2|MARMELSTEIN, GEORGE@MATHEUS CASIMIRO GOMES SERAFIM|7|SERAFIM, M. C. G.

# três autores, coautores novos (código vazio), titular em 2º lugar
JOSE EDUARDO DE MELO VILAR FILHO||DE MELO VILAR FILHO, Jose Eduardo@George Marmelstein Lima|-2|MARMELSTEIN, GEORGE@CARLOS EDUARDO FERREIRA AGUIAR||AGUIAR, Carlos Eduardo Ferreira
```

> Uma string com duas entradas do mesmo titular (uma com código vazio, outra com `-2`) é
> aceita e o servidor **deduplica** — verificado abrindo o registro depois. Não gera autoria
> repetida, mas escreva só uma entrada.

#### Editar um item existente

`f_ctr = U` e `f_seq` = sequencial do item (visível no formulário ao abrir o registro).
Confirmado num POST real: `f_ctr=U&f_seq=299&...`. Inclusão usa `f_ctr=I` com `f_seq` vazio.

Para excluir: o `<a>Excluir</a>` chama `del()` e dispara um `confirm` — "Deseja realmente
excluir esta produção?". Com os diálogos calados, ele é auto-confirmado; **só acione depois
de conferir o sequencial**, porque não há desfazer.

#### Como submeter — dois caminhos, e escolher o errado destrói dado

Qual usar depende de **quem preencheu os autores**.

**A) A widget está preenchida** (autores vieram do DOI, ou a pessoa os incluiu à mão):
**clique no botão Salvar normalmente.** O `<a>Salvar</a>` chama `check()` →
`checkIncluiUsuarioComoAutor()`, que lê o modelo da widget — e com ela preenchida a
validação **passa**. Este é o caminho preferencial: preserva exatamente o que a fonte
entregou.

**B) Você preencheu `f_autores_l` à mão** (módulos sem DOI, autoria só do titular):
o botão Salvar vai recusar, porque a widget está vazia e `checkIncluiUsuarioComoAutor()`
só olha para ela. Aí sim chame `enviar()`, que faz `.submit()` direto. O servidor revalida
tudo, então nada inválido passa.

```js
formAtivo().ownerDocument.defaultView.enviar();   // ou LT.enviar()
```

> **NUNCA sobrescreva `f_autores_l` quando os autores vieram do DOI.** O campo aparece
> vazio no DOM — isso é normal, ele só é serializado no envio —, mas a lista existe na
> widget. Escrever nele **substitui** o que veio do Crossref. Foi assim que um artigo de
> três autores virou um artigo de autor único: a string montada à mão tinha código vazio
> para os coautores, o servidor descartou as duas entradas em silêncio e manteve só o `-2`.
> Sem erro, sem aviso. Só a conferência visual na aba Autores revelou.
>
> **Antes de tocar em `f_autores_l`, abra a aba Autores e veja se já há alguém lá.**

Depois **confirme na lista** que o item entrou: nem `enviar()` nem o botão devolvem erro.

#### Antes de qualquer clique: cale os diálogos

`alert`/`confirm` nativos **congelam a extensão inteira** — nem screenshot passa, e só um
humano destrava. Instale o interceptador em todos os frames antes de clicar em submit ou em
sub-modal (`LT` já faz). Diálogos capturados desta forma viram diagnóstico em vez de
travamento:

- `"Selecione a imagem e clique no botão salvar"` → você clicou no Salvar do upload de foto
- `"Campo DOI ou ISBN obrigatório"` → módulo de livro/artigo exige identificador

**Defaults que o formulário já traz** (verificado em sessão real, não precisa preencher):
`f_pais = BRA` · `F_IDIOMA = PT` · `F_STA_DIVULGACAO_CIENTIFICA = N` · `f_ctr = I` ·
`f_cod = <ID Lattes>` · `f_tipo_privacidade = 1`.

Na prática, um item de palestra fica completo com seis campos:

```js
LT.preencher({
  F_COD_PROD:   '2J2',
  f_titulo:     'Título da palestra',
  f_ano:        '2025',
  f_nme_evento: 'Nome do evento',
  f_inst:       'Instituição promotora',
  f_cidade:     'Cidade'
})
LT.previa()      // confira antes
await LT.enviar()
```

---

## Participação em eventos, congressos, exposições e feiras

**Lista** `pkg_evento.lista` · **POST** `PKG_EVENTO.FORM` · form `GN_TEC` · 22 campos

Também sem dicionário de instituições.

| Campo | Tipo | Observação |
|---|---|---|
| `F_FORMA` | radio (3) | forma de participação |
| `F_TPO` | select | tipo |
| `f_nme_evento` | text | |
| `f_ano` | text | |
| `f_classif` | radio (4) | classificação do evento |
| `F_COD_PROD` | select (10) | natureza |
| `f_cidade` | text | |
| `f_pais` | select (244) | |
| `f_homepage` | text | |
| `f_titulo` | text | título do trabalho apresentado, se houver |
| `f_titulo_en` | text | |

Opções capturadas em 22/10/2026:

- `F_FORMA`: `38` Convidado · `39` Participante · `40` Ouvinte
- `F_TPO`: **vazio até marcar `F_FORMA`** — para Convidado, as opções viram `Conferencista`,
  `Simposista`, `Moderador`, `Avaliador`, `Homenageado` (o valor é o próprio rótulo)
- `f_classif`: `I` Internacional · `N` Nacional · `R` Regional · `L` Local
- `F_COD_PROD`: `A31` Congresso · `A32` Seminário · `A33` Simpósio · `A34` Oficina ·
  `A35` Encontro · `A36` Olimpíada · `A37` Feira · `A38` Exposição · `A39` Outra

**Sem `f_autores_l`** neste formulário — por isso `LT.gravar`/`LT.executar` falham aqui
(injetam o campo e acusam "campo inexistente"). Fluxo manual: `LT.incluir()` →
`LT.preencher({F_FORMA:'38'})` → esperar ~2s → `LT.preencher({F_TPO:..., ...})` →
`LT.enviar()` → reabrir e conferir. A lista corta o nome do evento em 90 caracteres:
confira pelo **início** do nome, não por uma palavra do fim.

**Distinção que importa:** uma palestra que você *deu* vai em "Apresentação de trabalho e
palestra". "Participação em eventos" é para quando você *participou* (como ouvinte,
debatedor, membro de mesa). Um mesmo evento pode render itens nos dois módulos — não é
duplicata.

---

## Curso de curta duração MINISTRADO

**Lista/Formulário** `Curso de curta duração ministrado` (rótulo do menu) ·
**POST** `PRC_TEC_CURSO` · form `GN_TEC` · 30 campos

**Este é o módulo certo para cursos que o titular deu**, e é uma boa notícia: `f_inst` é
**texto livre**, sem dicionário de instituições. Não confunda com "Formação complementar",
que é para cursos que ele *fez* e exige resolução de instituição.

| Campo | Tipo | Observação |
|---|---|---|
| `F_COD_PROD` | radio | natureza — ver tabela |
| `f_titulo` | text | nome do curso |
| `f_ano` | text | |
| `f_participacao` | select | `Docente` · `Organizador` · `Outra` |
| `f_duracao` | text | número |
| `f_unidade` | select | `horas` · `dias` · `semanas` |
| `f_inst` | text | instituição promotora — **texto livre** |
| `f_local` | text | |
| `f_cidade` | text | |
| `f_pais` | select (244) | |
| `F_IDIOMA` | select (152) | |
| `f_meio` | select | mesma tabela de meios das palestras |
| `f_ref` | textarea | |

**`F_COD_PROD` — natureza do curso**

| Código | Natureza |
|---|---|
| `2B1` | Extensão |
| `2B2` | Aperfeiçoamento |
| `2B3` | Especialização |
| `2B9` | Outro |

### Convenção de título: curso replicado em várias instituições

Um mesmo curso ministrado em dez escolas judiciais vira dez linhas com **título idêntico**
na lista. Quem lê o currículo — e a lista é o que a CAPES lê — não distingue dez turmas
reais de dez lançamentos duplicados. O prejuízo é duplo: parece inflado e, ao mesmo tempo,
esconde a real capilaridade do trabalho.

**Acrescente ao título um sufixo que identifique a edição**, tipicamente a instituição
promotora:

```
Escrita Jurídica com IA — CNJ
Escrita Jurídica com IA — EMARF/TRF2
Escrita Jurídica com IA — Escola da Magistratura do RN
```

Duas cautelas:

- O sufixo tem de **corresponder ao evento real**. É desambiguação, não invenção: use a
  instituição que efetivamente promoveu aquela turma, conforme a fonte.
- Isso é **curadoria de apresentação**, não correção de dado. O campo `f_inst` já guarda a
  instituição; o sufixo existe só porque a lista não mostra esse campo.

Quando o mesmo curso foi dado duas vezes na mesma instituição, desambigue por período
("1ª turma", "turma de outubro") — nunca por número sequencial arbitrário.

Cursos de capacitação para magistrados em escolas judiciais normalmente são `2B1` (extensão)
ou `2B2` (aperfeiçoamento) — a escola promotora costuma dizer qual na certificação.

---

## Formação complementar (cursos que o titular fez)

**Lista** `pkg_formacao_compl.lista` · **POST** `PKG_FORMACAO_COMPL.FORM2` ·
form `GN_FORMACAO2`

Exige resolução de instituição pelo dicionário (`api-lattes.md` seção 8).

| Campo | Tipo | Observação |
|---|---|---|
| `f_nivel` | select (5) | nível do curso |
| `f_inst` | text | nome digitado — precisa ser resolvido |
| `f_curso` | text | idem |
| `f_carga` | text | carga horária |
| `F_STATUS` | radio (3) | concluído / em andamento / interrompido |
| `f_cod_inst`, `f_cod_inst2` | hidden | **preenchidos pela resolução do dicionário** |
| `f_cod_curso`, `f_cod_curso2` | hidden | idem |
| `f_inst_old`, `f_curso_old` | hidden | valores anteriores, em edição |
| `f_tipo` | hidden | |

Gravar sem `f_cod_inst` resolvido tende a falhar na validação. Se o dicionário não tiver a
instituição, o sistema costuma oferecer cadastro de instituição nova
(`pkg_dic_instituicao_nova`) — isso cria registro em base compartilhada do CNPq, então
**confirme com o usuário antes**.

---

## Atuação profissional / atividades

**Lista** `pkg_ativ.lista` · **POST** `PKG_ATIV.INCLUI` · form `GN_ATIV`

Também depende do dicionário de instituições.

| Campo | Tipo | Observação |
|---|---|---|
| `f_inst` | text | instituição — precisa resolver |
| `f_vinc` | text | vínculo |
| `f_stavinc` | select (3) | situação do vínculo |
| `f_enqua` | text | enquadramento funcional |
| `f_carga` | text | carga horária |
| `f_regime` | checkbox | regime de dedicação exclusiva |
| `f_mes_ini` / `f_ano_ini` | text | início |
| `f_status` | radio | vínculo atual ou encerrado |
| `f_mes_fim` / `f_ano_fim` | text | fim |
| `f_outras_inf` | textarea | |
| `f_vinculo`, `f_cod_inst`, `f_cod_inst2`, `f_instold`, `f_inst_old`, `f_codinst` | hidden | resolução da instituição |

**ARMADILHA: `f_vinc` trunca em 30 caracteres.** Descoberta em 04/08/2026 gravando a
atividade do GT-IA/TRF5 (coordenação de grupo de trabalho registrada como atividade de
conselho/comissão dentro do vínculo JFCE já existente). Um texto de vínculo longo (ex.:
"Coordenador do Grupo de Trabalho de Inteligência Artificial (GT-IA/TRF5)") é cortado
silenciosamente ao gravar — sem erro. Quando o valor não bate com nenhuma opção do
dicionário/enquadramento pré-definido, o formulário abre um popup **"Outro (especifique)"**
para entrada livre; é nesse campo do popup, não no `f_vinc` direto, que o texto completo
precisa ser inserido — e mesmo assim confirme reabrindo o registro depois, porque o limite
de 30 caracteres pode valer também para o valor final armazenado. Trate `f_vinc`/o popup
"Outro" como qualquer campo de lista: **grave, reabra, confira o texto completo**, não só a
presença do item na lista.
| `f_seq_ativ`, `f_seq_hist` | hidden | sequenciais |

---

## Livro publicado / organizado

**Lista** `pkg_lvr_cap.lista` · **POST** `PKG_LVR_CAP.FORM_LVR` · form `GN_LIVRO` · 39 campos

**Exige ISBN ou DOI para abrir o formulário** — sem isso o alerta é "Campo DOI ou ISBN
obrigatório". O fluxo tem dois sub-modais antes do formulário:

1. "Incluir novo item" → select `tpo_producao` (Livro) + input `doiissn`
2. Confirmar → expande para `issnisbn`, `year`, `autoreditor`
3. Confirmar de novo → abre `GN_LIVRO`

O lookup por ISBN **não pré-preenche nada** (diferente do DOI em artigos): só o ano passa
adiante. Preencha tudo à mão.

| Campo | Observação |
|---|---|
| `F_COD_PROD` | radio: `131` Livro publicado · `133` Organização de obra publicada |
| `f_titulo` · `f_ano` · `f_isbn` · `f_edicao` · `f_paginas` · `f_editora` · `f_cidade_ed` | |
| `f_volume_l` · `f_serie` · `f_ref` | |
| `f_sub_prod` / `f_cod_sub_prod` | Natureza — lookup com lupa; **não foi necessário** nas gravações reais |
| `f_meio` | mesma tabela de meios das palestras |

**Audiolivro:** registre como `131` com o formato explícito no título ("(edição em áudio)")
e `f_meio = D`. Sem isso ele fica indistinguível do impresso na lista. Use o **ISBN próprio
do audiolivro** — o ASIN da Amazon não é ISBN; procure em catálogos como WOOK ou Bertrand,
que publicam o ISBN real.

---

## Artigo completo publicado em periódico

**Lista** `pkg_artigo.lista` · **POST** `PKG_ARTIGO.FORM` · form `GN_ARTIGO` · 46 campos

**O caminho por DOI é o melhor de todo o sistema** e foi confirmado gravando: informado o
DOI, vêm prontos título, ano, idioma, meio, periódico, ISSN, volume, número, páginas, o
código interno do periódico (`f_seq_per`) — **e os autores, todos, na ordem da citação**,
puxados do Crossref.

**Não há nada a montar.** Informe o DOI, confira a aba Autores e clique em **Salvar**.

> O campo `f_autores_l` **parece vazio** ao inspecionar o DOM. Isso engana: ele só é
> serializado no momento do envio, e a lista real está na widget da aba Autores.
> Preenchê-lo à mão **apaga os coautores** — ver o aviso em "Como submeter". Este foi o
> erro mais caro da sessão de 03/08/2026: custou a exclusão e recriação do registro.

Ao reabrir um artigo cujo periódico tem ISSN impresso e eletrônico, aparece um sub-modal
**"Selecione o ISSN"** com um `<select>` e um botão Confirmar. Ele ignora cliques via JS;
**funciona com clique real por coordenada** (`computer` → `left_click`) — foi assim que
passou. Se insistir em travar, peça ao titular que abra o registro.

**Dados gerais:** `f_cod_doi` · `f_titulo` · `f_ano` · `F_IDIOMA` (select 152) ·
`f_meio` (select) · `f_homepage`

**Detalhamento:** `f_titulo_periodico` · `f_issn` · `f_jcr` · `f_volume` · `f_serie` ·
`f_pag_ini` · `f_pag_fim` · `f_ref` (textarea) · `f_seq_per`

**Controle específico:** `F_COD_PROD` = `111` (artigo em periódico) · `f_id_prod` ·
`f_origem_ws` = `NOVO` · `f_hash_doi`

**Autores:** `f_autores_l` a `f_autores_l5` — a lista é quebrada em cinco campos hidden por
limite de tamanho.

**Espelhos:** `f_ano_h`, `f_volume_h`, `f_serie_h`, `f_pag_ini_h`, `f_pag_fim_h`,
`f_titulo_h`, `f_cod_doi_h`, `f_titulo_periodico_h`, `f_issn_h`.

**Tradução:** `f_titulo_en` · `f_ref_en`

---

## Texto em jornal ou revista (magazine)

**Rótulo do menu** `Texto em jornal ou revista (magazine)` · form `GN_TEXTO` ·
**POST** `PKG_TEXTO.FORM` · 30 campos. Descoberto e gravado em 04/08/2026.

**Particularidade de navegação:** quando a lista está **vazia**, `LT.abrir()` (clicar o
link do menu) pula direto para o **formulário de inclusão** (`pkg_texto.form`), não para
uma lista — `LT.gravar()` (que espera abrir lista → clicar Incluir) não serve aqui na
primeira gravação. A partir do segundo item, com a lista já povoada, o fluxo volta ao
normal (`pkg_texto.lista` → botão "Incluir novo item" → `LT.incluir()`). Preencha e envie
manualmente com `LT.preencher({...})` + `await LT.enviar()`, depois confirme reabrindo o
módulo e conferindo a lista.

| Campo | Tipo | Observação |
|---|---|---|
| `F_COD_PROD` | radio | `141` = Jornal de notícias · `142` = Revista (Magazine) |
| `f_titulo` | text | título do texto |
| `f_ano` | text | |
| `f_pais` | select (244) | default Brasil |
| `F_IDIOMA` | select (152) | default Português |
| `f_meio` | select | mesma tabela de meios das palestras (`I/M/D/F/H/O/V`) |
| `f_homepage` | text | URL |
| `F_RELEV` | radio | 10 produções mais relevantes — sim/não |
| `F_STA_DIVULGACAO_CIENTIFICA` | radio | default não |
| `f_titulo_periodico` | text | nome do jornal/revista onde foi publicado |
| `f_issn` | text | |
| `f_data` | text | data de publicação |
| `f_volume` | text | |
| `f_pag_ini` / `f_pag_fim` | text | |
| `f_local` | text | |
| `f_ref` | textarea | referência formatada |
| `f_titulo_en` / `f_ref_en` | text / textarea | tradução, opcional |
| `f_ctr`, `f_cod`, `f_seq`, `f_autores_l`, `f_plv_l`, `f_setor_l`, `f_area_l`, `f_tipo_privacidade` | controle comum | ver seção 4 de `api-lattes.md` |

Colunas de opinião publicadas em portais jurídicos online (JOTA, Conjur) foram
classificadas como `141` (Jornal de notícias) — são veículos de notícias jurídicas
diárias, não periódicos/magazines. Sem DOI/ISBN, `f_autores_l` precisa ser escrito à mão
(`LT.AUTOR` para autor único) e o envio precisa ser por `LT.enviar()` — o botão Salvar
recusa por falta de autor na widget (mesma regra das palestras).

---

## Entrevistas, mesas redondas, programas e comentários na mídia

**Lista** `prc_tec_demais_lista` (mesmo mecanismo de "Apresentação de trabalho e
palestra", `f_cod_tipo` diferente) · **Formulário/POST** `PRC_TEC_RADIOTV` · form
`GN_TEC` · 30 campos. Descoberto e gravado em 04/08/2026.

| Campo | Tipo | Observação |
|---|---|---|
| `F_COD_PROD` | radio | natureza — ver tabela abaixo |
| `f_titulo` | text | |
| `f_ano` | text | |
| `f_pais` | select (244) | default Brasil |
| `F_IDIOMA` | select (152) | default Português |
| `f_meio` | select (4) | `I` Impresso · `W` Web · `O` Outro |
| `F_HOMEPAGE` | text | URL do episódio/matéria |
| `F_RELEV` / `F_STA_DIVULGACAO_CIENTIFICA` | radio | controle comum |
| `f_emissora` | text | veículo/canal (texto livre) |
| `f_tema` | text | tema abordado |
| `f_data` | text | data específica, opcional (`f_ano` já cobre o ano) |
| `f_duracao` | text | |
| `f_ref` | textarea | |

**`F_COD_PROD` — natureza**

| Código | Natureza |
|---|---|
| `2H1` | Entrevista |
| `2H2` | Mesa redonda |
| `2H3` | Comentário |
| `2H4` | Programa |
| `2H9` | Outra |

Podcast (YouTube/Spotify) em que o titular é o entrevistado: `2H1` + `f_meio = W` +
`f_emissora` = nome do canal/podcast. Sem DOI, `f_autores_l` precisa ser escrito à mão
(`LT.AUTOR`) e o envio é por `LT.enviar()` (mesma regra de palestras/texto em jornal).

---

## Orientações e supervisões concluídas

**Lista** `pkg_orient.lista` · **Formulário** `pkg_orient.form` · **POST** `PKG_ORIENT.FORM`
· form `PKG_ORIENT` · 45+ campos. Descoberto e gravado em 04/08/2026.

**ARMADILHA GRAVE (mutilação silenciosa):** `f_inst` e `f_curso` têm cara de texto livre —
o `esquema()` genérico os lista como `text` — mas na prática **exigem resolução por
dicionário**, igual a Formação complementar/Atuação profissional (`api-lattes.md` §8).
Preencher o texto puro e enviar **é aceito sem erro** ("Sucesso!"), mas o servidor
**descarta silenciosamente** `f_inst` e `f_curso` — o registro fica sem instituição/curso e
nada avisa. Só reabrir o registro e olhar a aba Detalhamento revela o buraco. Isso
aconteceu numa gravação real de 04/08/2026 e foi corrigido reabrindo o item (`f_ctr=U`) e
refazendo com o fluxo de dicionário abaixo.

**Fluxo correto (dois lookups em cascata, cada um abre um popup-iframe próprio):**

1. Preencha `F_COD_PROD`, `f_titulo`, `f_ano`, `f_tpo_orient` (`O` orientador principal ·
   `C` coorientador — só existe para mestrado/doutorado) e `f_nme_orient` normalmente.
2. **Instituição:** clique o link/ícone de lupa logo após o campo `f_inst` no DOM (é um
   `<a>` sem `name`, então localize por posição: `f_inst` é o elemento, o próximo elemento
   na árvore é o link da lupa). Isso abre um iframe novo, `prc_inst_form`, com um campo
   `f_nome` e um link de busca logo depois dele (mesma técnica de localizar por posição).
   Preencha `f_nome`, clique o link de busca, e clique no `<a>` do resultado desejado
   (texto = nome da instituição). Isso fecha o popup e preenche `f_inst` **e** o hidden
   `f_cod_inst` no formulário principal.
3. **Curso:** com a instituição já resolvida, clique a lupa após `f_curso` (mesma técnica).
   Abre `prc_curso_form`, um `<select multiple size=N>` (não são `<a>`, são `<option>`) já
   filtrado pela instituição **e pelo nível escolhido em `F_COD_PROD`** (ex.: mestrado só
   lista programas de mestrado). Selecione a opção certa
   (`sel.value = <codigo>; sel.dispatchEvent(new Event('change',{bubbles:true})); w.selecionar();`)
   — `selecionar()` é a função do próprio iframe que fecha o popup e propaga `f_curso` +
   `f_cod_curso` para o formulário principal.
4. Só then envie (`enviar()`/`LT.enviar()`). Depois **reabra o registro e confira a aba
   Detalhamento** — não basta ver o título na lista.

| Campo | Tipo | Observação |
|---|---|---|
| `F_COD_PROD` | radio | `41` Dissertação de mestrado · `42` Tese de doutorado · `43` Monografia de aperfeiçoamento/especialização · `44` TCC de graduação · `45` Iniciação Científica · `46` Supervisão de pós-doutorado · `49` Outra natureza |
| `f_titulo` | text | título do trabalho orientado |
| `f_ano` | text | ano de término |
| `f_tpo_orient` | radio | `O` Orientador principal · `C` coorientador |
| `f_nme_orient` | text | nome do orientando — texto livre, sem dicionário |
| `f_inst` | text (com lupa) | **exige resolução por dicionário** — ver fluxo acima |
| `f_curso` | text (com lupa) | **exige resolução por dicionário**, filtrado por instituição + nível |
| `F_BOLSA` | radio | sim/não |
| `f_nme_agencia` | text | agência financiadora, se houver bolsa (também com lupa/dicionário, não testado) |
| `f_ctr`, `f_cod`, `f_seq`, `f_cod_inst`, `f_cod_inst2`, `f_cod_curso`, `f_cod_curso2` | hidden | preenchidos pela resolução do dicionário — não escrever à mão |

Sem `f_autores_l` — este módulo não tem lista de autores (a titularidade é implícita ao
orientador logado).

---

## Participação em bancas de trabalhos de conclusão

**Lista** `pkg_banca_trab.lista` · **Formulário** `PKG_BANCA_TRAB.form` ·
**POST** `PKG_BANCA_TRAB.FORM` · form `PKG_BANCA_TRAB` · 32 campos. Descoberto e gravado em
04/08/2026. Mesma armadilha de `f_inst`/`f_curso` das Orientações — segue o **mesmo fluxo
de dois lookups em cascata** descrito na seção "Orientações e supervisões concluídas"
(localizar o `<a>` da lupa pela posição no DOM logo após o campo, resolver instituição em
`prc_inst_form`, depois curso em `prc_curso_form`).

| Campo | Tipo | Observação |
|---|---|---|
| `F_COD_PROD` | radio | `A11` Mestrado · `A12` Doutorado · `A13` Exame de qualificação de doutorado · `A16` Exame de qualificação de mestrado · `A14` Curso de aperfeiçoamento/especialização · `A15` Graduação |
| `f_sub_prod` | select[3] | ` ` vazio · `34` Acadêmico · `35` Profissional — programa academico (PPGD) usa `34` |
| `f_titulo` | text | título do trabalho avaliado |
| `f_ano` | text | |
| `f_nme_orient` | text | **nome do candidato/orientando avaliado** (não é o orientador — o titular logado É o examinador) |
| `f_inst` | text (com lupa) | exige dicionário — mesmo fluxo de Orientações |
| `f_curso` | text (com lupa) | exige dicionário, filtrado por instituição; **o filtro de nível às vezes some** (banca de qualificação pode listar cursos de mais de um nível) |
| `f_pais`, `F_IDIOMA`, `f_homepage`, `f_ref`, `f_titulo_en`, `f_ref_en` | — | mesmos padrões dos demais módulos GN_TEC |
| `f_ctr`, `f_cod`, `f_seq`, `f_cod_inst`, `f_cod_inst2`, `f_cod_curso`, `f_cod_curso2`, `f_inst_old`, `f_curso_old` | hidden | preenchidos pela resolução do dicionário |
| `f_autores_l` | hidden | presente no esquema mas não testado/necessário — módulo não é produção autoral |

Cada `f_inst`/`f_curso` novo exige reabrir o popup a cada item (o valor não persiste entre
inclusões). Para instituições repetidas (ex.: mesmo programa de pós, vários candidatos),
repita o fluxo completo por item — não há atalho de "usar o último valor".

---

## Participação em bancas de comissões julgadoras

**Lista** `pkg_banca_julg.lista` · **Formulário** `PKG_BANCA_JULG.form` ·
**POST** `PKG_BANCA_JULG.FORM` · form `PKG_BANCA_JULG` · 29 campos. Descoberto e gravado em
04/08/2026. Mais simples que os módulos de banca de trabalho de conclusão: **sem** curso
visível (`f_curso` existe só como hidden, não aparece no formulário) e sem `f_nme_orient`
(o item descreve o processo, não um candidato individual).

| Campo | Tipo | Observação |
|---|---|---|
| `F_COD_PROD` | radio | `A21` Professor titular · `A22` Concurso público · `A23` Livre-docência · `A24` Avaliação de cursos · `A29` Outra |
| `f_titulo` | text | nome/descrição do processo |
| `f_ano` | text | |
| `f_inst` | text (com lupa) | exige dicionário — mesmo fluxo de lupa por posição no DOM (`<a>` logo após o campo) |
| `f_pais`, `F_IDIOMA`, `f_homepage`, `f_ref`, `f_titulo_en`, `f_ref_en` | — | padrão GN_TEC |
| `f_ctr`, `f_cod`, `f_seq`, `f_cod_inst`, `f_cod_inst2`, `f_curso` (hidden), `f_cod_curso`, `f_cod_curso2` | hidden | resolução do dicionário — só instituição é preenchida na prática |

Seleção de pós-graduação (mestrado/doutorado) que não é "concurso público" em sentido
estrito nem "avaliação de cursos" coube em `A29` Outra.

---

## Revisor de periódico

**Rótulo do menu real** (não "Revisor / corpo editorial / comitê" — esse rótulo genérico
não existe; há quatro rótulos distintos: "Membro de comitê de assessoramento", "Membro de
corpo editorial", **"Revisor de periódico"**, "Revisor de projeto de agência de fomento").
**Lista** `pkg_revisor.lista` · **Formulário** `PKG_REVISOR.inclui` ·
**POST** `PKG_REVISOR.INCLUI` · form `GN_ATIV` · 25 campos. Descoberto em 04/08/2026,
**não gravado** (ver abaixo).

Padrão de "vínculo" (como Atuação profissional), não de produção: `f_nme_agencia` (nome do
periódico) + período (`f_mes_ini`/`f_ano_ini`, `f_status` atual/anterior,
`f_mes_fim`/`f_ano_fim`) + `f_outras_inf`.

**Duas cascatas de dicionário são possíveis a partir do mesmo campo** — o comportamento
depende do que já está escrito nele antes de clicar a lupa:
- Campo preenchido com nome de **instituição** → abre `prc_inst_form` (mesmo dicionário de
  instituições de Orientações/Bancas).
- Campo preenchido com nome de **periódico** → abre `prc_periodico`, um dicionário próprio
  de revistas por **ISSN**, com busca (`f_nome` + link "Nova busca" para refazer) e opção
  "Incluir novo periódico".

**Achado: periódico pequeno/regional pode não constar no dicionário.** Buscas por "Revista
Jurídica FA7", "Revista Juridica FA7" e "FA7" não retornaram nenhum resultado — só os
links "Nova busca" e "Incluir novo periódico" apareceram. Cadastrar um periódico novo cria
registro na base compartilhada do CNPq (mesma lógica de "Cadastrar nova instituição" em
`api-lattes.md` §8) — **não fazer sem confirmação do titular**, mesma regra do dicionário
de instituições. Item ficou pendente de gravação por esse motivo.

| Campo | Tipo | Observação |
|---|---|---|
| `f_nme_agencia` | text (com lupa) | nome do periódico — dicionário por ISSN |
| `f_mes_ini` / `f_ano_ini` | text | início do vínculo |
| `F_STATUS` | radio | atual (não finalizado) / anterior (finalizado) |
| `f_mes_fim` / `f_ano_fim` | text | fim, se `status` = anterior |
| `f_outras_inf` | textarea | |
| `f_seq_per`, `f_issn`, `f_issn_h`, `f_cod_inst`, `f_cod_inst2`, `f_instold`, `f_inst_old`, `f_origem`, `f_codinst`, `f_seq_ativ`, `f_seq_hist`, `f_seq_funcao_ativ` | hidden | preenchidos pela resolução do dicionário |

---

## Membro de comitê de assessoramento

**Rótulo do menu** "Membro de comitê de assessoramento" · **Lista/Formulário** mesma família
`pkg_revisor` do módulo Revisor (quando a lista está vazia, `LT.abrir()` pula direto para o
formulário de inclusão) · **POST** `PKG_REVISOR.INCLUI` · form `GN_ATIV` · 26 campos.
Descoberto em 04/08/2026.

| Campo | Tipo | Observação |
|---|---|---|
| `f_nme_agencia` | text (com lupa, `disabled`) | nome da agência — **dicionário fixo, ver armadilha abaixo** |
| `f_comite` | text (maxlength 200) | nome/descrição do comitê dentro da agência |
| `f_mes_ini` / `f_ano_ini` | text | início |
| `F_STATUS` | radio | atual (não finalizado) / anterior (finalizado) |
| `f_mes_fim` / `f_ano_fim` | text | fim, se status = anterior |
| `f_outras_inf` | textarea | |
| `f_natur` | hidden | vale `MA` neste módulo (era `RV` em Revisor de periódico — é o que distingue os dois formulários irmãos) |
| `f_seq_per`, `f_issn`, `f_issn_h`, `f_cod_inst`, `f_cod_inst2`, `f_instold`, `f_inst_old`, `f_origem`, `f_ctr`, `f_cod`, `f_codinst`, `f_seq_ativ`, `f_seq_hist`, `f_seq_funcao_ativ`, `f_tipo_privacidade` | hidden | controle comum / resolução de dicionário |

### ARMADILHA CENTRAL: o dicionário é EXCLUSIVO de agência de fomento à pesquisa

A lupa de `f_nme_agencia` chama `agencia()` (não `periodico()` como em Revisor) e abre o
popup **"Agência de fomento"** — mas, diferente do dicionário de periódicos, **não tem
campo de busca por texto**: é uma lista fixa de ~57 agências mais frequentes (CNPq, CAPES,
FINEP, FAPs estaduais, NSF, PNUD, Smithsonian etc.), sem forma de filtrar/pesquisar além de
rolar a lista. Verificado em sessão real: **"Justiça" não aparece em nenhuma entrada** —
CNJ, tribunais e órgãos do Judiciário **não constam e não podem ser buscados** aqui. A
única saída seria "Cadastrar nova agência", que cria registro na base compartilhada do
CNPq — mesma cautela de sempre: não fazer sem autorização explícita do titular, e mesmo
com autorização é semanticamente errado, porque CNJ/tribunal não é "agência de fomento".

**Conclusão de uso (decisão do titular, 04/08/2026):** este módulo serve para participação
em comitês de avaliação/assessoramento de agências de fomento (ex.: comitê de área do
CNPq). **GTs e comissões de órgãos do Judiciário (CNJ, tribunais) NÃO pertencem aqui** —
tentar registrá-los exigiria cadastrar o órgão como "agência", o que é incorreto. O destino
adotado para esses casos foi "Outras informações relevantes" (ver seção abaixo).

## Outras informações relevantes

**Rótulo do menu** "Outras informações relevantes" · **Formulário** `prc_outras_inf` ·
form com um único campo. Descoberto/usado em 04/08/2026.

| Campo | Tipo | Observação |
|---|---|---|
| textarea sem `name` capturado pelo `esquema()` genérico (`LT.esquema()` retorna "nenhum formulário ativo" porque o form tem ≤3 campos nomeados — o helper exige >3) | textarea | limite de **2000 caracteres**, contador `X/2000` visível na tela |

**Não é lista, é campo único.** Abre direto no conteúdo atual (se já houver texto, ele
aparece pronto no textarea — **leia antes de escrever**, e faça append preservando o que
já existe; sobrescrever apaga informação do titular sem aviso, sem confirm, sem desfazer).

**ARMADILHA: o servidor descarta silenciosamente os caracteres `º` e `ª`** (indicadores
ordinais masculino/feminino, comuns em "nº", "5ª Região"). Testado em sessão real: texto
com `nº`/`ª` enviado com 326 caracteres volta, ao reabrir, com 322 — **os 4 caracteres
especiais somem sem erro, silenciosamente**, tanto digitando via automação de teclado
quanto setando `textarea.value` direto via JS (não é problema de "type" do Chrome, é o
backend). **Evite `º`/`ª` neste campo** — escreva "n." em vez de "nº", e "5a Região" em vez
de "5ª Região" (ou por extenso, "quinta região"). Depois de salvar, **sempre reabra e
confira o texto entrou inteiro** — a mesma disciplina de "gravar, reabrir, conferir" que
vale para qualquer campo de lista neste sistema.

Como o campo (`document.querySelector('textarea')` no frame ativo) não tem `name`
capturável pelo `LT.preencher()`, o fluxo é manual: setar `ta.value` via JS + disparar
`input`/`change`, depois clicar Salvar (não precisa de `enviar()`/autores — não é módulo de
produção, é um campo de perfil).

## Prêmios e títulos

**Lista** `pkg_premio.lista` · **POST** `pkg_premio.form` · form `GN_PREMIO` · 7 campos.
Descoberto e gravado em 22/10/2026. O formulário mais simples do sistema: três campos de
texto livre, sem dicionário e sem autores.

| Campo | Observação |
|---|---|
| `f_titulo` | nome do prêmio/título/honraria |
| `f_agencia` | entidade promotora — texto livre |
| `f_ano` | |

Fluxo: `LT.abrir('Pr.mios e t.tulos')` → `LT.incluir()` → `LT.preencher({...})` →
`LT.enviar()` → reabrir e conferir. Não use `LT.gravar` (injeta `f_autores_l`, que não
existe aqui). Finalista de prêmio ainda não decidido **não é prêmio** — espere o resultado.

---

## Descobrindo um módulo ainda não mapeado

Todos seguem a mesma convenção. Para levantar o esquema de qualquer outro:

1. `LT.abrir('<pkg>.lista')`
2. `LT.incluir()` — clica em "Incluir novo item"
3. `LT.esquema()` — devolve nome do form, endpoint do POST e todos os campos com tipo
4. `LT.opcoes('<campo>')` — devolve valores e rótulos de um select ou grupo de radio

Depois acrescente o resultado a este arquivo — é conhecimento que não deveria precisar ser
redescoberto.
