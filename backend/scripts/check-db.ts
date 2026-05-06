import { Notificacao } from '../src/models';
import { logger } from '../src/utils/logger';

async function check() {
  try {
    const count = await Notificacao.count();
    console.log(`Tabela 'notificacoes' existe. Total de registros: ${count}`);
    
    const first = await Notificacao.findOne();
    console.log('Primeiro registro:', first?.toJSON());
  } catch (error: any) {
    console.error('Erro ao verificar tabela notificacoes:', error.message);
  } finally {
    process.exit();
  }
}

check();
