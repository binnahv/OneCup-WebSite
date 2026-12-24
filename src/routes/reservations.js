const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');

// Cria uma reserva (devolve o código de acesso uma única vez)
router.post('/', reservationController.createReservation);

// Lista reservas ativas (uso da equipe)
router.get('/', reservationController.getReservations);

// Consulta a reserva com telefone + código
router.post('/login', reservationController.loginReservation);

// Alterar e cancelar exigem o código no cabeçalho x-access-code
router.put('/:id', reservationController.requireAccessCode, reservationController.updateReservation);
router.delete('/:id', reservationController.requireAccessCode, reservationController.deleteReservation);

module.exports = router;
