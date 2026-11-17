import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function Cadastro() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const { cadastrar } = useAuth();
  const navegar = useNavigate();

  async function enviar(evento) {
    evento.preventDefault();
    setCarregando(true);
    try {
      await cadastrar(nome, email, senha);
      toast.success('Cadastro realizado. Faça login para continuar.');
      navegar('/login');
    } catch (erro) {
      toast.error(erro.response?.data?.mensagem || 'Não foi possível realizar o cadastro.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="panel auth-panel" onSubmit={enviar}>
        <p className="eyebrow">NOVO ACESSO</p>
        <h1>Criar conta</h1>
        <p className="muted">Preencha os dados para cadastrar um usuário.</p>
        <label>Nome<input value={nome} onChange={e => setNome(e.target.value)} required maxLength={100} /></label>
        <label>E-mail<input type="email" value={email} onChange={e => setEmail(e.target.value)} required maxLength={150} /></label>
        <label>Senha<input type="password" value={senha} onChange={e => setSenha(e.target.value)} required minLength={6} /></label>
        <button className="primary" disabled={carregando}>{carregando ? 'Cadastrando...' : 'Cadastrar'}</button>
        <p className="form-footer">Já possui uma conta? <Link to="/login">Entrar</Link></p>
      </form>
    </main>
  );
}
