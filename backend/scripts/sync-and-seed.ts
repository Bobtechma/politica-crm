/**
 * sync-and-seed.ts
 * Creates all tables in the database (Neon or local), then seeds admin data.
 * Run once before the first deploy or when setting up a fresh DB.
 */
import { sequelize, Usuario, Role } from '../src/models';

async function run() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected.');

    // Create all tables
    await sequelize.sync({ force: false, alter: true });
    console.log('✅ Tables synchronized.');

    // Create Admin Role
    const [adminRole] = await Role.findOrCreate({
      where: { nome: 'ADMIN' },
      defaults: {
        nome: 'ADMIN',
        descricao: 'Administrador do Sistema',
        permissoes: ['*'],
      },
    });
    console.log('✅ Admin role ensured.');

    // Create User Role
    await Role.findOrCreate({
      where: { nome: 'USUARIO' },
      defaults: {
        nome: 'USUARIO',
        descricao: 'Usuário Padrão',
        permissoes: ['view_dashboard', 'manage_apoiadores'],
      },
    });
    console.log('✅ User role ensured.');

    // Create Admin User
    const adminEmail = 'admin@campanha.com';
    const existing = await Usuario.findOne({ where: { email: adminEmail } });

    if (!existing) {
      await Usuario.create({
        email: adminEmail,
        senhaHash: 'admin123',
        nomeCompleto: 'Administrador Sistema',
        roleId: adminRole.id,
        ativo: true,
      });
      console.log('✅ Admin user created: admin@campanha.com / admin123');
    } else {
      console.log('ℹ️  Admin user already exists — skipped.');
    }

    console.log('\n🚀 Setup complete! You can now log in.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
}

run();
