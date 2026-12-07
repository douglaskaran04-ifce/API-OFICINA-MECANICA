const express = require('express');
const router = express.Router();
const controller = require('../controllers/clientes-controller');
const { exigirLogin, exigirPapel } = require('../middlewares/autenticacao');

router.get('/', controller.listarClientes);
router.get('/:id', controller.buscarCliente);
router.post('/', exigirLogin, exigirPapel('admin'), controller.criarCliente);
router.put('/:id', exigirLogin, exigirPapel('admin'), controller.atualizarCliente);
router.delete('/:id', exigirLogin, exigirPapel('admin'), controller.deletarCliente);

module.exports = router;
