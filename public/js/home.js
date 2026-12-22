/* Tela inicial: modais de fila, reserva e "minha reserva" */
(() => {
    'use strict';

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

    /* ---------- Validação simples de campos ---------- */
    function check(input, ok) {
        input.classList.toggle('is-invalid', !ok);
        return ok;
    }

    const isName = (v) => /^[A-Za-zÀ-ÖØ-öø-ÿ' ]{2,60}$/.test(v.trim());
    const isEmail = (v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
    const isPhone = (v) => /^\d{10,11}$/.test(OC.phoneDigits(v));

    function focusFirstInvalid(root) {
        const el = $('.is-invalid', root);
        if (el) el.focus();
        return !el;
    }

    // Máscaras
    $$('input[type="tel"]').forEach(OC.maskPhone);
    ['#filaNome', '#reservaNome', '#editNome'].forEach((s) => OC.maskName($(s)));
    OC.maskDigits($('#minhaCodigo'), 6);
    ['#reservaEmail', '#editEmail'].forEach((sel) => {
        $(sel).addEventListener('blur', (e) => check(e.target, isEmail(e.target.value)));
    });

    // Banner "você está na fila"
    if (OC.storage.getTicket()) $('#ticketBanner').hidden = false;

    // Foco no primeiro campo ao abrir cada modal
    $$('.modal').forEach((modal) => {
        modal.addEventListener('shown.bs.modal', () => {
            const first = $('.oc-step:not([hidden]) input:not([type="checkbox"]), form > .modal-body input', modal);
            if (first && window.matchMedia('(min-width: 576px)').matches) first.focus();
        });
    });

    /* =====================================================================
       Fila de espera
       ===================================================================== */
    const filaPessoas = OC.initStepper($('#filaPessoas'));
    const formFila = $('#formFila');

    formFila.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nome = $('#filaNome');
        const tel = $('#filaTelefone');
        check(nome, isName(nome.value));
        check(tel, isPhone(tel.value));
        if (!focusFirstInvalid(formFila)) return;

        const button = $('button[type="submit"]', formFila);
        OC.busy(button, true, 'Entrando na fila…');
        try {
            const entry = await OC.api('/api/queue', {
                method: 'POST',
                loader: 'Guardando seu lugar…',
                body: {
                    name: nome.value.trim(),
                    phone: OC.phoneDigits(tel.value),
                    guests: filaPessoas.value,
                    preferential: $('#filaPreferencial').checked,
                },
            });
            OC.storage.setTicket({ id: entry._id, token: entry.token });
            window.location.href = `filaConfirmada.html?id=${entry._id}`;
        } catch (error) {
            OC.busy(button, false);
            OC.toast(error.message, 'error');
            if (error.status === 409 && OC.storage.getTicket()) {
                setTimeout(() => { window.location.href = 'filaConfirmada.html'; }, 1200);
            }
        }
    });

    /* =====================================================================
       Reservar mesa (2 etapas)
       ===================================================================== */
    const modalReserva = $('#modalReserva');
    const formReserva = $('#formReserva');
    const reservaPessoas = OC.initStepper($('#reservaPessoas'));
    const agenda = OC.createSchedulePicker($('#reservaAgenda'));
    let reservaStep = 1;

    const STEP_LABELS = {
        1: 'Etapa 1 de 2 · Quando você vem?',
        2: 'Etapa 2 de 2 · Seus dados',
    };

    function goToReservaStep(step) {
        reservaStep = step;
        $$('.oc-step', formReserva).forEach((s) => { s.hidden = Number(s.dataset.step) !== step; });
        $$('.oc-steps span', formReserva).forEach((s, i) => s.classList.toggle('is-active', i < step));
        $('#reservaStepLabel').textContent = STEP_LABELS[step];
        $('#reservaVoltar').hidden = step === 1;
        $('#reservaAvancar').innerHTML = step === 1
            ? 'Continuar <i class="bi bi-arrow-right" aria-hidden="true"></i>'
            : '<i class="bi bi-check2" aria-hidden="true"></i> Confirmar';
        $('.modal-body', formReserva).scrollTop = 0;
        if (step === 2) {
            const { date, time } = agenda.value;
            $('#reservaResumo span').textContent =
                `${OC.formatDateShort(date)} · ${time} · ${OC.plural(reservaPessoas.value, 'pessoa', 'pessoas')}`;
            setTimeout(() => $('#reservaNome').focus(), 50);
        }
    }

    $('#reservaVoltar').addEventListener('click', () => goToReservaStep(1));

    formReserva.addEventListener('submit', async (e) => {
        e.preventDefault();
        const { date, time } = agenda.value;

        if (reservaStep === 1) {
            if (!date) return OC.toast('Escolha um dia no calendário.', 'error');
            if (!time) return OC.toast('Escolha um horário.', 'error');
            return goToReservaStep(2);
        }

        const nome = $('#reservaNome');
        const tel = $('#reservaTelefone');
        const email = $('#reservaEmail');
        check(nome, isName(nome.value));
        check(tel, isPhone(tel.value));
        check(email, isEmail(email.value));
        if (!focusFirstInvalid(formReserva)) return;

        const button = $('#reservaAvancar');
        OC.busy(button, true, 'Reservando…');
        try {
            const reservation = await OC.api('/api/reservations', {
                method: 'POST',
                loader: 'Separando sua mesa…',
                body: {
                    name: nome.value.trim(),
                    phone: OC.phoneDigits(tel.value),
                    email: email.value.trim(),
                    guests: reservaPessoas.value,
                    date,
                    time,
                },
            });
            OC.storage.setReservation(reservation);
            window.location.href = 'reserva-confirmada.html';
        } catch (error) {
            OC.busy(button, false);
            OC.toast(error.message, 'error');
        }
    });

    modalReserva.addEventListener('hidden.bs.modal', () => goToReservaStep(1));

    /* =====================================================================
       Minha reserva (entrar → detalhes → alterar / cancelar)
       ===================================================================== */
    const modalMinha = $('#modalMinha');
    const editPessoas = OC.initStepper($('#editPessoas'));
    const editAgenda = OC.createSchedulePicker($('#editAgenda'));
    const session = { reservation: null, code: null };

    const VIEW_SUBTITLES = {
        login: 'Use o telefone e o código de 6 dígitos que você recebeu.',
        details: 'Confira os dados da sua reserva.',
        edit: 'Altere o que precisar e salve.',
        cancel: 'Essa ação não pode ser desfeita.',
    };

    function showView(view) {
        $$('[data-view]', modalMinha).forEach((v) => { v.hidden = v.dataset.view !== view; });
        $('#minhaSub').textContent = VIEW_SUBTITLES[view];
        if (view === 'details') renderDetails();
        if (view === 'edit') fillEdit();
        if (view === 'cancel') {
            const r = session.reservation;
            $('#cancelResumo').textContent = `${OC.formatDateLong(r.date)}, às ${r.time}, para ${OC.plural(r.guests, 'pessoa', 'pessoas')}.`;
        }
    }

    $$('[data-go]', modalMinha).forEach((btn) => {
        btn.addEventListener('click', () => showView(btn.dataset.go));
    });

    const STATUS = {
        pending: { label: 'Aguardando confirmação', cls: '' },
        confirmed: { label: 'Confirmada', cls: 'oc-status--ok' },
    };

    function renderDetails() {
        const r = session.reservation;
        const rows = [
            ['bi-person', 'Nome', r.name],
            ['bi-calendar3', 'Dia', OC.formatDateLong(r.date)],
            ['bi-clock', 'Horário', r.time],
            ['bi-people', 'Pessoas', OC.plural(r.guests, 'pessoa', 'pessoas')],
            ['bi-telephone', 'Telefone', OC.formatPhone(r.phone)],
        ];
        if (r.email) rows.push(['bi-envelope', 'E-mail', r.email]);

        const dl = $('#minhaDetalhes');
        dl.innerHTML = '';
        rows.forEach(([icon, label, value]) => {
            const row = document.createElement('div');
            row.innerHTML = `<dt><i class="bi ${icon}" aria-hidden="true"></i>${label}</dt><dd></dd>`;
            row.querySelector('dd').textContent = value;
            dl.appendChild(row);
        });
        const status = STATUS[r.status] || STATUS.pending;
        const row = document.createElement('div');
        row.innerHTML = `<dt><i class="bi bi-info-circle" aria-hidden="true"></i>Status</dt>
            <dd><span class="oc-status ${status.cls}">${status.label}</span></dd>`;
        dl.appendChild(row);
    }

    function fillEdit() {
        const r = session.reservation;
        $('#editNome').value = r.name;
        $('#editEmail').value = r.email || '';
        editPessoas.value = r.guests;
        editAgenda.setValue({ date: r.date.slice(0, 10), time: r.time });
        $$('.is-invalid', modalMinha).forEach((el) => el.classList.remove('is-invalid'));
    }

    $('#formMinhaLogin').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const tel = $('#minhaTelefone');
        const code = $('#minhaCodigo');
        check(tel, isPhone(tel.value));
        check(code, /^\d{6}$/.test(code.value));
        if (!focusFirstInvalid(form)) return;

        const button = $('button[type="submit"]', form);
        OC.busy(button, true, 'Buscando…');
        try {
            session.reservation = await OC.api('/api/reservations/login', {
                method: 'POST',
                loader: 'Procurando sua reserva…',
                body: { phone: OC.phoneDigits(tel.value), code: code.value },
            });
            session.code = code.value;
            showView('details');
        } catch (error) {
            OC.toast(error.message, 'error');
        } finally {
            OC.busy(button, false);
        }
    });

    $('#formMinhaEditar').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const nome = $('#editNome');
        const email = $('#editEmail');
        check(nome, isName(nome.value));
        check(email, isEmail(email.value));
        if (!focusFirstInvalid(form)) return;

        const { date, time } = editAgenda.value;
        if (!date || !time) return OC.toast('Escolha o dia e o horário.', 'error');

        const button = $('button[type="submit"]', form);
        OC.busy(button, true, 'Salvando…');
        try {
            session.reservation = await OC.api(`/api/reservations/${session.reservation._id}`, {
                method: 'PUT',
                loader: 'Salvando alterações…',
                headers: { 'x-access-code': session.code },
                body: { name: nome.value.trim(), email: email.value.trim(), guests: editPessoas.value, date, time },
            });
            OC.toast('Reserva atualizada!', 'success');
            showView('details');
        } catch (error) {
            OC.toast(error.message, 'error');
        } finally {
            OC.busy(button, false);
        }
    });

    $('#minhaCancelar').addEventListener('click', async (e) => {
        const button = e.currentTarget;
        OC.busy(button, true, 'Cancelando…');
        try {
            await OC.api(`/api/reservations/${session.reservation._id}`, {
                method: 'DELETE',
                loader: 'Cancelando…',
                headers: { 'x-access-code': session.code },
            });
            session.reservation = null;
            session.code = null;
            $('#formMinhaLogin').reset();
            bootstrap.Modal.getInstance(modalMinha).hide();
            OC.toast('Reserva cancelada.', 'success');
        } catch (error) {
            OC.toast(error.message, 'error');
        } finally {
            OC.busy(button, false);
        }
    });

    modalMinha.addEventListener('hidden.bs.modal', () => {
        showView(session.reservation ? 'details' : 'login');
    });

    /* ---------- Links diretos: /fila, /reservar, /minha-reserva ---------- */
    const ACTIONS = { fila: '#modalFila', reserva: '#modalReserva', 'minha-reserva': '#modalMinha' };
    const params = new URLSearchParams(window.location.search);
    const target = ACTIONS[params.get('acao')];
    if (target) {
        bootstrap.Modal.getOrCreateInstance($(target)).show();
        history.replaceState(null, '', window.location.pathname);
    }
})();
