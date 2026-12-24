const mongoose = require('mongoose');

const queueSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    // Telefone só com dígitos: a equipe liga quando estiver chegando a vez
    phone: { type: String, required: true, index: true },
    guests: { type: Number, required: true, min: 1, max: 10 },
    // Atendimento preferencial passa na frente da fila comum
    preferential: { type: Boolean, default: false },
    status: {
        type: String,
        enum: ['waiting', 'notified', 'removed'],
        default: 'waiting'
    },
    // Hash do token que só o aparelho de quem entrou na fila conhece
    tokenHash: { type: String, required: true, select: false }
}, {
    timestamps: true,
    toJSON: {
        transform(doc, ret) {
            delete ret.tokenHash;
            delete ret.__v;
            return ret;
        }
    }
});

module.exports = mongoose.model('Queue', queueSchema);
