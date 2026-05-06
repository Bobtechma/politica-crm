import cron from 'node-cron';
import axios from 'axios';
import InstagramAccount from '../models/InstagramAccount';
import InstagramPost from '../models/InstagramPost';
import InstagramEngagement from '../models/InstagramEngagement';
import Apoiador from '../models/Apoiador';
import { logger } from '../utils/logger';

class EngagementScheduler {
  constructor() {
    // Sincroniza engajamento a cada 4 horas
    cron.schedule('0 */4 * * *', () => {
      this.syncEngagement();
    });

    logger.info('📊 Engagement Scheduler inicializado (Check a cada 4 horas)');
  }

  public async syncEngagement() {
    try {
      const account = await InstagramAccount.findOne({ where: { isActive: true } });
      if (!account) return;

      // Buscar posts publicados nos últimos 30 dias para atualizar métricas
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
      logger.error('❌ Erro no syncEngagement:', error.message);
    }
  }

  private async syncPostEngagement(post: InstagramPost, account: InstagramAccount) {
    try {
      // 1. Buscar Comentários do Post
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
        // Tentar identificar se o autor do comentário é um Apoiador/Liderança
        const apoiador = await Apoiador.findOne({
          where: { 
            [require('sequelize').Op.or]: [
              { instagramUsername: comment.username },
              { observacoes: { [require('sequelize').Op.like]: `%ig:${comment.username}%` } }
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
      logger.info(`📈 Métricas sincronizadas para o post ${post.id}`);

    } catch (error: any) {
      logger.error(`❌ Erro ao sincronizar post ${post.igPostId}:`, error.message);
    }
  }
}

export default new EngagementScheduler();
