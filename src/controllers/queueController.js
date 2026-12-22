const crypto = require('crypto');
const mongoose = require('mongoose');
const Queue = require('../models/queue');
const { normalizePhone, isValidPhone, isValidName, isValidGuests } = require('../utils/validators');

const ACTIVE = { status: { $in: ['waiting', 'notified'] } };
// Preferencial primeiro; dentro de cada grupo, ordem de chegada
const QUEUE_ORDER = { preferential: -1, createdAt: 1 };

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

/** "11987654321" -> "(11) •••••-4321" */
function maskPhone(phone) {
    return `(${phone.slice(0, 2)}) •••••-${phone.slice(-4)}`;
}

async function positionOf(entry) {
    if (entry.status === 'notified') return 0;
    const ids = await Queue.find({ status: 'waiting' }).sort(QUEUE_ORDER).select('_id').lean();
    return ids.findIndex((e) => e._id.equals(entry._id)) + 1;
}

async function publicView(entry) {
    return {
        _id: entry._id,
        name: entry.name,
        phone: maskPhone(entry.phone),
        guests: entry.guests,
        preferential: entry.preferential,
        status: entry.status,
        createdAt: entry.createdAt,
        position: await positionOf(entry),
    };
}

function parseQueueInput(body, { partial = false } = {}) {
    const data = {};
    if (!partial || body.name !== undefined) {
        if (!isValidName(body.name)) return { error: 'Informe seu nome (só letras).' };
        data.name = body.name.trim();
    }
    if (!partial || body.phone !== undefined) {
        const phone = normalizePhone(body.phone);
        if (!isValidPhone(phone)) return { error: 'Informe um telefone com DDD.' };
        data.phone = phone;
    }
    if (!partial || body.guests !== undefined) {
        if (!isValidGuests(body.guests)) return { error: 'Escolha de 1 a 10 pessoas.' };
        data.guests = Number(body.guests);
    }
    if (body.preferential !== undefined) data.preferential = Boolean(body.preferential);
    return { data };
}

/** Middleware: exige o token recebido ao entrar na fila (cabeçalho x-queue-token). */
exports.requireToken = async (req, res, next) => {
    try {
        const { id } = req.params;
        const token = String(req.get('x-queue-token') || '');
        if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Entrada não encontrada.' });

        const entry = await Queue.findOne({ _id: id, ...ACTIVE }).select('+tokenHash');
        if (!entry) return res.status(404).json({ error: 'Você não está mais na fila.' });

        const expected = Buffer.from(entry.tokenHash, 'hex');
        const received = Buffer.from(hashToken(token), 'hex');
        if (!token || !crypto.timingSafeEqual(expected, received)) {
            return res.status(401).json({ error: 'Sem permissão para alterar esta entrada.' });
        }
        req.entry = entry;
        next();
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível validar o acesso.' });
    }
};

// POST /api/queue  { name, phone, guests, preferential }
exports.addToQueue = async (req, res) => {
    try {
        const { data, error } = parseQueueInput(req.body);
        if (error) return res.status(400).json({ error });

        const existing = await Queue.findOne({ phone: data.phone, ...ACTIVE });
        if (existing) return res.status(409).json({ error: 'Este telefone já está na fila.' });

        const token = crypto.randomBytes(24).toString('hex');
        const entry = await Queue.create({ ...data, tokenHash: hashToken(token) });

        // O token só é devolvido aqui; o navegador guarda para alterar ou sair da fila
        res.status(201).json({ ...(await publicView(entry)), token });
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível entrar na fila.' });
    }
};

// GET /api/queue (uso da equipe: fila ativa na ordem de atendimento)
exports.getQueue = async (req, res) => {
    try {
        const queue = await Queue.find(ACTIVE).sort(QUEUE_ORDER);
        res.json(queue);
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível carregar a fila.' });
    }
};

// GET /api/queue/:id  — posição atual, sem expor o telefone completo
exports.getEntry = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Entrada não encontrada.' });
        const entry = await Queue.findById(id);
        if (!entry || entry.status === 'removed') {
            return res.status(404).json({ error: 'Você não está mais na fila.' });
        }
        res.json(await publicView(entry));
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível consultar a fila.' });
    }
};

// PUT /api/queue/:id  (requer x-queue-token)
exports.updateEntry = async (req, res) => {
    try {
        const { data, error } = parseQueueInput(req.body, { partial: true });
        if (error) return res.status(400).json({ error });

        if (data.phone && data.phone !== req.entry.phone) {
            const clash = await Queue.findOne({ phone: data.phone, _id: { $ne: req.entry._id }, ...ACTIVE });
            if (clash) return res.status(409).json({ error: 'Este telefone já está na fila.' });
        }
        Object.assign(req.entry, data);
        await req.entry.save();
        res.json(await publicView(req.entry));
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível atualizar seus dados.' });
    }
};

// DELETE /api/queue/:id  (requer x-queue-token)
exports.removeFromQueue = async (req, res) => {
    try {
        req.entry.status = 'removed';
        await req.entry.save();
        res.json({ message: 'Você saiu da fila.' });
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível sair da fila.' });
    }
};
