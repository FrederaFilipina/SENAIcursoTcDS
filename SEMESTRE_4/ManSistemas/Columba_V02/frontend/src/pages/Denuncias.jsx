import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AlertTriangle, RefreshCw, Send, ShieldCheck } from "lucide-react";
import { denunciaService, erroApi } from "../services/api";

const statusDisponiveis = ["PENDENTE", "EM_ANALISE", "RESOLVIDA", "ARQUIVADA"];

export default function Denuncias({ usuario }) {
  const admin = usuario?.tipo === "ADMIN";
  const location = useLocation();
  const [denuncias, setDenuncias] = useState([]);
  const [form, setForm] = useState({ id_usuario_denunciado: "", motivo: "", descricao: "" });
  const [observacoes, setObservacoes] = useState({});
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [processando, setProcessando] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro("");
    try {
      const { data } = admin ? await denunciaService.todas() : await denunciaService.minhas();
      setDenuncias(Array.isArray(data) ? data : []);
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setCarregando(false);
    }
  }, [admin]);

  useEffect(() => { carregar(); }, [carregar]);

  useEffect(() => {
    if (location.state?.idUsuarioDenunciado) {
      setForm((anterior) => ({ ...anterior, id_usuario_denunciado: String(location.state.idUsuarioDenunciado) }));
    }
  }, [location.state]);

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    setMensagem("");
    setProcessando(true);
    try {
      await denunciaService.criar({
        ...form,
        id_usuario_denunciado: Number(form.id_usuario_denunciado),
      });
      setForm({ id_usuario_denunciado: "", motivo: "", descricao: "" });
      setMensagem("Denúncia registrada. Você pode acompanhar o andamento abaixo.");
      await carregar();
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setProcessando(false);
    }
  }

  async function atualizar(denuncia, status) {
    setErro("");
    setMensagem("");
    setProcessando(true);
    try {
      await denunciaService.atualizarStatus(denuncia.id_denuncia, {
        status,
        observacao_admin: observacoes[denuncia.id_denuncia] || "",
      });
      setMensagem(`Denúncia #${denuncia.id_denuncia} atualizada.`);
      await carregar();
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setProcessando(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-title">
        {admin ? <ShieldCheck size={34} /> : <AlertTriangle size={34} />}
        <div>
          <h1>{admin ? "Análise de denúncias" : "Minhas denúncias"}</h1>
          <p>{admin ? "Revise relatos e registre o andamento da análise." : "Relate uma situação e acompanhe o andamento."}</p>
        </div>
      </div>

      {erro && <div className="alert error" role="alert">{erro}</div>}
      {mensagem && <div className="alert success" role="status">{mensagem}</div>}

      {!admin && (
        <section className="panel parchment">
          <h2><AlertTriangle size={22} /> Registrar denúncia</h2>
          <p className="form-hint">Use o ID do usuário denunciado. A denúncia é privada e só fica visível para você e para a administração.</p>
          <form className="medieval-form" onSubmit={enviar}>
            <div className="form-grid">
              <div>
                <label htmlFor="id_usuario_denunciado">ID do usuário</label>
                <input id="id_usuario_denunciado" type="number" min="1" value={form.id_usuario_denunciado} onChange={(e) => setForm({ ...form, id_usuario_denunciado: e.target.value })} required />
              </div>
              <div>
                <label htmlFor="motivo">Motivo</label>
                <input id="motivo" maxLength={100} value={form.motivo} onChange={(e) => setForm({ ...form, motivo: e.target.value })} placeholder="Ex.: assédio ou conteúdo inadequado" required />
              </div>
            </div>
            <label htmlFor="descricao">Detalhes (opcional)</label>
            <textarea id="descricao" rows="5" maxLength={5000} value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
            <button className="btn-medieval" disabled={processando}><Send size={17} />{processando ? "Enviando..." : "Enviar denúncia"}</button>
          </form>
        </section>
      )}

      <section className="panel parchment">
        <div className="panel-header">
          <h2>{admin ? "Fila de análise" : "Histórico"}</h2>
          <button type="button" className="btn-outline" onClick={carregar} disabled={carregando}>
            <RefreshCw size={16} /> Atualizar
          </button>
        </div>
        {carregando ? <p>Carregando denúncias...</p> : denuncias.length === 0 ? (
          <div className="empty-state"><AlertTriangle size={38} /><p>{admin ? "Não há denúncias para analisar." : "Você ainda não enviou denúncias."}</p></div>
        ) : (
          <div className="denuncia-lista">
            {denuncias.map((denuncia) => (
              <article className="recent-item denuncia-item" key={denuncia.id_denuncia}>
                <span className="recent-icon"><AlertTriangle size={20} /></span>
                <div className="recent-info">
                  <strong>#{denuncia.id_denuncia} · {denuncia.motivo}</strong>
                  <small>
                    {admin
                      ? `De @${denuncia.denunciante} sobre @${denuncia.denunciado}`
                      : `Usuário denunciado: @${denuncia.usuario_denunciado}`}
                    {denuncia.data_criacao ? ` · ${new Date(denuncia.data_criacao).toLocaleDateString("pt-BR")}` : ""}
                  </small>
                  {denuncia.descricao && <p>{denuncia.descricao}</p>}
                  {denuncia.observacao_admin && <p className="form-hint">Retorno da administração: {denuncia.observacao_admin}</p>}
                  {admin && (
                    <div className="denuncia-admin-acoes">
                      <input aria-label={`Observação administrativa da denúncia ${denuncia.id_denuncia}`} maxLength={2000} placeholder="Observação para o registro" value={observacoes[denuncia.id_denuncia] ?? denuncia.observacao_admin ?? ""} onChange={(e) => setObservacoes({ ...observacoes, [denuncia.id_denuncia]: e.target.value })} />
                      {statusDisponiveis.map((status) => (
                        <button type="button" className="btn-outline" key={status} disabled={processando || denuncia.status === status} onClick={() => atualizar(denuncia, status)}>{status.replace("_", " ")}</button>
                      ))}
                    </div>
                  )}
                </div>
                <span className="selo-status">{denuncia.status?.replace("_", " ")}</span>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
