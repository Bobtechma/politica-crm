import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  usuario?: {
    id: string;
    email?: string;
    nomeCompleto?: string;
    roleId?: string | null;
    role?: {
      nome: string;
      permissoes: string[];
    };
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void | Response> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Token não fornecido',
      });
    }

    const token = authHeader.substring(7);
    const secret = process.env.JWT_SECRET || 'politica-crm-secret-key';

const decoded = jwt.verify(token, secret) as { id: string; role?: string; permissoes?: string[] };

    req.usuario = {
      id: decoded.id,
      role: {
        nome: decoded.role || 'USUARIO',
        permissoes: decoded.permissoes || [],
      },
    };

    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Token inválido ou expirado',
    });
  }
};