# Helpdesk — Sistema de chamados

Aplicação web com API Node.js/Express, MySQL e interface responsiva servida pelo próprio backend.

## Requisitos
- Node.js 20 ou superior
- MySQL 8.0 ou superior

## Configuração
1. Crie o banco executando `docs/Helpdesk_db.sql` no MySQL.
2. Popule os dados de demonstração executando `docs/populando_db.sql`.
3. Copie `backend/.env.example` para `backend/.env` e informe os dados da conexão e uma chave JWT aleatória com pelo menos 32 caracteres.
4. No terminal, entre em `backend` e execute `npm install`.
5. Execute `npm start`.
6. Acesse `http://localhost:3000`.

A interface e a API são servidas na mesma origem. O backend não inicia se o banco não estiver acessível ou se as variáveis obrigatórias estiverem ausentes.

## Perfis e regras
- Solicitante: abre chamados, consulta apenas os próprios, edita/exclui apenas os próprios chamados em aberto; a exclusão é bloqueada se houver histórico.
- Técnico: visualiza todos, assume chamados sem responsável, registra atendimentos e finaliza apenas os que estão atribuídos a si.
- A API valida autenticação, perfil, propriedade e integridade das operações no servidor.

## Rotas principais
- `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/categorias`
- `GET|POST /api/chamados`, `GET|PUT|DELETE /api/chamados/:id`
- `PATCH /api/chamados/:id/atribuir`
- `POST /api/chamados/:id/atendimentos`
- `GET /api/chamados/:id/historico`

## Observação sobre o SQL
O modelo original não continha `numero_chamado`, embora o requisito exija um número único e o código utilize esse campo. O script entregue foi ajustado com `numero_chamado BIGINT UNSIGNED NOT NULL` e índice único. As colunas do histórico foram mantidas compatíveis com o modelo definido no enunciado (`tecnico_id`, `tipo_acao`, `data_hora_atendimento`, `observacao`, `solucao` e `status_resultante`).

## Contas de demonstração
O script de população cria os usuários abaixo; a senha de demonstração definida pelo hash fornecido no projeto é `password`:
- Solicitante: `carlos@email.com`
- Solicitante: `ana@email.com`
- Técnico: `marcos@email.com`
- Técnico: `fernanda@email.com`

Altere as senhas antes de qualquer uso fora de ambiente acadêmico.
