const jwt = require('jsonwebtoken');
const { User } = require('../models');

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

module.exports = {
  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Senha atual e nova senha sao obrigatorias.' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'A nova senha deve ter pelo menos 6 caracteres.' });
      }

      const user = await User.findByPk(req.user.id);
      if (!user) return res.status(404).json({ message: 'Usuario nao encontrado.' });

      const ok = await user.checkPassword(currentPassword);
      if (!ok) return res.status(401).json({ message: 'Senha atual incorreta.' });

      user.passwordHash = newPassword;
      await user.save();

      return res.json({ message: 'Senha alterada com sucesso.' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao alterar senha.' });
    }
  },

  async register(req, res) {
    try {
      const { name, email, password, role } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ message: 'Nome, email e senha sao obrigatorios.' });
      }

      const existing = await User.findOne({ where: { email } });
      if (existing) return res.status(409).json({ message: 'Email ja cadastrado.' });

      const user = await User.create({
        name,
        email,
        passwordHash: password,
        role: role === 'admin' ? 'admin' : 'funcionario',
      });

      return res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao registrar usuario.' });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) return res.status(400).json({ message: 'Email e senha sao obrigatorios.' });

      const user = await User.findOne({ where: { email } });
      if (!user) return res.status(401).json({ message: 'Credenciais invalidas.' });

      const ok = await user.checkPassword(password);
      if (!ok) return res.status(401).json({ message: 'Credenciais invalidas.' });

      return res.json({
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        token: generateToken(user),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Erro ao realizar login.' });
    }
  },
};
