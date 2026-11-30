import * as usuarios from "../repositories/usuarioRepository.js";
import * as aves from "../repositories/avesRepository.js";
import * as cartas from "../repositories/cartasRepository.js";
import * as postagens from "../repositories/postagemRepository.js";
import { calcularDistanciaKm } from "./geolocalizacaoService.js";

function estimarMinutos(distanciaKm, ave) {
  const velocidade = Number(ave.velocidade); // km/h cadastrados para a ave
  const resistencia = Math.max(0,Math.min(100,Number(ave.resistencia ?? 50)));
  const orientacao = Math.max(0,Math.min(100,Number(ave.orientacao ?? 50)));
  // Hipótese de cálculo: resistência reduz perda de ritmo e orientação reduz desvios.
  // Multiplicadores variam de 0,70 a 1,00 e de 0,85 a 1,00, respectivamente.
  const velocidadeEfetiva = velocidade * (0.70 + resistencia * 0.003) * (0.85 + orientacao * 0.0015);
  return Math.max(1,Math.ceil((distanciaKm / velocidadeEfetiva) * 60));
}
export async function enviar(remetenteId,dados) {
  if (!dados.destinatario || !dados.id_ave || !dados.conteudo?.trim()) {
    throw Object.assign(new Error("Destinatário, ave e conteúdo da carta são obrigatórios."), { status:400 });
  }
  if (Number(dados.destinatario) === Number(remetenteId)) throw Object.assign(new Error("Não é possível enviar uma carta para si mesmo."), { status:400 });
  const [remetente,destinatario,ave] = await Promise.all([
    usuarios.buscarPorId(remetenteId), usuarios.buscarPorId(dados.destinatario), aves.buscar(dados.id_ave)
  ]);
  if (!destinatario) throw Object.assign(new Error("Destinatário não cadastrado."), { status:404 });
  if (!ave || !ave.disponivel) throw Object.assign(new Error("Ave inexistente ou indisponível."), { status:400 });
  if ([remetente.latitude,remetente.longitude,destinatario.latitude,destinatario.longitude].some(v=>v===null || v===undefined)) {
    throw Object.assign(new Error("Remetente e destinatário precisam ter endereços geolocalizados."), { status:400 });
  }
  const { pool } = await import("../config/database.js");
  const [bloqueio] = await pool.execute("SELECT id_bloqueio FROM bloqueios WHERE id_bloqueador=? AND id_bloqueado=? LIMIT 1",[dados.destinatario,remetenteId]);
  if (bloqueio.length) throw Object.assign(new Error("Este usuário não está aceitando mensagens suas."),{status:403});
  if (dados.id_carta_resposta) {
    const original = await cartas.buscarParaDestinatario(dados.id_carta_resposta,remetenteId);
    if (!original || original.status !== "ENTREGUE") throw Object.assign(new Error("Só é possível responder a uma carta já recebida."), { status:403 });
  }
  const distancia = calcularDistanciaKm(remetente,destinatario);
  const minutos = estimarMinutos(distancia,ave);
  return cartas.enviar({ remetente:remetenteId,destinatario:dados.destinatario,conteudo:dados.conteudo.trim(),
    ave:ave.id_ave,distancia:Number(distancia.toFixed(2)),minutos,resposta:dados.id_carta_resposta });
}
export async function listar(id,tipo) {
  // Garante que uma consulta feita após o prazo libere o conteúdo da carta,
  // mesmo que o processamento periódico ainda não tenha executado.
  await postagens.entregarVencidasDoUsuario(id);
  return cartas.listarDoUsuario(id,tipo);
}
