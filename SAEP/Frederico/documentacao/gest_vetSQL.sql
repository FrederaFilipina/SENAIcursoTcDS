-- ==========================================================
-- VILA PET - BANCO DE DADOS
-- MySQL 8.0+
-- Execute este arquivo para recriar o banco do zero.
-- ==========================================================

DROP DATABASE IF EXISTS gestao_veterinaria;

CREATE DATABASE gestao_veterinaria
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gestao_veterinaria;

CREATE TABLE usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  login VARCHAR(60) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  perfil ENUM('Administrador', 'Recepcionista') NOT NULL DEFAULT 'Recepcionista',
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE tutores (
  id_tutor INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  telefone VARCHAR(20) NOT NULL,
  email VARCHAR(150),
  endereco VARCHAR(255),
  cpf_criptografado VARBINARY(512),
  cpf_iv BINARY(12),
  cpf_tag BINARY(16),
  cpf_hash BINARY(32) UNIQUE,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_cpf_criptografia CHECK (
    (cpf_criptografado IS NULL AND cpf_iv IS NULL AND cpf_tag IS NULL AND cpf_hash IS NULL)
    OR
    (cpf_criptografado IS NOT NULL AND cpf_iv IS NOT NULL AND cpf_tag IS NOT NULL AND cpf_hash IS NOT NULL)
  )
) ENGINE=InnoDB;

CREATE TABLE pets (
  id_pet INT AUTO_INCREMENT PRIMARY KEY,
  id_tutor INT NOT NULL,
  nome VARCHAR(100) NOT NULL,
  especie VARCHAR(60) NOT NULL,
  raca VARCHAR(100),
  sexo ENUM('Macho', 'Femea', 'Nao informado') NOT NULL DEFAULT 'Nao informado',
  data_nascimento DATE,
  peso DECIMAL(6,2),
  observacoes TEXT,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_pet_tutor (id_pet, id_tutor),
  INDEX idx_pets_tutor (id_tutor),
  CONSTRAINT fk_pet_tutor FOREIGN KEY (id_tutor)
    REFERENCES tutores(id_tutor)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE agendamentos (
  id_agendamento INT AUTO_INCREMENT PRIMARY KEY,
  id_tutor INT NOT NULL,
  id_pet INT NOT NULL,
  data_hora DATETIME NOT NULL,
  tipo_consulta VARCHAR(120) NOT NULL,
  descricao TEXT,
  status ENUM('Agendado', 'Confirmado', 'Realizado', 'Cancelado')
    NOT NULL DEFAULT 'Agendado',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_agendamento_data (data_hora),
  INDEX idx_agendamento_status (status),
  INDEX idx_agendamento_tutor (id_tutor),
  CONSTRAINT fk_agendamento_tutor FOREIGN KEY (id_tutor)
    REFERENCES tutores(id_tutor)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_agendamento_pet_tutor FOREIGN KEY (id_pet, id_tutor)
    REFERENCES pets(id_pet, id_tutor)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- As sessões são armazenadas em uma tabela criada automaticamente
-- pelo express-mysql-session no backend.
