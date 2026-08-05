---
name: varrer-producao-academica
description: Varre a web em busca da produção acadêmica e técnica de um professor (artigos, livros, cursos, palestras, bancas) ainda não registrada no Currículo Lattes, e entrega dossiê legível + lote.json gravável pela skill atualizar-lattes. NÃO grava nada. Use quando o usuário pedir para descobrir/levantar/varrer a produção de um professor, montar dossiê de produção docente, verificar a produção CAPES dos docentes de um programa de pós-graduação, ou quando a atualizar-lattes precisar do modo varredura. Funciona para qualquer professor via CV público (Chrome MCP), sem sessão autenticada.
---

# Varrer produção acadêmica

## O que esta skill é e não é

Esta skill **descobre e documenta**. Ela pesquisa a web atrás de produção do professor
que ainda não está no Lattes, confronta com o que já existe, e entrega dois produtos:
um dossiê legível e um lote estruturado. Ela **não grava nada** no Lattes — quem grava é
a skill `atualizar-lattes`, e só com sessão autenticada do próprio titular. Essa fronteira
é dura por dois motivos: gravar exige sessão do titular (que esta skill não tem e não
precisa ter), e descoberta e gravação são decisões distintas — descobrir não é autorizar.

Isso é o que permite rodar esta skill para **qualquer professor**, não só quem tem sessão
aberta no CNPq: o inventário vem do CV público, não do CV autenticado.

## Entradas

- **Nome do professor** + variações de citação (ex.: forma como assina artigos —
  "SILVA, M. E." além de "Maria Exemplo da Silva"). Pesquise por todas.
- **ID Lattes** (opcional) — acelera achar o CV público certo; sem ele, busque pelo nome.
- **Janela temporal** — default **5 anos** (a régua do doutorado profissional é 2
  bibliográficas + 1 técnica nos últimos 5 anos; ver `references/taxonomia-lattes.md`,
  seção "Camada 1"). Ajustável pelo usuário.
- **Pasta de destino** — default: `output/lattes/<professor>/` no diretório de
  trabalho atual (crie se não existir).

## Etapa 1 — Inventário

Antes de propor qualquer achado, é preciso saber o que já está registrado — sem isso,
todo achado novo é candidato a duplicata. Abra o **CV público** em
`buscatextual.cnpq.br` via **Chrome MCP** (o Chrome real passa; `WebFetch` e `jina` são
**bloqueados** por esse site). Pode aparecer **captcha**: peça ao usuário que o resolva,
não tente contornar.

Se o professor fornecer **XML ou PDF do próprio Lattes**, essa é a fonte preferencial
para o inventário — mais completa e mais rápida que ler o CV público na tela.

**CV grande estoura o `get_page_text`** (limite ~50 KB; um CV cheio passa disso — visto em
sessão real de 05/08/2026 com CV de 58 KB). Sintoma: o texto corta no meio de um módulo do
fim da página (Eventos, Orientações). Fatiar via `javascript_tool` também não resolve — o
retorno da ferramenta é curto porque a URL com `tokenCaptchar` gigante consome o espaço de
saída. O truque que funciona: salvar o texto já capturado, e então substituir o corpo da
página pelo rabo que faltou (`const t=document.body.innerText; document.body.innerText=
t.slice(<posição do corte>)`) e chamar `get_page_text` de novo — a página fica destruída,
mas ela já foi lida; feche a aba em seguida. Confira sempre que o rodapé "Página gerada
pelo Sistema Currículo Lattes em ..." apareceu: é a prova de que o CV foi lido até o fim.

Extraia, por módulo, título + ano dos itens já lançados. Registre também a **data da
última atualização do CV** — ela é uma **heurística** para calibrar a janela (assume que
tudo anterior já foi lançado), não uma regra: um módulo inteiro vazio ou um hiato de anos
é indício de que a heurística falha ali, e vale ampliar a janela para esse módulo.

## Etapa 2 — Varredura em camadas

Siga `references/taxonomia-lattes.md`: ela mapeia tipo de achado → módulo do Lattes →
classe CAPES → onde procurar na web → armadilhas de classificação.

**Camada 1 antes da Camada 2.** Camada 1 é o que pontua na régua CAPES (bibliográfica
antes de técnica; dentro da bibliográfica, artigo com DOI primeiro — é o único módulo em
que a fonte preenche o formulário sozinha). Camada 2 é o resto do currículo (palestras,
bancas, eventos, orientações) — não pontua a régua, mas compõe a leitura de formação e
atividade docente da ficha CAPES, e costuma ser a camada mais subnotificada.

A varredura é **paralelizável por subagentes, um por fonte ou por camada** (ex.: um
subagente para Crossref/Google Scholar, outro para catálogos de editora, outro para
sites de escolas judiciais e YouTube institucional). Cada subagente recebe a regra de
**fonte-por-item** ("A regra que não se negocia", abaixo) e deve sinalizar incerteza em
vez de mascará-la — nunca inventar um campo para completar um achado.

**O prompt de cada subagente deve embutir o formato de saída com os nomes reais de
formulário** do(s) módulo(s) da sua fatia (`f_titulo`, `f_ano`, `F_COD_PROD`...), copiados
de `atualizar-lattes/references/campos-por-modulo.md` — senão os parciais voltam com campos
descritivos livres (`titulo`/`ano`/`detalhe`) e o `lote.json` sai fora do contrato, empurrando
o retrabalho de mapeamento para a hora da gravação (aconteceu no smoke test de 05/08/2026;
o desvio teve de ser documentado em `nota_formato` no próprio lote). Não passe o arquivo
inteiro ao subagente: extraia só o bloco de campos dos módulos que ele cobre.

## Etapa 3 — Anti-duplicata

Todo achado da Etapa 2 é confrontado com o inventário da Etapa 1 antes de entrar na
proposta. Título e ano parecidos não bastam para descartar — o mesmo evento pode gerar
itens legítimos em módulos diferentes (ex.: palestra dada e participação em evento não
são a mesma coisa, mesmo evento). Por isso: **suspeita de duplicata é marcada
(`duplicata_suspeita: true`), nunca descartada em silêncio.** A decisão fica com o
titular, que conhece o próprio currículo melhor do que qualquer varredura.

## Etapa 4 — Produtos

Gere, na pasta de destino, os dois arquivos definidos em `references/contrato-lote.md`:

- **`dossie.md`** — legível, cabeçalho de coleta (fontes + data), itens agrupados por
  módulo Lattes na ordem Camada 1 → Camada 2, tabela com coluna Fonte, bloco final
  "Incertezas e descartes", e rodapé apontando para a `atualizar-lattes` como próximo
  passo de gravação. **Varredura que voltou vazia é resultado, não ausência de resultado:**
  registre no dossiê os módulos varridos sem achado (com as fontes consultadas e a data) —
  é o que impede re-varredura futura do mesmo terreno e distingue "não há" de "não
  procurei" (regra firmada no smoke test de 05/08/2026: prêmios, formação complementar e
  corpo editorial voltaram vazios e foram documentados).
- **`lote.json`** — estruturado no vocabulário dos formulários do Lattes (`modulo` =
  rótulo do menu, `campos` = nomes reais do formulário), cada item com `fonte.url` +
  `fonte.acesso` e `confianca`. É o contrato de entrada do Passo 3 da `atualizar-lattes`
  — ela lê este arquivo direto, sem retrabalho de formato.

## A regra que não se negocia

Todo item proposto carrega **URL da fonte e data de acesso**. Item sem fonte verificável
é descartado, não "marcado como provável". O Lattes é declaração formal a órgão público —
um dado inventado ali é problema real, não ruído de dados. Se a fonte confirma o evento
mas não a data exata, proponha o item com o campo em branco e sinalize; não chute.

## Arquivos desta skill

- `references/taxonomia-lattes.md` — leia **antes de classificar qualquer achado**: é o
  mapa completo tipo de achado → módulo Lattes → classe CAPES → onde procurar → armadilhas,
  mais as réguas de Camada 1 (o que pontua) e Camada 2 (CV completo). Consulte também para
  decidir a `janela` do `lote.json` e para calibrar quando parar de varrer (regras de
  destaque quantitativo por porte de programa).
- `references/contrato-lote.md` — leia **antes de escrever os produtos** da Etapa 4: o
  schema exato de `lote.json` (campos, regras de `confianca` e `duplicata_suspeita`,
  tratamento de itens sem fonte) e a estrutura esperada de `dossie.md`.
