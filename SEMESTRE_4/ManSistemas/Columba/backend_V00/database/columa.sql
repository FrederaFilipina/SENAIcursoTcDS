CREATE DATABASE columba;
USE columba;



CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    foto_perfil VARCHAR(255),

    cep VARCHAR(10),
    rua VARCHAR(150),
    numero VARCHAR(20),
    bairro VARCHAR(100),
    cidade VARCHAR(100),
    estado VARCHAR(100),
    pais VARCHAR(100),
    
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),

    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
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
    id_carta_resposta INT,
    conteudo TEXT NOT NULL,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_remetente)
        REFERENCES usuarios(id_usuario),

    FOREIGN KEY (id_destinatario)
        REFERENCES usuarios(id_usuario),

    FOREIGN KEY (id_carta_resposta)
        REFERENCES cartas(id_carta)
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

    FOREIGN KEY (id_carta)
        REFERENCES cartas(id_carta),

    FOREIGN KEY (id_ave)
        REFERENCES aves(id_ave)
);


CREATE TABLE amizades (
    id_amizade INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_amigo INT NOT NULL,

    status VARCHAR(20) DEFAULT 'PENDENTE',

    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario),

    FOREIGN KEY (id_amigo)
        REFERENCES usuarios(id_usuario),

    UNIQUE (id_usuario, id_amigo)
);


CREATE TABLE notificacoes (
    id_notificacao INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_carta INT,
    id_postagem INT,

    titulo VARCHAR(100) NOT NULL,
    mensagem TEXT NOT NULL,

    lida BOOLEAN DEFAULT FALSE,
    data_criacao DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario),

    FOREIGN KEY (id_carta)
        REFERENCES cartas(id_carta),

    FOREIGN KEY (id_postagem)
        REFERENCES postagens(id_postagem)
);
