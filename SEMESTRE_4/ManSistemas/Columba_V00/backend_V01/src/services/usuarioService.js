import * as repo from "../repositories/usuarioRepository.js";
import { obterCoordenadas } from "./geolocalizacaoService.js";
export async function perfil(id) {
  const usuario = await repo.buscarPorId(id);
  if (!usuario) throw Object.assign(new Error("Usuário não encontrado."), { status: 404 });
  return usuario;
}
export async function atualizar(id, dados) {
  const permitidos = ["nome","username","email","foto_perfil","cep","rua","numero","bairro","cidade","estado","pais"];
  const atualizacao = Object.fromEntries(Object.entries(dados).filter(([k]) => permitidos.includes(k)));
  if (["rua","cidade","estado","cep","bairro","pais"].some(k => k in atualizacao)) {
    const atual = await perfil(id);
    const endereco = { ...atual, ...atualizacao };
    Object.assign(atualizacao, await obterCoordenadas(endereco));
  }
  return repo.atualizar(id, atualizacao);
}
export async function excluir(id) {
  await perfil(id);
  return repo.excluir(id);
}
