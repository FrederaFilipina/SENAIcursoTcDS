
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

  // Enviar solicitação
  async function solicitar(e) {
    e.preventDefault();

    setErro("");
    setMensagem("");

    const id = Number(idAmigo);

    if (!Number.isInteger(id) || id <= 0) {
      setErro("Informe um ID de usuário válido.");
      return;
    }

    setProcessando("solicitar");

    try {
      await amizadeService.solicitar(id);

      setMensagem("Solicitação de amizade enviada!");
      setIdAmigo("");

      await carregar();
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setProcessando(null);
    }
  }

  // Aceitar ou recusar solicitação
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
            : "Solicitação recusada.")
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
      setErro("Não foi possível identificar o usuário.");
      return;
    }

    const confirmar = window.confirm(
      "Deseja realmente bloquear este usuário?"
    );

    if (!confirmar) return;

    setErro("");
    setMensagem("");
    setProcessando(`bloquear-${idUsuario}`);

    try {
      await amizadeService.bloquear(idUsuario);

      setMensagem("Usuário bloqueado com sucesso!");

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
    <div className="page-container">
      {/* TÍTULO */}
      <div className="page-title">
        <Users size={34} />

        <div>
          <h1>Amizades do Reino</h1>
          <p>
            Encontre viajantes e fortaleça suas alianças.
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

        <p>
          Informe o ID de um viajante para enviar uma
          solicitação de amizade.
        </p>

        <form
          onSubmit={solicitar}
          className="inline-form"
        >
          <input
            type="number"
            min="1"
            step="1"
            placeholder="ID do usuário"
            value={idAmigo}
            onChange={(e) =>
              setIdAmigo(e.target.value)
            }
            required
          />

          <button
            type="submit"
            className="btn-medieval"
            disabled={processando !== null}
          >
            <UserPlus size={18} />
            Enviar solicitação
          </button>
        </form>
      </section>

      {/* SOLICITAÇÕES RECEBIDAS */}
      <section className="panel parchment">
        <div className="panel-header">
          <h2>
            <Clock size={22} />
            Solicitações recebidas
          </h2>

          <span className="selo-status">
            {recebidas.length} pendentes
          </span>
        </div>

        {carregando ? (
          <p>Consultando solicitações...</p>
        ) : recebidas.length === 0 ? (
          <div className="empty-state">
            <Users size={36} />
            <p>
              Nenhuma solicitação recebida.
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
                    <h3>{amigo.nome || "Usuário"}</h3>
                    <p>
                      @{amigo.username || "sem-usuario"}
                    </p>
                    <small>
                      Deseja fazer amizade com você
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

      {/* SOLICITAÇÕES ENVIADAS */}
      <section className="panel parchment">
        <div className="panel-header">
          <h2>
            <Clock size={22} />
            Solicitações enviadas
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
              Nenhuma solicitação aguardando resposta.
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
                    <h3>{amigo.nome || "Usuário"}</h3>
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
              Você ainda não possui amigos.
            </p>
            <small>
              Envie solicitações para criar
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
          <h3>{amigo.nome || "Usuário"}</h3>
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
      </div>

    </div>
  ))}
</div>

        )}
      </section>
    </div>
  );
}
