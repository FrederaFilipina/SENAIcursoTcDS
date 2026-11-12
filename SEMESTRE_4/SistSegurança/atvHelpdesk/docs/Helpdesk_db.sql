CREATE DATABASE IF NOT EXISTS helpdesk_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;

USE helpdesk_db;


CREATE TABLE usuarios (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    perfil ENUM('Solicitante', 'Técnico') NOT NULL,
    data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uk_usuario_email (email)

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;


CREATE TABLE categorias (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    descricao VARCHAR(255) DEFAULT NULL,

    PRIMARY KEY (id),
    UNIQUE KEY uk_categoria_nome (nome)

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;


CREATE TABLE chamados (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    numero_chamado BIGINT UNSIGNED NOT NULL,
    assunto VARCHAR(150) NOT NULL,
    descricao TEXT NOT NULL,
    categoria_id INT UNSIGNED NOT NULL,
    prioridade ENUM('Baixa', 'Média', 'Alta')
        NOT NULL DEFAULT 'Média',
    solicitante_id INT UNSIGNED NOT NULL,
    tecnico_responsavel_id INT UNSIGNED NULL,
    data_abertura DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Aberto', 'Em atendimento', 'Finalizado')
        NOT NULL DEFAULT 'Aberto',

    PRIMARY KEY (id),
    UNIQUE KEY uk_numero_chamado (numero_chamado),

    INDEX idx_status (status),
    INDEX idx_assunto (assunto),
    INDEX idx_data_abertura (data_abertura),
    INDEX idx_solicitante (solicitante_id),
    INDEX idx_tecnico (tecnico_responsavel_id),

    CONSTRAINT fk_chamados_categoria
        FOREIGN KEY (categoria_id)
        REFERENCES categorias(id),

    CONSTRAINT fk_chamados_solicitante
        FOREIGN KEY (solicitante_id)
        REFERENCES usuarios(id),

    CONSTRAINT fk_chamados_tecnico
        FOREIGN KEY (tecnico_responsavel_id)
        REFERENCES usuarios(id)
);


CREATE TABLE historico_atendimentos (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,

    chamado_id INT UNSIGNED NOT NULL,

    tecnico_id INT UNSIGNED NOT NULL,

    tipo_acao ENUM('ATRIBUICAO', 'ATENDIMENTO', 'FINALIZACAO')
        NOT NULL DEFAULT 'ATENDIMENTO',

    data_hora_atendimento DATETIME
        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    observacao TEXT NOT NULL,

    solucao TEXT DEFAULT NULL,

    status_resultante ENUM('Aberto', 'Em atendimento', 'Finalizado')
        NOT NULL,

    PRIMARY KEY (id),

    KEY idx_historico_chamado (chamado_id),
    KEY idx_historico_tecnico (tecnico_id),
    KEY idx_historico_data (data_hora_atendimento),

    CONSTRAINT fk_historico_chamado
        FOREIGN KEY (chamado_id)
        REFERENCES chamados (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_historico_tecnico
        FOREIGN KEY (tecnico_id)
        REFERENCES usuarios (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_0900_ai_ci;


