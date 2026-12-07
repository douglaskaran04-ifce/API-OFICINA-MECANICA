const bcrypt = require('bcrypt');
const db = require('./db');

// 1. Veículos iniciais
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

let veiculosInseridos = 0;

for (const [placa, modelo, ano, km, cor, revisaoEmDia, nomeCliente] of veiculosIniciais) {
  const cliente = buscarCliente.get(nomeCliente);
  if (cliente) {
    const info = inserirVeiculo.run(placa, modelo, ano, km, cor, revisaoEmDia, cliente.id);
    veiculosInseridos += info.changes;
  }
}

console.log(`${veiculosInseridos} veículos inseridos (${veiculosIniciais.length - veiculosInseridos} já existiam).`);

// 2. Peças iniciais
const pecasIniciais = [
  ['Filtro de Óleo', 45.0, 20],
  ['Óleo Motor 5W30 (1L)', 52.5, 40],
  ['Pastilha de Freio Dianteira', 180.0, 12],
  ['Vela de Ignição (Unidade)', 38.0, 32],
  ['Correia Dentada', 165.0, 8],
  ['Bateria 60Ah', 420.0, 5]
];

const inserirPeca = db.prepare(
  'INSERT OR IGNORE INTO pecas (nome, preco, estoque) VALUES (?, ?, ?)'
);

let pecasInseridas = 0;

for (const [nome, preco, estoque] of pecasIniciais) {
  const info = inserirPeca.run(nome, preco, estoque);
  pecasInseridas += info.changes;
}

console.log(`${pecasInseridas} peças inseridas (${pecasIniciais.length - pecasInseridas} já existiam).`);

// 3. Ordens de serviço e peças usadas iniciais (inseridas apenas se ainda não houver ordens)
const totalOrdensExistentes = db.prepare('SELECT COUNT(*) AS total FROM ordens').get().total;
let ordensInseridas = 0;

if (totalOrdensExistentes === 0) {
  const buscarVeiculoPorPlaca = db.prepare('SELECT id FROM veiculos WHERE placa = ?');
  const buscarPecaPorNome = db.prepare('SELECT id, preco FROM pecas WHERE nome = ?');
  const inserirOrdem = db.prepare(`
    INSERT INTO ordens (veiculo_id, descricao, status, maoDeObra, abertaEm, fechadaEm)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const inserirPecaUsada = db.prepare(`
    INSERT INTO pecas_usadas (ordem_id, peca_id, quantidade, precoUnitario)
    VALUES (?, ?, ?, ?)
  `);
  const abaterEstoque = db.prepare('UPDATE pecas SET estoque = estoque - ? WHERE id = ?');

  const ordensIniciais = [
    {
      placa: 'QWE4R56',
      descricao: 'Troca de óleo, filtro e inspeção geral dos freios',
      status: 'aberta',
      maoDeObra: 150.0,
      abertaEm: '2026-12-01T09:00:00.000Z',
      fechadaEm: null,
      pecas: [
        ['Filtro de Óleo', 1],
        ['Óleo Motor 5W30 (1L)', 4]
      ]
    },
    {
      placa: 'POI2U34',
      descricao: 'Substituição de pastilhas de freio dianteiras',
      status: 'em_andamento',
      maoDeObra: 200.0,
      abertaEm: '2026-12-02T14:30:00.000Z',
      fechadaEm: null,
      pecas: [['Pastilha de Freio Dianteira', 1]]
    },
    {
      placa: 'ABC1D23',
      descricao: 'Troca de correia dentada e jogo de velas',
      status: 'concluida',
      maoDeObra: 320.0,
      abertaEm: '2026-11-28T08:15:00.000Z',
      fechadaEm: '2026-11-29T17:00:00.000Z',
      pecas: [
        ['Correia Dentada', 1],
        ['Vela de Ignição (Unidade)', 4]
      ]
    },
    {
      placa: 'XYZ9K88',
      descricao: 'Troca de bateria e revisão elétrica',
      status: 'entregue',
      maoDeObra: 120.0,
      abertaEm: '2026-11-20T10:00:00.000Z',
      fechadaEm: '2026-11-20T16:45:00.000Z',
      pecas: [['Bateria 60Ah', 1]]
    }
  ];

  const popularOrdens = db.transaction(() => {
    for (const item of ordensIniciais) {
      const veiculo = buscarVeiculoPorPlaca.get(item.placa);
      if (!veiculo) continue;

      const info = inserirOrdem.run(
        veiculo.id,
        item.descricao,
        item.status,
        item.maoDeObra,
        item.abertaEm,
        item.fechadaEm
      );
      ordensInseridas += info.changes;

      for (const [nomePeca, qtd] of item.pecas) {
        const peca = buscarPecaPorNome.get(nomePeca);
        if (peca) {
          inserirPecaUsada.run(info.lastInsertRowid, peca.id, qtd, peca.preco);
          abaterEstoque.run(qtd, peca.id);
        }
      }
    }
  });

  popularOrdens();
}

console.log(`${ordensInseridas} ordens de serviço inseridas (${totalOrdensExistentes} já existiam).`);

// 4. Usuários de teste (senhas sempre como hash bcrypt)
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
