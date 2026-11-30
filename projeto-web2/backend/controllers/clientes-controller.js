const ClienteModel = require('../models/cliente-model');

function listarClientes(req, res) {
  const clientes = ClienteModel.listarTodos();
  return res.status(200).json(clientes);
}

function criarCliente(req, res) {
  const { nome, telefone } = req.body;

  if (typeof nome !== 'string' || nome.trim() === '') {
    return res.status(400).json({ erro: 'O nome do cliente é obrigatório.' });
  }

  if (typeof telefone !== 'string' || telefone.trim() === '') {
    return res.status(400).json({ erro: 'O telefone do cliente é obrigatório.' });
  }

  try {
    const novoCliente = ClienteModel.criar({
      nome: nome.trim(),
      telefone: telefone.trim()
    });
    return res.status(201).location(`/clientes/${novoCliente.id}`).json(novoCliente);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'Já existe um cliente cadastrado com este nome.' });
    }
    throw err;
  }
}

module.exports = { listarClientes, criarCliente };