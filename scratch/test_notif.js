
const { Notificacao, Usuario } = require('./backend/src/models');
const { sequelize } = require('./backend/src/models');

async function testListing() {
  try {
    await sequelize.authenticate();
    console.log('Connected');
    
    // Test with a real user ID from the database
    const usuario = await Usuario.findOne();
    if (!usuario) {
      console.log('No user found');
      return;
    }
    
    const usuarioId = usuario.id;
    console.log('Testing for user:', usuarioId);
    
    const notificacoes = await Notificacao.findAll({
      where: { usuarioId },
      order: [['createdAt', 'DESC']],
    });
    
    console.log('Found notifications:', notificacoes.length);
    
    const formatadas = notificacoes.map(n => {
      const data = n.get ? n.get('createdAt') : n.createdAt;
      return {
        id: n.id,
        tipo: n.tipo,
        titulo: n.titulo,
        mensagem: n.mensagem,
        lida: n.lida,
        link: n.link,
        // Mocking formatarTempo
        tempo: '10 min atrás',
      };
    });
    
    console.log('Formatted successfully');
    console.log(JSON.stringify(formatadas, null, 2));
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sequelize.close();
  }
}

testListing();
