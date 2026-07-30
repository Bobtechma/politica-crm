import { Request, Response } from 'express';
import { AuditLog, Usuario, Role } from '../models/index.js';
import bcrypt from 'bcryptjs';
import { logger } from '../utils/logger.js';

export class ConfigController {
  
  static async listAuditLogs(req: Request, res: Response) {
    try {
      const logs = await AuditLog.findAll({
        include: [{ model: Usuario, as: 'usuario', attributes: ['nomeCompleto'] }],
        order: [['createdAt', 'DESC']],
        limit: 100
      });
      return res.status(200).json({ success: true, data: logs });
    } catch (error: any) {
      logger.error('Erro ao listar logs de auditoria', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao listar logs' });
    }
  }

  static async listRoles(req: Request, res: Response) {
    try {
      const roles = await Role.findAll({
        order: [['createdAt', 'ASC']]
      });
      return res.status(200).json({ success: true, data: roles });
    } catch (error: any) {
      logger.error('Erro ao listar cargos', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao listar cargos' });
    }
  }

  static async createRole(req: Request, res: Response) {
    try {
      const { nome, descricao, permissoes } = req.body;

      if (!nome) {
        return res.status(400).json({ success: false, error: 'Nome Ã© obrigatÃ³rio' });
      }

      const existing = await Role.findOne({ where: { nome } });
      if (existing) {
        return res.status(400).json({ success: false, error: 'Cargo jÃ¡ existe' });
      }

      const role = await Role.create({
        nome,
        descricao,
        permissoes: permissoes || []
      });

      return res.status(201).json({ success: true, data: role, message: 'Cargo criado com sucesso' });
    } catch (error: any) {
      logger.error('Erro ao criar cargo', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async updateRole(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { nome, descricao, permissoes } = req.body;

      const role = await Role.findByPk(id);
      if (!role) {
        return res.status(404).json({ success: false, error: 'Cargo nÃ£o encontrado' });
      }

      await role.update({
        nome: nome || role.nome,
        descricao: descricao !== undefined ? descricao : role.descricao,
        permissoes: permissoes || role.permissoes
      });

      return res.status(200).json({ success: true, data: role, message: 'Cargo atualizado' });
    } catch (error: any) {
      logger.error('Erro ao atualizar cargo', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async listUsuarios(req: Request, res: Response) {
    try {
      const usuarios = await Usuario.findAll({
        include: [{ model: Role, as: 'role', attributes: ['id', 'nome', 'permissoes'] }],
        attributes: ['id', 'email', 'nomeCompleto', 'cpf', 'telefone', 'ativo', 'ultimoLogin', 'createdAt'],
        order: [['createdAt', 'DESC']]
      });
      return res.status(200).json({ success: true, data: usuarios });
    } catch (error: any) {
      logger.error('Erro ao listar usuÃ¡rios', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao listar usuÃ¡rios' });
    }
  }

  static async getUsuario(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const usuario = await Usuario.findByPk(id, {
        include: [{ model: Role, as: 'role' }],
        attributes: ['id', 'email', 'nomeCompleto', 'cpf', 'telefone', 'ativo', 'ultimoLogin', 'createdAt']
      });

      if (!usuario) {
        return res.status(404).json({ success: false, error: 'UsuÃ¡rio nÃ£o encontrado' });
      }

      return res.status(200).json({ success: true, data: usuario });
    } catch (error: any) {
      logger.error('Erro ao buscar usuÃ¡rio', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao buscar usuÃ¡rio' });
    }
  }

  static async updateUsuarioRole(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { roleId } = req.body;

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'UsuÃ¡rio nÃ£o encontrado' });
      }

      if (roleId) {
        const role = await Role.findByPk(roleId);
        if (!role) {
          return res.status(400).json({ success: false, error: 'Cargo nÃ£o encontrado' });
        }
      }

      await usuario.update({ roleId: roleId || null });

      const updated = await Usuario.findByPk(id, {
        include: [{ model: Role, as: 'role' }]
      });

      return res.status(200).json({ success: true, data: updated, message: 'Cargo atualizado' });
    } catch (error: any) {
      logger.error('Erro ao atualizar cargo do usuÃ¡rio', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async updateUsuarioPermissoes(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { permissoes } = req.body;

      const usuario = await Usuario.findByPk(id, { include: [{ model: Role, as: 'role' }] });
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'UsuÃ¡rio nÃ£o encontrado' });
      }

      if (!usuario.role) {
        return res.status(400).json({ success: false, error: 'UsuÃ¡rio nÃ£o possui cargo' });
      }

      await usuario.role.update({ permissoes });

      return res.status(200).json({ success: true, data: usuario.role, message: 'PermissÃµes atualizadas' });
    } catch (error: any) {
      logger.error('Erro ao atualizar permissÃµes', { error: error.message });
      return res.status(500).json({ success: false, error: 'Erro ao atualizar permissÃµes' });
    }
  }

  static async updateUsuarioSenha(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { novaSenha } = req.body;

      if (!novaSenha || novaSenha.length < 6) {
        return res.status(400).json({ success: false, error: 'Nova senha deve ter pelo menos 6 caracteres' });
      }

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'UsuÃ¡rio nÃ£o encontrado' });
      }

      usuario.senhaHash = novaSenha;
      await usuario.save();

      return res.status(200).json({ success: true, message: 'Senha alterada com sucesso' });
    } catch (error: any) {
      logger.error('Erro ao alterar senha', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async deleteUsuario(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'UsuÃ¡rio nÃ£o encontrado' });
      }

      await usuario.update({ ativo: false });

      return res.status(200).json({ success: true, message: 'UsuÃ¡rio bloqueado' });
    } catch (error: any) {
      logger.error('Erro ao bloquear usuÃ¡rio', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async updateUsuarioStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { ativo } = req.body;

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'UsuÃ¡rio nÃ£o encontrado' });
      }

      await usuario.update({ ativo: Boolean(ativo) });

      return res.status(200).json({ success: true, message: ativo ? 'UsuÃ¡rio bloqueado' : 'UsuÃ¡rio desbloqueado' });
    } catch (error: any) {
      logger.error('Erro ao alterar status', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  static async excluirUsuario(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const usuario = await Usuario.findByPk(id);
      if (!usuario) {
        return res.status(404).json({ success: false, error: 'UsuÃ¡rio nÃ£o encontrado' });
      }

      await usuario.destroy();

      return res.status(200).json({ success: true, message: 'UsuÃ¡rio excluÃ­do permanentemente' });
    } catch (error: any) {
      logger.error('Erro ao excluir usuÃ¡rio', { error: error.message });
      return res.status(500).json({ success: false, error: error.message });
    }
  }
}
