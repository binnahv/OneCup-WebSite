// Limita tentativas erradas de código por telefone, para evitar que alguém
// fique chutando códigos até acertar. Fica em memória: zera ao reiniciar o servidor.

const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const fails = new Map();

function isBlocked(key) {
    const entry = fails.get(key);
    if (!entry) return false;
    if (Date.now() - entry.first > WINDOW_MS) {
        fails.delete(key);
        return false;
    }
    return entry.count >= MAX_FAILS;
}

function registerFail(key) {
    const entry = fails.get(key);
    if (!entry || Date.now() - entry.first > WINDOW_MS) {
        fails.set(key, { count: 1, first: Date.now() });
    } else {
        entry.count += 1;
    }
}

function clearFails(key) {
    fails.delete(key);
}

module.exports = { isBlocked, registerFail, clearFails };
