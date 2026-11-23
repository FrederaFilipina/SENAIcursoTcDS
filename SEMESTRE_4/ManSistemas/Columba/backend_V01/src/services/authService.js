import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as usuarios from "../repositories/usuarioRepository.js";
import * as authRepo from "../repositories/authRepository.js";
import { obterCoordenadas } from "./geolocalizacaoService.js";

function validarSenha(senha) {
  if (typeof senha !== "string" || senha.trim() !== senha || senha.length < 12 ||
      !/[A-Z]/.test(senha) || !/[0-9]/.test(senha) || !/[^A-Za-z0-9]/.test(senha)) {
    throw Object.assign(new Error("A senha deve ter pelo menos 12 caracteres, uma letra maiúscula, um número e um caractere especial, sem espaços nas extremidades."), { status: 400 });
  }
}
export async function cadastrar(dados) {
  if (!dados.nome || !dados.username || !dados.email || !dados.senha) throw Object.assign(new Error("Nome, username, e-mail e senha são obrigatórios."), { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(dados.email)) throw Object.assign(new Error("E-mail inválido."), { status: 400 });
  validarSenha(dados.senha);
  if (await usuarios.emailOuUsernameExiste(dados.email, dados.username)) throw Object.assign(new Error("E-mail ou nome de usuário já cadastrado."), { status: 409 });
  const coordenadas = dados.rua && dados.cidade && dados.estado ? await obterCoordenadas(dados) : {};
  const senha = await bcrypt.hash(dados.senha, 12);
  return usuarios.criar({ ...dados, senha, ...coordenadas });
}
export async function login(email, senha) {
  const existente = await (await import("../repositories/usuarioRepository.js")).buscarPorEmail(email);
  const { pool } = await import("../config/database.js");
  const [rows] = await pool.execute("SELECT tentativas, bloqueado_ate FROM controle_login WHERE email = ?", [email]);
  if (rows[0]?.bloqueado_ate && new Date(rows[0].bloqueado_ate) > new Date()) {
    throw Object.assign(new Error("Conta temporariamente bloqueada por excesso de tentativas. Tente novamente em 10 minutos."), { status: 429 });
  }
  if (!existente || !(await bcrypt.compare(senha || "", existente.senha))) {
    await authRepo.registrarFalha(email);
    throw Object.assign(new Error("E-mail ou senha incorretos."), { status: 401 });
  }
  await authRepo.limparFalhas(email);
  const tipo = existente.tipo || "USER";
  const token = jwt.sign({ id: existente.id_usuario, tipo }, process.env.JWT_SECRET, { expiresIn: "2h", algorithm: "HS256" });
  const { senha: _, ...usuario } = existente;
  return { token, usuario: { id: usuario.id_usuario, nome: usuario.nome, username: usuario.username, email: usuario.email, tipo } };
}
