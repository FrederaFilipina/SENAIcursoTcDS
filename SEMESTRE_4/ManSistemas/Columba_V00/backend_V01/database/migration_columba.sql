USE columba;

-- Execute uma única vez sobre o banco criado por columa.sql.
ALTER TABLE usuarios
  ADD COLUMN tipo ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER';

CREATE TABLE controle_login (
  email VARCHAR(150) PRIMARY KEY,
  tentativas INT NOT NULL DEFAULT 0,
  bloqueado_ate DATETIME NULL
);

CREATE TABLE bloqueios (
  id_bloqueio INT AUTO_INCREMENT PRIMARY KEY,
  id_bloqueador INT NOT NULL,
  id_bloqueado INT NOT NULL,
  data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_bloqueio (id_bloqueador,id_bloqueado),
  CONSTRAINT fk_bloqueador FOREIGN KEY (id_bloqueador) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
  CONSTRAINT fk_bloqueado FOREIGN KEY (id_bloqueado) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

-- Após cadastrar seu usuário, promova-o manualmente a administrador:
-- UPDATE usuarios SET tipo='ADMIN' WHERE email='seu-email@exemplo.com';
