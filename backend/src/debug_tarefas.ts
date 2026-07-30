import Tarefa from './models/Tarefa.js';
import './models/index.js'; // ensure associations are loaded
import sequelize from './config/database.js';

async function testListar() {
  try {
    const { count, rows } = await Tarefa.findAndCountAll({
      limit: 10,
      offset: 0,
      order: [['dataLimite', 'ASC'], ['prioridade', 'DESC']],
      include: [
        { association: 'responsavel', attributes: ['id', 'nomeCompleto', 'telefone'] },
        { association: 'evento', attributes: ['id', 'nome', 'dataInicio'] },
        { association: 'apoiador', attributes: ['id', 'nomeCompleto'] },
      ],
    });
    console.log('SUCCESS:', { count, rowsCount: rows.length });
  } catch (error: any) {
    console.error('ERROR:', error);
  } finally {
    await sequelize.close();
  }
}

testListar();
