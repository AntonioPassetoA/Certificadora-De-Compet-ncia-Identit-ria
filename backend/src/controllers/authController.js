const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const SALT_ROUNDS = 10;

// POST /auth/register
async function register(req, res) {
  try {
    const { nome, email, senha, tipo } = req.body;

    if (!nome || !email || !senha || !tipo) {
      return res.status(400).json({ message: 'Nome, email, senha e tipo são obrigatórios.' });
    }

    const tiposValidos = ['PROFESSOR', 'TUTOR', 'ALUNO'];
    if (!tiposValidos.includes(tipo)) {
      return res.status(400).json({ message: 'Tipo de usuário inválido.' });
    }

    const existente = await User.findOne({ where: { email } });
    if (existente) {
      return res.status(409).json({ message: 'Já existe um usuário com este email.' });
    }

    const senha_hash = await bcrypt.hash(senha, SALT_ROUNDS);

    const novoUsuario = await User.create({
      nome,
      email,
      senha_hash,
      tipo,
    });

    return res.status(201).json({
      message: 'Usuário cadastrado com sucesso.',
      usuario: {
        id: novoUsuario.id,
        nome: novoUsuario.nome,
        email: novoUsuario.email,
        tipo: novoUsuario.tipo,
      },
    });
  } catch (error) {
    console.error('Erro no register:', error);
    return res.status(500).json({ message: 'Erro ao cadastrar usuário.' });
  }
}

// POST /auth/login
async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ message: 'Email e senha são obrigatórios.' });
    }

    const usuario = await User.findOne({ where: { email } });
    if (!usuario) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }

    const senhaConfere = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaConfere) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        tipo: usuario.tipo,
        nome: usuario.nome,
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.json({
      message: 'Login realizado com sucesso.',
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo,
      },
    });
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({ message: 'Erro ao realizar login.' });
  }
}

module.exports = {
  register,
  login,
};
