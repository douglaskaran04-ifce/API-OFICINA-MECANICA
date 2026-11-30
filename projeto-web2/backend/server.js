const express = require('express');
const cors = require('cors');

const veiculosRoutes = require('./routes/veiculos-routes');
const clientesRoutes = require('./routes/clientes-routes');

const app = express();
const PORT = 3000;

// Habilita CORS para permitir acesso do Live Server (porta 5500)
app.use(cors());
app.use(express.json());

// Log simples das requisições
app.use((req, res, next) => {
  const horario = new Date().toLocaleTimeString('pt-BR');
  console.log(`[${horario}] ${req.method} ${req.url}`);
  next();
});

// Registro dos routers
app.use('/veiculos', veiculosRoutes);
app.use('/clientes', clientesRoutes);

// Rota não encontrada (404)
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

// Tratamento global de erros
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição' });
  }
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

app.listen(PORT, () => {
  console.log(`API da Oficina rodando em http://localhost:${PORT}`);
});