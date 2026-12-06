const db = require('../db');

function buscarPorEmail(email) {
  return db
    .prepare('SELECT id, email, senha_hash, papel FROM usuarios WHERE email = ?')
    .get(email);
}

// O papel não é informado aqui: todo cadastro nasce como 'user' (DEFAULT 'user')
function criar({ email, senhaHash }) {
  const info = db
    .prepare('INSERT INTO usuarios (email, senha_hash) VALUES (?, ?)')
    .run(email, senhaHash);

  return { id: info.lastInsertRowid, email, papel: 'user' };
}

module.exports = { buscarPorEmail, criar };
