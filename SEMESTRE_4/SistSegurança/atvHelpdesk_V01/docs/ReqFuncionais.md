# Requisitos Funcionais – Sistema Helpdesk

## 1. Autenticação e controle de acesso

**RF01 – Autenticação de usuários:** O sistema deverá permitir que os usuários realizem login utilizando e-mail e senha, validando as credenciais informadas. Os campos obrigatórios deverão ser verificados antes da autenticação. Em caso de falha, deverá apresentar a mensagem "E-mail ou senha inválidos", mantendo o usuário na tela de login para uma nova tentativa. Em caso de sucesso, deverá redirecionar o usuário para a interface principal.

**RF02 – Controle de acesso por perfil:** O sistema deverá identificar os perfis Solicitante e Técnico, disponibilizando funcionalidades de acordo com as permissões de cada perfil.

**RF03 – Gerenciamento de sessão:** O sistema deverá permitir que o usuário encerre sua sessão por meio da funcionalidade de logout, encerrando o acesso autenticado e redirecionando-o à tela de login. O sistema deverá impedir novos acessos às interfaces internas após o encerramento da sessão.

---

## 2. Interface principal

**RF04 – Exibição de informações do usuário:** O sistema deverá apresentar o nome e o perfil do usuário autenticado na interface principal.

**RF05 – Painel de chamados:** O sistema deverá apresentar a quantidade de chamados classificados pelos status Aberto, Em atendimento e Finalizado, considerando apenas os chamados do próprio usuário para Solicitantes e todos os chamados para Técnicos.

---

## 3. Abertura e consulta de chamados

**RF06 – Abertura de chamados:** O sistema deverá permitir que os Solicitantes registrem novos chamados, informando assunto, descrição, categoria e prioridade (Baixa, Média ou Alta).

**RF07 – Identificação automática do chamado:** O sistema deverá gerar um número de identificação único, registrar a data e hora de abertura, vincular o usuário autenticado como solicitante e definir o status inicial como Aberto.

**RF08 – Listagem de chamados:** O sistema deverá apresentar os chamados cadastrados em uma tabela, exibindo número, assunto, categoria, prioridade, data de abertura e status, respeitando as permissões de visualização de cada perfil. Os dados deverão ser carregados automaticamente ao acessar a interface.

**RF09 – Pesquisa de chamados:** O sistema deverá permitir a pesquisa de chamados pelo número de identificação ou assunto, atualizando a listagem conforme os critérios informados após a confirmação da busca.

**RF10 – Visualização de detalhes e histórico:** O sistema deverá permitir a consulta das informações completas e do histórico de atendimento de um chamado, respeitando as permissões de acesso de cada perfil.

**RF11 – Edição de chamados:** O sistema deverá permitir que o Solicitante edite seus próprios chamados exclusivamente enquanto estiverem com o status Aberto.

**RF12 – Exclusão de chamados:** O sistema deverá permitir que o Solicitante exclua seus próprios chamados somente quando estiverem com status Aberto e não possuírem registros de atendimento, solicitando confirmação antes da exclusão.

---

## 4. Atendimento e gerenciamento de chamados

**RF13 – Gestão de chamados pelos Técnicos:** O sistema deverá disponibilizar uma interface exclusiva para Técnicos, permitindo visualizar todos os chamados, selecionar aqueles que serão atendidos e acessar suas informações completas. O acesso deverá ser restrito aos usuários com perfil Técnico.

**RF14 – Ordenação de chamados:** O sistema deverá apresentar os chamados em ordem cronológica de abertura, do mais antigo para o mais recente, utilizando um algoritmo de ordenação implementado na aplicação.

**RF15 – Atribuição de chamados:** O sistema deverá permitir que um Técnico assuma um chamado com status Aberto, vinculando seu usuário como responsável e alterando automaticamente o status para Em atendimento.

**RF16 – Registro de atendimento:** O sistema deverá permitir que o Técnico responsável registre observações sobre o atendimento e a solução aplicada, informando a data e hora do atendimento. Esse campo deverá ser preenchido inicialmente com o momento atual, permitindo sua alteração antes de salvar o registro. A descrição da solução deverá ser obrigatória para a finalização do chamado.

**RF17 – Finalização de chamados:** O sistema deverá permitir que o Técnico responsável finalize um chamado, exigindo o preenchimento da descrição da solução e alterando seu status para Finalizado.

**RF18 – Histórico de atendimento:** O sistema deverá registrar todas as atualizações realizadas nos chamados, identificando o chamado, o Técnico responsável pela atualização, a data e hora do atendimento, as observações registradas e o status resultante, preservando os registros anteriores.

---

## 5. Validações e segurança

**RF19 – Validação de dados:** O sistema deverá validar os campos obrigatórios e os valores informados durante a abertura, edição e atendimento dos chamados, apresentando alertas em caso de ausência de preenchimento ou dados inválidos.

**RF20 – Controle de integridade e permissões dos atendimentos:** O sistema deverá implementar verificações automáticas para impedir operações indevidas, incluindo:

- Finalizar chamados sem o preenchimento da descrição da solução.
- Registrar atendimentos com data e hora anteriores à abertura do chamado ou posteriores ao momento atual.
- Alterar chamados que já estejam com status Finalizado.
- Permitir que Técnicos diferentes do responsável atualizem um atendimento.
- Permitir que um chamado que já possui responsável seja assumido por outro Técnico.
- Permitir acesso às funcionalidades de atendimento e gestão por usuários sem perfil Técnico, validando as permissões também no servidor.

**RF21 – Navegação entre interfaces:** O sistema deverá disponibilizar meios para que o usuário retorne à interface principal a partir das interfaces de abertura e consulta de chamados e de atendimento e gestão de chamados, respeitando as permissões de acesso de cada perfil.