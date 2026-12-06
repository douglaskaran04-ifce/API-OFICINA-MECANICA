const express = require('express');
const router = express.Router();
const controller = require('../controllers/clientes-controller');
const { exigirLogin, exigirPapel } = require('../middlewares/autenticacao');

router.get('/', controller.listarClientes);
router.post('/', exigirLogin, exigirPapel('admin'), controller.criarCliente);

module.exports = router;