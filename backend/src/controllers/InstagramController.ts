import { Request, Response } from 'express';
import axios from 'axios';
import { Op } from 'sequelize';
import InstagramAccount from '../models/InstagramAccount.js';
import InstagramPost from '../models/InstagramPost.js';
import InstagramEngagement from '../models/InstagramEngagement.js';
import Apoiador from '../models/Apoiador.js';

class InstagramController {
  /**
   * Redireciona para o login da Meta para obter o cÃ³digo de autorizaÃ§Ã£o
   */
  public async getAuthUrl(req: Request, res: Response): Promise<Response> {
    const appId = process.env.INSTAGRAM_APP_ID;
    const redirectUri = process.env.INSTAGRAM_REDIRECT_URI;
    const scope = 'instagram_basic,instagram_content_publish,instagram_manage_comments,instagram_manage_insights,pages_show_list,pages_read_engagement';
    
    const url = `https://www.facebook.com/v18.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=code`;
    
    return res.json({ url });
  }

  /**
   * Callback do OAuth: Troca o code por um short-lived token e depois por um long-lived token
   */
  public async callback(req: Request, res: Response): Promise<Response | void> {
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({ error: 'CÃ³digo de autorizaÃ§Ã£o nÃ£o fornecido' });
    }

    try {
      // 1. Trocar code por Short-Lived Access Token
      const tokenResponse = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
        params: {
          client_id: process.env.INSTAGRAM_APP_ID,
          client_secret: process.env.INSTAGRAM_APP_SECRET,
          redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
          code
        }
      });

      const shortLivedToken = tokenResponse.data.access_token;

      // 2. Trocar por Long-Lived Access Token (vÃ¡lido por 60 dias)
      const longLivedResponse = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
        params: {
          grant_type: 'fb_exchange_token',
          client_id: process.env.INSTAGRAM_APP_ID,
          client_secret: process.env.INSTAGRAM_APP_SECRET,
          fb_exchange_token: shortLivedToken
        }
      });

      const longLivedToken = longLivedResponse.data.access_token;

      // 3. Buscar as pÃ¡ginas do usuÃ¡rio para encontrar a conta do Instagram Business vinculada
      const pagesResponse = await axios.get(`https://graph.facebook.com/v18.0/me/accounts?access_token=${longLivedToken}`);
      
      // Para fins de simplificaÃ§Ã£o inicial, pegamos a primeira pÃ¡gina que tiver uma conta IG vinculada
      // Em uma versÃ£o PRO, o usuÃ¡rio escolheria a pÃ¡gina em um modal no frontend
      let igAccountId = null;
      let pageAccessToken = null;
      let pageName = '';

      for (const page of pagesResponse.data.data) {
        const igResponse = await axios.get(`https://graph.facebook.com/v18.0/${page.id}?fields=instagram_business_account&access_token=${longLivedToken}`);
        if (igResponse.data.instagram_business_account) {
          igAccountId = igResponse.data.instagram_business_account.id;
          pageAccessToken = page.access_token; // Token da pÃ¡gina Ã© necessÃ¡rio para algumas operaÃ§Ãµes
          pageName = page.name;
          break;
        }
      }

      if (!igAccountId) {
        return res.status(404).json({ error: 'Nenhuma conta Instagram Business encontrada vinculada Ã s suas pÃ¡ginas do Facebook.' });
      }

      // 4. Buscar detalhes da conta IG (username, profile_picture)
      const igDetails = await axios.get(`https://graph.facebook.com/v18.0/${igAccountId}?fields=username,name,profile_picture_url&access_token=${longLivedToken}`);

      // 5. Salvar ou atualizar no banco de dados
      const [account, created] = await InstagramAccount.findOrCreate({
        where: { igUserId: igAccountId },
        defaults: {
          username: igDetails.data.username,
          name: igDetails.data.name || pageName,
          profilePicture: igDetails.data.profile_picture_url,
          accessToken: longLivedToken,
          isActive: true,
          tokenExpires: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 dias
          pageId: igAccountId // Simplificando
        }
      });

      if (!created) {
        await account.update({
          accessToken: longLivedToken,
          isActive: true,
          tokenExpires: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
          profilePicture: igDetails.data.profile_picture_url
        });
      }

      // Redirecionar de volta para o frontend com sucesso
      return res.redirect(`${process.env.FRONTEND_URL}/marketing/instagram?status=success`);

    } catch (error: any) {
      console.error('Erro no callback do Instagram:', error.response?.data || error.message);
      return res.redirect(`${process.env.FRONTEND_URL}/marketing/instagram?status=error&message=auth_failed`);
    }
  }

  /**
   * Retorna os dados da conta conectada
   */
  public async getAccountStatus(req: Request, res: Response): Promise<Response> {
    try {
      const account = await InstagramAccount.findOne({ where: { isActive: true } });
      if (!account) {
        return res.json({ connected: false });
      }
      return res.json({ 
        connected: true, 
        username: account.username, 
        name: account.name,
        profile_picture: account.profilePicture,
        expires_at: account.tokenExpires 
      });
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao buscar status da conta' });
    }
  }

  /**
   * Lista posts (agendados e publicados)
   */
  public async getPosts(req: Request, res: Response): Promise<Response> {
    try {
      const posts = await InstagramPost.findAll({
        order: [['scheduled_at', 'DESC']]
      });
      return res.json(posts);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao buscar posts' });
    }
  }

  /**
   * Cria um novo post (ou agenda)
   */
  public async createPost(req: Request, res: Response): Promise<Response> {
    const { caption, media_url, scheduled_at } = req.body;

    try {
      const post = await InstagramPost.create({
        caption,
        imageUrl: media_url,
        status: scheduled_at ? 'scheduled' : 'draft',
        scheduledFor: scheduled_at ? new Date(scheduled_at) : null
      });

      return res.status(201).json(post);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao criar post' });
    }
  }

  /**
   * Retorna mÃ©tricas resumidas para o Dashboard
   */
  public async getMetrics(req: Request, res: Response): Promise<Response> {
    try {
      const account = await InstagramAccount.findOne({ where: { isActive: true } });
      
      if (!account) {
        return res.json({ connected: false });
      }

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      // 1. Buscar seguidores em tempo real (Meta API)
      let followersCount = 0;
      try {
        const response = await axios.get(`https://graph.facebook.com/v18.0/${account.igUserId}?fields=followers_count&access_token=${account.accessToken}`);
        followersCount = response.data.followers_count;
      } catch (err) {
        console.error('Erro ao buscar seguidores na Meta API:', err);
      }

      // 2. Contar posts nos Ãºltimos 30 dias
      const postsCount = await InstagramPost.count({
        where: {
          status: 'published',
          publishedAt: { [Op.gte]: thirtyDaysAgo }
        }
      });

      // 3. MÃ©tricas de engajamento
      const engagements = await InstagramEngagement.findAll({
        where: {
          createdAt: { [Op.gte]: thirtyDaysAgo }
        }
      });

      const totalEngagements = engagements.length;
      const matchedEngagements = engagements.filter(e => e.matchedType && e.matchedType !== 'desconhecido').length;
      
      // 4. Calcular taxa de engajamento aproximada (interaÃ§Ãµes / seguidores)
      const engagementRate = followersCount > 0 ? (totalEngagements / followersCount) * 100 : 0;

      return res.json({
        connected: true,
        username: account.username,
        profilePicture: account.profilePicture,
        metrics: {
          followers: followersCount,
          postsLast30Days: postsCount,
          totalEngagements: totalEngagements,
          matchedEngagements: matchedEngagements,
          engagementRate: parseFloat(engagementRate.toFixed(2))
        }
      });
    } catch (error) {
      console.error('Erro ao buscar mÃ©tricas do Instagram:', error);
      return res.status(500).json({ error: 'Erro ao buscar mÃ©tricas' });
    }
  }
}

export default new InstagramController();
