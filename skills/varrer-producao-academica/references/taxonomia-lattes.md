# Taxonomia — o que conta para o Lattes (e quanto vale para a CAPES)

> **Fontes:** XSD oficial do CNPq "Definições do XML do Extrator Lattes"
> (`https://memoria.cnpq.br/documents/313759/1ee5aab5-84eb-4551-8dc2-c99764423c33`,
> versão 12/09/2022; coleta 03/08/2026) · **menu autenticado do CV** em
> `wwws.cnpq.br/cvlattesweb/pkg_menu.menu` (74 rótulos únicos, leitura de DOM em
> 04/08/2026) — ambos consolidados em `enfam/data/lattes/esquema-oficial.md` (consolidação na máquina de
> origem; **não acompanha o plugin** — as afirmações desta página bastam por si; idem
> `classes-capes.md` abaixo) ·
> **Documento de Área Direito 2025-2028**, **Ficha de Avaliação Direito 2025-2028** e
> **Documento Orientador APCN Direito 2023** (PDFs em `enfam/docs/doutorado/`), consolidados
> em `enfam/data/lattes/classes-capes.md` (coleta 04/08/2026) · armadilhas operacionais
> herdadas de `atualizar-lattes/references/campos-por-modulo.md` (DOM real, 02-03/08/2026).
> **Consolidação desta taxonomia:** 04/08/2026. **Coleta complementar (ajuste pós-piloto):**
> 04/08/2026 — adicionada a linha de comissões/GT/conselhos institucionais no Bloco C, a
> partir de nova leitura de `esquema-oficial.md` (máquina de origem) e de
> `atualizar-lattes/references/api-lattes.md` §5/§8 (mesma coleta de
> base, sem nova extração de fonte primária). **Ajuste pós-smoke-test (05/08/2026, varredura
> Cíntia Brunetta):** incorporadas as lições operacionais — Crossref por ORCID,
> tabelas desalinhadas de portais de transparência, PDF oficial do INPI/RPI.

**Como esta página é usada.** A coluna *Módulo Lattes* traz o **rótulo do menu** — é a chave
literal do campo `modulo` no `lote.json` (ver `contrato-lote.md`). Não use nome de package
nem nome de elemento XSD. A coluna *Classe CAPES* diz se o achado entra na régua da Camada 1.
As colunas *Onde procurar* e *Armadilhas* são instruções de operação para quem varre.

**Legenda da coluna Classe CAPES** (a rigor da fonte — nada foi inferido):

| valor | significado |
|---|---|
| **Bibliográfica** | `classes-capes.md` classifica explicitamente, com citação de item/página. |
| **Técnica** | idem, como Produto Técnico e Tecnológico (PTT). |
| **(a confirmar)** | `classes-capes.md` **tem linha** para o tipo, mas as fontes CAPES coletadas **não atribuem** classe. Colete assim mesmo e sinalize em `pendencias`. |
| **demais** | nenhuma fonte CAPES coletada trata o tipo. **Não conta para a régua**; entra no CV por completude (Camada 2). Rótulo operacional desta skill, não da CAPES. |

**Ressalva normativa (herdada de `classes-capes.md`):** o Documento Orientador do APCN é de
2023, ligado à Portaria CAPES 173/2023, **revogada pela Portaria CAPES 246/2026**; as regras
estavam sendo republicadas em jun/2026. A régua abaixo é o último parâmetro oficial
disponível — **reconfirme na versão 2026 antes de qualquer uso normativo**.

---

## Tabela-mestra

### Bloco A — produção bibliográfica (prioridade máxima na varredura)

| Tipo de achado | Módulo Lattes (rótulo do menu) | Classe CAPES | Onde procurar na web | Armadilhas |
|---|---|---|---|---|
| Artigo em periódico científico | Artigos completos publicados em periódicos | **Bibliográfica** (Doc. Área 2.2.1 "a", p. 28) | Crossref para obter DOI — **com ORCID, filtre por ele** (`api.crossref.org/works?filter=orcid:<id>`): é o único caminho limpo; busca por sobrenome (`query.author=`) é ruidosa (visto com "Brunetta" em 05/08/2026). Mas o ORCID de magistrados-professores tende a estar **subutilizado** (7 de ~19 artigos vinculados no smoke test) — ele complementa, não substitui, as demais fontes · Google Scholar (perfil e citações) · portais **OJS/SEER** das revistas jurídicas (busca por autor dentro de cada revista) · repositórios institucionais e SSRN | **Sempre traga o DOI** — o formulário preenche tudo a partir dele, inclusive coautores. Coautoria vinda do DOI **não pode ser sobrescrita à mão** (ver `campos-por-modulo.md` → "Artigo completo publicado em periódico"). |
| Artigo aceito, ainda não publicado (no prelo) | Artigos aceitos para publicação | **(a confirmar)** — `classes-capes.md` classifica o artigo **publicado**; não trata do aceito | Página "no prelo"/"ahead of print" da revista (OJS) · e-mail de aceite (só se houver página pública) | Se já saiu com paginação/DOI, **não é aceito: é publicado** — muda de módulo. Migrar depois é trabalho manual. |
| Livro monográfico de autoria integral (ISBN, ≥50 p.) | Livros e capítulos | **Bibliográfica** (Doc. Área 2.2.1 "b", p. 28) | Catálogos de editora (Juruá, Fórum, RT, JusPodivm, Almedina, Saraiva) · busca por ISBN (Google Books, WOOK, Bertrand) · Amazon apenas como pista — **ASIN não é ISBN** | O formulário **exige ISBN ou DOI para abrir** ("Campo DOI ou ISBN obrigatório"). Audiolivro tem ISBN próprio e precisa de marca no título. |
| Capítulo em obra organizada por terceiro (ISBN, ≥50 p.) | Livros e capítulos | **Bibliográfica** (Doc. Área 2.2.1 "c", p. 28) | Sumário da coletânea no site da editora · Google Books (busca pelo nome do autor dentro do livro) · repositórios institucionais | Capítulo usa o **ISBN da obra coletiva**, não um ISBN próprio. Não lance o mesmo texto como capítulo *e* como artigo. |
| Livro **organizado**/coordenado (o titular é organizador) | Livros e capítulos | **(a confirmar)** — `classes-capes.md` só classifica o livro de **autoria integral** | mesmos catálogos de editora; a ficha catalográfica diz "org."/"coord." | Módulo é o mesmo do livro autoral, muda a **natureza** no formulário (organização ≠ autoria). Não conte a organização como se fosse autoria. |
| Obra didática / manual de apoio à formação | Livros e capítulos | **(a confirmar)** (Doc. Área 2.2.1 "i", p. 28 — define o veículo, não a classe) | catálogos de editora · portais de escolas judiciais que publicam manuais/cadernos · repositórios de tribunais | Se for cartilha institucional sem ISBN, provavelmente **não é livro** — avalie "Desenvolvimento de material didático ou instrucional". |
| Trabalho **completo** em anais de evento científico | Trabalhos publicados em anais de eventos | **Bibliográfica** (Doc. Área 2.2.1 "d", p. 28; Ficha 2.3.1 p. 9 e 2.4.2 p. 12) | site/anais do congresso (CONPEDI é o caso típico no Direito) · Even3 e Sympla (páginas de evento com link para anais) · repositório do promotor | Só o **trabalho completo** tem classe confirmada. Anais publicados ≠ palestra proferida: se não houve texto publicado, o lugar é "Apresentação de trabalho e palestra". |
| Resumo ou resumo expandido em anais | Trabalhos publicados em anais de eventos | **(a confirmar)** — a fonte classifica apenas o "trabalho completo" | idem acima | Marque a natureza correta no formulário; não deixe passar como completo para inflar a Camada 1. |
| Artigo em revista/boletim/jornal **profissional** | Artigos completos publicados em periódicos (se a revista é periódico com ISSN) · **ou** Texto em jornal ou revista (magazine) | **(a confirmar)** (Doc. Área 2.2.1 "g" e "h", p. 28; Ficha profissional 2.3.1 p. 21 agrupa sem separar) | site da revista profissional · Conjur, Jota, Migalhas, boletins de tribunais e de escolas judiciais · clipping do próprio tribunal | A escolha do módulo depende do **veículo ter ISSN e ser periódico**. Na dúvida, registre em `pendencias` em vez de chutar. |
| Prefácio, posfácio, apresentação de obra alheia | Prefácio, posfácio | **demais** | ficha catalográfica / sumário da obra (Google Books) · página do livro no site da editora | O POST deste módulo é **instável** (ver `atualizar-lattes/references/api-lattes.md` §8-A) — colete, mas espere fricção na gravação. |
| Tradução | Tradução | **demais** | catálogo da editora · ficha catalográfica | Não confunda com "Outra produção bibliográfica". |
| Texto de divulgação em jornal/revista de circulação geral | Texto em jornal ou revista (magazine) | **demais** | arquivos online de jornais · coluna/blog jurídico · clipping institucional | Coluna recorrente rende **um item por texto**, não um item por coluna. |

### Bloco B — produção técnica (segunda prioridade)

| Tipo de achado | Módulo Lattes (rótulo do menu) | Classe CAPES | Onde procurar na web | Armadilhas |
|---|---|---|---|---|
| PTT genérico com resultado tangível vinculado a projeto | Trabalhos técnicos · Produtos · Processos ou técnicas (conforme a natureza do produto) | **Técnica** (Doc. Área 2.2.1 "e" acadêmico e "f" profissional, p. 28) | portais de projetos institucionais (CNJ, ENFAM, tribunais) · relatórios de gestão publicados · páginas de programas/laboratórios | A classe **Técnica só se sustenta com o vínculo a projeto de pesquisa/extensão/inovação declarado na fonte**. Sem isso, é achado "demais". |
| Relatório técnico, parecer, nota técnica, laudo | Trabalhos técnicos | **(a confirmar)** — `classes-capes.md`: nenhuma fonte enumera subtipos de PTT no Direito | portal de transparência e atos do tribunal/CNJ · repositórios institucionais · páginas de grupos de trabalho e comissões | "Trabalhos técnicos" e "Relatório de pesquisa" são **dois módulos distintos** no menu — não os misture. |
| Relatório de pesquisa (produto de projeto de pesquisa) | Relatório de pesquisa | **(a confirmar)** (mesma linha de subtipos de PTT) | repositório do financiador/PPG · site do grupo de pesquisa · anexos de editais concluídos | Só quando houver relatório **documentado**; menção em notícia não basta. |
| Curso ministrado (capacitação, extensão, aperfeiçoamento) | Curso de curta duração ministrado | **(a confirmar)** (subtipos de PTT, incl. "curso de extensão", sem classe atribuída) | sites de **escolas judiciais** (ENFAM, EMARF/TRF2, ESMAFE, escolas estaduais) · portal de eventos do CNJ · Sympla/Even3 · YouTube institucional (aulas gravadas) | **Curso ministrado ≠ Formação complementar.** E curso replicado em várias escolas exige sufixo de edição no título (ver Armadilhas). |
| Material didático ou instrucional (apostila, videoaula, trilha) | Desenvolvimento de material didático ou instrucional | **(a confirmar)** (subtipos de PTT) | plataformas EAD de escolas judiciais · YouTube/canal institucional · repositórios de material aberto | Se o material virou livro com ISBN, o lugar é "Livros e capítulos". Um mesmo conteúdo não vai nos dois. |
| Software, sistema ou aplicação | Programa de Computador Registrado (com registro INPI) · Programa de computador sem registro | **(a confirmar)** (subtipos de PTT) | repositório público (GitHub) · página do sistema no tribunal · busca de registro no INPI | Dois rótulos distintos conforme o **status de registro** — escolha pelo que a fonte prova. |
| Editoração de obra ou revista; corpo editorial | Editoração | **(a confirmar)** (subtipos de PTT) | expediente da revista no OJS · ficha catalográfica de coletânea · página "Equipe editorial" | Ser parecerista/avaliador ad hoc **não é editoração**; é atividade de revisor (outro módulo). |
| Patente, marca, desenho industrial, cultivar, topografia de circuito | Patente · Marca registrada · Desenho industrial registrado · Cultivar registrada · Cultivar protegida · Topografia de circuito integrado registrada | **(a confirmar)** (subtipos de PTT) | busca no INPI (pePI) — mas **só o PDF oficial da RPI prova titularidade** | Praticamente inexistente na produção jurídica — não gaste varredura aqui sem indício. **Resumo de buscador atribui registro errado por adjacência de verbetes na RPI** (caso "IA-Venturas", 05/08/2026: era de outro titular) — sempre abra o PDF oficial antes de atribuir. A busca de marcas do pePI caía com erro de servidor em 08/2026; os cadernos de Marcas da RPI têm ~150 MB e são inviáveis de varrer — sem indício forte com número de processo, registre a limitação e siga. |

### Bloco C — CV completo (Camada 2)

| Tipo de achado | Módulo Lattes (rótulo do menu) | Classe CAPES | Onde procurar na web | Armadilhas |
|---|---|---|---|---|
| Palestra, conferência, aula magna, comunicação | Apresentação de trabalho e palestra | **demais** | sites de escolas judiciais e tribunais (notícias e programação) · **YouTube institucional** (transmissões e gravações) · Sympla/Even3 · redes institucionais do promotor · programação em PDF do congresso | **Palestra dada ≠ participação em evento.** Confira o **ano pela data da notícia** — páginas de eventos recorrentes induzem a erro de ano. |
| Participação em evento como ouvinte, debatedor ou membro de mesa | Participação em eventos, congressos, exposições, feiras e olimpíadas | **demais** | programação do evento · certificado com página pública · notícia que nomeia a mesa | Um mesmo evento pode gerar item **nos dois módulos** (palestra + participação) — isso **não é duplicata**. |
| Organização/coordenação de evento, congresso ou seminário | Organização de eventos, congressos, exposições, feiras e olimpíadas | **demais** | ficha técnica/comissão organizadora na página do evento · portaria de designação publicada · Sympla/Even3 ("realização") | Distinto de "Participação em eventos..." — organizar não é participar. Os rótulos são quase idênticos: leia até o fim. |
| Banca de mestrado, doutorado, qualificação, TCC | Participação em bancas de trabalhos de conclusão | **demais** | **atas e notícias de defesa dos PPGs** · repositório de teses/dissertações (a folha de aprovação lista a banca) · Oasisbr/BDTD · página institucional de bancas do próprio PPG, quando existir (algumas publicam a composição nominal de todas as bancas) | A folha de aprovação da dissertação é a fonte mais confiável — traz nomes, data e instituição. |
| Banca de concurso público, professor titular, livre-docência, avaliação de cursos | Participação em bancas de comissões julgadoras | **demais** | edital e atos de nomeação da banca (Diário Oficial) · página do concurso no tribunal/universidade | Módulo **diferente** do de bancas de conclusão. Concurso público nunca vai no módulo de TCC. |
| Orientação já concluída (mestrado, doutorado, TCC, especialização) | Orientações e supervisões concluídas | **demais** | repositório de teses/dissertações do PPG · BDTD/Oasisbr · currículo/agradecimentos do orientando | Concluída x em andamento são **módulos diferentes**; ao concluir, o item precisa migrar. |
| Orientação em andamento | Orientações e supervisões em andamento | **demais** | página de discentes/linhas do PPG · projetos aprovados em edital | Verifique se já defendeu antes de lançar como "em andamento". |
| Prêmio, título honorífico, comenda | Prêmios e títulos | **demais** | notícia da entidade concedente · Diário Oficial · página do prêmio | Homenagem de turma não é prêmio acadêmico — registre o que a fonte nomeia. |
| Cargo, função, vínculo institucional, docência regular | Atuação profissional | **demais** | página institucional do tribunal/escola/universidade · atos de designação | O formulário exige **resolução da instituição pelo dicionário do CNPq** — mais lento que os módulos de texto livre. |
| Membro de comissão, grupo de trabalho (GT) ou conselho institucional (ex.: GT do CNJ, comissão de concurso da magistratura, comitê/conselho de órgão público, conselho ou corpo editorial de revista) | **"Outras informações relevantes" (decisão do titular, 04/08/2026)** — ver Armadilhas para o histórico de tentativas descartadas | **demais** — nenhuma fonte de `classes-capes.md` trata o tipo | portarias e atos de designação (Diário Oficial/DJe) · páginas de grupos de trabalho e comissões do CNJ (`atos.cnj.jus.br`, portal de GTs) · expediente/"corpo editorial" de revistas jurídicas (OJS) · atos normativos do tribunal/escola que institui o colegiado | **Roteamento final, fixado em sessão real de 04/08/2026 depois de duas tentativas descartadas:** (1) **banca de concurso público, título/livre-docência, avaliação de cursos, ou jurado de prêmio** → segue indo em "Participação em bancas de comissões julgadoras" (linha já listada acima neste bloco) — isso não mudou; (2) **conselho ou corpo editorial de revista** → módulos próprios confirmados por DOM: "Membro de comitê de assessoramento", "Membro de corpo editorial", "Revisor de periódico", "Revisor de projeto de agência de fomento" (família `pkg_revisor`, ver `campos-por-modulo.md`); (3) **GT/comissão institucional de órgão do Judiciário ou correlato (CNJ, tribunal, escola judicial) com designação formal por portaria** → **"Outras informações relevantes"** (texto livre, único campo, ver `campos-por-modulo.md`), **não** "Atuação profissional" e **não** "Membro de comitê de assessoramento". Foram tentados os dois antes de chegar a esta regra: "Atuação profissional" como atividade de conselho/comissão dentro do vínculo institucional **foi gravado, funcionou, mas o titular decidiu depois que não é o lugar certo** e mandou excluir (GT-IA/TRF5 excluído do vínculo JFCE em 04/08/2026); "Membro de comitê de assessoramento" foi **descartado sem chegar a gravar** porque seu dicionário de instituição é **exclusivo de agência de fomento à pesquisa** (CNPq, CAPES, FAPs) — CNJ/tribunal não consta e não há busca por texto, só cadastro de agência nova na base compartilhada (não fazer). **Produtos de GT publicados (relatório, guia, protocolo) → módulo "Trabalhos técnicos" (é o que pontua como PTT na CAPES, ver Bloco B)**, não a participação em si — lançar quando houver referência verificável do produto (ex.: relatório do GT-CNJ, pendente de confirmação em 04/08/2026). Sem vínculo formal documentado (nenhuma portaria/ato localizado, só menção difusa), não force nenhum módulo: registre em "Outras informações relevantes" mesmo assim (é texto livre, sem risco de poluir base compartilhada) ou descarte com motivo. |
| Curso que o titular **fez** (extensão, MBA, curta duração) | Formação complementar | **demais** | certificado com página verificável · plataforma do provedor | **Espelho da armadilha do curso ministrado** — aqui é quem *fez*. Também exige dicionário de instituição. |
| Titulação acadêmica (graduação a doutorado) | Formação acadêmica/titulação | **demais** | repositório da tese/dissertação · página do PPG | Pós-doutorado e livre-docência têm **rótulo de menu próprio**: "Pós-doutorado e/ou livre-docência". |
| Projeto de pesquisa, ensino, extensão ou desenvolvimento tecnológico | Projetos de pesquisa · Projeto de ensino · Projeto de extensão · Projeto de desenvolvimento tecnológico · Outros tipos de projetos | **demais** | editais e resultados de fomento · página do grupo de pesquisa (Diretório CNPq) · portarias de instituição de grupo de trabalho | Estes rótulos **não têm elemento correspondente no XSD examinado** ("(a confirmar)", `esquema-oficial.md` §7). Há ainda um rótulo quase homônimo, "Outros projetos", no painel Inovação. |
| Entrevista, mesa-redonda, participação em programa de mídia | Entrevistas, mesas redondas, programas e comentários na mídia | **demais** | arquivo de notícias e vídeos do veículo · YouTube do tribunal/emissora · podcasts institucionais | Rótulo bem mais amplo que o nome do elemento XSD (`PROGRAMA-DE-RADIO-OU-TV`) — cabe entrevista escrita. |
| Blog, canal, newsletter, perfil de divulgação jurídica | Redes sociais, websites e blogs | **demais** | o próprio domínio/canal · Internet Archive para provar período de atividade | Registre o **veículo**, não cada post; os posts individuais, quando relevantes, vão para "Texto em jornal ou revista (magazine)". |
| Produção residual sem enquadramento nos módulos acima | Demais trabalhos · Outra produção bibliográfica · Outra produção técnica | **demais** | — (só se a fonte não sustentar módulo específico) | Use como **último recurso**: o que cai aqui fica invisível para leitura da CAPES. |
| Produção artística/cultural e categorias exóticas: artes cênicas, artes visuais, música, partitura, maquete, cartas e mapas, manutenção de obra artística | Artes cênicas · Artes visuais · Música · Outra produção artística/cultural · Partitura musical · Maquete · Cartas, mapas ou similares · Manutenção de obra artística | **demais** | não varrer por padrão — só se o titular indicar | Linha residual honesta: irrelevante para produção jurídica. Sete subtipos artísticos do XSD **não têm item de menu próprio** ("(a confirmar)", `esquema-oficial.md` §4). |

**Fora de escopo desta skill** (constam do menu, mas não são produção a descobrir na web):
"Identificação", "Endereço", "Idiomas", "Áreas de atuação", "Outras informações relevantes",
"Licença Maternidade, Paternidade e Adoção", os cinco rótulos de "Citações no
[WoS/SciELO/SCOPUS/Google Scholar/outra base]" (métricas externas) e os dois mecanismos de
importação ("Assistente de importação", "Importação de produção").

---

## Camada 1 — o que a CAPES pontua (varrer primeiro)

Ordem de esforço: **bibliográfica antes de técnica**; dentro da bibliográfica, **artigo com
DOI antes de tudo** (é o único módulo em que a fonte preenche o formulário sozinha).

**A régua literal do doutorado profissional** — Documento Orientador APCN Direito 2023,
item 4.1.6, p. 14 (repetido no Anexo II, p. 30):

> "A produção indicada nas fichas das propostas de Doutorado Profissional deve ter, no
> mínimo: a) 2 (duas) produções bibliográficas, devidamente justificada a sua aderência à
> Área de Concentração, Linha de Pesquisa e Projeto de atuação do vínculo docente na
> proposta para todos os docentes permanentes; b) 1 (uma) produção técnica, devidamente
> justificada a sua aderência à Área de Concentração, Linha de Atuação e Projeto de
> Pesquisa do vínculo docente na proposta de todos os docentes permanentes."

**Janela temporal** (item 4.1, p. 13, e legenda do Anexo II, p. 30): produção dos **cinco
anos anteriores ao ano da proposta** ("ano da proposta - 1 ano até -5 anos"). Daí a régua
sintética **2 bibliográficas + 1 técnica / 5 anos**. Use isso para definir `janela` no
`lote.json`.

Réguas das demais modalidades, para comparação (mesmo item 4.1, p. 14): Mestrado Acadêmico =
2 bibliográficas; Doutorado Acadêmico = 3 bibliográficas; Mestrado Profissional = 1
bibliográfica + 1 técnica (mín. 80% dos permanentes).

**Ordem operacional da varredura:**

1. **Artigos em periódicos** — Crossref/DOI, depois Google Scholar, depois OJS revista a revista.
2. **Livros e capítulos** — catálogos de editora e ISBN.
3. **Trabalhos completos em anais** — anais do congresso.
4. **Produção técnica com vínculo a projeto declarado** — relatórios, produtos, processos.
5. **Candidatos a PTT sem classe confirmada** — cursos ministrados, material didático,
   pareceres, software: colete e marque `pendencias`, porque `classes-capes.md` registra que
   **nenhuma fonte CAPES coletada enumera os subtipos de PTT no Direito**.

Regra de destaque quantitativo por porte (Ficha profissional, item 3.3.1, p. 27): 4 produções
para programas pequenos (2 técnicas + 2 bibliográficas); 7 para médios (≥3+3); 10 para
grandes (5+5). Serve para calibrar quando parar de varrer.

---

## Camada 2 — CV completo

Depois de fechar a Camada 1, varra o que compõe o currículo mas **não entra na régua**:
palestras, participação e organização de eventos, bancas (as duas espécies), orientações
(concluídas e em andamento), prêmios, atuação profissional, formação complementar, projetos,
mídia e divulgação.

Dois motivos para não pular esta camada: (a) a ficha CAPES lê **formação, inserção e
atividade docente** para além da contagem de produção; (b) palestras e cursos em escolas
judiciais são exatamente onde a produção do magistrado-professor é mais volumosa e mais
subnotificada — e é a camada com maior taxa de achado por hora de varredura.

Prioridade dentro da Camada 2: **Apresentação de trabalho e palestra** primeiro (maior
volume, fonte fácil: notícias de escolas judiciais e YouTube institucional), depois bancas e
orientações (fonte muito confiável: folha de aprovação e repositório de teses), depois o
resto.

---

## Armadilhas de classificação

Todas verificadas em sessão real e documentadas em
`atualizar-lattes/references/campos-por-modulo.md` — **consulte lá os detalhes de gravação**;
aqui fica só o que decide o enquadramento.

- **Curso ministrado ≠ Formação complementar** (quem deu × quem fez). "Curso de curta
  duração ministrado" é o que o titular *deu*; "Formação complementar" é o que ele *fez*.
  Errar aqui inverte o sentido do currículo.
- **Palestra dada ≠ Participação em evento.** Palestra proferida vai em "Apresentação de
  trabalho e palestra"; ouvinte/debatedor/membro de mesa vai em "Participação em eventos,
  congressos, exposições, feiras e olimpíadas". O mesmo evento pode render item nos dois —
  **não marque como duplicata**.
- **Organização de evento ≠ Participação em evento.** Rótulos quase idênticos no menu
  ("Organização de eventos, congressos, exposições, feiras e olimpíadas" x "Participação em
  eventos, congressos, exposições, feiras e olimpíadas"); só a primeira palavra distingue.
- **Autoria de livro ≠ organização de obra.** Mesmo módulo ("Livros e capítulos"), naturezas
  diferentes no formulário. Só a autoria integral tem classe bibliográfica confirmada.
- **Curso replicado em várias escolas** gera linhas de título idêntico na lista, o que
  parece inflado e ao mesmo tempo esconde a capilaridade. Acrescente ao título um **sufixo de
  edição correspondente ao evento real** (a instituição promotora) — convenção detalhada em
  `campos-por-modulo.md` → "Curso de curta duração ministrado". É desambiguação, não invenção.
- **Coautoria vinda do DOI é intocável.** Em artigos, o campo de autores **aparece vazio no
  DOM** mas está preenchido na widget; escrever nele apaga os coautores em silêncio. Ver o
  aviso em `campos-por-modulo.md` (custou a exclusão e recriação de um registro em 03/08/2026).
  Consequência para a varredura: **traga sempre o DOI** e nunca monte lista de autores à mão
  quando ele existir.
- **Livro e artigo exigem identificador** (ISBN ou DOI) só para *abrir* o formulário. Achado
  de livro sem ISBN localizado é achado incompleto — registre em `pendencias`.
- **Trabalhos técnicos ≠ Relatório de pesquisa**: são dois rótulos de menu próprios e
  distintos. O mesmo vale para "Programa de Computador Registrado" x "Programa de computador
  sem registro" (o que distingue é o registro no INPI).
- **"Inovação" e "Educação e Popularização de C&T" não são módulos** — são vitrines do
  mega-menu que reagrupam módulos já existentes; "Educação e Popularização de C&T" é, na
  prática, um **atributo de marcação** (`F_STA_DIVULGACAO_CIENTIFICA`), não um destino de
  lançamento (`esquema-oficial.md` §6). Nunca escreva esses nomes no campo `modulo` do
  `lote.json`.
- **Ano pela data da notícia, não pela página do evento.** Páginas de eventos recorrentes de
  escolas judiciais mantêm URL estável e induzem a erro de ano — confirme pela data de
  publicação da notícia.
- **Tabela extraída como texto não prova vínculo.** Portais de transparência (visto no CNMP
  em 05/08/2026) desalinham colunas na extração de texto: o nome do titular pode aparecer ao
  lado do GT/comissão errado. **Nunca atribua participação por proximidade na tabela** —
  confirme no PDF do ato de designação. Regra irmã: **snippet de buscador não é fonte** — a
  adjacência de verbetes (RPI/INPI, diários oficiais) produz atribuições falsas; a fonte é o
  documento oficial aberto e lido.
- **Item sem `fonte.url` verificável não existe**: vai para `descartados`, com motivo (ver
  `contrato-lote.md`). Preferir poucos achados corretos a muitos inventados.
- **Classe "(a confirmar)" não vira Bibliográfica nem Técnica por conveniência.**
  `classes-capes.md` é explícito: nada foi inferido além do que os documentos afirmam. Se a
  classe importa para a decisão do titular, sinalize a incerteza em vez de mascará-la.
