INSERT INTO usuarios
    (id, nome, email, senha_hash, perfil)
VALUES
    (1, 'Carlos Silva', 'carlos@email.com',
     '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
     'Solicitante'),

    (2, 'Ana Souza', 'ana@email.com',
     '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
     'Solicitante'),

    (3, 'Marcos Oliveira', 'marcos@email.com',
     '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
     'Técnico'),

    (4, 'Fernanda Costa', 'fernanda@email.com',
     '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
     'Técnico');


INSERT INTO categorias
    (id, nome, descricao)
VALUES
    (1, 'Hardware', 'Problemas relacionados aos equipamentos.'),

    (2, 'Software', 'Problemas relacionados aos programas e sistemas.'),

    (3, 'Rede', 'Problemas relacionados à conexão e infraestrutura de rede.');


INSERT INTO chamados
    (id, numero_chamado, assunto, descricao,
     categoria_id, prioridade, solicitante_id,
     tecnico_responsavel_id, data_abertura, status)
VALUES

    (1, 100001, 'Computador não liga',
     'O computador não apresenta sinal de energia ao pressionar o botão.',
     1, 'Alta', 1, NULL,
     '2026-11-11 08:00:00', 'Aberto'),

    (2, 100002, 'Erro ao abrir sistema',
     'O sistema apresenta uma mensagem de erro durante a inicialização.',
     2, 'Média', 2, 3,
     '2026-11-10 09:00:00', 'Em atendimento'),

    (3, 100003, 'Problema de conexão',
     'O computador não consegue acessar a rede interna da empresa.',
     3, 'Alta', 1, 4,
     '2026-11-09 10:00:00', 'Finalizado');


INSERT INTO historico_atendimentos
    (id, chamado_id, tecnico_id, tipo_acao,
     data_hora_atendimento, observacao, solucao, status_resultante)
VALUES

    (1, 2, 3, 'ATRIBUICAO',
     '2026-11-10 09:30:00',
     'Chamado assumido pelo técnico responsável.',
     NULL,
     'Em atendimento'),

    (2, 3, 4, 'ATRIBUICAO',
     '2026-11-09 10:30:00',
     'Chamado assumido para análise da conexão de rede.',
     NULL,
     'Em atendimento'),

    (3, 3, 4, 'FINALIZACAO',
     '2026-11-09 11:30:00',
     'Realizados testes de conectividade e verificação da infraestrutura.',
     'Configuração de rede corrigida. Conexão restabelecida e testada.',
     'Finalizado');