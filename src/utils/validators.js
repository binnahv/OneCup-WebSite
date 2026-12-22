// Funções de validação e normalização compartilhadas pelos controllers.

const OPENING_TIME = '10:00';
const LAST_SLOT = '21:30';
const MAX_GUESTS = 10;

/** Mantém só os dígitos do telefone: "(11) 98765-4321" -> "11987654321" */
function normalizePhone(value) {
    return String(value || '').replace(/\D/g, '');
}

function isValidPhone(digits) {
    return /^\d{10,11}$/.test(digits);
}

function isValidName(name) {
    return typeof name === 'string' && /^[A-Za-zÀ-ÖØ-öø-ÿ' ]{2,60}$/.test(name.trim());
}

function isValidGuests(value) {
    const n = Number(value);
    return Number.isInteger(n) && n >= 1 && n <= MAX_GUESTS;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Data local de hoje no formato AAAA-MM-DD */
function todayISO() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function nowHHMM() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

/**
 * Valida data (AAAA-MM-DD) e horário (HH:mm) de uma reserva.
 * Retorna uma mensagem de erro ou null se estiver tudo certo.
 */
function validateSchedule(date, time) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return 'Escolha uma data válida.';
    if (!/^\d{2}:\d{2}$/.test(time || '')) return 'Escolha um horário válido.';
    if (time < OPENING_TIME || time > LAST_SLOT) {
        return `Atendemos reservas das ${OPENING_TIME} às ${LAST_SLOT}.`;
    }
    const today = todayISO();
    if (date < today) return 'A data da reserva já passou.';
    if (date === today && time <= nowHHMM()) return 'Esse horário já passou. Escolha outro.';
    return null;
}

module.exports = {
    MAX_GUESTS,
    normalizePhone,
    isValidPhone,
    isValidName,
    isValidGuests,
    isValidEmail,
    validateSchedule,
    todayISO,
};
