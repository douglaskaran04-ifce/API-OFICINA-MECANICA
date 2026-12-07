const express = require('express');
const cors = require('cors');
const session = require('express-session');

const authRoutes = require('./routes/auth-routes');
const veiculosRoutes = require('./routes/veiculos-routes');
const clientesRoutes = require('./routes/clientes-routes');
const pecasRoutes = require('./routes/pecas-routes');
const ordensRoutes = require('./routes/ordens-routes');

const app = express();
const PORT = process.env.PORT || 3000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5500';

// Habilita CORS com cookies para a origem exata do Live Server
app.use(cors({
  origin: CORS_ORIGIN,
  credentials: true
}));
app.use(express.json());

// Sessão com cookie configurada antes das rotas
app.use(session({
  secret: process.env.SESSION_SECRET || 'segredo-de-desenvolvimento-oficina',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 2 // 2 horas
  }
}));

// Log simples das requisições
app.use((req, res, next) => {
  const horario = new Date().toLocaleTimeString('pt-BR');
  console.log(`[${horario}] ${req.method} ${req.url}`);
  next();
});

// Registro dos routers
app.use('/auth', authRoutes);
app.use('/veiculos', veiculosRoutes);
app.use('/clientes', clientesRoutes);
app.use('/pecas', pecasRoutes);
app.use('/ordens', ordensRoutes);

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