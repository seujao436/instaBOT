module.exports = function authMiddleware(req, res, next) {
  if (req.session && req.session.authenticated) {
    return next();
  }
  
  // Se for requisição API, retornar JSON
  if (req.path.startsWith('/api/')) {
    return res.status(401).json({ 
      error: 'Não autenticado',
      redirectTo: '/login'
    });
  }
  
  // Se for página, redirecionar para login
  res.redirect('/login');
};
