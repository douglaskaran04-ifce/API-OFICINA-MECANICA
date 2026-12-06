const bcrypt = require('bcrypt');
const db = require('./db');

const veiculosIniciais = [
  ['ABC1D23', 'Fiat Uno', 2015, 85000, 'Prata', 1, 'Carlos Silva'],
  ['XYZ9K88', 'Honda Civic', 2020, 42000, 'Preto', 1, 'Mariana Souza'],
  ['QWE4R56', 'Volkswagen Gol', 2012, 130000, 'Branco', 0, 'João Pereira'],
  ['JKL7M89', 'Chevrolet Onix', 2022, 19500, 'Vermelho', 1, 'Ana Costa'],
  ['POI2U34', 'Toyota Corolla', 2018, 67000, 'Prata', 0, 'Pedro Alves'],
  ['MNB6V45', 'Hyundai HB20', 2021, 31000, 'Branco', 1, 'Carlos Silva'],
  ['ZXC8B12', 'Renault Sandero', 2017, 74000, 'Cinza', 0, 'Mariana Souza'],
  ['ASD3F67', 'Ford Ka', 2019, 53000, 'Azul', 1, 'João Pereira'],
  ['GHJ5K90', 'Jeep Compass', 2023, 14200, 'Preto', 1, 'Ana Costa'],
  ['RTY1U78', 'Fiat Argo', 2020, 48900, 'Vermelho', 0, 'Pedro Alves']
];

const buscarCliente = db.prepare('SELECT id FROM clientes WHERE nome = ?');
const inserirVeiculo = db.prepare(`
  INSERT OR IGNORE INTO veiculos (placa, modelo, ano, km, cor, revisaoEmDia, cliente_id)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

let inseridos = 0;

for (const [placa, modelo, ano, km, cor, revisaoEmDia, nomeCliente] of veiculosIniciais) {
  const cliente = buscarCliente.get(nomeCliente);
  if (cliente) {
    const info = inserirVeiculo.run(placa, modelo, ano, km, cor, revisaoEmDia, cliente.id);
    inseridos += info.changes;
  }
}

console.log(`${inseridos} veículos inseridos (${veiculosIniciais.length - inseridos} já existiam).`);

const inserirUsuario = db.prepare(
  'INSERT OR IGNORE INTO usuarios (email, senha_hash, papel) VALUES (?, ?, ?)'
);

const usuariosIniciais = [
  ['admin@oficina.com', 'admin123', 'admin'],
  ['user@oficina.com', 'user123', 'user']
];

let usuariosInseridos = 0;

for (const [email, senha, papel] of usuariosIniciais) {
  const senhaHash = bcrypt.hashSync(senha, 10);
  const info = inserirUsuario.run(email, senhaHash, papel);
  usuariosInseridos += info.changes;
}

console.log(`${usuariosInseridos} usuários inseridos (${usuariosIniciais.length - usuariosInseridos} já existiam).`);