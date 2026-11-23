# Backend Columba

## Instalação
1. Para uma instalação nova, execute `database/columa.sql`.
2. Para uma base criada com a versão anterior, faça backup e execute uma única vez `database/migration_pendencias.sql`.
3. Copie `.env.example` para `.env` e preencha as credenciais.
4. Instale dependências com `npm install`.
5. Inicie com `npm run dev`.

**Não execute a migration sobre uma base recém-criada pelo `columa.sql` atualizado**, pois ela já contém as novas colunas, tabelas e chaves estrangeiras.

## Recuperação e alteração de senha
- `POST /api/auth/recuperar-senha` recebe `{ "email": "..." }`.
- Em ambiente diferente de `production`, redefine a senha para `SENHA_PADRAO_RECUPERACAO` configurada no `.env` e marca `deve_trocar_senha = TRUE`.
- Para fins de desenvolvimento, a resposta inclui a senha temporária para que o fluxo possa ser testado. Não exponha esse comportamento em produção.
- `POST /api/auth/login` retorna JWT com a indicação de troca obrigatória.
- Enquanto a troca for obrigatória, as rotas privadas retornam HTTP 403, exceto `PATCH /api/auth/alterar-senha`, que recebe `{ "novaSenha": "..." }`.
- Após a alteração, o usuário deve fazer login novamente.
- Em produção, a rota de recuperação retorna HTTP 503 até que seja integrado um canal seguro de verificação/entrega (e-mail, SMS ou suporte autenticado). Uma senha padrão compartilhada não é segura para recuperação pública.

A senha normal e a nova senha devem ter pelo menos 12 caracteres, uma letra maiúscula, um número e um caractere especial.

## Denúncias e bloqueios
`bloqueios` continua sendo a relação de bloqueio entre usuários. Denúncias são armazenadas separadamente em `denuncias`.

Rotas (todas exigem JWT):
- `POST /api/denuncias` — cria denúncia; corpo: `{ "id_usuario_denunciado": 12, "motivo": "Assédio", "descricao": "..." }`.
- `GET /api/denuncias/minhas` — lista denúncias enviadas pelo usuário autenticado.
- `GET /api/denuncias` — ADMIN; lista todas as denúncias.
- `PATCH /api/denuncias/:id/status` — ADMIN; corpo: `{ "status": "EM_ANALISE", "observacao_admin": "..." }`.

Status permitidos: `PENDENTE`, `EM_ANALISE`, `RESOLVIDA` e `ARQUIVADA`.

## Exclusão de usuários
As FKs de cartas, postagens, amizades, notificações, bloqueios, denúncias e controle de login utilizam `ON DELETE CASCADE` ou `ON DELETE SET NULL` para o administrador responsável pela análise. Excluir um usuário remove os dados dependentes, inclusive cartas e postagens relacionadas. Essa operação é definitiva e não possui recuperação; confirme a intenção antes de disponibilizá-la na interface.

## Aves e chat
Não foi implementado chat em tempo real. As variações de aves são representadas pelos registros cadastrados na tabela `aves`; o backend mantém a consulta e a administração desses registros.

## Geolocalização e distância
No cadastro e na alteração do endereço, `geolocalizacaoService.js` consulta o Nominatim (OpenStreetMap) e salva latitude/longitude no registro do usuário. A distância usa Haversine (linha reta sobre a superfície terrestre), não uma rota real de voo. Respeite a política do Nominatim; para produção, implemente cache/filas ou contrate um provedor com condições adequadas de privacidade.

## Estimativa de tempo
A velocidade da tabela `aves` é interpretada em km/h. Como o questionário e o SQL não definem uma fórmula quantitativa para resistência e orientação, foi adotada uma regra inicial:
- fator de resistência = `0.70 + resistencia * 0.003`;
- fator de orientação = `0.85 + orientacao * 0.0015`;
- velocidade efetiva = `velocidade * fator_resistencia * fator_orientacao`;
- minutos = `ceil(distancia_km / velocidade_efetiva * 60)`, mínimo de 1 minuto.

Os coeficientes são parâmetros de negócio sugeridos e devem ser validados com o responsável pelo projeto. A estimativa não considera clima, vento, pausas reais ou rotas de voo.

## Autenticação e administração
JWT com validade de 2 horas; senha bcrypt; após cinco tentativas inválidas, o e-mail fica bloqueado por dez minutos. A promoção de administrador é manual via SQL:

```sql
UPDATE usuarios SET tipo='ADMIN' WHERE email='seu-email@exemplo.com';
```

`GET /api/usuarios` é administrativo e retorna somente dados básicos, sem senha ou hash.

## Rotas principais
- `POST /api/auth/cadastro`, `POST /api/auth/login`, `POST /api/auth/recuperar-senha`, `PATCH /api/auth/alterar-senha`
- `GET/PUT/DELETE /api/usuarios/perfil`; `GET /api/usuarios` (ADMIN)
- `GET /api/aves`; `POST/PUT /api/aves` (ADMIN)
- `POST/GET /api/cartas` (GET aceita `?tipo=enviadas` ou `?tipo=recebidas`)
- `GET /api/postagens/:id/acompanhar`
- `GET/POST /api/amizades`; `POST /api/amizades/:id/bloquear`; `DELETE /api/amizades/:id/bloquear`
- `GET /api/notificacoes`; `PATCH /api/notificacoes/:id/lida`
- `POST /api/denuncias`; `GET /api/denuncias/minhas`; `GET/PATCH /api/denuncias` (ADMIN conforme rota)
- `POST /api/postagens/processar-entregas` (ADMIN; também executado automaticamente pelo servidor)

Todas as rotas privadas exigem `Authorization: Bearer <token>`.
