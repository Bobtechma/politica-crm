import { sequelize } from '../src/models';

async function describeTable() {
  try {
    const [results] = await sequelize.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'notificacoes'");
    console.log('Colunas da tabela notificacoes:', results);
  } catch (error: any) {
    console.error('Erro ao descrever tabela:', error.message);
  } finally {
    process.exit();
  }
}

describeTable();
