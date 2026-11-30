
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Feather, Bird, Send } from "lucide-react";
import { aveService, cartaService, erroApi } from "../services/api";

export default function EscreverCarta() {
  const [destinatario, setDestinatario] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [ave, setAve] = useState("");
  const [aves, setAves] = useState([]);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    aveService.listar()
      .then(({ data }) => setAves(data))
      .catch((error) => setErro(erroApi(error)));
  }, []);

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      await cartaService.enviar({
        destinatario: Number(destinatario),
        id_ave: Number(ave),
        conteudo,
      });

      navigate("/enviadas", {
        state: { mensagem: "Sua carta iniciou a viagem!" }
      });
    } catch (error) {
      setErro(erroApi(error));
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-title">
        <Feather size={34} />
        <div>
          <h1>Escrever uma carta</h1>
          <p>Prepare uma mensagem para atravessar o reino.</p>
        </div>
      </div>

      <section className="panel parchment letter-editor">
        <div className="letter-heading">
          <span>✦ NOVA CORRESPONDÊNCIA ✦</span>
          <h2>Uma mensagem especial</h2>
        </div>

        {erro && <div className="alert error">{erro}</div>}

        <form onSubmit={enviar} className="medieval-form">
          <label>ID do destinatário</label>
          <input
            type="number"
            min="1"
            placeholder="Ex.: 2"
            value={destinatario}
            onChange={e => setDestinatario(e.target.value)}
            required
          />
          <p className="form-hint">
            O backend atual recebe o ID do usuário,
            não o nome. A busca por usuários poderá
            ser adicionada posteriormente.
          </p>

          <label>Escolha sua ave mensageira</label>
          <select
            value={ave}
            onChange={e => setAve(e.target.value)}
            required
          >
            <option value="">Selecione uma ave</option>
            {aves.map(a => (
              <option key={a.id_ave} value={a.id_ave}>
                {a.nome} — {a.velocidade} km/h
              </option>
            ))}
          </select>

          <label>Conteúdo da carta</label>
          <textarea
            rows="12"
            placeholder="Caro amigo, escrevo-lhe estas palavras..."
            value={conteudo}
            onChange={e => setConteudo(e.target.value)}
            required
          />

          <div className="letter-footer">
            <span><Bird size={18} /> Entrega por ave mensageira</span>
            <button
              className="btn-medieval"
              disabled={carregando || aves.length === 0}
            >
              <Send size={18} />
              {carregando ? "Enviando..." : "Enviar carta"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
