# Backend - CRUD e autenticação

## Requisitos
- Node.js 18 ou superior
- MySQL

## Configuração
1. Crie o banco executando `database/bancoBD.sql` no MySQL.
2. Configure as credenciais no arquivo `.env`.
3. Troque `JWT_SECRET` por uma chave aleatória longa (mínimo de 20 caracteres).
4. Instale as dependências com `npm install`.
5. Inicie em desenvolvimento com `npm run dev` ou normalmente com `npm start`.

## Endpoints

### Autenticação (públicos)
- `POST /auth/register` - cadastro: `{ "nome": "Ana", "email": "ana@email.com", "senha": "123456" }`
- `POST /auth/login` - login: `{ "email": "ana@email.com", "senha": "123456" }`

O login retorna um token JWT.

### Usuários (protegidos por JWT)
Envie o cabeçalho `Authorization: Bearer SEU_TOKEN` em todas as rotas abaixo.
- `GET /usuarios` - listar usuários
- `GET /usuarios/:id` - consultar usuário
- `POST /usuarios` - criar usuário: `{ "nome": "Bruno", "email": "bruno@email.com", "senha": "123456" }`
- `PUT /usuarios/:id` - atualizar nome e e-mail: `{ "nome": "Bruno Silva", "email": "bruno@email.com" }`
- `DELETE /usuarios/:id` - excluir usuário

As senhas são armazenadas com hash bcrypt e nunca são retornadas nas consultas.
