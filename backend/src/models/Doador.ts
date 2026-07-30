import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

class Doador extends Model {
  public id!: string;
  public nome!: string;
  public email!: string | null;
  public cpf!: string | null;
  public whatsapp!: string | null;
  public dataNascimento!: Date | null;
  public profissao!: string;
  public endereco!: string;
  public bairro!: string;
  public cidade!: string;
  public estado!: string;
  public cep!: string;
  public genero!: string | null;
  public origemRecurso!: string | null;
  public valorAcumulado!: number;
  public classificacao!: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  public status!: 'Ativo' | 'Inativo';
  public intencaoDoacao!: 'Altamente ProvÃ¡vel' | 'ProvÃ¡vel' | 'ImprovÃ¡vel' | null;
  public naturezaDoacao!: 'Financeira' | 'Bens/ServiÃ§os';
  public tituloEleitor!: string | null;
  public apoiadorId!: string | null;
  public ultimaDoacao!: Date | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Doador.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    nome: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    cpf: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
    },
    whatsapp: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    dataNascimento: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    profissao: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    endereco: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    bairro: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    cidade: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'ParnaÃ­ba'
    },
    estado: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'PI'
    },
    cep: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    genero: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    origemRecurso: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    valorAcumulado: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    classificacao: {
      type: DataTypes.ENUM('Bronze', 'Silver', 'Gold', 'Platinum'),
      defaultValue: 'Bronze',
    },
    status: {
      type: DataTypes.ENUM('Ativo', 'Inativo'),
      defaultValue: 'Ativo',
    },
    intencaoDoacao: {
      type: DataTypes.ENUM('Altamente ProvÃ¡vel', 'ProvÃ¡vel', 'ImprovÃ¡vel'),
      allowNull: true,
    },
    naturezaDoacao: {
      type: DataTypes.ENUM('Financeira', 'Bens/ServiÃ§os'),
      defaultValue: 'Financeira',
    },
    tituloEleitor: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    apoiadorId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'apoiadores',
        key: 'id'
      }
    },
    ultimaDoacao: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Doador',
    tableName: 'doadores',
    underscored: true,
  }
);

export default Doador;
