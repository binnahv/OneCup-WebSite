const express = require('express');
const router = express.Router();
const queueController = require('../controllers/queueController');

// Entrar na fila (devolve um token que fica salvo no navegador)
router.post('/', queueController.addToQueue);

// Fila ativa na ordem de atendimento (uso da equipe)
router.get('/', queueController.getQueue);

// Posição de uma entrada
router.get('/:id', queueController.getEntry);

// Alterar dados e sair da fila exigem o token no cabeçalho x-queue-token
router.put('/:id', queueController.requireToken, queueController.updateEntry);
router.delete('/:id', queueController.requireToken, queueController.removeFromQueue);

module.exports = router;
