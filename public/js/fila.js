/* Tela "Você está na fila": posição em tempo real, editar dados e sair */
(() => {
    'use strict';

    const $ = (sel) => document.querySelector(sel);
    const REFRESH_MS = 15000;
    const RING = 527.8; // circunferência do anel (2πr, r = 84)

    const params = new URLSearchParams(window.location.search);
    const ticket = OC.storage.getTicket();
    const id = params.get('id') || ticket?.id;
    // O token só existe no aparelho que entrou na fila
    const token = ticket && ticket.id === id ? ticket.token : null;

    let entry = null;
    let timer = null;
    let firstLoad = true;

    if (!id) return showOut();

    if (!token) {
        document.querySelectorAll('[data-bs-target="#modalEditar"], [data-bs-target="#modalSair"]')
            .forEach((el) => { el.hidden = true; });
    }

    /* ---------- Carregar posição ---------- */
    async function load() {
        try {
            entry = await OC.api(`/api/queue/${id}`, { loader: firstLoad ? 'Conferindo sua posição…' : null });
            firstLoad = false;
            render();
        } catch (error) {
            if (error.status === 404) {
                if (token) OC.storage.clearTicket();
                return showOut();
            }
            $('#atualizado').textContent = 'Sem conexão. Tentando de novo…';
        }
    }

    function showOut() {
        clearInterval(timer);
        $('#estadoNaFila').hidden = true;
        $('#estadoFora').hidden = false;
        $('#filaTitulo').textContent = 'Fila de espera';
        $('#filaSubtitulo').textContent = 'One Cup';
    }

    function render() {
        $('#estadoNaFila').hidden = false;
        $('#estadoFora').hidden = true;

        const firstName = entry.name.split(' ')[0];
        const called = entry.status === 'notified' || entry.position === 0;
        const pos = entry.position;

        // Guarda a posição inicial para calcular o progresso do anel
        if (token && ticket && !ticket.start && pos > 0) {
            ticket.start = pos;
            OC.storage.setTicket(ticket);
        }
        const start = Math.max(ticket?.start || pos, pos, 1);
        const progress = called ? 1 : Math.max(0.08, 1 - (pos - 1) / start);
        $('#posicaoBarra').style.strokeDashoffset = String(RING * (1 - progress));

        const ring = $('#posicao');
        const aviso = $('#avisoChamada');
        ring.classList.toggle('is-called', called);
        aviso.classList.toggle('oc-callout--success', called);

        if (called) {
            $('#filaTitulo').textContent = 'Sua mesa está pronta!';
            $('#filaSubtitulo').textContent = 'É a sua vez 🎉';
            $('#posicaoNumero').innerHTML = '<i class="bi bi-cup-hot"></i>';
            $('#posicaoLabel').textContent = 'é a sua vez';
            setAviso('bi-check-circle', `Procure a recepção, ${firstName}. Estamos te esperando!`);
            if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
        } else {
            $('#filaTitulo').textContent = pos === 1 ? 'Você é o próximo!' : 'Você está na fila!';
            $('#filaSubtitulo').textContent = pos === 1
                ? 'Fique por perto, falta pouco.'
                : `${OC.plural(pos - 1, 'grupo', 'grupos')} na sua frente`;
            $('#posicaoNumero').textContent = `${pos}º`;
            $('#posicaoLabel').textContent = 'sua posição';
            setAviso('bi-megaphone',
                `Fique por perto: vamos chamar <strong></strong> pelo nome na recepção ou ligar para ${entry.phone}.`,
                firstName);
        }

        const dl = $('#filaDetalhes');
        dl.innerHTML = '';
        [
            ['bi-person', 'Nome', entry.name],
            ['bi-people', 'Pessoas', OC.plural(entry.guests, 'pessoa', 'pessoas')],
            ['bi-heart', 'Atendimento', entry.preferential ? 'Preferencial' : 'Normal'],
            ['bi-clock', 'Entrou às', new Date(entry.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })],
        ].forEach(([icon, label, value]) => {
            const row = document.createElement('div');
            row.innerHTML = `<dt><i class="bi ${icon}" aria-hidden="true"></i>${label}</dt><dd></dd>`;
            row.querySelector('dd').textContent = value;
            dl.appendChild(row);
        });

        $('#atualizado').textContent = `Atualizado às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
        document.title = called ? 'É a sua vez! - One Cup' : `${pos}º na fila - One Cup`;
    }

    /** Monta o aviso inserindo o nome com textContent (sem risco de HTML injetado). */
    function setAviso(icon, html, name) {
        const aviso = $('#avisoChamada');
        aviso.querySelector('.bi').className = `bi ${icon}`;
        const p = $('#avisoTexto');
        p.innerHTML = html;
        const strong = p.querySelector('strong');
        if (strong) strong.textContent = name;
    }

    /* ---------- Editar dados ---------- */
    const editPessoas = OC.initStepper($('#editPessoas'));
    const editNome = $('#editNome');
    const editTel = $('#editTelefone');
    OC.maskName(editNome);
    OC.maskPhone(editTel);

    $('#modalEditar').addEventListener('show.bs.modal', () => {
        editNome.value = entry.name;
        editTel.value = '';
        editTel.classList.remove('is-invalid');
        editNome.classList.remove('is-invalid');
        $('#editTelefoneAtual').textContent = `Atual: ${entry.phone}`;
        editPessoas.value = entry.guests;
    });

    $('#formEditar').addEventListener('submit', async (e) => {
        e.preventDefault();
        const nameOk = /^[A-Za-zÀ-ÖØ-öø-ÿ' ]{2,60}$/.test(editNome.value.trim());
        const phoneDigits = OC.phoneDigits(editTel.value);
        const phoneOk = phoneDigits === '' || /^\d{10,11}$/.test(phoneDigits);
        editNome.classList.toggle('is-invalid', !nameOk);
        editTel.classList.toggle('is-invalid', !phoneOk);
        if (!nameOk || !phoneOk) return;

        const body = { name: editNome.value.trim(), guests: editPessoas.value };
        if (phoneDigits) body.phone = phoneDigits;

        const button = e.submitter;
        OC.busy(button, true, 'Salvando…');
        try {
            entry = await OC.api(`/api/queue/${id}`, {
                method: 'PUT',
                loader: 'Salvando…',
                headers: { 'x-queue-token': token },
                body,
            });
            render();
            bootstrap.Modal.getInstance($('#modalEditar')).hide();
            OC.toast('Dados atualizados!', 'success');
        } catch (error) {
            OC.toast(error.message, 'error');
        } finally {
            OC.busy(button, false);
        }
    });

    /* ---------- Sair da fila ---------- */
    $('#confirmarSair').addEventListener('click', async (e) => {
        const button = e.currentTarget;
        OC.busy(button, true, 'Saindo…');
        try {
            await OC.api(`/api/queue/${id}`, {
                method: 'DELETE',
                loader: 'Até a próxima…',
                headers: { 'x-queue-token': token },
            });
            OC.storage.clearTicket();
            window.location.href = 'index.html';
        } catch (error) {
            OC.busy(button, false);
            OC.toast(error.message, 'error');
        }
    });

    /* ---------- Atualização automática ---------- */
    load();
    timer = setInterval(load, REFRESH_MS);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') load();
    });
})();
