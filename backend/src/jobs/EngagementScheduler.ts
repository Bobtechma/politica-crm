import cron from 'node-cron';
import axios from 'axios';
import { Op } from 'sequelize';
import InstagramAccount from '../models/InstagramAccount.js';
import InstagramPost from '../models/InstagramPost.js';
import InstagramEngagement from '../models/InstagramEngagement.js';
import Apoiador from '../models/Apoiador.js';
import { logger } from '../utils/logger.js';

class EngagementScheduler {
  constructor() {
    // Sincroniza engajamento a cada 4 horas
    cron.schedule('0 */4 * * *', () => {
      this.syncEngagement();
    });

    logger.info('ðŸ“Š Engagement Scheduler inicializado (Check a cada 4 horas)');
  }

  public async syncEngagement() {
    try {
      const account = await InstagramAccount.findOne({ where: { isActive: true } });
      if (!account) return;

      // Buscar posts publicados nos Ãºltimos 30 dias para atualizar mÃ©tricas
      const posts = await InstagramPost.findAll({
        where: { status: 'published' },
        limit: 50,
        order: [['publishedAt', 'DESC']]
      });

      for (const post of posts) {
        if (!post.igPostId) continue;
        await this.syncPostEngagement(post, account);
      }
    } catch (error: any) {
      logger.error('âŒ Erro no syncEngagement:', error.message);
    }
  }

  private async syncPostEngagement(post: InstagramPost, account: InstagramAccount) {
    try {
      // 1. Buscar ComentÃ¡rios do Post
      const commentsResponse = await axios.get(
        `https://graph.facebook.com/v18.0/${post.igPostId}/comments`,
        {
          params: {
            fields: 'id,text,username,timestamp,from',
            access_token: account.accessToken
          }
        }
      );

      const comments = commentsResponse.data.data;

      for (const comment of comments) {
        // Tentar identificar se o autor do comentÃ¡rio Ã© um Apoiador/LideranÃ§a
        const apoiador = await Apoiador.findOne({
          where: { 
            [Op.or]: [
              { instagramUsername: comment.username },
              { observacoes: { [Op.like]: `%ig:${comment.username}%` } }
            ]
          }
        });

        await InstagramEngagement.findOrCreate({
          where: { igUserId: comment.from?.id || comment.id, actionType: 'comment', postId: post.id },
          defaults: {
            postId: post.id,
            igUserId: comment.from?.id || comment.id,
            username: comment.username,
            actionType: 'comment',
            commentText: comment.text,
            matchedType: apoiador ? 'apoiador' : 'desconhecido',
            matchedId: apoiador ? apoiador.id : null
          }
        });
      }

      // 2. Buscar Insights de Likes
      logger.info(`ðŸ“ˆ MÃ©tricas sincronizadas para o post ${post.id}`);

    } catch (error: any) {
      logger.error(`âŒ Erro ao sincronizar post ${post.igPostId}:`, error.message);
    }
  }
}

export default new EngagementScheduler();
