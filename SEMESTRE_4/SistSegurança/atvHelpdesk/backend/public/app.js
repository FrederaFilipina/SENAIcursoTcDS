
const $ = s => document.querySelector(s);

let token = localStorage.getItem('hd_token');
let user = JSON.parse(localStorage.getItem('hd_user') || 'null');
let tickets = [];
let categories = [];

const api = async (path, opts = {}) => {
    const r = await fetch('/api' + path, {
        ...opts,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(opts.headers || {})
        }
    });

    let data = {};

    try {
        data = await r.json();
    } catch { }

    if (!r.ok) {
        throw new Error(
            data.mensagem || 'Não foi possível concluir a operação.'
        );
    }

    return data;
};

function toast(msg) {
    const el = $('#toast');

    el.textContent = msg;
    el.classList.add('show');

    setTimeout(() => el.classList.remove('show'), 3200);
}

function showApp() {
    if (!token || !user) {
        $('#login').classList.remove('hidden');
        $('#app').classList.add('hidden');
        return;
    }

    $('#login').classList.add('hidden');
    $('#app').classList.remove('hidden');

    $('#userName').textContent = user.nome;
    $('#topName').textContent = user.nome;
    $('#userRole').textContent = user.perfil;
    $('#welcomeName').textContent = user.nome.split(' ')[0];
    $('#avatar').textContent = user.nome[0].toUpperCase();

    $('#manageNav').classList.toggle('hidden', user.perfil !== 'Técnico');
    $('#newTicket').classList.toggle('hidden', user.perfil !== 'Solicitante');
    $('#newFromHome').classList.toggle('hidden', user.perfil !== 'Solicitante');

    navigate('home');
    loadAll();
}

function navigate(view) {
    if (view === 'manage' && user.perfil !== 'Técnico') return;

    document.querySelectorAll('.view').forEach(x =>
        x.classList.add('hidden')
    );

    $(`#${view}View`).classList.remove('hidden');

    document.querySelectorAll('.nav').forEach(x =>
        x.classList.toggle('active', x.dataset.view === view)
    );

    const names = {
        home: ['PAINEL', 'Visão geral'],
        tickets: ['SOLICITAÇÕES', 'Chamados'],
        manage: ['ATENDIMENTO', 'Gestão técnica']
    };

    $('#crumb').textContent = names[view][0];
    $('#pageTitle').textContent = names[view][1];

    if (view === 'tickets') loadTickets();
    if (view === 'manage') loadManage();
}

async function loadAll() {
    try {
        await loadCategories();
        await loadTickets();
    } catch (e) {
        toast(e.message);
    }
}

async function loadCategories() {
    const d = await api('/categorias');

    categories = d.categorias || [];

    $('#ticketForm [name=categoria_id]').innerHTML =
        categories.map(c =>
            `<option value="${c.id}">${esc(c.nome)}</option>`
        ).join('');
}

async function loadTickets(busca = '') {
    const d = await api('/chamados?busca=' + encodeURIComponent(busca));

    tickets = Array.isArray(d) ? d : [];

    const all = busca ? await api('/chamados') : tickets;

    const count = s => all.filter(t => t.status === s).length;

    $('#countOpen').textContent = count('Aberto');
    $('#countProgress').textContent = count('Em atendimento');
    $('#countDone').textContent = count('Finalizado');

    $('#recentList').innerHTML =
        tickets.slice().reverse().slice(0, 4).map(t => `
            <div class="recent-row">
                <div class="ticket-symbol">▤</div>

                <div class="recent-info">
                    <b>#${esc(t.numero_chamado)} · ${esc(t.assunto)}</b>
                    <small>${esc(t.categoria)} · ${fmt(t.data_abertura)}</small>
                </div>

                ${status(t.status)}

                <button class="icon-btn" onclick="details(${t.id})">
                    →
                </button>
            </div>
        `).join('') || '<p class="empty">Nenhum chamado cadastrado.</p>';

    $('#ticketRows').innerHTML =
        tickets.map(t => `
            <tr>
                <td><b>#${esc(t.numero_chamado)}</b></td>
                <td>${esc(t.assunto)}</td>
                <td>${esc(t.categoria)}</td>
                <td>${priority(t.prioridade)}</td>
                <td>${fmt(t.data_abertura)}</td>
                <td>${status(t.status)}</td>

                <td>
                    <button class="icon-btn" onclick="details(${t.id})">
                        ↗
                    </button>

                    ${user.perfil === 'Solicitante' && t.status === 'Aberto' ? `
                        <button class="icon-btn" onclick="editTicket(${t.id})">
                            ✎
                        </button>

                        <button class="icon-btn danger" onclick="deleteTicket(${t.id})">
                            ×
                        </button>
                    ` : ''}
                </td>
            </tr>
        `).join('');

    $('#emptyTickets').classList.toggle('hidden', tickets.length > 0);
}

async function loadManage() {
    try {
        const d = await api('/chamados');

        tickets = Array.isArray(d) ? d : [];

        $('#manageRows').innerHTML =
            tickets.map(t => `
                <tr>
                    <td><b>#${esc(t.numero_chamado)}</b></td>
                    <td>${esc(t.assunto)}</td>
                    <td>${esc(t.solicitante || '')}</td>
                    <td>${priority(t.prioridade)}</td>
                    <td>${fmt(t.data_abertura)}</td>
                    <td>${status(t.status)}</td>

                    <td>
                        <button class="secondary small-btn" onclick="selectWork(${t.id})">
                            Atender
                        </button>
                    </td>
                </tr>
            `).join('');

        $('#emptyManage').classList.toggle('hidden', tickets.length > 0);
        $('#workPanel').classList.add('hidden');

    } catch (e) {
        toast(e.message);
    }
}

function status(s) {
    const c =
        s === 'Aberto' ? 'open' :
            s === 'Em atendimento' ? 'progress' :
                'done';

    return `<span class="pill ${c}">${esc(s)}</span>`;
}

function priority(p) {
    return `
        <span class="priority ${p === 'Alta' ? 'high' :
            p === 'Baixa' ? 'low' :
                'medium'
        }">
            ${esc(p)}
        </span>
    `;
}

function fmt(v) {
    return v
        ? new Date(v).toLocaleString('pt-BR', {
            dateStyle: 'short',
            timeStyle: 'short'
        })
        : '—';
}

function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

function openForm(t) {
    $('#ticketForm').reset();

    $('#ticketForm [name=id]').value = t?.id || '';

    $('#modalTitle').textContent = t
        ? 'Editar chamado'
        : 'Novo chamado';

    if (t) {
        for (const k of ['assunto', 'descricao', 'categoria_id', 'prioridade']) {
            $('#ticketForm').elements[k].value = t[k];
        }
    }

    $('#modal').classList.remove('hidden');
}

function closeForm() {
    $('#modal').classList.add('hidden');
}

async function editTicket(id) {
    try {
        const t = await api('/chamados/' + id);
        openForm(t);
    } catch (e) {
        toast(e.message);
    }
}

async function deleteTicket(id) {
    if (!confirm('Confirma a exclusão deste chamado? Esta ação não poderá ser desfeita.')) {
        return;
    }

    try {
        await api('/chamados/' + id, {
            method: 'DELETE'
        });

        toast('Chamado excluído.');

        await loadTickets();

    } catch (e) {
        toast(e.message);
    }
}

async function details(id) {
    try {
        const t = await api('/chamados/' + id);
        const h = await api('/chamados/' + id + '/historico');

        $('#detailTitle').textContent =
            `#${t.numero_chamado} · ${t.assunto}`;

        $('#detailBody').innerHTML = `
            <div class="detail-grid">
                <div>
                    <small>STATUS</small>
                    ${status(t.status)}
                </div>

                <div>
                    <small>PRIORIDADE</small>
                    ${priority(t.prioridade)}
                </div>

                <div>
                    <small>CATEGORIA</small>
                    <b>${esc(t.categoria)}</b>
                </div>

                <div>
                    <small>ABERTURA</small>
                    <b>${fmt(t.data_abertura)}</b>
                </div>

                <div>
                    <small>SOLICITANTE</small>
                    <b>${esc(t.solicitante)}</b>
                </div>

                <div>
                    <small>TÉCNICO</small>
                    <b>${esc(t.tecnico_responsavel || 'Não atribuído')}</b>
                </div>
            </div>

            <div class="description">
                <small>DESCRIÇÃO</small>
                <p>${esc(t.descricao)}</p>
            </div>

            <h3>Histórico de atendimento</h3>

            <div class="timeline">
                ${h.map(x => `
                    <div class="timeline-item">
                        <b>${esc(x.tipo_acao)} · ${esc(x.tecnico)}</b>

                        <small>
                            ${fmt(x.data_hora_atendimento)} · ${esc(x.status_resultante)}
                        </small>

                        <p>${esc(x.observacao)}</p>

                        ${x.solucao ? `
                            <p><b>Solução:</b> ${esc(x.solucao)}</p>
                        ` : ''}
                    </div>
                `).join('') || '<p class="muted">Ainda não há registros de atendimento.</p>'}
            </div>
        `;

        $('#detailModal').classList.remove('hidden');

    } catch (e) {
        toast(e.message);
    }
}

async function selectWork(id) {
    try {
        const t = await api('/chamados/' + id);
        const p = $('#workPanel');

        p.classList.remove('hidden');

        p.innerHTML = `
            <div class="panel-head">
                <div>
                    <p class="eyebrow">CHAMADO SELECIONADO</p>
                    <h3>#${esc(t.numero_chamado)} · ${esc(t.assunto)}</h3>
                </div>

                ${status(t.status)}
            </div>

            <p>${esc(t.descricao)}</p>

            <p class="muted">
                Solicitante: ${esc(t.solicitante)} ·
                Responsável: ${esc(t.tecnico_responsavel || 'Não atribuído')}
            </p>

            ${t.status === 'Aberto' && !t.tecnico_responsavel_id ? `
                <button class="primary" id="takeTicket">
                    Assumir chamado
                </button>
            ` : ''}

            ${t.status === 'Em atendimento' &&
                Number(t.tecnico_responsavel_id) === Number(user.id) ? `
                <form id="serviceForm" class="service-form">

                    <label>
                        Observação
                        <textarea
                            name="observacao"
                            required
                            minlength="3"
                            maxlength="2000"
                        ></textarea>
                    </label>

                    <label>
                        Data e hora do atendimento
                        <input
                            type="datetime-local"
                            name="data_hora_atendimento"
                            required
                            value="${new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}"
                        >
                    </label>

                    <label>
                        Solução (obrigatória para finalizar)
                        <textarea
                            name="solucao"
                            maxlength="2000"
                        ></textarea>
                    </label>

                    <div class="modal-actions">
                        <button class="secondary" type="button" id="saveProgress">
                            Registrar atualização
                        </button>

                        <button class="primary" type="button" id="finishTicket">
                            Finalizar chamado
                        </button>
                    </div>

                </form>
            ` : ''}
        `;

        $('#takeTicket')?.addEventListener('click', async () => {
            try {
                await api(`/chamados/${id}/atribuir`, {
                    method: 'PATCH'
                });

                toast('Chamado assumido.');
                loadManage();

            } catch (e) {
                toast(e.message);
            }
        });

        $('#saveProgress')?.addEventListener('click', () =>
            saveService(id, 'Em atendimento')
        );

        $('#finishTicket')?.addEventListener('click', () =>
            saveService(id, 'Finalizado')
        );

        const hist = await api(`/chamados/${id}/historico`);

        p.insertAdjacentHTML('beforeend', `
            <h3 class="history-heading">Histórico do atendimento</h3>

            <div class="timeline">
                ${hist.map(x => `
                    <div class="timeline-item">
                        <b>${esc(x.tipo_acao)} · ${esc(x.tecnico)}</b>

                        <small>
                            ${fmt(x.data_hora_atendimento)} · ${esc(x.status_resultante)}
                        </small>

                        <p>${esc(x.observacao)}</p>

                        ${x.solucao ? `
                            <p><b>Solução:</b> ${esc(x.solucao)}</p>
                        ` : ''}
                    </div>
                `).join('') || '<p class="muted">Sem registros de atendimento.</p>'}
            </div>
        `);

    } catch (e) {
        toast(e.message);
    }
}

async function saveService(id, status) {
    const f = $('#serviceForm');
    const d = Object.fromEntries(new FormData(f));

    d.status = status;

    d.data_hora_atendimento =
        d.data_hora_atendimento.replace('T', ' ') + ':00';

    if (status === 'Finalizado' && !d.solucao.trim()) {
        toast('Informe a descrição da solução para finalizar.');
        return;
    }

    try {
        await api(`/chamados/${id}/atendimentos`, {
            method: 'POST',
            body: JSON.stringify(d)
        });

        toast(
            status === 'Finalizado'
                ? 'Chamado finalizado.'
                : 'Atendimento registrado.'
        );

        loadManage();

    } catch (e) {
        toast(e.message);
    }
}



$('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();

    const d = Object.fromEntries(new FormData(e.currentTarget));

    try {
        const r = await api('/auth/login', {
            method: 'POST',
            body: JSON.stringify(d)
        });

        token = r.token;
        user = r.usuario;

        localStorage.setItem('hd_token', token);
        localStorage.setItem('hd_user', JSON.stringify(user));

        showApp();

    } catch (e) {
        toast(
            e.message === 'E-mail ou senha inválidos.'
                ? 'E-mail ou senha inválidos'
                : e.message
        );
    }
});



$('#logout').onclick = () => {
    localStorage.removeItem('hd_token');
    localStorage.removeItem('hd_user');

    token = null;
    user = null;

    showApp();
};



document.querySelectorAll('[data-view]').forEach(b =>
    b.addEventListener('click', () => navigate(b.dataset.view))
);



$('#newTicket').onclick = () => openForm();
$('#newFromHome').onclick = () => openForm();

$('#closeModal').onclick = closeForm;
$('#cancelModal').onclick = closeForm;

$('#closeDetail').onclick = () =>
    $('#detailModal').classList.add('hidden');



$('#ticketForm').addEventListener('submit', async e => {
    e.preventDefault();

    const f = e.currentTarget;
    const d = Object.fromEntries(new FormData(f));
    const id = d.id;

    delete d.id;

    try {
        await api('/chamados' + (id ? '/' + id : ''), {
            method: id ? 'PUT' : 'POST',
            body: JSON.stringify(d)
        });

        toast(
            id
                ? 'Chamado atualizado.'
                : 'Chamado aberto com sucesso.'
        );

        closeForm();

        await loadTickets();

    } catch (e) {
        toast(e.message);
    }
});


$('#searchForm').addEventListener('submit', e => {
    e.preventDefault();

    loadTickets(
        new FormData(e.currentTarget).get('busca')
    );
});


showApp();
