const db = require('../db');

function listar({ busca, emEstoque } = {}) {
  let sql = 'SELECT id, nome, preco, estoque FROM pecas WHERE 1 = 1';
  const params = [];

  if (busca) {
    sql += ' AND LOWER(nome) LIKE LOWER(?)';
    params.push(`%${busca.trim()}%`);
  }

  if (emEstoque === 'true' || emEstoque === true) {
    sql += ' AND estoque > 0';
  }

  sql += ' ORDER BY nome';
  return db.prepare(sql).all(...params);
}

function buscarPorId(id) {
  return db.prepare('SELECT id, nome, preco, estoque FROM pecas WHERE id = ?').get(id);
}

function criar({ nome, preco, estoque }) {
  const info = db
    .prepare('INSERT INTO pecas (nome, preco, estoque) VALUES (?, ?, ?)')
    .run(nome, preco, estoque);

  return buscarPorId(info.lastInsertRowid);
}

function atualizar(id, { nome, preco, estoque }) {
  const info = db
    .prepare('UPDATE pecas SET nome = ?, preco = ?, estoque = ? WHERE id = ?')
    .run(nome, preco, estoque, id);

  if (info.changes === 0) return null;
  return buscarPorId(id);
}

function deletar(id) {
  const info = db.prepare('DELETE FROM pecas WHERE id = ?').run(id);
  return info.changes > 0;
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
