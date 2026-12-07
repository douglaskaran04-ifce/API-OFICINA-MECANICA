const PecaModel = require('../models/peca-model');

function lerId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validarPeca(dados) {
  const { nome, preco, estoque } = dados || {};

  if (typeof nome !== 'string' || nome.trim() === '') {
    return 'O nome da peça é obrigatório.';
  }

  if (typeof preco !== 'number' || Number.isNaN(preco) || preco < 0) {
    return 'O preço da peça deve ser um número maior ou igual a 0.';
  }

  if (!Number.isInteger(estoque) || estoque < 0) {
    return 'O estoque deve ser um número inteiro maior ou igual a 0.';
  }

  return null;
}

function listarPecas(req, res) {
  const { busca, emEstoque } = req.query;
  const pecas = PecaModel.listar({ busca, emEstoque });
  return res.status(200).json(pecas);
}

function buscarPeca(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID de peça inválido.' });
  }

  const peca = PecaModel.buscarPorId(id);
  if (!peca) {
    return res.status(404).json({ erro: 'Peça não encontrada.' });
  }

  return res.status(200).json(peca);
}

function criarPeca(req, res) {
  const erro = validarPeca(req.body);
  if (erro) {
    return res.status(400).json({ erro });
  }

  try {
    const novaPeca = PecaModel.criar({
      nome: req.body.nome.trim(),
      preco: Math.round(req.body.preco * 100) / 100,
      estoque: req.body.estoque
    });
    return res.status(201).location(`/pecas/${novaPeca.id}`).json(novaPeca);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'Já existe uma peça cadastrada com este nome.' });
    }
    throw err;
  }
}

function atualizarPeca(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID de peça inválido.' });
  }

  const erro = validarPeca(req.body);
  if (erro) {
    return res.status(400).json({ erro });
  }

  try {
    const atualizada = PecaModel.atualizar(id, {
      nome: req.body.nome.trim(),
      preco: Math.round(req.body.preco * 100) / 100,
      estoque: req.body.estoque
    });

    if (!atualizada) {
      return res.status(404).json({ erro: 'Peça não encontrada.' });
    }

    return res.status(200).json(atualizada);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'Já existe outra peça cadastrada com este nome.' });
    }
    throw err;
  }
}

function deletarPeca(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID de peça inválido.' });
  }

  try {
    const removida = PecaModel.deletar(id);
    if (!removida) {
      return res.status(404).json({ erro: 'Peça não encontrada.' });
    }
    return res.status(204).send();
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
      return res
        .status(409)
        .json({ erro: 'Não é possível excluir uma peça que já foi utilizada em ordens de serviço.' });
    }
    throw err;
  }
}

module.exports = {
  listarPecas,
  buscarPeca,
  criarPeca,
  atualizarPeca,
  deletarPeca
};
