import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const { entrar } = useAuth();
  const navegar = useNavigate();

  async function enviar(evento) {
    evento.preventDefault();
    setCarregando(true);
    try {
      await entrar(email, senha);
      toast.success('Login realizado com sucesso.');
      navegar('/usuarios');
    } catch (erro) {
      toast.error(erro.response?.data?.mensagem || 'Não foi possível realizar o login.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="panel auth-panel" onSubmit={enviar}>
        <p className="eyebrow">SISTEMA DE GESTÃO</p>
        <h1>Bem-vindo</h1>
        <p className="muted">Entre com seus dados para continuar.</p>
        <label>E-mail<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
        <label>Senha<input type="password" value={senha} onChange={e => setSenha(e.target.value)} required /></label>
        <button className="primary" disabled={carregando}>{carregando ? 'Entrando...' : 'Entrar'}</button>
        <p className="form-footer">Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
      </form>
    </main>
  );
}
