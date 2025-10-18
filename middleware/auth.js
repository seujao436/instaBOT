module.exports = function authMiddleware(req, res, next) {
  console.log('Auth middleware - Session:', req.session);
  console.log('Auth middleware - Authenticated:', req.session?.authenticated);

  if (req.session && req.session.authenticated) {
    return next();
  }

  // Se for uma requisição de API, retornar JSON
  if (req.path.startsWith('/api/')) {
    return res.status(401).json({
      error: 'Não autenticado',
      redirectTo: '/login'
    });
  }
  
  // Se for página, redirecionar para login
  res.redirect('/login');
};
