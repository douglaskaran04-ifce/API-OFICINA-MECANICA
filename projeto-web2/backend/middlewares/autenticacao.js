// 401: usuário não autenticado
function exigirLogin(req, res, next) {
  if (!req.session || !req.session.usuario) {
    return res.status(401).json({ erro: 'Faça login para continuar.' });
  }
  next();
}

// 403: usuário autenticado, mas sem o papel exigido
function exigirPapel(papel) {
  return (req, res, next) => {
    if (!req.session || !req.session.usuario || req.session.usuario.papel !== papel) {
      return res.status(403).json({ erro: 'Acesso negado: permissão insuficiente.' });
    }
    next();
  };
}

module.exports = { exigirLogin, exigirPapel };
