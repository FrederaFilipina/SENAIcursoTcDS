import { createContext, useContext, useMemo, useState } from 'react';
import * as authService from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem('usuario');
    return salvo ? JSON.parse(salvo) : null;
  });

  async function entrar(email, senha) {
    const dados = await authService.login({ email, senha });
    localStorage.setItem('token', dados.token);
    localStorage.setItem('usuario', JSON.stringify(dados.usuario));
    setUsuario(dados.usuario);
  }

  async function cadastrar(nome, email, senha) {
    return authService.registrar({ nome, email, senha });
  }

  function sair() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
  }

  const valor = useMemo(() => ({
    usuario,
    autenticado: Boolean(usuario && localStorage.getItem('token')),
    entrar,
    cadastrar,
    sair,
  }), [usuario]);

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  return contexto;
}
