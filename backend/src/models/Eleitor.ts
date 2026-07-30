import { Model, DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

class Eleitor extends Model {
  public id!: string;
  public nome!: string;
  public cpf!: string | null;
  public whatsapp!: string | null;
  public interessePrincipal!: string | null; // SaÃºde, EducaÃ§Ã£o, etc.
  public sentimento!: 'Apoiador' | 'Indeciso' | 'Opositor';
  public coordenadas!: any | null; // { lat: number, lng: number }
  public regiaoId!: string | null;
  public apoiadorId!: string | null; // VoluntÃ¡rio que trouxe o eleitor
  public tituloEleitor!: string | null;
  public zona!: string | null;
  public secao!: string | null;
  public endereco!: string | null;
  public bairro!: string | null;
  public cidade!: string | null;
  public estado!: string | null;
  public cep!: string | null;
  public observacoes!: string | null;
  public usuarioCadastroId!: string;
  public voluntario!: boolean;
  public sentimentScore!: number | null;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Eleitor.init(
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
    voluntario: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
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
    interessePrincipal: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    sentimento: {
      type: DataTypes.ENUM('Apoiador', 'Indeciso', 'Opositor'),
      defaultValue: 'Indeciso',
    },
    sentimentScore: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    coordenadas: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    regiaoId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    apoiadorId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    tituloEleitor: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    zona: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    secao: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    endereco: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    bairro: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    cidade: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    estado: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    cep: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    observacoes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    usuarioCadastroId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'Eleitor',
    tableName: 'eleitores',
    underscored: true,
  }
);

export default Eleitor;
