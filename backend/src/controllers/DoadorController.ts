import { Request, Response } from 'express';
import { Doador, Contribuicao, sequelize } from '../models/index.js';

export class DoadorController {
  public async listar(req: Request, res: Response) {
    try {
      const doadores = await Doador.findAll({
        include: [{ model: Contribuicao, as: 'contribuicoes', limit: 10, order: [['data', 'DESC']] }],
        order: [['valorAcumulado', 'DESC']]
      });
      return res.json({ success: true, data: doadores });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, error: 'Erro ao listar doadores' });
    }
  }

  public async criar(req: Request, res: Response) {
    const transaction = await sequelize.transaction();
    try {
      const data = { ...req.body };
      
      // Clean empty strings for UUID fields
      const uuidFields = ['apoiadorId'];
      uuidFields.forEach(field => {
        if (data[field] === '') data[field] = null;
      });

      const { 
        nome, email, cpf, whatsapp, dataNascimento, 
        profissao, endereco, bairro, cidade, estado, cep, genero, 
        origemRecurso, intencaoDoacao, naturezaDoacao,
        valorInicial, metodoInicial, apoiadorId
      } = data;
      
      console.log('Dados recebidos para novo doador:', { nome, email, cpf, valorInicial });

      // ValidaÃ§Ã£o CPF
      if (cpf) {
        const existente = await Doador.findOne({ where: { cpf } });
        if (existente) {
          console.log('CPF jÃ¡ existe:', cpf);
          await transaction.rollback();
          return res.status(400).json({ success: false, error: 'Este CPF jÃ¡ estÃ¡ cadastrado em nossa base de doadores.' });
        }
      }

      // Determine initial values
      const valorAcumulado = Number(valorInicial) || 0;
      let classificacao: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' = 'Bronze';
      
      if (valorAcumulado > 10000) classificacao = 'Platinum';
      else if (valorAcumulado > 5000) classificacao = 'Gold';
      else if (valorAcumulado > 1000) classificacao = 'Silver';

      console.log('Criando doador no banco...');
      const doador = await Doador.create({
        nome,
        email,
        cpf,
        whatsapp,
        dataNascimento: dataNascimento || null,
        profissao,
        endereco,
        bairro,
        cidade,
        estado,
        cep,
        genero,
        origemRecurso,
        intencaoDoacao: intencaoDoacao || null,
        naturezaDoacao: naturezaDoacao || 'Financeira',
        apoiadorId: data.apoiadorId,
        status: 'Ativo',
        valorAcumulado,
        classificacao,
        ultimaDoacao: valorAcumulado > 0 ? new Date() : null
      }, { transaction });

      let warningMsg = undefined;

      // Se houver valor inicial, registra a contribuiÃ§Ã£o
      if (valorAcumulado > 0) {
        console.log('Registrando contribuiÃ§Ã£o inicial de:', valorAcumulado);
        try {
          await Contribuicao.create({
            doadorId: doador.id,
            valor: valorAcumulado,
            metodo: (metodoInicial?.toUpperCase() === 'PIX' ? 'PIX' : metodoInicial) || 'PIX',
            observacoes: 'ContribuiÃ§Ã£o inicial no cadastro',
            status: 'Confirmado',
            data: new Date()
          }, { transaction });
        } catch (contribError: any) {
          console.error('Erro ao registrar contribuiÃ§Ã£o inicial:', contribError);
          warningMsg = 'Doador salvo, mas nÃ£o foi possÃ­vel registrar a contribuiÃ§Ã£o automaticamente: ' + contribError.message;
        }
      }

      await transaction.commit();
      console.log('Doador criado com sucesso:', doador.id);
      return res.status(201).json({ success: true, data: doador, warning: warningMsg });
    } catch (error: any) {
      if (transaction) {
        console.log('Rolling back transaction due to error...');
        await transaction.rollback();
      }
      console.error('ERRO CRÃTICO AO CRIAR DOADOR:', error);
      return res.status(500).json({ 
        success: false, 
        error: 'Erro interno ao criar doador',
        message: error.message,
        details: error.name === 'SequelizeValidationError' ? error.errors : (error.name === 'SequelizeDatabaseError' ? error.parent : error)
      });
    }
  }

  public async buscarPorId(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const doador = await Doador.findByPk(id, {
        include: [{ model: Contribuicao, as: 'contribuicoes' }]
      });
      if (!doador) return res.status(404).json({ success: false, error: 'Doador nÃ£o encontrado' });
      return res.json({ success: true, data: doador });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, error: 'Erro ao buscar doador' });
    }
  }

  public async registrarContribuicao(req: Request, res: Response) {
    try {
      const { doadorId, valor, metodo, observacoes } = req.body;
      
      const doador = await Doador.findByPk(doadorId);
      if (!doador) return res.status(404).json({ success: false, error: 'Doador nÃ£o encontrado' });

      const contribuicao = await Contribuicao.create({
        doadorId,
        valor,
        metodo: (metodo?.toUpperCase() === 'PIX' ? 'PIX' : metodo),
        observacoes,
        status: 'Confirmado'
      });

      // Update accumulated value and classification
      const novoTotal = doador.valorAcumulado + valor;
      let classificacao = doador.classificacao;
      
      if (novoTotal > 10000) classificacao = 'Platinum';
      else if (novoTotal > 5000) classificacao = 'Gold';
      else if (novoTotal > 1000) classificacao = 'Silver';

      await doador.update({
        valorAcumulado: novoTotal,
        classificacao,
        ultimaDoacao: new Date()
      });

      return res.json({ success: true, data: contribuicao });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ success: false, error: 'Erro ao registrar contribuiÃ§Ã£o' });
    }
  }
  public async getStats(req: Request, res: Response) {
    try {
      console.log('Buscando estatÃ­sticas de doadores...');
      
      // Usando literal para garantir que o Postgres entenda a coluna correta
      const totalResult = await Doador.findAll({
        attributes: [
          [sequelize.fn('SUM', sequelize.col('valor_acumulado')), 'total']
        ],
        raw: true
      });
      
      const total = (totalResult[0] as any)?.total || 0;
      const count = await Doador.count();
      const platinumCount = await Doador.count({ where: { classificacao: 'Platinum' } });
      
      console.log('EstatÃ­sticas de doadores recuperadas:', { total, count });

      return res.json({ 
        success: true, 
        data: { 
          totalArrecadado: Number(total),
          totalDoadores: count,
          platinumDoadores: platinumCount
        } 
      });
    } catch (error: any) {
      console.error('ERRO AO BUSCAR STATS DE DOADORES:', error);
      return res.status(500).json({ 
        success: false, 
        error: 'Erro ao buscar estatÃ­sticas de doadores',
        message: error.message 
      });
    }
  }
}

export default new DoadorController();
