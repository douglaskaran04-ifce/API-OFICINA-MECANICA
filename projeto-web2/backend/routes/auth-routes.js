const express = require('express');
const router = express.Router();
const controller = require('../controllers/auth-controller');
const { exigirLogin } = require('../middlewares/autenticacao');

router.post('/register', controller.cadastrar);
router.post('/login', controller.login);
router.get('/me', exigirLogin, controller.quemSouEu);
router.post('/logout', controller.logout);

module.exports = router;
