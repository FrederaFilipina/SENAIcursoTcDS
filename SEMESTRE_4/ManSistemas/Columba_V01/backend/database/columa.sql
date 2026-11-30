-- ==========================================
-- BANCO DE DADOS: COLUMBA
-- ==========================================
CREATE DATABASE IF NOT EXISTS columba;
USE columba;

CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    deve_trocar_senha BOOLEAN NOT NULL DEFAULT FALSE,
    foto_perfil VARCHAR(255),
    tipo ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    cep VARCHAR(10), rua VARCHAR(150), numero VARCHAR(20), bairro VARCHAR(100),
    cidade VARCHAR(100), estado VARCHAR(100), pais VARCHAR(100),
    latitude DECIMAL(10,7), longitude DECIMAL(10,7),
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE controle_login (
    email VARCHAR(150) PRIMARY KEY,
    tentativas INT NOT NULL DEFAULT 0,
    bloqueado_ate DATETIME NULL
);

-- Bloqueio é uma restrição de interação entre usuários, não uma denúncia.
CREATE TABLE bloqueios (
    id_bloqueio INT AUTO_INCREMENT PRIMARY KEY,
    id_bloqueador INT NOT NULL,
    id_bloqueado INT NOT NULL,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_bloqueio (id_bloqueador, id_bloqueado),
    CONSTRAINT fk_bloqueador FOREIGN KEY (id_bloqueador)
      REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_bloqueado FOREIGN KEY (id_bloqueado)
      REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

CREATE TABLE aves (
    id_ave INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    imagem VARCHAR(255),
    velocidade DECIMAL(5,2) NOT NULL,
    resistencia INT DEFAULT 50,
    orientacao INT DEFAULT 50,
    disponivel BOOLEAN DEFAULT TRUE
);

CREATE TABLE cartas (
    id_carta INT AUTO_INCREMENT PRIMARY KEY,
    id_remetente INT NOT NULL,
    id_destinatario INT NOT NULL,
    id_carta_resposta INT NULL,
    conteudo TEXT NOT NULL,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cartas_remetente FOREIGN KEY (id_remetente)
      REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_cartas_destinatario FOREIGN KEY (id_destinatario)
      REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_cartas_resposta FOREIGN KEY (id_carta_resposta)
      REFERENCES cartas(id_carta) ON DELETE CASCADE
);

CREATE TABLE postagens (
    id_postagem INT AUTO_INCREMENT PRIMARY KEY,
    id_carta INT NOT NULL UNIQUE,
    id_ave INT NOT NULL,
    status VARCHAR(30) DEFAULT 'AGUARDANDO',
    distancia_km DECIMAL(10,2),
    tempo_estimado_min INT,
    data_envio DATETIME DEFAULT CURRENT_TIMESTAMP,
    previsao_entrega DATETIME,
    data_entrega DATETIME,
    CONSTRAINT fk_postagens_carta FOREIGN KEY (id_carta)
      REFERENCES cartas(id_carta) ON DELETE CASCADE,
    CONSTRAINT fk_postagens_ave FOREIGN KEY (id_ave)
      REFERENCES aves(id_ave)
);

CREATE TABLE amizades (
    id_amizade INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_amigo INT NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDENTE',
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_amizade (id_usuario, id_amigo),
    CONSTRAINT fk_amizades_usuario FOREIGN KEY (id_usuario)
      REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_amizades_amigo FOREIGN KEY (id_amigo)
      REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

CREATE TABLE notificacoes (
    id_notificacao INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_carta INT NULL,
    id_postagem INT NULL,
    titulo VARCHAR(100) NOT NULL,
    mensagem TEXT NOT NULL,
    lida BOOLEAN DEFAULT FALSE,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notificacoes_usuario FOREIGN KEY (id_usuario)
      REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_notificacoes_carta FOREIGN KEY (id_carta)
      REFERENCES cartas(id_carta) ON DELETE CASCADE,
    CONSTRAINT fk_notificacoes_postagem FOREIGN KEY (id_postagem)
      REFERENCES postagens(id_postagem) ON DELETE CASCADE
);

CREATE TABLE denuncias (
    id_denuncia INT AUTO_INCREMENT PRIMARY KEY,
    id_denunciante INT NOT NULL,
    id_denunciado INT NOT NULL,
    motivo VARCHAR(100) NOT NULL,
    descricao TEXT NULL,
    status ENUM('PENDENTE','EM_ANALISE','RESOLVIDA','ARQUIVADA') NOT NULL DEFAULT 'PENDENTE',
    observacao_admin TEXT NULL,
    analisado_por INT NULL,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_denuncias_denunciante FOREIGN KEY (id_denunciante)
      REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_denuncias_denunciado FOREIGN KEY (id_denunciado)
      REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_denuncias_admin FOREIGN KEY (analisado_por)
      REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    INDEX idx_denuncias_status (status),
    INDEX idx_denuncias_denunciado (id_denunciado)
);


INSERT INTO aves 
    (nome, imagem, velocidade, resistencia, orientacao, disponivel)
VALUES
    ('Pombo-correio', '/aves/pombo.png', 80.00, 90, 100, TRUE),
    ('Falcão-peregrino', '/aves/falcao.png', 120.00, 75, 85, TRUE),
    ('Coruja', '/aves/coruja.png', 45.00, 80, 95, TRUE),
    ('Andorinha', '/aves/andorinha.png', 65.00, 95, 80, TRUE),
    ('Águia-real', '/aves/aguia.png', 95.00, 100, 90, TRUE);