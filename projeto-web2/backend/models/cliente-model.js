const db = require('../db');

function listarTodos() {
  return db.prepare('SELECT id, nome, telefone FROM clientes ORDER BY nome').all();
}

function buscarPorId(id) {
  return db.prepare('SELECT id, nome, telefone FROM clientes WHERE id = ?').get(id);
}

function criar({ nome, telefone }) {
  const info = db
    .prepare('INSERT INTO clientes (nome, telefone) VALUES (?, ?)')
    .run(nome, telefone);

  return buscarPorId(info.lastInsertRowid);
}

module.exports = { listarTodos, buscarPorId, criar };