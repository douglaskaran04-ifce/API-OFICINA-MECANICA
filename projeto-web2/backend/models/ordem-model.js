const db = require('../db');

const SELECT_ORDEM_BASE = `
  SELECT
    o.id,
    o.veiculo_id,
    o.descricao,
    o.status,
    o.maoDeObra,
    o.abertaEm,
    o.fechadaEm,
    v.placa,
    v.modelo AS modeloVeiculo,
    c.nome AS nomeCliente
  FROM ordens o
  INNER JOIN veiculos v ON v.id = o.veiculo_id
  INNER JOIN clientes c ON c.id = v.cliente_id
`;

const SELECT_PECAS_DA_ORDEM = `
  SELECT
    pu.id,
    pu.peca_id,
    p.nome AS nomePeca,
    pu.quantidade,
    pu.precoUnitario
  FROM pecas_usadas pu
  INNER JOIN pecas p ON p.id = pu.peca_id
  WHERE pu.ordem_id = ?
  ORDER BY pu.id
`;

function arredondar(valor) {
  return Math.round(valor * 100) / 100;
}

// Anexa as peças usadas e calcula totalPecas e total = maoDeObra + totalPecas no servidor
function enriquecerOrdem(linha) {
  if (!linha) return undefined;

  const itens = db.prepare(SELECT_PECAS_DA_ORDEM).all(linha.id).map((item) => ({
    ...item,
    subtotal: arredondar(item.quantidade * item.precoUnitario)
  }));

  const totalPecas = arredondar(itens.reduce((acc, item) => acc + item.subtotal, 0));
  const total = arredondar(Number(linha.maoDeObra) + totalPecas);

  return {
    ...linha,
    maoDeObra: arredondar(Number(linha.maoDeObra)),
    pecasUsadas: itens,
    totalPecas,
    total
  };
}

function listar({ status, placa, veiculo_id } = {}) {
  let sql = SELECT_ORDEM_BASE + ' WHERE 1 = 1';
  const params = [];

  if (status) {
    sql += ' AND LOWER(o.status) = LOWER(?)';
    params.push(status.trim());
  }

  if (placa) {
    sql += ' AND UPPER(v.placa) LIKE UPPER(?)';
    params.push(`%${placa.trim()}%`);
  }

  if (veiculo_id !== undefined && veiculo_id !== '') {
    sql += ' AND o.veiculo_id = ?';
    params.push(Number(veiculo_id));
  }

  sql += ' ORDER BY o.id DESC';

  const linhas = db.prepare(sql).all(...params);
  return linhas.map(enriquecerOrdem);
}

function buscarPorId(id) {
  const linha = db.prepare(SELECT_ORDEM_BASE + ' WHERE o.id = ?').get(id);
  return enriquecerOrdem(linha);
}

function listarPorVeiculo(veiculo_id) {
  return listar({ veiculo_id });
}

function criar({ veiculo_id, descricao, status = 'aberta', maoDeObra = 0 }) {
  const abertaEm = new Date().toISOString();
  const fechadaEm = status === 'concluida' || status === 'entregue' ? abertaEm : null;

  const info = db
    .prepare(`
      INSERT INTO ordens (veiculo_id, descricao, status, maoDeObra, abertaEm, fechadaEm)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    .run(veiculo_id, descricao, status, maoDeObra, abertaEm, fechadaEm);

  return buscarPorId(info.lastInsertRowid);
}

function atualizar(id, { descricao, status, maoDeObra, fechadaEm }) {
  const info = db
    .prepare(`
      UPDATE ordens
      SET descricao = ?, status = ?, maoDeObra = ?, fechadaEm = ?
      WHERE id = ?
    `)
    .run(descricao, status, maoDeObra, fechadaEm, id);

  if (info.changes === 0) return null;
  return buscarPorId(id);
}

// Transação atômica: valida estoque, abate da tabela pecas e registra em pecas_usadas
const adicionarPecaTransacao = db.transaction((ordem_id, peca_id, quantidade) => {
  const peca = db.prepare('SELECT id, nome, preco, estoque FROM pecas WHERE id = ?').get(peca_id);
  if (!peca) {
    const err = new Error('Peça não encontrada.');
    err.status = 404;
    throw err;
  }

  if (peca.estoque < quantidade) {
    const err = new Error(
      `Estoque insuficiente para "${peca.nome}". Disponível: ${peca.estoque}, solicitado: ${quantidade}.`
    );
    err.status = 409;
    throw err;
  }

  db.prepare('UPDATE pecas SET estoque = estoque - ? WHERE id = ?').run(quantidade, peca_id);
  db.prepare(`
    INSERT INTO pecas_usadas (ordem_id, peca_id, quantidade, precoUnitario)
    VALUES (?, ?, ?, ?)
  `).run(ordem_id, peca_id, quantidade, peca.preco);
});

function adicionarPeca(ordem_id, peca_id, quantidade) {
  adicionarPecaTransacao(ordem_id, peca_id, quantidade);
  return buscarPorId(ordem_id);
}

// Ao excluir uma ordem ainda não entregue, devolve as peças usadas ao estoque atomicamente
const deletarOrdemTransacao = db.transaction((id) => {
  const usadas = db
    .prepare('SELECT peca_id, quantidade FROM pecas_usadas WHERE ordem_id = ?')
    .all(id);

  const reporEstoque = db.prepare('UPDATE pecas SET estoque = estoque + ? WHERE id = ?');
  for (const item of usadas) {
    reporEstoque.run(item.quantidade, item.peca_id);
  }

  const info = db.prepare('DELETE FROM ordens WHERE id = ?').run(id);
  return info.changes > 0;
});

function deletar(id) {
  return deletarOrdemTransacao(id);
}

module.exports = {
  listar,
  buscarPorId,
  listarPorVeiculo,
  criar,
  atualizar,
  adicionarPeca,
  deletar
};
