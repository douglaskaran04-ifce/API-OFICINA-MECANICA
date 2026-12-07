const ClienteModel = require('../models/cliente-model');

function lerId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validarCliente(dados) {
  const { nome, telefone, email } = dados || {};

  if (typeof nome !== 'string' || nome.trim() === '') {
    return 'O nome do cliente é obrigatório.';
  }

  if (typeof telefone !== 'string' || telefone.trim() === '') {
    return 'O telefone do cliente é obrigatório.';
  }

  if (email !== undefined && email !== '') {
    if (typeof email !== 'string' || !email.trim().includes('@')) {
      return 'O e-mail do cliente deve ser válido.';
    }
  }

  return null;
}

function listarClientes(req, res) {
  const clientes = ClienteModel.listarTodos();
  return res.status(200).json(clientes);
}

function buscarCliente(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID de cliente inválido.' });
  }

  const cliente = ClienteModel.buscarPorId(id);
  if (!cliente) {
    return res.status(404).json({ erro: 'Cliente não encontrado.' });
  }

  return res.status(200).json(cliente);
}

function criarCliente(req, res) {
  const erro = validarCliente(req.body);
  if (erro) {
    return res.status(400).json({ erro });
  }

  try {
    const novoCliente = ClienteModel.criar({
      nome: req.body.nome.trim(),
      telefone: req.body.telefone.trim(),
      email: typeof req.body.email === 'string' ? req.body.email.trim() : ''
    });
    return res.status(201).location(`/clientes/${novoCliente.id}`).json(novoCliente);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'Já existe um cliente cadastrado com este nome.' });
    }
    throw err;
  }
}

function atualizarCliente(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID de cliente inválido.' });
  }

  const erro = validarCliente(req.body);
  if (erro) {
    return res.status(400).json({ erro });
  }

  try {
    const atualizado = ClienteModel.atualizar(id, {
      nome: req.body.nome.trim(),
      telefone: req.body.telefone.trim(),
      email: typeof req.body.email === 'string' ? req.body.email.trim() : ''
    });

    if (!atualizado) {
      return res.status(404).json({ erro: 'Cliente não encontrado.' });
    }

    return res.status(200).json(atualizado);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'Já existe outro cliente cadastrado com este nome.' });
    }
    throw err;
  }
}

function deletarCliente(req, res) {
  const id = lerId(req);
  if (id === null) {
    return res.status(400).json({ erro: 'ID de cliente inválido.' });
  }

  try {
    const removido = ClienteModel.deletar(id);
    if (!removido) {
      return res.status(404).json({ erro: 'Cliente não encontrado.' });
    }
    return res.status(204).send();
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
      return res
        .status(409)
        .json({ erro: 'Não é possível excluir um cliente que possui veículos cadastrados.' });
    }
    throw err;
  }
}

module.exports = {
  listarClientes,
  buscarCliente,
  criarCliente,
  atualizarCliente,
  deletarCliente
};
