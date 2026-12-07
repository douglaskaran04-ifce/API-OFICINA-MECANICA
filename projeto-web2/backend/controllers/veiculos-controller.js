const VeiculoModel = require('../models/veiculo-model');
const ClienteModel = require('../models/cliente-model');
const OrdemModel = require('../models/ordem-model');

const CORES_PERMITIDAS = ['Branco', 'Preto', 'Prata', 'Cinza', 'Vermelho', 'Azul'];
// Aceita padrão antigo (AAA0000) e Mercosul (AAA0A00)
const PLACA_REGEX = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/;

function lerId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validarVeiculo(dados) {
  const anoAtual = new Date().getFullYear();

  if (
    !dados ||
    !dados.placa ||
    !dados.modelo ||
    dados.ano === undefined ||
    dados.km === undefined ||
    !dados.cor ||
    dados.revisaoEmDia === undefined ||
    dados.cliente_id === undefined
  ) {
    return 'Todos os campos (placa, modelo, ano, km, cor, revisaoEmDia, cliente_id) são obrigatórios.';
  }

  if (typeof dados.placa !== 'string' || !PLACA_REGEX.test(dados.placa.trim().toUpperCase())) {
    return 'A placa deve seguir o formato válido de 7 caracteres (ex: ABC1D23 ou ABC1234).';
  }

  if (typeof dados.modelo !== 'string' || dados.modelo.trim() === '') {
    return 'O modelo do veículo é obrigatório.';
  }

  if (!Number.isInteger(dados.ano) || dados.ano < 1900 || dados.ano > anoAtual + 1) {
    return `O ano do veículo deve ser um inteiro entre 1900 e ${anoAtual + 1}.`;
  }

  if (typeof dados.km !== 'number' || Number.isNaN(dados.km) || dados.km < 0) {
    return 'A quilometragem (km) deve ser um número maior ou igual a 0.';
  }

  if (!CORES_PERMITIDAS.includes(dados.cor)) {
    return `Cor inválida. Escolha uma das opções: ${CORES_PERMITIDAS.join(', ')}.`;
  }

  if (typeof dados.revisaoEmDia !== 'boolean') {
    return 'O campo revisaoEmDia deve ser verdadeiro ou falso (booleano).';
  }

  if (!Number.isInteger(dados.cliente_id) || dados.cliente_id <= 0) {
    return 'O cliente_id deve ser um número inteiro válido.';
  }

  const clienteExiste = ClienteModel.buscarPorId(dados.cliente_id);
  if (!clienteExiste) {
    return 'Cliente inexistente.';
  }

  return null;
}

function listarVeiculos(req, res) {
  const { cor, anoMin, cliente, placa } = req.query;

  if (anoMin !== undefined && anoMin !== '' && Number.isNaN(Number(anoMin))) {
    return res.status(400).json({ erro: 'O parâmetro anoMin deve ser um número válido.' });
  }

  if (cliente !== undefined && cliente !== '' && (!Number.isInteger(Number(cliente)) || Number(cliente) <= 0)) {
    return res.status(400).json({ erro: 'O parâmetro cliente deve ser um ID válido.' });
  }

  const veiculos = VeiculoModel.listar({ cor, anoMin, cliente, placa });
  return res.status(200).json(veiculos);
}

function buscarVeiculo(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID inválido.' });
  }

  const veiculo = VeiculoModel.buscarPorId(id);
  if (!veiculo) {
    return res.status(404).json({ erro: 'Veículo não encontrado.' });
  }

  return res.status(200).json(veiculo);
}

function listarOrdensDoVeiculo(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID inválido.' });
  }

  const veiculo = VeiculoModel.buscarPorId(id);
  if (!veiculo) {
    return res.status(404).json({ erro: 'Veículo não encontrado.' });
  }

  const ordens = OrdemModel.listarPorVeiculo(id);
  return res.status(200).json(ordens);
}

function criarVeiculo(req, res) {
  const erro = validarVeiculo(req.body);
  if (erro) {
    return res.status(400).json({ erro });
  }

  try {
    const novoVeiculo = VeiculoModel.criar({
      placa: req.body.placa.trim().toUpperCase(),
      modelo: req.body.modelo.trim(),
      ano: req.body.ano,
      km: req.body.km,
      cor: req.body.cor,
      revisaoEmDia: req.body.revisaoEmDia,
      cliente_id: req.body.cliente_id
    });

    return res.status(201).location(`/veiculos/${novoVeiculo.id}`).json(novoVeiculo);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'Já existe um veículo cadastrado com esta placa.' });
    }
    throw err;
  }
}

function atualizarVeiculo(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID inválido.' });
  }

  const erro = validarVeiculo(req.body);
  if (erro) {
    return res.status(400).json({ erro });
  }

  try {
    const atualizado = VeiculoModel.atualizar(id, {
      placa: req.body.placa.trim().toUpperCase(),
      modelo: req.body.modelo.trim(),
      ano: req.body.ano,
      km: req.body.km,
      cor: req.body.cor,
      revisaoEmDia: req.body.revisaoEmDia,
      cliente_id: req.body.cliente_id
    });

    if (!atualizado) {
      return res.status(404).json({ erro: 'Veículo não encontrado.' });
    }

    return res.status(200).json(atualizado);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'Já existe outro veículo cadastrado com esta placa.' });
    }
    throw err;
  }
}

function deletarVeiculo(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID inválido.' });
  }

  try {
    const removido = VeiculoModel.deletar(id);
    if (!removido) {
      return res.status(404).json({ erro: 'Veículo não encontrado.' });
    }

    return res.status(204).send();
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
      return res
        .status(409)
        .json({ erro: 'Não é possível excluir um veículo que possui ordens de serviço vinculadas.' });
    }
    throw err;
  }
}

module.exports = {
  listarVeiculos,
  buscarVeiculo,
  listarOrdensDoVeiculo,
  criarVeiculo,
  atualizarVeiculo,
  deletarVeiculo
};
