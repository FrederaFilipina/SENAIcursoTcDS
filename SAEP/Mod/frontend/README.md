# Frontend — CRUD de usuários

Frontend simples em React + Vite integrado ao backend Express.

## Configuração

1. Instale as dependências: `npm install`
2. Crie o arquivo `.env` na raiz copiando `.env.example`.
3. Ajuste `VITE_API_URL` caso o backend esteja em outra porta.
4. Inicie o backend e depois execute `npm run dev`.

O frontend espera o backend em `http://localhost:8081` e utiliza:

- `POST /auth/register`
- `POST /auth/login`
- `GET /usuarios`
- `GET /usuarios/:id`
- `POST /usuarios`
- `PUT /usuarios/:id`
- `DELETE /usuarios/:id`

As rotas `/usuarios` exigem `Authorization: Bearer <token>`. O token é armazenado no `localStorage` e enviado automaticamente pelo Axios.
