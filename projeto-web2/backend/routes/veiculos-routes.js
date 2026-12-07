const express = require('express');
const router = express.Router();
const controller = require('../controllers/veiculos-controller');
const { exigirLogin, exigirPapel } = require('../middlewares/autenticacao');

router.get('/', controller.listarVeiculos);
router.get('/:id', controller.buscarVeiculo);
router.get('/:id/ordens', controller.listarOrdensDoVeiculo);
router.post('/', exigirLogin, controller.criarVeiculo);
router.put('/:id', exigirLogin, controller.atualizarVeiculo);
router.delete('/:id', exigirLogin, exigirPapel('admin'), controller.deletarVeiculo);

module.exports = router;
