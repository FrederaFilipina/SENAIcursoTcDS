import { db } from "../config/database.js";
import { registrarHistorico, listarHistoricoPorChamado } from "./historicoRepository.js";

async function lock(con, id) {
  const [rows] = await con.execute('SELECT id, status, data_abertura, tecnico_responsavel_id FROM chamados WHERE id=? FOR UPDATE', [id]);
  return rows[0] || null;
}
export async function atribuirChamado(id, tecnicoId, dataHora) {
  const con = await db.getConnection();
  try {
    await con.beginTransaction();
    const c = await lock(con, id);
    if (!c) throw Object.assign(new Error('Chamado não encontrado.'), {status:404});
    if (c.status !== 'Aberto' || c.tecnico_responsavel_id != null) throw Object.assign(new Error('Este chamado não está disponível para atribuição.'), {status:409});
    await con.execute("UPDATE chamados SET tecnico_responsavel_id=?, status='Em atendimento' WHERE id=?", [tecnicoId, id]);
    await registrarHistorico(con, {chamado_id:id, tecnico_id:tecnicoId, tipo_acao:'ATRIBUICAO', data_hora_atendimento:dataHora, observacao:'Chamado assumido pelo técnico responsável.', status_resultante:'Em atendimento'});
    await con.commit(); return true;
  } catch(e) { await con.rollback(); throw e; } finally { con.release(); }
}
export async function registrarAtendimento(id, tecnicoId, d) {
  const con = await db.getConnection();
  try {
    await con.beginTransaction();
    const c = await lock(con, id);
    if (!c) throw Object.assign(new Error('Chamado não encontrado.'), {status:404});
    if (c.status === 'Finalizado') throw Object.assign(new Error('Chamados finalizados não podem ser alterados.'), {status:409});
    if (Number(c.tecnico_responsavel_id) !== Number(tecnicoId)) throw Object.assign(new Error('Somente o técnico responsável pode atualizar este chamado.'), {status:403});
    const data = new Date(d.data_hora_atendimento);
    const abertura = new Date(c.data_abertura);
    if (Number.isNaN(data.getTime()) || data < abertura || data > new Date()) throw Object.assign(new Error('A data e hora do atendimento deve estar entre a abertura do chamado e o momento atual.'), {status:400});
    if (d.status === 'Finalizado' && (!d.solucao || d.solucao.trim().length < 5)) throw Object.assign(new Error('Informe a descrição da solução para finalizar o chamado.'), {status:400});
    if (!['Em atendimento','Finalizado'].includes(d.status)) throw Object.assign(new Error('Status inválido.'), {status:400});
    await registrarHistorico(con, {chamado_id:id, tecnico_id:tecnicoId, tipo_acao:d.status==='Finalizado'?'FINALIZACAO':'ATENDIMENTO', data_hora_atendimento:d.data_hora_atendimento, observacao:d.observacao.trim(), solucao:d.solucao?.trim() || null, status_resultante:d.status});
    await con.execute('UPDATE chamados SET status=? WHERE id=?', [d.status,id]);
    await con.commit(); return true;
  } catch(e) { await con.rollback(); throw e; } finally { con.release(); }
}
export async function listarHistorico(id) { return listarHistoricoPorChamado(id); }
