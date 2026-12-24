const crypto = require('crypto');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const Reservation = require('../models/reservation');
const attempts = require('../utils/attempts');
const {
    normalizePhone, isValidPhone, isValidName, isValidGuests,
    isValidEmail, validateSchedule, todayISO,
} = require('../utils/validators');

const ACTIVE = { status: { $ne: 'cancelled' } };

function generateAccessCode() {
    return String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
}

function upcomingFilter() {
    return { ...ACTIVE, date: { $gte: new Date(`${todayISO()}T00:00:00.000Z`) } };
}

/** Valida os campos editáveis. Retorna { data } ou { error }. */
function parseReservationInput(body, { partial = false } = {}) {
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
    if (body.email !== undefined) {
        const email = String(body.email || '').trim();
        if (email && !isValidEmail(email)) return { error: 'E-mail inválido.' };
        data.email = email || undefined;
    }
    if (!partial || body.guests !== undefined) {
        if (!isValidGuests(body.guests)) return { error: 'Escolha de 1 a 10 pessoas.' };
        data.guests = Number(body.guests);
    }
    if (!partial || body.date !== undefined || body.time !== undefined) {
        const error = validateSchedule(body.date, body.time);
        if (error) return { error };
        data.date = new Date(`${body.date}T00:00:00.000Z`);
        data.time = body.time;
    }
    return { data };
}

// POST /api/reservations
exports.createReservation = async (req, res) => {
    try {
        const { data, error } = parseReservationInput(req.body);
        if (error) return res.status(400).json({ error });

        const existing = await Reservation.findOne({ phone: data.phone, ...upcomingFilter() });
        if (existing) {
            return res.status(409).json({
                error: 'Já existe uma reserva ativa para este telefone. Use "Minha reserva" para alterá-la.'
            });
        }

        const accessCode = generateAccessCode();
        const reservation = await Reservation.create({
            ...data,
            accessCodeHash: await bcrypt.hash(accessCode, 10),
        });

        // O código só é devolvido aqui, uma única vez
        res.status(201).json({ ...reservation.toJSON(), accessCode });
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível criar a reserva.' });
    }
};

// GET /api/reservations (uso da equipe)
exports.getReservations = async (req, res) => {
    try {
        const reservations = await Reservation.find(ACTIVE).sort({ date: 1, time: 1 });
        res.json(reservations);
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível listar as reservas.' });
    }
};

// POST /api/reservations/login  { phone, code }
exports.loginReservation = async (req, res) => {
    try {
        const phone = normalizePhone(req.body.phone);
        const code = String(req.body.code || '');
        if (!isValidPhone(phone) || !/^\d{6}$/.test(code)) {
            return res.status(400).json({ error: 'Informe o telefone e o código de 6 dígitos.' });
        }
        if (attempts.isBlocked(phone)) {
            return res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' });
        }

        const reservation = await Reservation.findOne({ phone, ...upcomingFilter() })
            .select('+accessCodeHash');
        const valid = reservation && await bcrypt.compare(code, reservation.accessCodeHash);
        if (!valid) {
            attempts.registerFail(phone);
            return res.status(401).json({ error: 'Telefone ou código incorretos.' });
        }

        attempts.clearFails(phone);
        res.json(reservation.toJSON());
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível consultar a reserva.' });
    }
};

/** Middleware: exige o código de acesso no cabeçalho x-access-code. */
exports.requireAccessCode = async (req, res, next) => {
    try {
        const { id } = req.params;
        const code = String(req.get('x-access-code') || '');
        if (!mongoose.isValidObjectId(id)) {
            return res.status(404).json({ error: 'Reserva não encontrada.' });
        }
        if (attempts.isBlocked(id)) {
            return res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' });
        }
        const reservation = await Reservation.findById(id).select('+accessCodeHash');
        if (!reservation || reservation.status === 'cancelled') {
            return res.status(404).json({ error: 'Reserva não encontrada.' });
        }
        if (!/^\d{6}$/.test(code) || !(await bcrypt.compare(code, reservation.accessCodeHash))) {
            attempts.registerFail(id);
            return res.status(401).json({ error: 'Código de acesso inválido.' });
        }
        req.reservation = reservation;
        next();
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível validar o acesso.' });
    }
};

// PUT /api/reservations/:id  (requer x-access-code)
exports.updateReservation = async (req, res) => {
    try {
        const { data, error } = parseReservationInput(req.body, { partial: true });
        if (error) return res.status(400).json({ error });

        if (data.phone && data.phone !== req.reservation.phone) {
            const clash = await Reservation.findOne({
                phone: data.phone, _id: { $ne: req.reservation._id }, ...upcomingFilter()
            });
            if (clash) return res.status(409).json({ error: 'Este telefone já tem outra reserva ativa.' });
        }

        Object.assign(req.reservation, data);
        await req.reservation.save();
        res.json(req.reservation.toJSON());
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível atualizar a reserva.' });
    }
};

// DELETE /api/reservations/:id  (requer x-access-code) — cancela sem apagar o histórico
exports.deleteReservation = async (req, res) => {
    try {
        req.reservation.status = 'cancelled';
        await req.reservation.save();
        res.json({ message: 'Reserva cancelada.' });
    } catch (error) {
        res.status(500).json({ error: 'Não foi possível cancelar a reserva.' });
    }
};
