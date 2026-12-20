function forbiddenMiddleware({ requireRole, requireConfirmed } = {}) {
  return (req, res, next) => {
    const auth = req.auth || {};

    if (auth.isBlocked) {
      return res.status(403).json({
        error: {
          code: 'ACCOUNT_BLOCKED',
          message: 'Учётная запись заблокирована'
        }
      });
    }

    if (requireConfirmed && !auth.emailConfirmed) {
      return res.status(403).json({
        error: {
          code: 'EMAIL_NOT_CONFIRMED',
          message: 'Email ещё не подтверждён'
        }
      });
    }

    if (requireRole && auth.role !== requireRole) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Недостаточно прав для выполнения операции'
        }
      });
    }

    next();
  };
}

module.exports = { forbiddenMiddleware };