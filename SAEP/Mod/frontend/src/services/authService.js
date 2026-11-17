import api from './api.js';

export async function registrar(dados) {
  const resposta = await api.post('/auth/register', dados);
  return resposta.data;
}

export async function login(dados) {
  const resposta = await api.post('/auth/login', dados);
  return resposta.data;
}
