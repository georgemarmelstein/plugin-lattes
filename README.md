# Plugin Lattes — seu Currículo Lattes em dia, com auditoria e sem digitação

Este plugin dá ao **Claude Code** duas capacidades que trabalham juntas:

1. **Varrer** a web atrás da sua produção acadêmica e técnica ainda não registrada no
   Lattes — artigos, livros, palestras, cursos ministrados, bancas, orientações — e
   montar um dossiê em que **cada item tem fonte verificável (URL + data de acesso)**.
   O que não tem fonte é descartado, nunca "chutado".
2. **Gravar** no seu Currículo Lattes, no site oficial do CNPq, os itens que **você
   aprovar** — usando o seu próprio Chrome, com a sua sessão. Artigos com DOI são
   preenchidos automaticamente (título, periódico, coautores, tudo).

A publicação do currículo (botão "Enviar currículo") **continua sendo sua**: o plugin
grava os itens como rascunho no seu CV e pede que você mesmo publique ao final.

## Pré-requisitos

| O que | Para quê |
|---|---|
| [Claude Code](https://claude.com/claude-code) (terminal ou app) | é onde o plugin roda |
| Google Chrome + extensão **Claude in Chrome** conectada | é por onde o Claude navega no site do CNPq |
| Conta **gov.br** (CPF e senha) | login no Currículo Lattes — ou, se preferir não informar a senha, você mesmo faz o login quando o Claude pedir |

Nenhuma instalação adicional (Python, Node etc.) é necessária.

## Instalação

No Claude Code, digite:

```
/plugin marketplace add georgemarmelstein/plugin-lattes
/plugin install lattes@lattes
```

Reinicie a sessão do Claude Code após instalar.

Para receber versões novas depois:

```
/plugin marketplace update lattes
```

## Configuração (opcional, para login automático)

Se quiser que o Claude faça o login no CNPq sozinho:

1. Copie o arquivo `skills/atualizar-lattes/.env.example` deste repositório para a pasta
   `~/.claude/` do seu computador (no Windows: `C:\Users\<você>\.claude\`) com o nome
   **`lattes.env`**.
2. Preencha os quatro campos: CPF e senha do gov.br, seu nome completo e o seu "nome em
   citações bibliográficas" (como aparece no Lattes).

**Onde ficam meus dados?** O arquivo fica só no seu computador e nunca é versionado nem
enviado a ninguém. A senha é lida apenas no momento do login e digitada exclusivamente na
página oficial `sso.acesso.gov.br` — o plugin confere o endereço antes de digitar
qualquer coisa. A tela do gov.br de "compartilhamento de dados pessoais" aparece a cada
login (comportamento do CNPq, não do plugin); se sua conta tiver verificação em duas
etapas, o código será sempre digitado por você.

Sem o `lattes.env`, tudo funciona igual — o Claude apenas pede que você faça o login na
aba aberta antes de continuar.

## Como usar

Fale com o Claude Code em linguagem natural. Exemplos:

- **"Varre minha produção acadêmica desde 2021 e me mostra o que falta no meu Lattes"**
  → modo varredura: inventário do seu CV público + busca na web + dossiê com fontes.
- **"Atualiza meu Lattes com o que você encontrou"** ou **"meu currículo está parado
  desde 2023"** → varre e propõe o lote para gravação.
- **"Registra no Lattes a palestra que dei no congresso X em março"** → modo pontual:
  você dita, o Claude completa os campos que faltam (pesquisando o evento) e grava.
- **"Lança esse artigo: DOI 10.xxxx/yyyy"** → caminho mais rápido do sistema: o DOI
  preenche o formulário inteiro, coautores incluídos.

O fluxo é sempre o mesmo, e você tem controle em dois pontos:

```
inventário do que já existe  →  proposta em tabela (com fontes)  →  SUA APROVAÇÃO
→  gravação item a item  →  SUA PUBLICAÇÃO (botão "Enviar currículo")
```

**Revise a tabela antes de aprovar.** O Lattes é uma declaração formal a órgão público —
o plugin foi desenhado para nunca inventar dado (item sem fonte é descartado; campo
incerto fica em branco e sinalizado), mas a palavra final sobre o que entra no seu
currículo é sua.

## O que esperar (limitações honestas)

- **O site do CNPq é um sistema legado de 2011** e às vezes instável (erros 503, telas
  que não carregam). O plugin conhece os sintomas e reage, mas gravações grandes levam
  tempo: cerca de meio minuto por item, um item por vez, com conferência após cada um.
- **Alguns módulos são mais lentos**: formação complementar, atuação profissional,
  orientações e bancas exigem resolver a instituição num dicionário interno do CNPq —
  o plugin sabe o caminho, mas são mais cliques por item.
- **A varredura não substitui você**: ela encontra o que está publicado na web. Produção
  sem rastro público (aula interna, parecer não publicado) só entra pelo modo pontual.
- **Duplicatas são tratadas com cautela**: suspeitas são marcadas e decididas por você,
  nunca descartadas em silêncio.

## Estrutura do plugin

```
skills/
├── varrer-producao-academica/   descobre e documenta (não grava nada)
│   └── references/              taxonomia CAPES→Lattes, contrato do lote
└── atualizar-lattes/            grava no CNPq (com sua aprovação)
    ├── references/              mapa completo do sistema do CNPq
    ├── scripts/lattes-driver.js helpers de navegação e gravação
    └── .env.example             modelo do lattes.env (login automático)
```

---

*Criado por George Marmelstein Lima. O plugin não é afiliado ao CNPq. Use com a mesma
responsabilidade com que preencheria o Lattes à mão — é o seu nome que assina.*
