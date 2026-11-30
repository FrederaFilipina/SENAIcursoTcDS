
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  UserPlus,
  ShieldBan,
  Check,
  X,
  Clock,
  Feather,
  AlertTriangle,
  UserMinus,
} from "lucide-react";

import { amizadeService, erroApi } from "../services/api";

export default function Amizades() {
  const [amizades, setAmizades] = useState([]);
  const [idAmigo, setIdAmigo] = useState("");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [processando, setProcessando] = useState(null);

  // Buscar amizades no backend
  const carregar = useCallback(async () => {
    try {
      const resposta = await amizadeService.listar();

      const dados = resposta.data;

      setAmizades(
        Array.isArray(dados)
          ? dados
          : Array.isArray(dados?.amizades)
          ? dados.amizades
          : []
      );
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Enviar solicitaÃ§Ã£o
  async function solicitar(e) {
    e.preventDefault();

    setErro("");
    setMensagem("");

    const username = idAmigo.trim().replace(/^@/, "");

    if (!username || username.length > 50) {
      setErro("Informe o nome de usuario da pessoa.");
      return;
    }

    setProcessando("solicitar");

    try {
      await amizadeService.solicitar(username);

      setMensagem("SolicitaÃ§Ã£o de amizade enviada!");
      setIdAmigo("");

      await carregar();
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setProcessando(null);
    }
  }

  // Aceitar ou recusar solicitaÃ§Ã£o
  async function responder(idAmizade, acao) {
    setErro("");
    setMensagem("");
    setProcessando(`responder-${idAmizade}`);

    try {
      const resposta =
        acao === "aceitar"
          ? await amizadeService.aceitar(idAmizade)
          : await amizadeService.recusar(idAmizade);

      setMensagem(
        resposta.data?.mensagem ||
          (acao === "aceitar"
            ? "Amizade aceita com sucesso!"
            : "SolicitaÃ§Ã£o recusada.")
      );

      await carregar();
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setProcessando(null);
    }
  }

  // Bloquear amigo
  async function bloquear(idUsuario) {
    if (!idUsuario) {
      setErro("NÃ£o foi possÃ­vel identificar o usuÃ¡rio.");
      return;
    }

    const confirmar = window.confirm(
      "Deseja realmente bloquear este usuÃ¡rio?"
    );

    if (!confirmar) return;

    setErro("");
    setMensagem("");
    setProcessando(`bloquear-${idUsuario}`);

    try {
      await amizadeService.bloquear(idUsuario);

      setMensagem("UsuÃ¡rio bloqueado com sucesso!");

      await carregar();
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setProcessando(null);
    }
  }

  async function desfazerAmizade(amigo) {
    const confirmar = window.confirm(
      `Deseja desfazer a amizade com ${amigo.nome || "este usuÃ¡rio"}?`
    );
    if (!confirmar) return;

    setErro("");
    setMensagem("");
    setProcessando(`desfazer-${amigo.id_amizade}`);
    try {
      const { data } = await amizadeService.desfazer(amigo.id_amizade);
      setMensagem(data?.mensagem || "Amizade desfeita.");
      await carregar();
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setProcessando(null);
    }
  }

  // Separar amizades por status
  const recebidas = amizades.filter(
    (amizade) =>
      amizade.status === "PENDENTE" &&
      amizade.direcao === "RECEBIDA"
  );

  const enviadas = amizades.filter(
    (amizade) =>
      amizade.status === "PENDENTE" &&
      amizade.direcao === "ENVIADA"
  );

  const confirmadas = amizades.filter(
    (amizade) =>
      amizade.status === "ACEITA" ||
      amizade.status === "ACEITO"
  );

  return (
    <div className="page-container amizades-page">
      {/* TÃTULO */}
      <div className="page-title">
        <Users size={34} />

        <div>
          <h1>Amizades do Reino</h1>
          <p>
            Encontre viajantes e fortaleÃ§a suas alianÃ§as.
          </p>
        </div>
      </div>

      {/* MENSAGENS */}
      {erro && (
        <div className="alert error" role="alert">
          {erro}
        </div>
      )}

      {mensagem && (
        <div className="alert success" role="status">
          {mensagem}
        </div>
      )}

      {/* ADICIONAR AMIGO */}
      <section className="panel parchment">
        <h2>
          <UserPlus size={22} />
          Adicionar amigo
        </h2>

        <p>Informe o nome de usuário da pessoa que deseja adicionar.</p>

        <form
          onSubmit={solicitar}
          className="inline-form"
        >
          <input
            aria-label="Nome de usuário"
            type="text"
            autoCapitalize="none"
            autoComplete="off"
            maxLength={50}
            placeholder="@nomeusuario"
            value={idAmigo}
            onChange={(e) => setIdAmigo(e.target.value)}
            required
          />

          <button
            type="submit"
            className="btn-medieval"
            disabled={processando !== null}
          >
            <UserPlus size={18} />
            Enviar solicitaÃ§Ã£o
          </button>
        </form>
      </section>

      {/* SOLICITAÃ‡Ã•ES RECEBIDAS */}
      <section className="panel parchment">
        <div className="panel-header">
          <h2>
            <Clock size={22} />
            SolicitaÃ§Ãµes recebidas
          </h2>

          <span className="selo-status">
            {recebidas.length} pendentes
          </span>
        </div>

        {carregando ? (
          <p>Consultando solicitaÃ§Ãµes...</p>
        ) : recebidas.length === 0 ? (
          <div className="empty-state">
            <Users size={36} />
            <p>
              Nenhuma solicitaÃ§Ã£o recebida.
            </p>
          </div>
        ) : (
          <div className="solicitacoes-lista">
            {recebidas.map((amigo) => (
              <div
                className="solicitacao-item"
                key={amigo.id_amizade}
              >
                <div className="solicitacao-usuario">
                  <div className="friend-avatar">
                    {amigo.nome?.charAt(0).toUpperCase() || "?"}
                  </div>

                  <div>
                    <h3>{amigo.nome || "UsuÃ¡rio"}</h3>
                    <p>
                      @{amigo.username || "sem-usuario"}
                    </p>
                    <small>
                      Deseja fazer amizade com vocÃª
                    </small>
                  </div>
                </div>

                <div className="solicitacao-acoes">
                  <button
                    type="button"
                    className="btn-aceitar"
                    disabled={processando !== null}
                    onClick={() =>
                      responder(
                        amigo.id_amizade,
                        "aceitar"
                      )
                    }
                  >
                    <Check size={18} />
                    Aceitar
                  </button>

                  <button
                    type="button"
                    className="btn-recusar"
                    disabled={processando !== null}
                    onClick={() =>
                      responder(
                        amigo.id_amizade,
                        "recusar"
                      )
                    }
                  >
                    <X size={18} />
                    Recusar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SOLICITAÃ‡Ã•ES ENVIADAS */}
      <section className="panel parchment">
        <div className="panel-header">
          <h2>
            <Clock size={22} />
            SolicitaÃ§Ãµes enviadas
          </h2>

          <span className="selo-status">
            {enviadas.length} aguardando
          </span>
        </div>

        {carregando ? (
          <p>Carregando...</p>
        ) : enviadas.length === 0 ? (
          <div className="empty-state">
            <Clock size={36} />
            <p>
              Nenhuma solicitaÃ§Ã£o aguardando resposta.
            </p>
          </div>
        ) : (
          <div className="solicitacoes-lista">
            {enviadas.map((amigo) => (
              <div
                className="solicitacao-item"
                key={amigo.id_amizade}
              >
                <div className="solicitacao-usuario">
                  <div className="friend-avatar">
                    {amigo.nome?.charAt(0).toUpperCase() || "?"}
                  </div>

                  <div>
                    <h3>{amigo.nome || "UsuÃ¡rio"}</h3>
                    <p>
                      @{amigo.username || "sem-usuario"}
                    </p>
                  </div>
                </div>

                <span className="selo-status">
                  Aguardando resposta
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* LISTA DE AMIGOS */}
      <section className="panel parchment">
        <div className="panel-header">
          <h2>
            <Users size={22} />
            Minha lista de amigos
          </h2>

          <span className="selo-status entregue">
            {confirmadas.length} amigos
          </span>
        </div>

        {carregando ? (
          <p>Carregando amigos...</p>
        ) : confirmadas.length === 0 ? (
          <div className="empty-state">
            <Users size={40} />
            <p>
              VocÃª ainda nÃ£o possui amigos.
            </p>
            <small>
              Envie solicitaÃ§Ãµes para criar
              novas amizades.
            </small>
          </div>
        ) : (
          
<div className="lista-amigos">
  {confirmadas.map((amigo) => (
    <div className="amigo-item" key={amigo.id_amizade}>

      <div className="amigo-info">
        <div className="friend-avatar">
          {amigo.nome?.charAt(0).toUpperCase() || "?"}
        </div>

        <div className="amigo-detalhes">
          <h3>{amigo.nome || "UsuÃ¡rio"}</h3>
          <p>@{amigo.username || "sem-usuario"}</p>
        </div>
      </div>

      <div className="amigo-acoes">
        <Link
          to="/escrever"
          state={{
            destinatarioId: amigo.id_amigo,
            destinatarioNome: amigo.nome,
          }}
          className="btn-medieval"
        >
          <Feather size={16} />
          Escrever carta
        </Link>

        <button
          type="button"
          className="btn-outline"
          disabled={processando !== null}
          onClick={() => bloquear(amigo.id_amigo)}
        >
          <ShieldBan size={16} />
          Bloquear
        </button>
        <button
          type="button"
          className="btn-outline"
          disabled={processando !== null}
          onClick={() => desfazerAmizade(amigo)}
        >
          <UserMinus size={16} />
          Desfazer amizade
        </button>
        <Link
          to="/denuncias"
          state={{ idUsuarioDenunciado: amigo.id_amigo }}
          className="btn-outline"
        >
          <AlertTriangle size={16} />
          Denunciar
        </Link>
      </div>

    </div>
  ))}
</div>

        )}
      </section>
    </div>
  );
}
