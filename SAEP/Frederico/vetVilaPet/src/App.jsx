import { useCallback, useEffect, useMemo, useState } from 'react';
import './App.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (response.status === 401 && path !== '/auth/login') {
    window.dispatchEvent(new Event('vet-session-expired'));
  }
  if (!response.ok) throw new Error(data?.mensagem || 'Não foi possível concluir a operação.');
  return data;
}

const emptyTutor = { nome: '', telefone: '', email: '', endereco: '', cpf: '' };
const emptyPet = { id_tutor: '', nome: '', especie: 'Cachorro', raca: '', sexo: 'Nao informado', data_nascimento: '', peso: '', observacoes: '' };
const emptyAppointment = { id_tutor: '', id_pet: '', data_hora: '', tipo_consulta: '', descricao: '', status: 'Agendado' };
const emptyUser = { nome: '', login: '', senha: '', perfil: 'Recepcionista' };

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('pt-BR');
}

function dateForInput(value) {
  if (!value) return '';
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function Login({ onLogin }) {
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setErro('');
    setLoading(true);
    try {
      const data = await request('/auth/login', { method: 'POST', body: JSON.stringify({ login, senha }) });
      onLogin(data.usuario);
    } catch (error) {
      setErro(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-screen">
      <form className="login-card" onSubmit={submit}>
        <div className="brand-mark">VP</div>
        <p className="eyebrow">CLÍNICA VETERINÁRIA</p>
        <h1>Vila Pet</h1>
        <p className="muted">Entre para acessar o sistema de gestão.</p>
        {erro && <div className="alert error" role="alert">{erro}</div>}
        <label>Login<input autoComplete="username" value={login} onChange={e => setLogin(e.target.value)} required /></label>
        <label>Senha<input type="password" autoComplete="current-password" value={senha} onChange={e => setSenha(e.target.value)} required /></label>
        <button className="primary full" disabled={loading}>{loading ? 'Entrando...' : 'Entrar no sistema'}</button>
      </form>
    </main>
  );
}

function Field({ label, children }) {
  return <label className="field">{label}{children}</label>;
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="modal">
        <div className="modal-head"><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="Fechar">×</button></div>
        {children}
      </section>
    </div>
  );
}

function App() {
  const [usuario, setUsuario] = useState(null);
  const [checking, setChecking] = useState(true);
  const [pagina, setPagina] = useState('inicio');
  const [tutores, setTutores] = useState([]);
  const [pets, setPets] = useState([]);
  const [agendamentos, setAgendamentos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [busca, setBusca] = useState('');
  const [modal, setModal] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [loading, setLoading] = useState(false);

  const admin = usuario?.perfil === 'Administrador';

  const carregar = useCallback(async () => {
    if (!usuario) return;
    const [t, p, a] = await Promise.all([
      request(`/tutores?busca=${encodeURIComponent(busca)}`),
      request('/pets'),
      request('/agendamentos')
    ]);
    setTutores(t);
    setPets(p);
    setAgendamentos(a);
    if (admin) setUsuarios(await request('/usuarios'));
  }, [usuario, busca, admin]);

  useEffect(() => {
    const onExpired = () => setUsuario(null);
    window.addEventListener('vet-session-expired', onExpired);
    request('/auth/me').then(data => setUsuario(data.usuario)).catch(() => setUsuario(null)).finally(() => setChecking(false));
    return () => window.removeEventListener('vet-session-expired', onExpired);
  }, []);

  useEffect(() => {
    if (usuario) carregar().catch(error => setErro(error.message));
  }, [usuario, carregar]);

  async function logout() {
    try { await request('/auth/logout', { method: 'POST' }); } catch { /* sessão pode já ter expirado */ }
    setUsuario(null);
    setPagina('inicio');
  }

  function abrirModal(tipo, registro = null) {
    setErro('');
    setAviso('');
    setEditing(registro);
    if (tipo === 'tutor') setForm(registro ? { ...registro, cpf: '' } : { ...emptyTutor });
    if (tipo === 'pet') setForm(registro ? { ...registro, data_nascimento: registro.data_nascimento?.slice(0, 10) || '' } : { ...emptyPet });
    if (tipo === 'agendamento') setForm(registro ? { ...registro, data_hora: dateForInput(registro.data_hora) } : { ...emptyAppointment });
    if (tipo === 'usuario') setForm(registro ? { ...registro, senha: '' } : { ...emptyUser });
    setModal(tipo);
  }

  async function salvar(event) {
    event.preventDefault();
    setErro('');
    setLoading(true);
    const endpoints = { tutor: '/tutores', pet: '/pets', agendamento: '/agendamentos', usuario: '/usuarios' };
    try {
      const body = { ...form };
      if (modal === 'pet' && !body.peso) body.peso = null;
      if (modal === 'agendamento') body.data_hora = body.data_hora.replace('T', ' ') + (body.data_hora.length === 16 ? ':00' : '');
      const method = editing ? 'PUT' : 'POST';
      const path = `${endpoints[modal]}${editing ? `/${editing.id_tutor || editing.id_pet || editing.id_agendamento || editing.id_usuario}` : ''}`;
      await request(path, { method, body: JSON.stringify(body) });
      setModal('');
      setAviso('Informações salvas com sucesso.');
      await carregar();
    } catch (error) {
      setErro(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function excluir(tipo, item) {
    const labels = { tutor: item.nome, pet: item.nome, usuario: item.nome, agendamento: `agendamento #${item.id_agendamento}` };
    if (!window.confirm(`Deseja realmente ${tipo === 'agendamento' ? 'cancelar' : 'desativar'} ${labels[tipo]}?`)) return;
    const id = item.id_tutor || item.id_pet || item.id_usuario || item.id_agendamento;
    const endpoint = { tutor: 'tutores', pet: 'pets', usuario: 'usuarios', agendamento: 'agendamentos' }[tipo];
    try {
      await request(`/${endpoint}/${id}`, { method: 'DELETE' });
      setAviso('Operação realizada com sucesso.');
      await carregar();
    } catch (error) { setErro(error.message); }
  }

  const petsDoTutor = useMemo(() => pets.filter(p => String(p.id_tutor) === String(form.id_tutor)), [pets, form.id_tutor]);

  if (checking) return <div className="loading-screen">Carregando...</div>;
  if (!usuario) return <Login onLogin={setUsuario} />;

  const nav = [
    ['inicio', 'Visão geral', '⌂'],
    ['tutores', 'Tutores', '♙'],
    ['pets', 'Pets', '♡'],
    ['agendamentos', 'Agendamentos', '▦'],
    ...(admin ? [['usuarios', 'Usuários', '⚙']] : [])
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand"><span className="brand-mark small">VP</span><div><strong>Vila Pet</strong><small>Gestão veterinária</small></div></div>
        <nav>{nav.map(([key, label, icon]) => <button key={key} className={pagina === key ? 'nav-item active' : 'nav-item'} onClick={() => { setPagina(key); setBusca(''); setErro(''); setAviso(''); }}><span>{icon}</span>{label}</button>)}</nav>
        <div className="sidebar-bottom"><div className="user-mini"><div className="avatar">{usuario.nome?.charAt(0)?.toUpperCase()}</div><div><strong>{usuario.nome}</strong><small>{usuario.perfil}</small></div></div><button className="logout" onClick={logout}>↪ Sair</button></div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div><span className="eyebrow">PAINEL DE CONTROLE</span><h1>{nav.find(item => item[0] === pagina)?.[1] || 'Visão geral'}</h1></div><div className="top-user">Olá, <strong>{usuario.nome}</strong></div></header>
        {erro && <div className="alert error">{erro}<button onClick={() => setErro('')}>×</button></div>}
        {aviso && <div className="alert success">{aviso}<button onClick={() => setAviso('')}>×</button></div>}

        {pagina === 'inicio' && <section>
          <div className="welcome-card"><div><p className="eyebrow">BEM-VINDO(A)</p><h2>Olá, {usuario.nome.split(' ')[0]}!</h2><p>Gerencie tutores, pets e consultas em um só lugar.</p></div><div className="welcome-icon">🐾</div></div>
          <div className="stats-grid">
            <div className="stat-card"><span>Tutores ativos</span><strong>{tutores.length}</strong><small>Cadastros encontrados</small></div>
            <div className="stat-card"><span>Pets cadastrados</span><strong>{pets.length}</strong><small>Animais ativos</small></div>
            <div className="stat-card"><span>Agendamentos</span><strong>{agendamentos.filter(a => a.status !== 'Cancelado').length}</strong><small>Consultas registradas</small></div>
          </div>
          <div className="section-heading"><div><h2>Acesso rápido</h2><p>Escolha uma área para continuar.</p></div></div>
          <div className="quick-grid">{[['tutores','Tutores','Gerencie os responsáveis pelos animais.','♙'],['pets','Pets','Consulte e cadastre os animais.','♡'],['agendamentos','Agendamentos','Visualize e remarque consultas.','▦']].map(([key,title,desc,icon]) => <button className="quick-card" key={key} onClick={() => setPagina(key)}><span className="quick-icon">{icon}</span><strong>{title}</strong><p>{desc}</p><span className="quick-link">Acessar →</span></button>)}</div>
        </section>}

        {pagina === 'tutores' && <section>
          <div className="toolbar"><div><h2>Cadastro de tutores</h2><p>Pesquise, cadastre e atualize os responsáveis.</p></div><button className="primary" onClick={() => abrirModal('tutor')}>＋ Novo tutor</button></div>
          <div className="search-box"><span>⌕</span><input placeholder="Pesquisar tutor pelo nome..." value={busca} onChange={e => setBusca(e.target.value)} /></div>
          <div className="table-wrap"><table><thead><tr><th>Nome</th><th>Telefone</th><th>E-mail</th><th>CPF</th><th>Ações</th></tr></thead><tbody>
            {tutores.map(t => <tr key={t.id_tutor}><td><strong>{t.nome}</strong></td><td>{t.telefone}</td><td>{t.email || '—'}</td><td>{t.cpf || 'Não informado'}</td><td className="actions"><button onClick={() => abrirModal('tutor', t)}>Editar</button><button className="danger-text" onClick={() => excluir('tutor', t)}>Excluir</button></td></tr>)}
            {!tutores.length && <tr><td colSpan="5" className="empty">Nenhum tutor encontrado.</td></tr>}
          </tbody></table></div>
        </section>}

        {pagina === 'pets' && <section>
          <div className="toolbar"><div><h2>Cadastro de pets</h2><p>Todo animal deve estar vinculado a um tutor.</p></div><button className="primary" onClick={() => abrirModal('pet')}>＋ Novo pet</button></div>
          <div className="table-wrap"><table><thead><tr><th>Pet</th><th>Espécie / raça</th><th>Tutor</th><th>Sexo</th><th>Ações</th></tr></thead><tbody>
            {pets.map(p => <tr key={p.id_pet}><td><strong>{p.nome}</strong></td><td>{p.especie} {p.raca ? `/ ${p.raca}` : ''}</td><td>{p.nome_tutor}</td><td>{p.sexo}</td><td className="actions"><button onClick={() => abrirModal('pet', p)}>Editar</button><button className="danger-text" onClick={() => excluir('pet', p)}>Excluir</button></td></tr>)}
            {!pets.length && <tr><td colSpan="5" className="empty">Nenhum pet cadastrado.</td></tr>}
          </tbody></table></div>
        </section>}

        {pagina === 'agendamentos' && <section>
          <div className="toolbar"><div><h2>Agenda de consultas</h2><p>Consultas ordenadas pela data e horário.</p></div><button className="primary" onClick={() => abrirModal('agendamento')}>＋ Novo agendamento</button></div>
          <div className="table-wrap"><table><thead><tr><th>Data e hora</th><th>Pet</th><th>Tutor</th><th>Consulta</th><th>Status</th><th>Ações</th></tr></thead><tbody>
            {agendamentos.map(a => <tr key={a.id_agendamento}><td><strong>{formatDate(a.data_hora)}</strong></td><td>{a.nome_pet}<small className="cell-sub">{a.especie} · {a.raca || 'Raça não informada'}</small></td><td>{a.nome_tutor}<small className="cell-sub">{a.telefone}</small></td><td>{a.tipo_consulta}</td><td><span className={`status ${a.status.toLowerCase()}`}>{a.status}</span></td><td className="actions"><button onClick={() => abrirModal('agendamento', a)}>Remarcar / editar</button>{a.status !== 'Cancelado' && <button className="danger-text" onClick={() => excluir('agendamento', a)}>Cancelar</button>}</td></tr>)}
            {!agendamentos.length && <tr><td colSpan="6" className="empty">Nenhum agendamento cadastrado.</td></tr>}
          </tbody></table></div>
        </section>}

        {pagina === 'usuarios' && admin && <section>
          <div className="toolbar"><div><h2>Usuários do sistema</h2><p>Área administrativa para gerenciar acessos.</p></div><button className="primary" onClick={() => abrirModal('usuario')}>＋ Novo usuário</button></div>
          <div className="table-wrap"><table><thead><tr><th>Nome</th><th>Login</th><th>Perfil</th><th>Situação</th><th>Ações</th></tr></thead><tbody>
            {usuarios.map(u => <tr key={u.id_usuario}><td><strong>{u.nome}</strong></td><td>{u.login}</td><td>{u.perfil}</td><td><span className={`status ${u.ativo ? 'confirmado' : 'cancelado'}`}>{u.ativo ? 'Ativo' : 'Inativo'}</span></td><td className="actions"><button onClick={() => abrirModal('usuario', u)}>Editar</button>{u.ativo && <button className="danger-text" onClick={() => excluir('usuario', u)}>Desativar</button>}</td></tr>)}
          </tbody></table></div>
        </section>}
      </main>

      {modal && <Modal title={`${editing ? 'Editar' : 'Novo'} ${modal === 'tutor' ? 'tutor' : modal === 'pet' ? 'pet' : modal === 'usuario' ? 'usuário' : 'agendamento'}`} onClose={() => setModal('')}>
        <form className="form-grid" onSubmit={salvar}>
          {modal === 'tutor' && <>
            <Field label="Nome completo *"><input value={form.nome || ''} onChange={e => setForm({...form,nome:e.target.value})} required /></Field>
            <Field label="Telefone *"><input value={form.telefone || ''} onChange={e => setForm({...form,telefone:e.target.value})} required /></Field>
            <Field label="E-mail"><input type="email" value={form.email || ''} onChange={e => setForm({...form,email:e.target.value})} /></Field>
            <Field label="CPF (11 dígitos)"><input inputMode="numeric" maxLength="14" placeholder="Somente números ou com pontuação" value={form.cpf || ''} onChange={e => setForm({...form,cpf:e.target.value})} /></Field>
            <Field label="Endereço"><input value={form.endereco || ''} onChange={e => setForm({...form,endereco:e.target.value})} /></Field>
            {editing && <p className="form-note">Deixe o CPF em branco para manter o número já cadastrado.</p>}
          </>}
          {modal === 'pet' && <>
            <Field label="Tutor responsável *"><select value={form.id_tutor || ''} onChange={e => setForm({...form,id_tutor:e.target.value})} required><option value="">Selecione um tutor</option>{tutores.map(t => <option key={t.id_tutor} value={t.id_tutor}>{t.nome}</option>)}</select></Field>
            <Field label="Nome do pet *"><input value={form.nome || ''} onChange={e => setForm({...form,nome:e.target.value})} required /></Field>
            <Field label="Espécie *"><select value={form.especie || 'Cachorro'} onChange={e => setForm({...form,especie:e.target.value})}><option>Cachorro</option><option>Gato</option><option>Ave</option><option>Roedor</option><option>Outro</option></select></Field>
            <Field label="Raça"><input value={form.raca || ''} onChange={e => setForm({...form,raca:e.target.value})} /></Field>
            <Field label="Sexo"><select value={form.sexo || 'Nao informado'} onChange={e => setForm({...form,sexo:e.target.value})}><option value="Nao informado">Não informado</option><option value="Macho">Macho</option><option value="Femea">Fêmea</option></select></Field>
            <Field label="Nascimento"><input type="date" value={form.data_nascimento || ''} onChange={e => setForm({...form,data_nascimento:e.target.value})} /></Field>
            <Field label="Peso (kg)"><input type="number" min="0" step="0.01" value={form.peso || ''} onChange={e => setForm({...form,peso:e.target.value})} /></Field>
            <Field label="Observações"><textarea value={form.observacoes || ''} onChange={e => setForm({...form,observacoes:e.target.value})} /></Field>
          </>}
          {modal === 'agendamento' && <>
            <Field label="Tutor *"><select value={form.id_tutor || ''} onChange={e => setForm({...form,id_tutor:e.target.value,id_pet:''})} required><option value="">Selecione um tutor</option>{tutores.map(t => <option key={t.id_tutor} value={t.id_tutor}>{t.nome}</option>)}</select></Field>
            <Field label="Pet *"><select value={form.id_pet || ''} onChange={e => setForm({...form,id_pet:e.target.value})} required><option value="">Selecione um pet</option>{petsDoTutor.map(p => <option key={p.id_pet} value={p.id_pet}>{p.nome}</option>)}</select></Field>
            <Field label="Data e hora *"><input type="datetime-local" value={form.data_hora || ''} onChange={e => setForm({...form,data_hora:e.target.value})} required /></Field>
            <Field label="Tipo de consulta *"><input value={form.tipo_consulta || ''} onChange={e => setForm({...form,tipo_consulta:e.target.value})} required /></Field>
            <Field label="Status"><select value={form.status || 'Agendado'} onChange={e => setForm({...form,status:e.target.value})}><option>Agendado</option><option>Confirmado</option><option>Realizado</option><option>Cancelado</option></select></Field>
            <Field label="Descrição"><textarea value={form.descricao || ''} onChange={e => setForm({...form,descricao:e.target.value})} /></Field>
          </>}
          {modal === 'usuario' && <>
            <Field label="Nome completo *"><input value={form.nome || ''} onChange={e => setForm({...form,nome:e.target.value})} required /></Field>
            <Field label="Login *"><input value={form.login || ''} onChange={e => setForm({...form,login:e.target.value})} required /></Field>
            <Field label={editing ? 'Nova senha (opcional)' : 'Senha *'}><input type="password" minLength="8" value={form.senha || ''} onChange={e => setForm({...form,senha:e.target.value})} required={!editing} /></Field>
            <Field label="Perfil"><select value={form.perfil || 'Recepcionista'} onChange={e => setForm({...form,perfil:e.target.value})}><option>Recepcionista</option><option>Administrador</option></select></Field>
            {editing && <Field label="Situação"><select value={String(Boolean(form.ativo))} onChange={e => setForm({...form,ativo:e.target.value === 'true'})}><option value="true">Ativo</option><option value="false">Inativo</option></select></Field>}
          </>}
          {erro && <div className="alert error form-error">{erro}</div>}
          <div className="form-actions"><button type="button" className="secondary" onClick={() => setModal('')}>Cancelar</button><button className="primary" disabled={loading}>{loading ? 'Salvando...' : 'Salvar'}</button></div>
        </form>
      </Modal>}
    </div>
  );
}

export default App;
