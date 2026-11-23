# Backend Columba

## Instalação
1. Crie o banco executando `database/columa.sql`.
2. ~~Execute uma vez `database/migration_columba.sql` para acrescentar perfil administrativo, bloqueios e controle de tentativas.~~
3. Copie `.env.example` para `.env` e preencha as credenciais.
4. Instale dependências com `npm install`.
5. Inicie com `npm run dev`.

## Geolocalização e distância
No cadastro e na alteração do endereço, `geolocalizacaoService.js` consulta o Nominatim (OpenStreetMap) e salva latitude/longitude no registro do usuário. A consulta depende de conexão com a internet e de endereço suficientemente completo. O Nominatim é um serviço público com política de uso e limite de requisições; para produção, implemente cache/filas ou contrate um provedor de geocodificação. Não faça consultas em massa.

A distância usa Haversine (linha reta sobre a superfície terrestre), não uma rota real de voo.

## Estimativa de tempo
A velocidade da tabela `aves` é interpretada em km/h. Como o questionário e o SQL não definem uma fórmula quantitativa para resistência e orientação, foi adotada uma regra inicial explícita:
- fator de resistência = `0.70 + resistencia * 0.003` (0,70 a 1,00);
- fator de orientação = `0.85 + orientacao * 0.0015` (0,85 a 1,00);
- velocidade efetiva = `velocidade * fator_resistencia * fator_orientacao`;
- minutos = `ceil(distancia_km / velocidade_efetiva * 60)`, mínimo de 1 minuto.

Assim, resistência e orientação maiores reduzem o tempo estimado. Esses coeficientes são parâmetros de negócio sugeridos para iniciar os testes, não valores fornecidos pelo cliente. Ajuste-os após validação com o responsável pelo projeto. A estimativa não considera clima, vento, relevo, pausas reais ou rotas de voo.

## Entrega e leitura
O servidor atualiza postagens vencidas a cada minuto. A API oculta o conteúdo das cartas recebidas enquanto o status não for `ENTREGUE`. O cálculo do percentual é uma estimativa temporal linear, não GPS em tempo real.

## Autenticação
JWT com validade de 2 horas; senha bcrypt; após cinco tentativas inválidas, o e-mail fica bloqueado por dez minutos. A promoção de administrador é manual via SQL (comentada na migration).

## Rotas principais
- `POST /api/auth/cadastro`, `POST /api/auth/login`
- `GET/PUT/DELETE /api/usuarios/perfil`; `GET /api/usuarios` (ADMIN)
- `GET /api/aves`; `POST/PUT /api/aves` (ADMIN)
- `POST/GET /api/cartas` (GET aceita `?tipo=enviadas` ou `?tipo=recebidas`)
- `GET /api/postagens/:id/acompanhar`
- `GET/POST /api/amizades`; `POST /api/amizades/:id/bloquear`; `DELETE /api/amizades/:id/bloquear`
- `GET /api/notificacoes`; `PATCH /api/notificacoes/:id/lida`
- `POST /api/postagens/processar-entregas` (ADMIN; também executado automaticamente pelo servidor)

Todas as rotas privadas exigem `Authorization: Bearer <token>`.

## Pontos que ainda precisam de integração/decisão
- Recuperação de senha: o questionário solicita recuperação, mas não há provedor de e-mail/configuração SMTP no projeto. Não foi implementado envio de link para não expor um token de redefinição pela API.
- Denúncias e moderação administrativa: não existem tabelas de denúncias no `columa.sql`; precisam ser especificadas antes de implementar.
- O chat em tempo real e personalização/skins de aves não estão modelados no SQL atual.
- Exclusão de usuário: as FKs do SQL original não definem `ON DELETE CASCADE`; a exclusão pode falhar quando houver cartas, postagens, amizades ou notificações relacionadas. Defina política de retenção/anonimização antes de habilitar exclusão definitiva em produção.
- A rota `GET /api/usuarios` é administrativa e retorna dados básicos, sem senha.
