# Banco de dados — Café, Música e Cristo

O site usa o banco do **Lovable Cloud**, mas toda mudança de estrutura fica aqui no GitHub.

## Como funciona

1. `01-estrutura-inicial.sql` — estrutura inicial (já aplicada pelo Lovable).
2. `00-motor-de-atualizacao.sql` — aplicado **uma única vez** pelo Lovable. Cria o registro
   de atualizações e a função que deixa o próprio site aplicar as próximas.
3. `migrations/NNNN_nome.sql` — cada mudança nova vira um arquivo numerado aqui.

Depois que um arquivo novo chega ao GitHub (e o Lovable sincroniza o código), o próprio site
aplica sozinho, na próxima vez que alguém abrir uma página (rota `/api/banco-auto`). Ele aplica,
em ordem, só os arquivos que ainda faltam e registra cada um em `schema_migrations`.
O painel (Site → Banco de dados) mostra a situação, caso precise conferir.

Regras para novos arquivos:
- Numere em sequência (`0003_...`, `0004_...`) e nunca altere um arquivo já aplicado.
- Prefira comandos que possam rodar de novo sem erro (`if not exists`, `create or replace`,
  `drop policy if exists` antes de `create policy`).
