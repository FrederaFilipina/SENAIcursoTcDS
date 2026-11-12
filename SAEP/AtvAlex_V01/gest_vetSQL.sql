CREATE DATABASE gestao_veterinaria
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE gestao_veterinaria;


CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    login VARCHAR(60) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    perfil ENUM(
        'Administrador',
        'Recepcionista'
    ) NOT NULL DEFAULT 'Recepcionista',
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP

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
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT chk_cpf_criptografia CHECK (
        (
            cpf_criptografado IS NULL
            AND cpf_iv IS NULL
            AND cpf_tag IS NULL
            AND cpf_hash IS NULL
        )
        OR
        (
            cpf_criptografado IS NOT NULL
            AND cpf_iv IS NOT NULL
            AND cpf_tag IS NOT NULL
            AND cpf_hash IS NOT NULL
        )
    )

) ENGINE=InnoDB;


CREATE TABLE pets (
    id_pet INT AUTO_INCREMENT PRIMARY KEY,
    id_tutor INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    especie VARCHAR(60) NOT NULL,
    raca VARCHAR(100),
    sexo ENUM(
        'Macho',
        'Femea',
        'Nao informado'
    ) DEFAULT 'Nao informado',

    data_nascimento DATE,
    peso DECIMAL(6,2),
    observacoes TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,


    UNIQUE KEY uk_pet_tutor (id_pet, id_tutor),

    CONSTRAINT fk_pet_tutor
        FOREIGN KEY (id_tutor)
        REFERENCES tutores(id_tutor)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

) ENGINE=InnoDB;


CREATE TABLE agendamentos (
    id_agendamento INT AUTO_INCREMENT PRIMARY KEY,
    id_tutor INT NOT NULL,
    id_pet INT NOT NULL,
    data_hora DATETIME NOT NULL,
    tipo_consulta VARCHAR(120) NOT NULL,
    descricao TEXT,

    status ENUM(
        'Agendado',
        'Confirmado',
        'Realizado',
        'Cancelado'
    ) NOT NULL DEFAULT 'Agendado',

    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_agendamento_tutor
        FOREIGN KEY (id_tutor)
        REFERENCES tutores(id_tutor)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_agendamento_pet_tutor
        FOREIGN KEY (id_pet, id_tutor)
        REFERENCES pets(id_pet, id_tutor)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    INDEX idx_agendamento_data (data_hora),

    INDEX idx_agendamento_status (status),

    INDEX idx_agendamento_tutor (id_tutor)

) ENGINE=InnoDB;



INSERT INTO usuarios
(nome, login, senha_hash, perfil, ativo)
VALUES
(
    'Administrador',
    'admin',
    'SUBSTITUIR_PELO_HASH_BCRYPT_1',
    'Administrador',
    TRUE
),
(
    'Marcos Silva',
    'marcos',
    'SUBSTITUIR_PELO_HASH_BCRYPT_2',
    'Administrador',
    TRUE
),
(
    'Pedro Santos',
    'pedro',
    'SUBSTITUIR_PELO_HASH_BCRYPT_3',
    'Recepcionista',
    TRUE
);


INSERT INTO tutores
(nome, telefone, email, endereco, ativo)
VALUES
(
    'Joao da Silva',
    '(48) 99999-1111',
    'joao@email.com',
    'Rua das Flores, 100',
    TRUE
),
(
    'Maria Oliveira',
    '(48) 99999-2222',
    'maria@email.com',
    'Avenida Brasil, 200',
    TRUE
),
(
    'Carlos Souza',
    '(48) 99999-3333',
    'carlos@email.com',
    'Rua Central, 300',
    TRUE
);


INSERT INTO pets
(id_tutor, nome, especie, raca, sexo,
 data_nascimento, peso, observacoes)
VALUES
(
    1,
    'Rex',
    'Cachorro',
    'Labrador',
    'Macho',
    '2020-05-10',
    25.50,
    'Animal tranquilo e sociavel.'
),
(
    2,
    'Mimi',
    'Gato',
    'Persa',
    'Femea',
    '2022-08-15',
    4.20,
    'Possui pelagem longa.'
),
(
    3,
    'Thor',
    'Cachorro',
    'Golden Retriever',
    'Macho',
    '2021-03-20',
    30.00,
    'Gosta de atividades ao ar livre.'
);


INSERT INTO agendamentos
(id_tutor, id_pet, data_hora, tipo_consulta,
 descricao, status)
VALUES
(
    1,
    1,
    DATE_ADD(NOW(), INTERVAL 1 DAY),
    'Consulta de rotina',
    'Avaliacao geral do animal.',
    'Agendado'
),
(
    2,
    2,
    DATE_ADD(NOW(), INTERVAL 2 DAY),
    'Vacinacao',
    'Aplicacao de vacina anual.',
    'Confirmado'
),
(
    3,
    3,
    DATE_ADD(NOW(), INTERVAL 3 DAY),
    'Consulta veterinaria',
    'Verificacao geral de saude.',
    'Agendado'
);



SELECT COUNT(*) AS total_usuarios FROM usuarios;

SELECT COUNT(*) AS total_tutores FROM tutores;

SELECT COUNT(*) AS total_pets FROM pets;

SELECT COUNT(*) AS total_agendamentos FROM agendamentos;


SELECT * FROM usuarios;
SELECT * FROM tutores;
SELECT * FROM pets;
SELECT * FROM agendamentos;
