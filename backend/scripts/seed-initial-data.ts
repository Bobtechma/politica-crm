import { sequelize, Usuario, Role } from '../src/models';

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');

    // Create Admin Role
    const [adminRole] = await Role.findOrCreate({
      where: { nome: 'ADMIN' },
      defaults: {
        nome: 'ADMIN',
        descricao: 'Administrador do Sistema',
        permissoes: ['*'], // Full access
      },
    });
    console.log('Admin role ensured.');

    // Create User Role
    await Role.findOrCreate({
      where: { nome: 'USUARIO' },
      defaults: {
        nome: 'USUARIO',
        descricao: 'Usuário Padrão',
        permissoes: ['view_dashboard', 'manage_apoiadores'],
      },
    });
    console.log('User role ensured.');

    // Create Admin User
    const adminEmail = 'admin@campanha.com';
    const adminUser = await Usuario.findOne({ where: { email: adminEmail } });

    if (!adminUser) {
      await Usuario.create({
        email: adminEmail,
        senhaHash: 'admin123', // Will be hashed by beforeCreate hook
        nomeCompleto: 'Administrador Sistema',
        roleId: adminRole.id,
        ativo: true,
      });
      console.log('Admin user created successfully (admin@campanha.com / admin123).');
    } else {
      console.log('Admin user already exists.');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seed();
