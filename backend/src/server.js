require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const sequelize = require('./config/database');      // conexão com MySQL
const User = require('./models/User');               // model de usuários
const authRoutes = require('./routes/authRoutes');   // rotas /auth
const workshopRoutes = require('./routes/workshopRoutes'); // rotas /workshops
const dashboardRoutes = require('./routes/dashboardRoutes'); // rotas /dashboard

const app = express();

app.use(cors());
app.use(express.json());

// 🔹 Servir a interface (index.html, styles.css, app.js) da pasta /public
app.use(express.static(path.join(__dirname, '../public')));


// 🔹 Rota de teste da API (mudei para /api pra não brigar com a interface em "/")
app.get('/api', (req, res) => {
  res.send('API do Sistema de Controle de Oficinas – Projeto ELLP está rodando 🚀');
});

// (Opcional) rota pra listar usuários só pra debug
app.get('/users', async (req, res) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    res.status(500).json({ message: 'Erro ao buscar usuários' });
  }
});

// Rotas de autenticação (register/login)
app.use('/auth', authRoutes);

// Rotas de oficinas (CRUD de oficinas)
app.use('/workshops', workshopRoutes);

// Rotas de dashboard (painel do usuário)
app.use('/dashboard', dashboardRoutes);

const PORT = process.env.PORT || 3000;

// Só sobe o servidor depois de conectar no banco
sequelize
  .authenticate()
  .then(() => {
    console.log('✅ Conectado ao banco MySQL com sucesso!');
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Erro ao conectar no banco MySQL:', err);
  });
