# Documentação — Sistema de Gestão Veterinária Vila Pet

## 1. Objetivo

Centralizar os cadastros de tutores e pets e a agenda de consultas, substituindo controles em papel, reduzindo duplicidades e protegendo os dados pessoais.

## 2. Requisitos funcionais

| Código | Requisito |
|---|---|
| RF-01 | Permitir acesso somente por login e senha válidos. |
| RF-02 | Encerrar automaticamente a sessão após período de inatividade. |
| RF-03 | Exibir o usuário autenticado e atalhos para Tutores, Pets e Agendamentos. |
| RF-04 | Permitir cadastrar, consultar, editar e desativar tutores. |
| RF-05 | Pesquisar tutores pelo nome. |
| RF-06 | Armazenar CPF criptografado, sem texto puro no banco. |
| RF-07 | Cadastrar pets obrigatoriamente vinculados a um tutor. |
| RF-08 | Consultar e editar pets e seus tutores. |
| RF-09 | Listar agendamentos em ordem cronológica com dados de tutor e pet. |
| RF-10 | Permitir remarcar data e horário de agendamento. |
| RF-11 | Armazenar senhas como hash bcrypt. |
| RF-12 | Permitir logout e destruição da sessão. |
| RF-13 | Permitir que administradores cadastrem, consultem, editem e desativem usuários. |
| RF-14 | Diferenciar perfis Administrador e Recepcionista. |

## 3. Requisitos não funcionais

- RNF-01: JavaScript no frontend e backend.
- RNF-02: MySQL 8.0 ou superior como SGBD.
- RNF-03: Backend com Node.js e Express.
- RNF-04: Frontend com React e Vite.
- RNF-05: Senhas protegidas com bcrypt.
- RNF-06: CPF protegido com AES-256-GCM; HMAC-SHA-256 para unicidade.
- RNF-07: Sessões com cookie HttpOnly e expiração por inatividade.
- RNF-08: Consultas SQL parametrizadas.
- RNF-09: Chaves criptográficas armazenadas fora do banco e do frontend.
- RNF-10: Interface responsiva e de uso simples.

## 4. Tecnologias

| Tecnologia | Uso |
|---|---|
| JavaScript | Linguagem do frontend e backend |
| React | Interface de usuário |
| Vite | Servidor de desenvolvimento e build frontend |
| Node.js | Ambiente de execução do backend |
| Express | API HTTP |
| MySQL 8 | SGBD |
| mysql2 | Driver MySQL |
| bcryptjs | Hash de senhas |
| AES-256-GCM (Node crypto) | Criptografia do CPF |
| express-session / express-mysql-session | Sessões persistidas no MySQL |
| Helmet / CORS / express-rate-limit | Proteções HTTP e limitação de tentativas |

## 5. Modelo de dados

- `usuarios` (PK `id_usuario`): usuários de acesso, login único, hash de senha, perfil e situação.
- `tutores` (PK `id_tutor`): dados de contato, CPF criptografado, IV, tag, HMAC e situação.
- `pets` (PK `id_pet`, FK `id_tutor`): cada pet pertence obrigatoriamente a um tutor.
- `agendamentos` (PK `id_agendamento`, FKs `id_tutor` e (`id_pet`, `id_tutor`)): consulta associada ao tutor e a um pet daquele mesmo tutor.

Relacionamentos:
- Tutor 1:N Pets.
- Tutor 1:N Agendamentos.
- Pet 1:N Agendamentos.
- Usuários são independentes dos tutores: usuários acessam o sistema; tutores são clientes da clínica.

O diagrama atualizado `../der.png` representa as tabelas, chaves primárias, chaves estrangeiras e relacionamentos do script `../banco.sql`.

## 6. Segurança e LGPD

O CPF é criptografado no backend antes de ser enviado ao MySQL. São armazenados o texto cifrado, o IV de 12 bytes, a tag de autenticação de 16 bytes e um HMAC-SHA-256 com chave secreta para detectar duplicidades. As chaves ficam no arquivo `.env` do backend, que não deve ser versionado.

As senhas nunca são armazenadas em texto puro. O backend utiliza bcrypt com 12 rounds. O sistema limita tentativas de login, exige autenticação nas rotas internas e encerra a sessão por inatividade.

## 7. Instalação

Consultar o `README.md` na raiz do projeto para instalação do banco, configuração do `.env`, carga de dados demonstrativos e inicialização do backend e frontend.
