import { Notificacao } from '../models/index';

export async function criarNotificacao(data: {
  usuarioId: string;
  tipo: string;
  titulo: string;
  mensagem: string;
  link?: string;
}) {
  try {
    await Notificacao.create(data);
  } catch (error) {
    console.error('Erro ao criar notificação:', error);
  }
}

export async function notificarEquipe(tipo: string, titulo: string, mensagem: string, link?: string) {
  const { Usuario } = await import('../models/index.js');
  const usuarios = await Usuario.findAll({ where: { ativo: true } });
  
  for (const usuario of usuarios) {
    await criarNotificacao({
      usuarioId: usuario.id,
      tipo,
      titulo,
      mensagem,
      link,
    });
  }
}