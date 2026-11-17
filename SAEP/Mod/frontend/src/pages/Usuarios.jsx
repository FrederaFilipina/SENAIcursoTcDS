import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext.jsx';
import * as usuarioService from '../services/usuarioService.js';

const formularioInicial = { nome: '', email: '', senha: '' };

export default function Usuarios() {
  const { usuario, sair } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [editandoId, setEditandoId] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const carregarUsuarios = useCallback(async () => {
    try {
      const dados = await usuarioService.listarUsuarios();
      setUsuarios(dados);
    } catch (erro) {
      toast.error(erro.response?.data?.mensagem || 'Erro ao carregar usuários.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => { carregarUsuarios(); }, [carregarUsuarios]);

  function alterarCampo(evento) {
    setFormulario({ ...formulario, [evento.target.name]: evento.target.value });
  }

  function iniciarEdicao(item) {
    setEditandoId(item.id);
    setFormulario({ nome: item.nome, email: item.email, senha: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function limparFormulario() {
    setFormulario(formularioInicial);
    setEditandoId(null);
  }

  async function salvar(evento) {
    evento.preventDefault();
    setSalvando(true);
    try {
      if (editandoId) {
        await usuarioService.atualizarUsuario(editandoId, {
          nome: formulario.nome,
          email: formulario.email,
        });
        toast.success('Usuário atualizado com sucesso.');
      } else {
        await usuarioService.criarUsuario(formulario);
        toast.success('Usuário cadastrado com sucesso.');
      }
      limparFormulario();
      await carregarUsuarios();
    } catch (erro) {
      toast.error(erro.response?.data?.mensagem || 'Erro ao salvar usuário.');
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(id) {
    if (!window.confirm('Deseja realmente excluir este usuário?')) return;
    try {
      await usuarioService.excluirUsuario(id);
      toast.success('Usuário excluído com sucesso.');
      if (editandoId === id) limparFormulario();
      await carregarUsuarios();
    } catch (erro) {
      toast.error(erro.response?.data?.mensagem || 'Erro ao excluir usuário.');
    }
  }

  return (
    <main className="dashboard">
      <header className="topbar">
        <div><span className="eyebrow">SISTEMA DE GESTÃO</span><h1>Usuários</h1></div>
        <div className="user-area"><span>{usuario?.nome}</span><button className="secondary small" onClick={sair}>Sair</button></div>
      </header>

      <section className="content-grid">
        <form className="panel form-panel" onSubmit={salvar}>
          <h2>{editandoId ? 'Editar usuário' : 'Novo usuário'}</h2>
          <p className="muted">{editandoId ? 'Altere o nome ou o e-mail.' : 'Informe os dados para cadastrar.'}</p>
          <label>Nome<input name="nome" value={formulario.nome} onChange={alterarCampo} required maxLength={100} /></label>
          <label>E-mail<input name="email" type="email" value={formulario.email} onChange={alterarCampo} required maxLength={150} /></label>
          {!editandoId && <label>Senha<input name="senha" type="password" value={formulario.senha} onChange={alterarCampo} required minLength={6} /></label>}
          <div className="form-actions">
            <button className="primary" disabled={salvando}>{salvando ? 'Salvando...' : editandoId ? 'Salvar alterações' : 'Cadastrar usuário'}</button>
            {editandoId && <button type="button" className="secondary" onClick={limparFormulario}>Cancelar</button>}
          </div>
        </form>

        <section className="panel list-panel">
          <div className="list-heading"><div><h2>Usuários cadastrados</h2><p className="muted">{usuarios.length} registro(s)</p></div><button className="secondary small" onClick={carregarUsuarios}>Atualizar</button></div>
          {carregando ? <p className="muted">Carregando usuários...</p> : usuarios.length === 0 ? <p className="empty">Nenhum usuário cadastrado.</p> : (
            <div className="table-wrap"><table>
              <thead><tr><th>ID</th><th>Nome</th><th>E-mail</th><th>Ações</th></tr></thead>
              <tbody>{usuarios.map(item => (
                <tr key={item.id}>
                  <td>{item.id}</td><td>{item.nome}</td><td>{item.email}</td>
                  <td><div className="row-actions"><button className="link-button" onClick={() => iniciarEdicao(item)}>Editar</button><button className="link-button danger" onClick={() => excluir(item.id)}>Excluir</button></div></td>
                </tr>
              ))}</tbody>
            </table></div>
          )}
        </section>
      </section>
    </main>
  );
}
