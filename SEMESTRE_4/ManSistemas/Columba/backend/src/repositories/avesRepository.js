import { pool } from "../config/database.js";
export async function listar() {
  const [r] = await pool.execute("SELECT id_ave, nome, imagem, velocidade, resistencia, orientacao, disponivel FROM aves WHERE disponivel = TRUE ORDER BY nome");
  return r;
}
export async function buscar(id) {
  const [r] = await pool.execute("SELECT * FROM aves WHERE id_ave = ?", [id]);
  return r[0] || null;
}
export async function criar(d) {
  const [r] = await pool.execute("INSERT INTO aves (nome, imagem, velocidade, resistencia, orientacao, disponivel) VALUES (?, ?, ?, ?, ?, ?)",
    [d.nome, d.imagem || null, d.velocidade, d.resistencia ?? 50, d.orientacao ?? 50, d.disponivel ?? true]);
  return buscar(r.insertId);
}
export async function atualizar(id,d) {
  const keys=["nome","imagem","velocidade","resistencia","orientacao","disponivel"].filter(k=>d[k]!==undefined);
  if(keys.length) await pool.execute(`UPDATE aves SET ${keys.map(k=>`${k}=?`).join(",")} WHERE id_ave=?`, [...keys.map(k=>d[k]),id]);
  return buscar(id);
}
