
import { Tarefa, Op } from './models/index.js';

async function testListar() {
  try {
    console.log('Iniciando teste de listagem de tarefas...');
    
    const where: any = {
      status: { [Op.ne]: 'CANCELADA' }
    };

    console.log('Query where:', JSON.stringify(where));

    const { count, rows } = await Tarefa.findAndCountAll({
      where,
      limit: 10,
      offset: 0,
      order: [['dataLimite', 'ASC'], ['prioridade', 'DESC']],
      include: [
        { association: 'responsavel', attributes: ['id', 'nomeCompleto', 'telefone'] },
        { association: 'evento', attributes: ['id', 'nome', 'dataInicio'] },
        { association: 'apoiador', attributes: ['id', 'nomeCompleto'] },
      ],
    });

    console.log('Sucesso!');
    console.log('Count:', count);
    console.log('Rows count:', rows.length);
  } catch (error: any) {
    console.error('ERRO DETECTADO:');
    console.error(error);
    if (error.original) {
      console.error('ORIGINAL ERROR:', error.original);
    }
  } finally {
    process.exit();
  }
}

testListar();
