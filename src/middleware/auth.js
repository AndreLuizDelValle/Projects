const jwt = require('jsonwebtoken');
const { User } = require('../models');

module.exports = async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token nao fornecido.' });
  }

  const token = authHeader.substring(7);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user) return res.status(401).json({ message: 'Usuario nao encontrado.' });

    req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    return next();
  } catch (_err) {
    return res.status(401).json({ message: 'Token invalido ou expirado.' });
  }
};
