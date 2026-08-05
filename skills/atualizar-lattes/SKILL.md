---
name: atualizar-lattes
description: Atualiza o Currículo Lattes do titular (quem instalou o plugin) no site do CNPq (wwws.cnpq.br/cvlattesweb) via Chrome MCP. Dois modos - varredura (delegada à skill varrer-producao-academica, que pesquisa a web e devolve o lote) ou pontual (o usuário dita o que incluir). Use SEMPRE que o contexto for o currículo acadêmico do titular - vale para toda a lista a seguir, mesmo sem a palavra Lattes - com menções a Lattes, currículo Lattes, CNPq, plataforma Lattes, "atualizar meu currículo", "botar no Lattes", "registrar essa palestra", "lançar esses cursos", "meu CV está desatualizado", ou pedido para varrer o que o titular andou fazendo. Requer Chrome MCP ativo.
---

# Atualizar o Currículo Lattes

O Lattes é um sistema Oracle legado de 2011: sem API, sem importação em lote útil, tudo é
formulário HTML dentro de iframes aninhados. Automatizá-lo é viável, mas o custo real não
está na mecânica de gravação — está em **descobrir o que falta sem inventar nada e sem
duplicar o que já existe**. Este documento organiza o trabalho em torno desses dois riscos.

O contrato completo da aplicação (autenticação, mapa de packages, campos de cada módulo,
códigos das tabelas) está em `references/api-lattes.md`. Leia esse arquivo antes de tocar
no navegador — sem ele você vai tropeçar nas pegadinhas do sistema (deep link que queima a
sessão, `f_cod` sobrecarregado, charset windows-1252).

## Os dois modos

O usuário chega de uma de duas maneiras. Identifique qual antes de agir.

**Modo varredura** — "vê o que eu andei fazendo e põe no Lattes", "meu currículo está
parado desde 2024". Você pesquisa a web, cruza com o que já está registrado e propõe um
lote. É o modo caro e o que exige mais rigor de fonte.

**Modo pontual** — "adiciona a palestra que dei no TRF5 em março", "lança esses três
cursos aqui". O usuário já sabe o que quer. Seu trabalho é mapear ao módulo certo,
completar os campos que faltam e gravar.

Os dois convergem no mesmo funil: **inventário → proposta → confirmação em lote → gravação
→ publicação**. A diferença está só em como o lote nasce.

## Passo 0 — Garantir a sessão

Abra `https://wwws.cnpq.br/cvlattesweb/PKG_MENU.menu` numa aba nova. Menu do CV
carregado = sessão ativa, siga adiante. Voltou ao portal `lattes.cnpq.br` (é o que
acontece sem sessão): se houver `~/.claude/lattes.env` preenchido (ou, em
desenvolvimento, um `.env` na raiz da skill), faça o **login automático** conforme `references/api-lattes.md` §2-A — entrada direta pela URL do
Keycloak (nunca pelo portal, que dispara um alert que congela a extensão), domínio
conferido antes de digitar, senha fora de qualquer saída, captcha/2FA devolvidos ao
titular. Sem `.env`, peça ao titular que logue na aba e avise quando terminar.

## Passo 1 — Inventário do que já existe (obrigatório nos dois modos)

Duplicar um item no Lattes é pior que não incluí-lo: gera retrabalho manual de exclusão e
polui o CV que a CAPES vai ler. Antes de propor qualquer coisa, leia o que já está lá.

Abra o CV e percorra as listas dos módulos relevantes (`references/api-lattes.md` traz o
mapa). Para cada módulo, extraia título + ano dos itens existentes. O helper
`scripts/lattes-driver.js` tem `LT.listar()` para isso.

No modo pontual você ainda precisa disso — o usuário frequentemente pede para incluir algo
que ele já incluiu meses atrás e esqueceu.

Registre também a **data da última publicação** do CV (aparece no topo do menu). Ela define
a janela default da varredura — mas é heurística, não regra: ela assume que tudo anterior já
foi lançado, e o CV pode estar desatualizado justamente por itens antigos nunca registrados.
Ofereça ao usuário varrer além da janela quando houver indício disso (ex.: módulo inteiro
vazio, hiato de anos).

## Passo 2 — De onde vêm os itens

### No modo pontual

Do usuário. Anote o que ele deu e identifique o que falta para o formulário ficar completo
(ver `references/campos-por-modulo.md`). Pergunte só o que você não consegue descobrir
sozinho — ano, cidade e nome do evento normalmente estão a uma busca de distância.

### No modo varredura

Delegue à skill `varrer-producao-academica` (Skill tool) — é ela que sabe varrer a web,
montar o inventário pelo CV público e classificar cada achado pela taxonomia
CAPES-primeiro. Ela devolve um `lote.json` (contrato em
`varrer-producao-academica/references/contrato-lote.md`) que entra direto no Passo 3:
os `itens` viram a tabela de proposta, `duplicata_suspeita` e `pendencias` viram o bloco
de incertezas. A regra de fonte é a mesma nas duas skills — item sem URL não chega aqui.

**A regra que não se negocia:** todo item proposto carrega **URL da fonte e data de acesso**.
Item sem fonte verificável é descartado, não "marcado como provável". O Lattes é declaração
formal a órgão público — um dado inventado ali é problema real, não ruído de dados. Se a
fonte confirma o evento mas não a data exata, proponha o item com o campo em branco e
sinalize; não chute.

## Passo 3 — Montar o lote e confirmar

Apresente ao usuário uma tabela única com tudo que você propõe gravar, agrupada por módulo:

```
### Palestras (PRC_TEC_APRES) — 6 itens

| # | Título | Evento | Ano | Cidade | Natureza | Fonte |
|---|--------|--------|-----|--------|----------|-------|
| 1 | ...    | ...    | ... | ...    | 2J2      | url   |
```

Marque explicitamente os itens **incertos** (campo faltando, fonte fraca, possível
duplicata do inventário) e separe-os num bloco "não vou gravar sem sua confirmação". É
melhor entregar 12 itens sólidos e 3 dúvidas honestas do que 15 itens uniformemente
plausíveis.

Espere o aval do usuário. Ele aprova o lote inteiro de uma vez — **não confirme item a
item**, isso inviabiliza volume. Depois de aprovado, grave em sequência sem voltar a
perguntar.

## Passo 4 — Gravar

A mecânica está em `references/api-lattes.md` (seção "Dirigindo a interface") e os helpers
em `scripts/lattes-driver.js`. O essencial:

- Navegue **clicando o link do menu** (`LT.abrir('<rótulo>')`), não montando a URL. Vários
  módulos exigem parâmetros além do ID Lattes e uma URL incompleta trava o modal num
  spinner eterno. Abrir a URL direto na barra de endereço é pior ainda: **derruba a sessão
  e emite outro token**.
- Formulário e lista são iframes de mesma origem: `modalCV1` = lista, `modalCV2` = formulário.
- Preencher `<select>` e radio exige disparar evento `change`; o sistema tem handlers que
  dependem disso. Os helpers já fazem.
- Grave um item, confirme que ele apareceu na lista, só então parta para o próximo. Sistema
  legado do governo — vá devagar, sem paralelismo. **Nenhum clique prova gravação**: a
  validação do servidor recusa em silêncio, numa caixa dentro da página.
- **Como submeter depende de quem preencheu os autores.** Se a widget da aba Autores está
  preenchida (veio do DOI, ou a pessoa incluiu), **clique em Salvar normalmente** — a
  validação de tela lê a widget e passa. Se você preencheu o hidden `f_autores_l` à mão,
  o Salvar recusa: aí chame `enviar()` no frame do formulário. Detalhes e a armadilha em
  `references/campos-por-modulo.md`.
- **Cale os diálogos antes de qualquer clique.** `alert`/`confirm` nativos congelam a
  extensão inteira e só um humano destrava. `LT` já intercepta; se escrever JS próprio,
  faça o mesmo — é a diferença entre travar e diagnosticar.
- **Artigo com DOI é automático, autores inclusive.** O DOI puxa tudo do Crossref — título,
  periódico, ISSN, volume, páginas **e a lista completa de autores na ordem da citação**.
  Não monte `f_autores_l`: escrever nele **apaga os coautores**. Confira a aba Autores e
  clique em Salvar. Sempre pergunte pelo DOI antes de coletar campos à mão.
- **Antes de escrever em `f_autores_l`, olhe a aba Autores.** O campo aparece vazio no DOM
  mesmo quando há autores — ele só é serializado no envio. Vazio no DOM não significa vazio
  de verdade.
- **Livro exige ISBN** só para abrir o formulário, e o ISBN não pré-preenche nada.

Se um item falhar (validação recusada, campo obrigatório oculto), **não force**: registre a
falha, siga para o próximo e reporte no fim. Não invente valores para satisfazer o validador.

**Lote com muitos itens** (veio de `lote.json` da varredura): siga o protocolo de
`references/executor-de-lote.md` — arquivo de estado `lote-execucao.json` atualizado a
cada item (é o que torna a execução retomável sem duplicata), ordem simples → DOI →
ISBN → dicionário, e `LT.executar(item)` para os módulos simples.

**Um item por chamada de `javascript_tool`.** Cada gravação leva ~25s; duas ou mais estouram
o limite da chamada — e aí vem a armadilha real: **o timeout não interrompe o script**. Ele
segue rodando em segundo plano e gravando. Se você reconferir a lista logo depois, verá um
estado desatualizado, concluirá que nada entrou e vai regravar — criando duplicata. Já
aconteceu. Diante de um timeout, **espere e reconfira antes de repetir qualquer coisa**.

### Quando algo não grava, o diagnóstico tem ordem

Aprendido caro: seis tentativas de gravação falharam por três causas empilhadas, e cada uma
escondia a seguinte. Siga esta ordem antes de concluir que o dado está errado.

1. **Clicou no elemento certo?** "Salvar" aparece em `<div>` e `<span>` inertes, e num
   `<a>` que é o botão real. Buscar em todos os frames pega o Salvar do upload de foto.
2. **Algum diálogo abriu?** Se a extensão congelou, foi `alert`. Cale os diálogos e releia.
3. **O servidor recusou?** A validação vem numa caixa "Atenção" dentro da página, não como
   erro HTTP. Leia o texto: ele diz exatamente o que falta.
4. **É instabilidade do CNPq?** Ver `references/api-lattes.md` §8-A.

E **confira sempre na lista** que o item entrou. Nem clique nem ausência de erro provam
gravação.

### O erro pior que não gravar: gravar destruindo

Item na lista com o título certo **não significa registro correto**. O servidor aceita
gravações parcialmente inválidas e **descarta em silêncio** o que não consegue resolver —
sem erro, sem aviso. Foi o que aconteceu com um artigo de três autores que virou um artigo
de autor único, e só apareceu quando abri a aba Autores para olhar.

A regra que vale para qualquer campo de lista (`f_autores_l`, `f_plv_l`, `f_area_l`):

- **Antes de escrever, verifique se já há conteúdo** — o hidden vem vazio no DOM mesmo
  quando a widget está cheia, porque só é serializado no envio.
- **Depois de gravar, confira o conteúdo**, não só a presença na lista. Contar linhas
  detecta duplicata; só abrir o registro detecta mutilação.

Quando a fonte já entregou o dado pronto (DOI, ISBN), **preservar vale mais que preencher**.

## Passo 5 — Publicar (manual, pelo titular)

Editar não publica. O CV público só muda depois de "Enviar" (`pkg_publicar.mostrar_cv`).
Isso é o que a CAPES e qualquer consulta externa enxergam.

**Esta etapa não é automatizável** — verificado em sessão real: o modal de publicação abre
e gira para sempre sem carregar (ver `references/api-lattes.md` §8-A), e reclicar às cegas
numa rotina de publicação arrisca versão pública parcial. Além disso, publicar é uma
decisão distinta de gravar ("registre isso" ≠ "torne isso público agora"). Portanto: ao
fim das gravações, **peça ao titular que clique ele mesmo em "Enviar currículo"** e confirme
quando a publicação concluir. Não tente dirigir essa rotina pela automação.

## Passo 6 — Relatório final

Feche com o que foi gravado, o que falhou e por quê, o que ficou pendente de informação, e
se o CV foi publicado ou não. Se houver itens que você encontrou mas descartou por falta de
fonte, liste-os — o usuário pode ter como confirmá-los.

## Testando a skill sem gravar (dry-run)

Para verificar regressões da automação sem tocar no currículo real, use o caminho que para
antes do envio: `LT.abrir(rótulo)` → `LT.incluir()` → `LT.preencher({...})` → `LT.previa()`
→ `LT.fechar()`. Nada é gravado enquanto `enviar()`/`LT.salvar()` não for chamado — o
formulário fechado sem chamar `enviar()` não deixa rastro. É o único jeito seguro de
testar: qualquer eval automatizado que chegue ao submit cria registro de verdade num
sistema do governo.

## Arquivos desta skill

- `~/.claude/lattes.env` (criar a partir de `.env.example` desta skill) — credenciais
  gov.br e identidade do titular para o login automático do Passo 0. Nunca versionado;
  lido só no momento do login.
- `references/api-lattes.md` — arquitetura, autenticação, mapa de packages, pegadinhas do
  sistema e como dirigir a interface. **Leia antes de abrir o navegador.**
- `references/executor-de-lote.md` — protocolo para gravar um `lote.json` inteiro:
  estado retomável, ordem de execução, tratamento de timeout e relatório.
- `references/campos-por-modulo.md` — os campos de cada formulário e as tabelas de códigos
  (natureza da apresentação, meio de divulgação, etc.). Consulte ao montar um payload.
- `scripts/lattes-driver.js` — helpers para injetar via `javascript_tool`: navegar entre
  módulos, listar itens existentes, preencher e salvar.
