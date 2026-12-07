const db = require('../db');

function listarTodos() {
  return db.prepare('SELECT id, nome, telefone, email FROM clientes ORDER BY nome').all();
}

function buscarPorId(id) {
  return db.prepare('SELECT id, nome, telefone, email FROM clientes WHERE id = ?').get(id);
}

function criar({ nome, telefone, email = '' }) {
  const info = db
    .prepare('INSERT INTO clientes (nome, telefone, email) VALUES (?, ?, ?)')
    .run(nome, telefone, email);

  return buscarPorId(info.lastInsertRowid);
}

function atualizar(id, { nome, telefone, email = '' }) {
  const info = db
    .prepare('UPDATE clientes SET nome = ?, telefone = ?, email = ? WHERE id = ?')
    .run(nome, telefone, email, id);

  if (info.changes === 0) return null;
  return buscarPorId(id);
}

function deletar(id) {
  const info = db.prepare('DELETE FROM clientes WHERE id = ?').run(id);
  return info.changes > 0;
}

module.exports = { listarTodos, buscarPorId, criar, atualizar, deletar };
