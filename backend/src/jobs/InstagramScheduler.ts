import cron from 'node-cron';
import axios from 'axios';
import InstagramPost from '../models/InstagramPost.js';
import InstagramAccount from '../models/InstagramAccount.js';
import { logger } from '../utils/logger.js';
import { Op } from 'sequelize';

class InstagramScheduler {
  constructor() {
    // Roda a cada 5 minutos para verificar posts agendados
    cron.schedule('*/5 * * * *', () => {
      this.checkScheduledPosts();
    });

    logger.info('â° Instagram Scheduler inicializado (Check a cada 5 min)');
  }

  private async checkScheduledPosts() {
    try {
      const now = new Date();
      const pendingPosts = await InstagramPost.findAll({
        where: {
          status: 'scheduled',
          scheduledFor: {
            [Op.lte]: now
          }
        }
      });

      if (pendingPosts.length === 0) return;

      logger.info(`ðŸ“¸ Encontrados ${pendingPosts.length} posts para publicar.`);

      const account = await InstagramAccount.findOne({ where: { isActive: true } });
      if (!account) {
        logger.error('âŒ Falha ao publicar: Nenhuma conta Instagram ativa configurada.');
        return;
      }

      for (const post of pendingPosts) {
        await this.publishToInstagram(post, account);
      }
    } catch (error: any) {
      logger.error('âŒ Erro no InstagramScheduler:', error.message);
    }
  }

  private async publishToInstagram(post: InstagramPost, account: InstagramAccount) {
    try {
      // 1. Criar o Media Container (Passo 1 da Meta API)
      const containerResponse = await axios.post(
        `https://graph.facebook.com/v18.0/${account.igUserId}/media`,
        null,
        {
          params: {
            image_url: post.imageUrl,
            caption: post.caption,
            access_token: account.accessToken
          }
        }
      );

      const containerId = containerResponse.data.id;

      // 2. Publicar o Container (Passo 2 da Meta API)
      const publishResponse = await axios.post(
        `https://graph.facebook.com/v18.0/${account.igUserId}/media_publish`,
        null,
        {
          params: {
            creation_id: containerId,
            access_token: account.accessToken
          }
        }
      );

      const mediaId = publishResponse.data.id;

      // 3. Atualizar status no banco
      await post.update({
        status: 'published',
        igPostId: mediaId,
        publishedAt: new Date()
      });

      logger.info(`âœ… Post ${post.id} publicado com sucesso! IG_MEDIA_ID: ${mediaId}`);
    } catch (error: any) {
      const errorMsg = error.response?.data?.error?.message || error.message;
      logger.error(`âŒ Falha ao publicar post ${post.id}:`, errorMsg);
      
      await post.update({ 
        status: 'failed',
        errorMessage: errorMsg
      });
    }
  }
}

export default new InstagramScheduler();
