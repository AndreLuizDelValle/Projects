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
        return res.status(400).json({ message: 'Current password and new password are required.' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'New password must be at least 6 characters long.' });
      }

      const user = await User.findByPk(req.user.id);
      if (!user) return res.status(404).json({ message: 'User not found.' });

      const ok = await user.checkPassword(currentPassword);
      if (!ok) return res.status(401).json({ message: 'Current password is incorrect.' });

      user.passwordHash = newPassword;
      await user.save();

      return res.json({ message: 'Password updated successfully.' });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to update password.' });
    }
  },

  async register(req, res) {
    try {
      const name = req.body.name ?? req.body.nome;
      const { email, password, role } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required.' });
      }

      const existing = await User.findOne({ where: { email } });
      if (existing) return res.status(409).json({ message: 'Email is already registered.' });

      const user = await User.create({
        name,
        email,
        passwordHash: password,
        role: role === 'admin' ? 'admin' : 'funcionario',
      });

      return res.status(201).json({
        id: user.id,
        name: user.name,
        nome: user.name,
        email: user.email,
        role: user.role,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Failed to register user.' });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });

      const user = await User.findOne({ where: { email } });
      const ok = user ? await user.checkPassword(password) : false;
      if (!ok || !user) return res.status(401).json({ message: 'Invalid credentials.' });

      return res.json({
        user: { id: user.id, name: user.name, nome: user.name, email: user.email, role: user.role },
        token: generateToken(user),
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: 'Login failed.' });
    }
  },
};
