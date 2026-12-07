const express = require('express');
const router = express.Router();
const controller = require('../controllers/ordens-controller');
const { exigirLogin, exigirPapel } = require('../middlewares/autenticacao');

router.get('/', controller.listarOrdens);
router.get('/:id', controller.buscarOrdem);
router.post('/', exigirLogin, controller.criarOrdem);
router.put('/:id', exigirLogin, controller.atualizarOrdem);
router.patch('/:id/status', exigirLogin, controller.atualizarStatusOrdem);
router.post('/:id/pecas', exigirLogin, controller.adicionarPecaNaOrdem);
router.delete('/:id', exigirLogin, exigirPapel('admin'), controller.deletarOrdem);

module.exports = router;
