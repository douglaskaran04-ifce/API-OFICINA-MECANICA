const db = require('../db');

const SELECT_COM_CLIENTE = `
  SELECT
    v.id,
    v.placa,
    v.modelo,
    v.ano,
    v.km,
    v.cor,
    v.revisaoEmDia,
    v.cliente_id,
    c.nome AS nomeCliente
  FROM veiculos v
  INNER JOIN clientes c ON c.id = v.cliente_id
`;

// Converte revisaoEmDia de 0/1 (SQLite) para booleano no JSON
function formatarVeiculo(linha) {
  if (!linha) return undefined;
  return {
    ...linha,
    revisaoEmDia: Boolean(linha.revisaoEmDia)
  };
}

function listar({ cor, anoMin, cliente, placa } = {}) {
  let sql = SELECT_COM_CLIENTE + ' WHERE 1 = 1';
  const params = [];

  if (cor) {
    sql += ' AND LOWER(v.cor) = LOWER(?)';
    params.push(cor.trim());
  }

  if (anoMin !== undefined && anoMin !== '') {
    sql += ' AND v.ano >= ?';
    params.push(Number(anoMin));
  }

  if (cliente) {
    sql += ' AND v.cliente_id = ?';
    params.push(Number(cliente));
  }

  if (placa) {
    sql += ' AND UPPER(v.placa) LIKE UPPER(?)';
    params.push(`%${placa.trim()}%`);
  }

  sql += ' ORDER BY v.id';

  const linhas = db.prepare(sql).all(...params);
  return linhas.map(formatarVeiculo);
}

function buscarPorId(id) {
  const linha = db.prepare(SELECT_COM_CLIENTE + ' WHERE v.id = ?').get(id);
  return formatarVeiculo(linha);
}

function criar({ placa, modelo, ano, km, cor, revisaoEmDia, cliente_id }) {
  const info = db
    .prepare(`
      INSERT INTO veiculos (placa, modelo, ano, km, cor, revisaoEmDia, cliente_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    .run(placa, modelo, ano, km, cor, revisaoEmDia ? 1 : 0, cliente_id);

  return buscarPorId(info.lastInsertRowid);
}

function atualizar(id, { placa, modelo, ano, km, cor, revisaoEmDia, cliente_id }) {
  const info = db
    .prepare(`
      UPDATE veiculos
      SET placa = ?, modelo = ?, ano = ?, km = ?, cor = ?, revisaoEmDia = ?, cliente_id = ?
      WHERE id = ?
    `)
    .run(placa, modelo, ano, km, cor, revisaoEmDia ? 1 : 0, cliente_id, id);

  if (info.changes === 0) return null;
  return buscarPorId(id);
}

function deletar(id) {
  const info = db.prepare('DELETE FROM veiculos WHERE id = ?').run(id);
  return info.changes > 0;
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
