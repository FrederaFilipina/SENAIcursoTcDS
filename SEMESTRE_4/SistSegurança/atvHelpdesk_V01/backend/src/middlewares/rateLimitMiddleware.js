const tentativasLogin = new Map();

const MAX_TENTATIVAS = 5;
const TEMPO_BLOQUEIO = 15 * 60 * 1000;
const INTERVALO_LIMPEZA = 5 * 60 * 1000;

let ultimaLimpeza = Date.now();

function limparRegistrosExpirados(agora) {
    if (agora - ultimaLimpeza < INTERVALO_LIMPEZA) {
        return;
    }

    for (const [ip, registro] of tentativasLogin) {
        if (
            registro.bloqueadoAte &&
            registro.bloqueadoAte <= agora
        ) {
            tentativasLogin.delete(ip);
        }
    }

    ultimaLimpeza = agora;
}

export function limitarLogin(req, res, next) {
    const ip = req.ip;
    const agora = Date.now();

    limparRegistrosExpirados(agora);

    const registro = tentativasLogin.get(ip);

    if (registro && registro.bloqueadoAte > agora) {
        const tempoRestante = Math.ceil(
            (registro.bloqueadoAte - agora) / 1000
        );

        res.setHeader("Retry-After", tempoRestante);

        return res.status(429).json({
            mensagem: "Muitas tentativas de login. Tente novamente mais tarde.",
            segundosRestantes: tempoRestante
        });
    }

    if (registro && registro.bloqueadoAte && registro.bloqueadoAte <= agora) {
        tentativasLogin.delete(ip);
    }

    res.locals.registrarResultadoLogin = (sucesso) => {
        if (sucesso) {
            tentativasLogin.delete(ip);
            return;
        }

        const atual = tentativasLogin.get(ip) || {
            quantidade: 0,
            bloqueadoAte: null
        };

        atual.quantidade++;

        if (atual.quantidade >= MAX_TENTATIVAS) {
            atual.bloqueadoAte = Date.now() + TEMPO_BLOQUEIO;
        }

        tentativasLogin.set(ip, atual);
    };

    next();
}
