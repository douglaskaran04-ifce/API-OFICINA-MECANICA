const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'data', 'oficina.sqlite');

// Garante que a pasta data/ exista antes de criar o arquivo SQLite
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS clientes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE,
    telefone TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS veiculos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    placa TEXT NOT NULL UNIQUE COLLATE NOCASE,
    modelo TEXT NOT NULL,
    ano INTEGER NOT NULL,
    km INTEGER NOT NULL,
    cor TEXT NOT NULL,
    revisaoEmDia INTEGER NOT NULL,
    cliente_id INTEGER NOT NULL,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
  );

  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    senha_hash TEXT NOT NULL,
    papel TEXT NOT NULL DEFAULT 'user'
      CHECK (papel IN ('user', 'admin'))
  );
`);

// Clientes iniciais (inseridos apenas se ainda não existirem)
const inserirCliente = db.prepare(
  'INSERT OR IGNORE INTO clientes (nome, telefone) VALUES (?, ?)'
);

const clientesIniciais = [
  ['Carlos Silva', '(85) 98811-2233'],
  ['Mariana Souza', '(85) 99922-3344'],
  ['João Pereira', '(85) 98733-4455'],
  ['Ana Costa', '(85) 99644-5566'],
  ['Pedro Alves', '(85) 98555-6677']
];

for (const [nome, telefone] of clientesIniciais) {
  inserirCliente.run(nome, telefone);
}

module.exports = db;