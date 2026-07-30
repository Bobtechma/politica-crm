import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.js';

const normalizePermissao = (p: string) => {
  const map: Record<string, string> = {
    'ler': 'read',
    'escrever': 'write',
    'read': 'ler',
    'write': 'escrever',
  };
  return map[p] || p;
};

export const authorize = (...permissoesPermitidas: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void | Response => {
    const usuario = req.usuario;

    if (!usuario) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized',
      });
    }

    if (!usuario.role) {
      return res.status(403).json({
        success: false,
        error: 'Role nÃ£o atribuÃ­da',
      });
    }

    const { permissoes } = usuario.role;

    if (permissoes.includes('*')) {
      return next();
    }

    const temPermissao = permissoesPermitidas.some((permissao) => {
      if (permissoes.includes(permissao)) return true;
      const normalized = normalizePermissao(permissao);
      return permissoes.includes(normalized);
    });

    if (!temPermissao) {
      return res.status(403).json({
        success: false,
        error: 'PermissÃ£o insuficiente',
        required: permissoesPermitidas,
        current: permissoes,
      });
    }

    return next();
  };
};

export const isAdmin = (req: AuthRequest, res: Response, next: NextFunction): void | Response => {
  if (!req.usuario?.role || req.usuario.role.nome !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      error: 'Acesso restrito a administradores',
    });
  }
  return next();
};

export const isCoordenador = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void | Response => {
  const role = req.usuario?.role?.nome;
  if (role !== 'ADMIN' && role !== 'COORDENADOR') {
    return res.status(403).json({
      success: false,
      error: 'Acesso restrito a coordenadores',
    });
  }
  return next();
};

export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void | Response => {
    if (!req.usuario?.role) {
      return res.status(403).json({
        success: false,
        error: 'Role nÃ£o atribuÃ­da',
      });
    }

    if (!roles.includes(req.usuario.role.nome)) {
      return res.status(403).json({
        success: false,
        error: 'Acesso negado',
      });
    }

    return next();
  };
};
