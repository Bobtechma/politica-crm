import { Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { Usuario, Role } from '../models/index.js';
import { AuthRequest } from '../middleware/auth.js';

export class AuthController {
  login = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { email, senha } = req.body;

      if (!email || !senha) {
        return res.status(400).json({
          success: false,
          error: 'Email e senha sÃ£o obrigatÃ³rios',
        });
      }

      const usuario = await Usuario.findOne({
        where: { email, ativo: true },
        include: [{ model: Role, as: 'role' }],
      });

      if (!usuario) {
        return res.status(401).json({
          success: false,
          error: 'Credenciais invÃ¡lidas',
        });
      }

      const isValidPassword = await usuario.comparePassword(senha);

      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          error: 'Credenciais invÃ¡lidas',
        });
      }

      await usuario.update({ ultimoLogin: new Date() });

      const payload = {
        id: usuario.id,
        email: usuario.email,
        role: usuario.role?.nome,
        permissoes: usuario.role?.permissoes || [],
      };

      const secret = process.env.JWT_SECRET || 'politica-crm-secret-key';
      const expiresIn = process.env.JWT_EXPIRES_IN || '24h';

      const options: SignOptions = { expiresIn: expiresIn as any };
      const token = jwt.sign(payload, secret, options);

      return res.json({
        success: true,
        data: {
          token,
          usuario: {
            id: usuario.id,
            email: usuario.email,
            nomeCompleto: usuario.nomeCompleto,
            role: usuario.role
              ? {
                  nome: usuario.role.nome,
                  permissoes: usuario.role.permissoes,
                }
              : null,
          },
        },
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  logout = async (req: Request, res: Response): Promise<Response> => {
    try {
      return res.json({
        success: true,
        message: 'Logout realizado com sucesso',
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  me = async (req: AuthRequest, res: Response): Promise<Response> => {
    try {
      const usuario = req.usuario;

      if (!usuario) {
        return res.status(401).json({
          success: false,
          error: 'NÃ£o autenticado',
        });
      }

      const usuarioCompleto = await Usuario.findByPk(usuario.id, {
        include: [{ model: Role, as: 'role' }],
      });

      if (!usuarioCompleto) {
        return res.status(404).json({
          success: false,
          error: 'UsuÃ¡rio nÃ£o encontrado',
        });
      }

      return res.json({
        success: true,
        data: {
          id: usuarioCompleto.id,
          email: usuarioCompleto.email,
          nomeCompleto: usuarioCompleto.nomeCompleto,
          telefone: usuarioCompleto.telefone,
          fotoUrl: usuarioCompleto.fotoUrl,
          role: usuarioCompleto.role
            ? {
                id: usuarioCompleto.role.id,
                nome: usuarioCompleto.role.nome,
                permissoes: usuarioCompleto.role.permissoes,
              }
            : null,
          ultimoLogin: usuarioCompleto.ultimoLogin,
        },
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }
  }

  registrar = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { email, senha, nomeCompleto, cpf, telefone, roleId } = req.body;

      const usuarioExistente = await Usuario.findOne({ where: { email } });

      if (usuarioExistente) {
        return res.status(400).json({
          success: false,
          error: 'Email jÃ¡ cadastrado',
        });
      }

      const usuario = await Usuario.create({
        email,
        senhaHash: senha,
        nomeCompleto,
        cpf,
        telefone,
        roleId,
      });

      return res.status(201).json({
        success: true,
        data: {
          id: usuario.id,
          email: usuario.email,
          nomeCompleto: usuario.nomeCompleto,
        },
        message: 'UsuÃ¡rio criado com sucesso',
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }
}

export default new AuthController();
