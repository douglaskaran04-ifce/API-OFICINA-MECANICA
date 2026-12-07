const express = require('express');
const router = express.Router();
const controller = require('../controllers/pecas-controller');
const { exigirLogin, exigirPapel } = require('../middlewares/autenticacao');

router.get('/', controller.listarPecas);
router.get('/:id', controller.buscarPeca);
router.post('/', exigirLogin, exigirPapel('admin'), controller.criarPeca);
router.put('/:id', exigirLogin, exigirPapel('admin'), controller.atualizarPeca);
router.delete('/:id', exigirLogin, exigirPapel('admin'), controller.deletarPeca);

module.exports = router;
