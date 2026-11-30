const express = require('express');
const router = express.Router();
const controller = require('../controllers/veiculos-controller');

router.get('/', controller.listarVeiculos);
router.get('/:id', controller.buscarVeiculo);
router.post('/', controller.criarVeiculo);
router.put('/:id', controller.atualizarVeiculo);
router.delete('/:id', controller.deletarVeiculo);

module.exports = router;