import { pool } from "../config/database.js";
export async function acompanhar(idCarta, usuarioId) {
  const [r] = await pool.execute(`SELECT p.*,a.nome AS ave,c.id_remetente,c.id_destinatario
    FROM postagens p JOIN cartas c ON c.id_carta=p.id_carta JOIN aves a ON a.id_ave=p.id_ave
    WHERE p.id_carta=? AND (c.id_remetente=? OR c.id_destinatario=?)`,[idCarta,usuarioId,usuarioId]);
  return r[0] || null;
}
export async function entregarVencidas() {
  const [r] = await pool.execute(`UPDATE postagens SET status='ENTREGUE', data_entrega=NOW()
    WHERE status='EM_VIAGEM' AND previsao_entrega <= NOW()`);
  return r.affectedRows;
}
