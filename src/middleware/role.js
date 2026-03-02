module.exports = function requireRole(requiredRole) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Nao autenticado.' });
    if (req.user.role !== requiredRole) return res.status(403).json({ message: 'Permissao negada.' });
    return next();
  };
};
