import { Request, Response } from 'express';
import { Usuario, Role } from '../models';
import bcrypt from 'bcryptjs';
import { logger } from '../utils/logger';

export class UsuarioController {
  
  static async list(req: Request, res: Response) {
    try {
      const usuarios = await Usuario.findAll({
        include: [{ model: Role, as: 'role', attributes: ['id', 'nome', 'permissoes'] }],
        attributes: ['id', 'email', 'nomeCompleto', 'cpf', 'telefone', 'ativo', 'ultimoLogin', 'createdAt'],
        order: [['createdAt', 'DESC']]
      });
      return res.status(200).json({ success: true, data: usuarios });
    } catch (error: any) {
      logger.error('Erro ao listar usuários', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao listar usuários' });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const usuario = await Usuario.findByPk(id, {
        include: [{ model: Role, as: 'role' }],
        attributes: ['id', 'email', 'nomeCompleto', 'cpf', 'telefone', 'ativo', 'ultimoLogin', 'createdAt']
      });
      
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'Usuário não encontrado' });
      }
      
      return res.status(200).json({ success: true, data: usuario });
    } catch (error: any) {
      logger.error('Erro ao buscar usuário', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao buscar usuário' });
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const { email, senha, nomeCompleto, cpf, telefone, roleId } = req.body;

      if (!email || !senha || !nomeCompleto) {
        return res.status(400).json({ success: false, error: 'Email, senha e nome são obrigatórios' });
      }

      const existingUser = await Usuario.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ success: false, error: 'Email já cadastrado' });
      }

      const usuario = await Usuario.create({
        email,
        senhaHash: senha,
        nomeCompleto,
        cpf,
        telefone,
        roleId,
        ativo: true
      });

      const usuarioWithRole = await Usuario.findByPk(usuario.id, {
        include: [{ model: Role, as: 'role' }],
        attributes: ['id', 'email', 'nomeCompleto', 'ativo', 'createdAt']
      });

      return res.status(201).json({ success: true, data: usuarioWithRole, message: 'Usuário criado com sucesso' });
    } catch (error: any) {
      logger.error('Erro ao criar usuário', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { email, nomeCompleto, cpf, telefone, ativo } = req.body;

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'Usuário não encontrado' });
      }

      if (email && email !== usuario.email) {
        const existingEmail = await Usuario.findOne({ where: { email } });
        if (existingEmail) {
          return res.status(400).json({ success: false, error: 'Email já está em uso' });
        }
      }

      await usuario.update({
        email: email || usuario.email,
        nomeCompleto: nomeCompleto || usuario.nomeCompleto,
        cpf: cpf !== undefined ? cpf : usuario.cpf,
        telefone: telefone !== undefined ? telefone : usuario.telefone,
        ativo: ativo !== undefined ? ativo : usuario.ativo
      });

      return res.status(200).json({ success: true, data: usuario, message: 'Usuário atualizado' });
    } catch (error: any) {
      logger.error('Erro ao atualizar usuário', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async updateRole(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { roleId } = req.body;

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'Usuário não encontrado' });
      }

      if (roleId) {
        const role = await Role.findByPk(roleId);
        if (!role) {
          return res.status(400).json({ success: false, error: 'Role não encontrado' });
        }
      }

      await usuario.update({ roleId: roleId || null });

      const usuarioWithRole = await Usuario.findByPk(id, {
        include: [{ model: Role, as: 'role' }]
      });

      return res.status(200).json({ success: true, data: usuarioWithRole, message: 'Função atualizada' });
    } catch (error: any) {
      logger.error('Erro ao atualizar role', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async updatePermissoes(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { permissoes } = req.body;

      const usuario = await Usuario.findByPk(id, { include: [{ model: Role, as: 'role' }] });
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'Usuário não encontrado' });
      }

      if (!usuario.role) {
        return res.status(400).json({ success: false, error: 'Usuário não possui role associada' });
      }

      await usuario.role.update({ permissoes });

      return res.status(200).json({ success: true, data: usuario.role, message: 'Permissões atualizadas' });
    } catch (error: any) {
      logger.error('Erro ao atualizar permissões', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async updatePassword(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { senhaAtual, novaSenha } = req.body;

      if (!novaSenha || novaSenha.length < 6) {
        return res.status(400).json({ success: false, error: 'Nova senha deve ter pelo menos 6 caracteres' });
      }

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'Usuário não encontrado' });
      }

      if (senhaAtual) {
        const isValid = await usuario.comparePassword(senhaAtual);
        if (!isValid) {
          return res.status(401).json({ success: false, error: 'Senha atual incorreta' });
        }
      }

      usuario.senhaHash = novaSenha;
      await usuario.save();

      return res.status(200).json({ success: true, message: 'Senha alterada com sucesso' });
    } catch (error: any) {
      logger.error('Erro ao alterar senha', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'Usuário não encontrado' });
      }

      await usuario.update({ ativo: false });

      return res.status(200).json({ success: true, message: 'Usuário desativado' });
    } catch (error: any) {
      logger.error('Erro ao desativar usuário', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }
}