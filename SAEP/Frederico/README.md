# Vila Pet — Sistema de Gestão Veterinária

Aplicação web com frontend React/JavaScript, backend Node.js/Express e banco MySQL.

## Requisitos

- Node.js 20.19+ ou 22.12+
- MySQL 8.0 ou superior
- npm

## 1. Banco de dados

1. Abra o MySQL Workbench.
2. Execute todo o arquivo `banco.sql` (também disponível como `gest_vetSQL.sql`). **Atenção:** ele contém `DROP DATABASE IF EXISTS` e recria o banco `gestao_veterinaria`, apagando uma versão anterior.
3. O script cria as tabelas `usuarios`, `tutores`, `pets` e `agendamentos`.
4. A tabela de sessões será criada automaticamente pelo `express-mysql-session` quando o backend iniciar.

## 2. Configurar o backend

No terminal:

```bash
cd backend
npm install
```

Copie `.env.example` para `.env` e preencha os dados do MySQL.

Gere segredos diferentes para sessão, criptografia e HMAC. Exemplo para gerar uma chave AES de 32 bytes em Base64:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Use o resultado em `CPF_ENCRYPTION_KEY_BASE64`. Gere também dois segredos independentes (execute o comando separadamente para cada variável):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Use os resultados em `SESSION_SECRET` e `CPF_HMAC_KEY`. Não compartilhe nem versione o arquivo `.env`.

Popular o banco com dados demonstrativos:

```bash
npm run seed
```

Credenciais demonstrativas criadas pelo seed:

| Login | Senha | Perfil |
|---|---|---|
| admin | Admin@123 | Administrador |
| marcos | Marcos@123 | Administrador |
| pedro | Pedro@123 | Recepcionista |

Troque as senhas após o primeiro acesso. O seed gera os hashes bcrypt no próprio backend.

Iniciar a API:

```bash
npm run dev
```

API disponível em `http://localhost:3000`. Verificação: `http://localhost:3000/api/health`.

## 3. Configurar o frontend

Em outro terminal:

```bash
cd vetVilaPet
npm install
```

Opcionalmente, copie `.env.example` para `.env` e ajuste `VITE_API_URL`.

Inicie:

```bash
npm run dev
```

Frontend disponível em `http://localhost:5173`.

## Funcionalidades implementadas

- Login e logout com sessão armazenada no MySQL.
- Expiração automática da sessão após inatividade (30 minutos por padrão).
- Mensagem para credenciais incorretas e limitação de tentativas de login.
- Tela inicial com usuário autenticado e navegação.
- CRUD de tutores, com busca por nome e exclusão lógica.
- CPF protegido no banco com AES-256-GCM e HMAC-SHA-256 para detectar duplicidade.
- CRUD de pets, sempre associado a um tutor.
- Listagem de agendamentos ordenada por data, com tutor e pet.
- Cadastro, edição/remarcação e cancelamento de agendamentos.
- CRUD administrativo de usuários e perfis Administrador/Recepcionista.

## API (resumo)

- `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- `GET/POST/PUT/DELETE /api/usuarios` (somente Administrador)
- `GET/POST/PUT/DELETE /api/tutores`
- `GET/POST/PUT/DELETE /api/pets`
- `GET/POST/PUT/DELETE /api/agendamentos`

Todas as rotas de negócio exigem sessão autenticada.

## Segurança e observações

- Senhas são armazenadas como hash bcrypt (12 rounds), nunca em texto puro.
- CPF é criptografado no backend; banco armazena ciphertext, IV e tag AES-GCM. `cpf_hash` é HMAC-SHA-256 para unicidade sem CPF em claro.
- As chaves ficam somente no `.env` do backend e não devem ser colocadas no frontend ou no banco.
- Sessões usam cookie `HttpOnly` e armazenamento MySQL. Em produção, habilite HTTPS e `NODE_ENV=production`.
- Para produção, configure backup, controle de acesso ao MySQL, rotação/backup seguro das chaves e política de retenção LGPD.
- Exclusões de tutores e pets são lógicas para preservar histórico. Agendamentos são cancelados, não apagados fisicamente.
- O banco não armazena CPF em texto puro. Na edição, deixar o campo CPF vazio mantém o CPF existente.

## Documentação de requisitos

Veja `documentacao/documentacao.md` para requisitos funcionais, não funcionais e tecnologias.
