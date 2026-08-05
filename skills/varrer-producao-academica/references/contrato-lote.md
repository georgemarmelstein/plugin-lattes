# Contrato de saída — lote.json e dossie.md

## lote.json

```json
{
  "professor": {
    "nome": "George Marmelstein Lima",
    "id_lattes": "K4746026P3",
    "nomes_citacao": ["MARMELSTEIN, GEORGE", "LIMA, George Marmelstein"]
  },
  "gerado_em": "2026-08-03",
  "janela": { "inicio": 2021, "fim": 2026 },
  "inventario": { "fonte": "cv-publico|xml|sessao", "data": "2026-08-03", "itens_por_modulo": { "Apresentação de trabalho e palestra": 42 } },
  "itens": [
    {
      "modulo": "Apresentação de trabalho e palestra",
      "classe_capes": "demais",
      "campos": {
        "F_COD_PROD": "2J2",
        "f_titulo": "Título da palestra",
        "f_ano": "2025",
        "f_nme_evento": "Nome do evento",
        "f_inst": "Instituição promotora",
        "f_cidade": "Cidade"
      },
      "fonte": { "url": "https://...", "acesso": "2026-08-03", "descricao": "notícia no site da escola" },
      "confianca": "alta",
      "duplicata_suspeita": false,
      "pendencias": []
    }
  ],
  "descartados": [
    { "descricao": "palestra X mencionada em rede social sem página verificável", "motivo": "sem fonte verificável" }
  ]
}
```

Regras:
- `modulo` usa o **rótulo do menu** (chave da taxonomia), não o nome do package.
- `campos` usa os nomes reais dos formulários (`atualizar-lattes/references/campos-por-modulo.md`).
- `confianca`: `alta` (fonte primária confirma todos os campos) | `media` (fonte confirma o fato, campo(s) em `pendencias`).
- Item sem `fonte.url` não pode existir — vai para `descartados`.
- `duplicata_suspeita: true` = há item parecido no inventário; decisão fica com o titular.

## dossie.md

Cabeçalho de coleta (fontes + data) · seção por módulo na ordem da Camada 1 → 2 ·
tabela de itens com coluna Fonte · bloco final "Incertezas e descartes" · rodapé com
instrução: "para gravar, use a skill atualizar-lattes com este lote.json".
