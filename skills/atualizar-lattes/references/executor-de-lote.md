# Executor de lote — gravar um lote.json inteiro sem criar duplicata

Protocolo para o Passo 4 quando a entrada é um `lote.json` (contrato em
`varrer-producao-academica/references/contrato-lote.md`) com muitos itens. O objetivo
não é velocidade — é **sobreviver a interrupções sem regravar nada**: a armadilha real
de lotes grandes é o timeout que continua gravando em background (ver SKILL.md, Passo 4).

## 0. Pré-condições

- Lote **aprovado pelo titular** (Passo 3 concluído). Itens com `duplicata_suspeita:
  true` ou `pendencias` não resolvidas na aprovação **não entram** — vão direto para o
  relatório como "pulado (aguarda decisão)".
- Sessão ativa (Passo 0) e `LT` instalado, com `LT.AUTOR` configurado.

## 1. Arquivo de estado — criar ANTES do primeiro item

Ao lado do `lote.json`, crie `lote-execucao.json`:

```json
{
  "lote": "lote.json",
  "iniciado_em": "2026-08-05T14:00:00",
  "itens": [
    { "indice": 0, "modulo": "...", "titulo": "...", "status": "pendente", "detalhe": "" }
  ]
}
```

`status`: `pendente` · `gravado` · `falhou` · `pulado` · `duvida` (timeout ou resultado
não confirmado). **Atualize o arquivo depois de CADA item, antes de tocar no próximo.**
É esse arquivo que torna a execução retomável.

**Retomada:** se `lote-execucao.json` já existe ao iniciar, não comece do zero:
`gravado` e `pulado` não se repetem; `duvida` exige **reconferir na lista do módulo**
(o item pode ter entrado apesar do timeout) antes de decidir regravar; só `pendente` e
`falhou` (com causa corrigida) voltam à fila.

## 2. Ordem de execução

Agrupe por módulo (menos navegação) e execute os grupos nesta ordem:

1. **Simples** (texto livre, `LT.executar` resolve sozinho): palestras, cursos
   ministrados, participação em eventos, texto em jornal, entrevistas/mídia.
2. **Artigos com DOI** — fluxo próprio (api-lattes.md §7): informar o DOI, conferir a
   aba Autores, **Salvar** (não `enviar()`).
3. **Livros** — ISBN nos sub-modais, preenchimento manual (campos-por-modulo.md).
4. **Dicionário de instituições** (orientações, bancas, formação complementar, atuação
   profissional) — fluxo de lupas em cascata (campos-por-modulo.md, seção Orientações).
   Deixe por último: é o grupo mais lento e o único que pode exigir decisão do titular
   no meio (instituição/periódico fora do dicionário → **nunca cadastrar sem ordem**).

Dentro de cada grupo, siga a ordem do lote.

## 3. Por item — o ciclo que não muda

1. **Uma chamada de `javascript_tool` por item**: `await LT.executar(lote.itens[i])`.
   O helper despacha módulos simples via `LT.gravar` (com conferência na lista) e
   devolve `{manual: true, motivo}` para os grupos 2-4, que você dirige conforme as
   references.
2. Leia o retorno: `gravou: true` → `gravado`; aviso de validação → `falhou` com o
   texto do aviso; **timeout da ferramenta → `duvida`, espere ~30s e reconfira a lista
   antes de qualquer repetição** (o script continua rodando após o timeout).
3. Atualize `lote-execucao.json`. Só então o próximo item.
4. Falha não se força: registre, siga, reporte. Não invente valor para satisfazer
   validador (regra do SKILL.md).

Peculiaridade conhecida: **"Texto em jornal ou revista" com lista vazia** pula direto
para o formulário — `LT.gravar`/`LT.executar` falham no primeiro item ("link Incluir
não encontrado"). Grave esse primeiro item manualmente (`LT.preencher` + `LT.enviar`,
ver campos-por-modulo.md); do segundo em diante o fluxo normal volta a valer.

## 4. Relatório final

Tabela por item (módulo, título, status, detalhe) + totais, itens pulados com o motivo,
e o lembrete de sempre: **gravou ≠ publicou** — peça ao titular que clique "Enviar
currículo" (Passo 5) e confirme.
