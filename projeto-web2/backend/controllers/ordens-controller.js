const OrdemModel = require('../models/ordem-model');
const VeiculoModel = require('../models/veiculo-model');

const STATUS_PERMITIDOS = ['aberta', 'em_andamento', 'concluida', 'entregue'];

function lerId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function calcularFechadaEm(statusAnterior, novoStatus, fechadaEmAtual) {
  if (novoStatus === 'concluida' || novoStatus === 'entregue') {
    return fechadaEmAtual || new Date().toISOString();
  }
  return null;
}

function listarOrdens(req, res) {
  const { status, placa, veiculo_id } = req.query;

  if (status && !STATUS_PERMITIDOS.includes(status.trim())) {
    return res.status(400).json({
      erro: `Status inválido. Use um dos valores: ${STATUS_PERMITIDOS.join(', ')}.`
    });
  }

  if (
    veiculo_id !== undefined &&
    veiculo_id !== '' &&
    (!Number.isInteger(Number(veiculo_id)) || Number(veiculo_id) <= 0)
  ) {
    return res.status(400).json({ erro: 'O parâmetro veiculo_id deve ser um ID válido.' });
  }

  const ordens = OrdemModel.listar({ status, placa, veiculo_id });
  return res.status(200).json(ordens);
}

function buscarOrdem(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID de ordem inválido.' });
  }

  const ordem = OrdemModel.buscarPorId(id);
  if (!ordem) {
    return res.status(404).json({ erro: 'Ordem de serviço não encontrada.' });
  }

  return res.status(200).json(ordem);
}

function criarOrdem(req, res) {
  const { veiculo_id, descricao, maoDeObra = 0, status = 'aberta' } = req.body || {};

  if (!Number.isInteger(veiculo_id) || veiculo_id <= 0) {
    return res.status(400).json({ erro: 'O campo veiculo_id deve ser um inteiro válido.' });
  }

  const veiculo = VeiculoModel.buscarPorId(veiculo_id);
  if (!veiculo) {
    return res.status(400).json({ erro: 'Veículo inexistente.' });
  }

  if (typeof descricao !== 'string' || descricao.trim() === '') {
    return res.status(400).json({ erro: 'A descrição do serviço é obrigatória.' });
  }

  if (typeof maoDeObra !== 'number' || Number.isNaN(maoDeObra) || maoDeObra < 0) {
    return res.status(400).json({ erro: 'O valor da mão de obra deve ser um número maior ou igual a 0.' });
  }

  if (typeof status !== 'string' || !STATUS_PERMITIDOS.includes(status)) {
    return res.status(400).json({
      erro: `Status inválido. Escolha entre: ${STATUS_PERMITIDOS.join(', ')}.`
    });
  }

  const novaOrdem = OrdemModel.criar({
    veiculo_id,
    descricao: descricao.trim(),
    status,
    maoDeObra: Math.round(maoDeObra * 100) / 100
  });

  return res.status(201).location(`/ordens/${novaOrdem.id}`).json(novaOrdem);
}

function atualizarOrdem(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID de ordem inválido.' });
  }

  const ordemAtual = OrdemModel.buscarPorId(id);
  if (!ordemAtual) {
    return res.status(404).json({ erro: 'Ordem de serviço não encontrada.' });
  }

  // Regra de negócio (Tema 4): ordem entregue não pode mais ser alterada
  if (ordemAtual.status === 'entregue') {
    return res.status(409).json({ erro: 'Ordem já entregue não pode mais ser alterada.' });
  }

  const { descricao, maoDeObra, status } = req.body || {};

  if (typeof descricao !== 'string' || descricao.trim() === '') {
    return res.status(400).json({ erro: 'A descrição do serviço é obrigatória.' });
  }

  if (typeof maoDeObra !== 'number' || Number.isNaN(maoDeObra) || maoDeObra < 0) {
    return res.status(400).json({ erro: 'O valor da mão de obra deve ser um número maior ou igual a 0.' });
  }

  if (typeof status !== 'string' || !STATUS_PERMITIDOS.includes(status)) {
    return res.status(400).json({
      erro: `Status inválido. Escolha entre: ${STATUS_PERMITIDOS.join(', ')}.`
    });
  }

  const fechadaEm = calcularFechadaEm(ordemAtual.status, status, ordemAtual.fechadaEm);

  const atualizada = OrdemModel.atualizar(id, {
    descricao: descricao.trim(),
    status,
    maoDeObra: Math.round(maoDeObra * 100) / 100,
    fechadaEm
  });

  return res.status(200).json(atualizada);
}

function atualizarStatusOrdem(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID de ordem inválido.' });
  }

  const ordemAtual = OrdemModel.buscarPorId(id);
  if (!ordemAtual) {
    return res.status(404).json({ erro: 'Ordem de serviço não encontrada.' });
  }

  if (ordemAtual.status === 'entregue') {
    return res.status(409).json({ erro: 'Ordem já entregue não pode mais ser alterada.' });
  }

  const { status } = req.body || {};
  if (typeof status !== 'string' || !STATUS_PERMITIDOS.includes(status)) {
    return res.status(400).json({
      erro: `Status inválido. Escolha entre: ${STATUS_PERMITIDOS.join(', ')}.`
    });
  }

  const fechadaEm = calcularFechadaEm(ordemAtual.status, status, ordemAtual.fechadaEm);
  const atualizada = OrdemModel.atualizar(id, {
    descricao: ordemAtual.descricao,
    status,
    maoDeObra: ordemAtual.maoDeObra,
    fechadaEm
  });

  return res.status(200).json(atualizada);
}

function adicionarPecaNaOrdem(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID de ordem inválido.' });
  }

  const ordemAtual = OrdemModel.buscarPorId(id);
  if (!ordemAtual) {
    return res.status(404).json({ erro: 'Ordem de serviço não encontrada.' });
  }

  if (ordemAtual.status === 'entregue') {
    return res.status(409).json({ erro: 'Ordem já entregue não pode mais ser alterada.' });
  }

  const { peca_id, quantidade } = req.body || {};

  if (!Number.isInteger(peca_id) || peca_id <= 0) {
    return res.status(400).json({ erro: 'O campo peca_id deve ser um inteiro válido.' });
  }

  if (!Number.isInteger(quantidade) || quantidade <= 0) {
    return res.status(400).json({ erro: 'A quantidade deve ser um número inteiro maior que 0.' });
  }

  try {
    const ordemAtualizada = OrdemModel.adicionarPeca(id, peca_id, quantidade);
    return res.status(201).json(ordemAtualizada);
  } catch (err) {
    if (err.status === 404 || err.status === 409) {
      return res.status(err.status).json({ erro: err.message });
    }
    throw err;
  }
}

function deletarOrdem(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID de ordem inválido.' });
  }

  const ordemAtual = OrdemModel.buscarPorId(id);
  if (!ordemAtual) {
    return res.status(404).json({ erro: 'Ordem de serviço não encontrada.' });
  }

  if (ordemAtual.status === 'entregue') {
    return res.status(409).json({ erro: 'Ordem já entregue não pode ser excluída.' });
  }

  OrdemModel.deletar(id);
  return res.status(204).send();
}

module.exports = {
  listarOrdens,
  buscarOrdem,
  criarOrdem,
  atualizarOrdem,
  atualizarStatusOrdem,
  adicionarPecaNaOrdem,
  deletarOrdem
};
