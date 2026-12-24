const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    // Telefone só com dígitos: é ele que identifica a pessoa
    phone: { type: String, required: true, index: true },
    // E-mail é opcional
    email: { type: String, trim: true, lowercase: true },
    // Hash do código de 6 dígitos usado para consultar/alterar a reserva
    accessCodeHash: { type: String, required: true, select: false },
    // Dia da reserva (meia-noite UTC do dia escolhido)
    date: { type: Date, required: true },
    time: { type: String, required: true },
    guests: { type: Number, required: true, min: 1, max: 10 },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'cancelled'],
        default: 'pending'
    }
}, {
    timestamps: true,
    toJSON: {
        transform(doc, ret) {
            delete ret.accessCodeHash;
            delete ret.__v;
            return ret;
        }
    }
});

module.exports = mongoose.model('Reservation', reservationSchema);
