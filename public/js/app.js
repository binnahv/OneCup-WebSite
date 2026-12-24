/* ==========================================================================
   One Cup — utilidades compartilhadas por todas as telas
   (tema, loader, toasts, chamadas à API, máscaras e seletor de horário)
   ========================================================================== */
const OC = (() => {
    'use strict';

    const THEME_KEY = 'onecup-theme';
    const TICKET_KEY = 'onecup-fila';
    const RESERVATION_KEY = 'onecup-reserva';

    const OPENING = '10:00';
    const LAST_SLOT = '21:30';
    const SLOT_MINUTES = 30;
    const MAX_GUESTS = 10;

    /* ---------------- Tema claro / escuro ---------------- */
    function currentTheme() {
        return document.documentElement.getAttribute('data-bs-theme') || 'light';
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-bs-theme', theme);
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.content = theme === 'dark' ? '#1a110d' : '#f6efe7';
        const btn = document.querySelector('.oc-theme-toggle');
        if (btn) {
            btn.innerHTML = theme === 'dark'
                ? '<i class="bi bi-sun" aria-hidden="true"></i>'
                : '<i class="bi bi-moon-stars" aria-hidden="true"></i>';
            btn.setAttribute('aria-label', theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro');
            btn.title = btn.getAttribute('aria-label');
        }
    }

    function initThemeToggle() {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'oc-theme-toggle';
        btn.addEventListener('click', () => {
            const next = currentTheme() === 'dark' ? 'light' : 'dark';
            localStorage.setItem(THEME_KEY, next);
            applyTheme(next);
        });
        document.body.appendChild(btn);
        applyTheme(currentTheme());

        // Acompanha o sistema enquanto a pessoa não escolher um tema
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem(THEME_KEY)) applyTheme(e.matches ? 'dark' : 'light');
        });
    }

    /* ---------------- Loader (xícara + grão) ---------------- */
    const LOADER_SVG = `
        <svg class="oc-loader__art" viewBox="0 0 120 120" aria-hidden="true">
            <path class="steam" d="M46 50 q-4 -4 0 -8 q4 -4 0 -8"/>
            <path class="steam" d="M56 48 q-4 -4 0 -8 q4 -4 0 -8"/>
            <path class="steam" d="M66 50 q-4 -4 0 -8 q4 -4 0 -8"/>
            <ellipse class="saucer" cx="56" cy="101" rx="38" ry="5"/>
            <path class="handle" d="M83 68 C99 66 99 88 80 86"/>
            <path class="cup-fill" d="M28 62 H84 V70 C84 87 72 97 56 97 C40 97 28 87 28 70 Z"/>
            <ellipse class="cup-fill" cx="56" cy="62" rx="28" ry="5.5"/>
            <ellipse class="coffee" cx="56" cy="62" rx="23.5" ry="3.6"/>
            <ellipse class="splash" cx="56" cy="62" rx="15" ry="3"/>
            <g class="bean">
                <ellipse class="bean-body" cx="56" cy="30" rx="7.5" ry="10.5"/>
                <path class="bean-line" d="M56 20.5 C51.5 26 60.5 33 56 39.5"/>
            </g>
        </svg>`;

    let loaderEl = null;
    let loaderCount = 0;

    function ensureLoader() {
        if (loaderEl) return loaderEl;
        loaderEl = document.createElement('div');
        loaderEl.className = 'oc-loader';
        loaderEl.setAttribute('role', 'status');
        loaderEl.setAttribute('aria-live', 'polite');
        loaderEl.innerHTML = `${LOADER_SVG}<span class="oc-loader__text"></span>`;
        document.body.appendChild(loaderEl);
        return loaderEl;
    }

    function showLoader(message = 'Passando um café…') {
        const el = ensureLoader();
        el.querySelector('.oc-loader__text').textContent = message;
        loaderCount += 1;
        el.classList.add('is-visible');
    }

    function hideLoader() {
        loaderCount = Math.max(0, loaderCount - 1);
        if (loaderCount === 0 && loaderEl) loaderEl.classList.remove('is-visible');
    }

    /** Loader de abertura: aparece só na primeira visita da sessão. */
    function pageLoader() {
        if (sessionStorage.getItem('onecup-intro')) return;
        sessionStorage.setItem('onecup-intro', '1');
        showLoader('Preparando seu café…');
        const started = Date.now();
        window.addEventListener('load', () => {
            setTimeout(hideLoader, Math.max(0, 900 - (Date.now() - started)));
        });
    }

    /* ---------------- Toasts ---------------- */
    let toastBox = null;

    function toast(message, type = 'info') {
        if (!toastBox) {
            toastBox = document.createElement('div');
            toastBox.className = 'oc-toasts';
            toastBox.setAttribute('aria-live', 'assertive');
            document.body.appendChild(toastBox);
        }
        const icons = { info: 'bi-cup-hot', success: 'bi-check-circle', error: 'bi-exclamation-circle' };
        const el = document.createElement('div');
        el.className = `oc-toast oc-toast--${type}`;
        el.innerHTML = `<i class="bi ${icons[type] || icons.info}" aria-hidden="true"></i><span></span>`;
        el.querySelector('span').textContent = message;
        toastBox.appendChild(el);
        setTimeout(() => {
            el.classList.add('is-leaving');
            el.addEventListener('animationend', () => el.remove(), { once: true });
        }, 4200);
    }

    /* ---------------- API ---------------- */
    /**
     * fetch com loader e mensagens de erro amigáveis.
     * Lança Error(message) quando a resposta não é 2xx.
     */
    async function api(path, { method = 'GET', body, headers = {}, loader = 'Passando um café…' } = {}) {
        if (loader) showLoader(loader);
        try {
            const response = await fetch(path, {
                method,
                headers: { 'Content-Type': 'application/json', ...headers },
                body: body ? JSON.stringify(body) : undefined,
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                const error = new Error(data.error || 'Algo deu errado. Tente de novo.');
                error.status = response.status;
                throw error;
            }
            return data;
        } catch (error) {
            if (error instanceof TypeError) {
                throw new Error('Sem conexão com o servidor. Verifique sua internet.');
            }
            throw error;
        } finally {
            if (loader) hideLoader();
        }
    }

    /** Coloca o botão em estado de envio (evita clique duplo). */
    function busy(button, isBusy, text) {
        if (!button) return;
        if (isBusy) {
            button.dataset.label = button.innerHTML;
            button.disabled = true;
            button.innerHTML = `<span class="spinner-border" aria-hidden="true"></span>${text || 'Enviando…'}`;
        } else {
            button.disabled = false;
            if (button.dataset.label) button.innerHTML = button.dataset.label;
        }
    }

    /* ---------------- Máscaras e formatação ---------------- */
    function formatPhone(value) {
        const d = String(value || '').replace(/\D/g, '').slice(0, 11);
        if (d.length <= 2) return d.length ? `(${d}` : '';
        if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
        if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
        return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    }

    function phoneDigits(value) {
        return String(value || '').replace(/\D/g, '');
    }

    function maskPhone(input) {
        input.addEventListener('input', () => {
            input.value = formatPhone(input.value);
            validatePhone(input, false);
        });
        input.addEventListener('blur', () => validatePhone(input, true));
    }

    function validatePhone(input, show) {
        const ok = /^\d{10,11}$/.test(phoneDigits(input.value));
        input.setCustomValidity(ok ? '' : 'Informe um telefone com DDD.');
        if (show) input.classList.toggle('is-invalid', !ok && input.value !== '');
        else if (ok) input.classList.remove('is-invalid');
        return ok;
    }

    function maskName(input) {
        input.addEventListener('input', () => {
            input.value = input.value.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ' ]/g, '').replace(/\s{2,}/g, ' ');
            if (input.value.trim().length >= 2) input.classList.remove('is-invalid');
        });
    }

    function maskDigits(input, max) {
        input.addEventListener('input', () => {
            input.value = input.value.replace(/\D/g, '').slice(0, max);
        });
    }

    const pad = (n) => String(n).padStart(2, '0');

    function toISODate(date) {
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    }

    /** "2026-12-12" -> Date local (evita o fuso deslocar o dia) */
    function fromISODate(iso) {
        const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
        return new Date(y, m - 1, d);
    }

    /** "2026-12-12" -> "sábado, 12 de dezembro" */
    function formatDateLong(iso) {
        return fromISODate(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    }

    function formatDateShort(iso) {
        return fromISODate(iso).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
    }

    function plural(n, one, many) {
        return `${n} ${n === 1 ? one : many}`;
    }

    /* ---------------- Contador de pessoas ---------------- */
    /**
     * <div class="oc-stepper" data-stepper data-value="2">
     *   <button data-step="-1">−</button><output></output><button data-step="1">+</button>
     * </div>
     */
    function initStepper(root, { min = 1, max = MAX_GUESTS } = {}) {
        const output = root.querySelector('output');
        const minus = root.querySelector('[data-step="-1"]');
        const plus = root.querySelector('[data-step="1"]');

        const render = () => {
            const v = Number(root.dataset.value);
            output.textContent = plural(v, 'pessoa', 'pessoas');
            minus.disabled = v <= min;
            plus.disabled = v >= max;
        };
        root.querySelectorAll('[data-step]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const next = Number(root.dataset.value) + Number(btn.dataset.step);
                root.dataset.value = String(Math.min(max, Math.max(min, next)));
                render();
            });
        });
        render();
        return {
            get value() { return Number(root.dataset.value); },
            set value(v) { root.dataset.value = String(v); render(); },
        };
    }

    /* ---------------- Calendário + horários ---------------- */
    function buildSlots() {
        const slots = [];
        const [oh, om] = OPENING.split(':').map(Number);
        const [lh, lm] = LAST_SLOT.split(':').map(Number);
        for (let m = oh * 60 + om; m <= lh * 60 + lm; m += SLOT_MINUTES) {
            slots.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
        }
        return slots;
    }

    const PERIODS = [
        { label: 'Manhã', icon: 'bi-sunrise', from: '00:00', to: '11:59' },
        { label: 'Tarde', icon: 'bi-sun', from: '12:00', to: '17:59' },
        { label: 'Noite', icon: 'bi-moon', from: '18:00', to: '23:59' },
    ];

    /**
     * Renderiza um calendário (sempre aberto) e os horários disponíveis do dia.
     * Retorna { value: {date, time}, setValue(), destroy() }.
     */
    function createSchedulePicker(root, { date = null, time = null, onChange } = {}) {
        root.innerHTML = `
            <div class="oc-calendar"></div>
            <div class="oc-slots-wrap" aria-live="polite"></div>`;
        const slotsWrap = root.querySelector('.oc-slots-wrap');
        const state = { date, time };
        const allSlots = buildSlots();

        const calendarEl = root.querySelector('.oc-calendar');
        const fp = flatpickr(calendarEl, {
            inline: true,
            appendTo: calendarEl, // mantém o calendário dentro de .oc-calendar (para o CSS do tema)
            locale: 'pt',
            minDate: 'today',
            maxDate: new Date().fp_incr(60),
            defaultDate: date ? fromISODate(date) : null,
            disableMobile: true,
            monthSelectorType: 'static',
            onChange: ([selected]) => {
                state.date = selected ? toISODate(selected) : null;
                renderSlots();
                emit();
            },
        });

        function isPast(slot) {
            if (!state.date) return false;
            const now = new Date();
            if (state.date !== toISODate(now)) return false;
            return slot <= `${pad(now.getHours())}:${pad(now.getMinutes())}`;
        }

        function renderSlots() {
            if (!state.date) {
                slotsWrap.innerHTML = '<div class="oc-hint"><i class="bi bi-hand-index"></i> Escolha um dia no calendário para ver os horários.</div>';
                return;
            }
            if (state.time && isPast(state.time)) state.time = null;

            const groups = PERIODS.map((p) => ({
                ...p,
                slots: allSlots.filter((s) => s >= p.from && s <= p.to),
            })).filter((g) => g.slots.length);

            const free = allSlots.filter((s) => !isPast(s));
            if (!free.length) {
                slotsWrap.innerHTML = '<div class="oc-hint">Não há mais horários hoje. Que tal amanhã?</div>';
                return;
            }

            slotsWrap.innerHTML = groups.map((g) => `
                <div class="oc-slot-group">
                    <div class="oc-slot-group__label"><i class="bi ${g.icon}"></i>${g.label}</div>
                    <div class="oc-slots" role="radiogroup" aria-label="Horários da ${g.label.toLowerCase()}">
                        ${g.slots.map((s) => `
                            <button type="button" class="oc-slot${s === state.time ? ' is-selected' : ''}"
                                data-slot="${s}" role="radio" aria-checked="${s === state.time}"
                                ${isPast(s) ? 'disabled' : ''}>${s}</button>`).join('')}
                    </div>
                </div>`).join('');
        }

        slotsWrap.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-slot]');
            if (!btn || btn.disabled) return;
            state.time = btn.dataset.slot;
            slotsWrap.querySelectorAll('.oc-slot').forEach((b) => {
                const on = b === btn;
                b.classList.toggle('is-selected', on);
                b.setAttribute('aria-checked', String(on));
            });
            emit();
        });

        function emit() {
            if (onChange) onChange({ ...state });
        }

        renderSlots();

        return {
            get value() { return { ...state }; },
            setValue({ date: d, time: t }) {
                state.date = d;
                state.time = t;
                fp.setDate(d ? fromISODate(d) : null, false);
                if (d) fp.jumpToDate(fromISODate(d));
                renderSlots();
            },
            destroy() { fp.destroy(); },
        };
    }

    /* ---------------- Armazenamento local ---------------- */
    const storage = {
        getTicket() {
            try { return JSON.parse(localStorage.getItem(TICKET_KEY)); } catch { return null; }
        },
        setTicket(ticket) { localStorage.setItem(TICKET_KEY, JSON.stringify(ticket)); },
        clearTicket() { localStorage.removeItem(TICKET_KEY); },
        getReservation() {
            try { return JSON.parse(sessionStorage.getItem(RESERVATION_KEY)); } catch { return null; }
        },
        setReservation(r) { sessionStorage.setItem(RESERVATION_KEY, JSON.stringify(r)); },
    };

    /* ---------------- Inicialização ---------------- */
    function init() {
        initThemeToggle();
        ensureLoader();
        pageLoader();
    }

    return {
        init, toast, api, busy, showLoader, hideLoader,
        formatPhone, phoneDigits, maskPhone, validatePhone, maskName, maskDigits,
        formatDateLong, formatDateShort, plural, toISODate,
        initStepper, createSchedulePicker, storage,
    };
})();

OC.init();
