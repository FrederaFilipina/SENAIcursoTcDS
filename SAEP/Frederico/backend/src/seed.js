import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { pool } from './config/database.js';

dotenv.config();

try {
  const usuarios = [
    ['Administrador', 'admin', 'Admin@123', 'Administrador'],
    ['Marcos Silva', 'marcos', 'Marcos@123', 'Administrador'],
    ['Pedro Santos', 'pedro', 'Pedro@123', 'Recepcionista']
  ];

  for (const [nome, login, senha, perfil] of usuarios) {
    const hash = await bcrypt.hash(senha, 12);
    await pool.execute(
      `INSERT INTO usuarios (nome, login, senha_hash, perfil, ativo)
       VALUES (?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE nome = VALUES(nome), senha_hash = VALUES(senha_hash),
       perfil = VALUES(perfil), ativo = 1`,
      [nome, login, hash, perfil]
    );
  }

  const tutores = [
    ['João da Silva', '(48) 99999-1111', 'joao@email.com', 'Rua das Flores, 100'],
    ['Maria Oliveira', '(48) 99999-2222', 'maria@email.com', 'Avenida Brasil, 200'],
    ['Carlos Souza', '(48) 99999-3333', 'carlos@email.com', 'Rua Central, 300']
  ];

  for (const t of tutores) {
    await pool.execute(
      `INSERT INTO tutores (nome, telefone, email, endereco)
       SELECT ?, ?, ?, ? WHERE NOT EXISTS
       (SELECT 1 FROM tutores WHERE email = ?)`,
      [...t, t[2]]
    );
  }

  const [tutorRows] = await pool.execute(
    'SELECT id_tutor, nome FROM tutores WHERE email IN (?, ?, ?) ORDER BY id_tutor',
    ['joao@email.com', 'maria@email.com', 'carlos@email.com']
  );

  const pets = [
    [tutorRows[0]?.id_tutor, 'Rex', 'Cachorro', 'Labrador', 'Macho', '2020-05-10', 25.5, 'Animal tranquilo e sociável.'],
    [tutorRows[1]?.id_tutor, 'Mimi', 'Gato', 'Persa', 'Femea', '2022-08-15', 4.2, 'Possui pelagem longa.'],
    [tutorRows[2]?.id_tutor, 'Thor', 'Cachorro', 'Golden Retriever', 'Macho', '2021-03-20', 30, 'Gosta de atividades ao ar livre.']
  ];

  for (const pet of pets) {
    if (!pet[0]) continue;
    await pool.execute(
      `INSERT INTO pets (id_tutor, nome, especie, raca, sexo, data_nascimento, peso, observacoes)
       SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS
       (SELECT 1 FROM pets WHERE id_tutor = ? AND nome = ?)`,
      [...pet, pet[0], pet[1]]
    );
  }

  const [petRows] = await pool.execute(
    `SELECT p.id_pet, p.id_tutor, p.nome FROM pets p
     INNER JOIN tutores t ON t.id_tutor = p.id_tutor
     WHERE (t.email, p.nome) IN ((?, 'Rex'), (?, 'Mimi'), (?, 'Thor'))
     ORDER BY p.id_pet`,
    ['joao@email.com', 'maria@email.com', 'carlos@email.com']
  );

  const agendamentos = [
    [petRows[0], 1, 'Consulta de rotina', 'Avaliação geral do animal.'],
    [petRows[1], 2, 'Vacinação', 'Aplicação de vacina anual.'],
    [petRows[2], 3, 'Consulta veterinária', 'Verificação geral de saúde.']
  ];

  for (const [pet, dias, tipo, descricao] of agendamentos) {
    if (!pet) continue;
    await pool.execute(
      `INSERT INTO agendamentos (id_tutor, id_pet, data_hora, tipo_consulta, descricao, status)
       SELECT ?, ?, DATE_ADD(NOW(), INTERVAL ? DAY), ?, ?, 'Agendado'
       WHERE NOT EXISTS (
         SELECT 1 FROM agendamentos WHERE id_pet = ? AND tipo_consulta = ?
       )`,
      [pet.id_tutor, pet.id_pet, dias, tipo, descricao, pet.id_pet, tipo]
    );
  }

  console.log('Dados de demonstração inseridos/atualizados.');
  console.log('Acessos: admin / Admin@123 | marcos / Marcos@123 | pedro / Pedro@123');
} catch (error) {
  console.error('Erro ao popular o banco:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
