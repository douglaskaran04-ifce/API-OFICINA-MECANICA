const bcrypt = require('bcrypt');
const UsuarioModel = require('../models/usuario-model');

async function cadastrar(req, res, next) {
  const { email, senha } = req.body || {};

  // Validações sempre antes do await
  if (typeof email !== 'string' || !email.trim().includes('@')) {
    return res.status(400).json({ erro: 'E-mail inválido.' });
  }

  if (typeof senha !== 'string' || senha.length < 6) {
    return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres.' });
  }

  const emailLimpo = email.trim();

  if (UsuarioModel.buscarPorEmail(emailLimpo)) {
    return res.status(409).json({ erro: 'E-mail já cadastrado.' });
  }

  try {
    const senhaHash = await bcrypt.hash(senha, 10);
    // Ignora qualquer campo papel enviado pelo cliente
    const usuario = UsuarioModel.criar({ email: emailLimpo, senhaHash });
    return res.status(201).json(usuario);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'E-mail já cadastrado.' });
    }
    return next(err);
  }
}

async function login(req, res, next) {
  const { email, senha } = req.body || {};

  // Validações sempre antes do await
  if (typeof email !== 'string' || typeof senha !== 'string' || email.trim() === '' || senha === '') {
    return res.status(400).json({ erro: 'Informe e-mail e senha.' });
  }

  const usuario = UsuarioModel.buscarPorEmail(email.trim());
  if (!usuario) {
    return res.status(401).json({ erro: 'Credenciais inválidas.' });
  }

  try {
    const senhaConfere = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaConfere) {
      return res.status(401).json({ erro: 'Credenciais inválidas.' });
    }

    // Guarda apenas id, email e papel na sessão (nunca a senha nem o hash)
    req.session.usuario = {
      id: usuario.id,
      email: usuario.email,
      papel: usuario.papel
    };

    return res.status(200).json(req.session.usuario);
  } catch (err) {
    return next(err);
  }
}

function quemSouEu(req, res) {
  return res.status(200).json(req.session.usuario);
}

function logout(req, res) {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao encerrar a sessão.' });
    }
    res.clearCookie('connect.sid');
    return res.status(204).send();
  });
}

module.exports = { cadastrar, login, quemSouEu, logout };
