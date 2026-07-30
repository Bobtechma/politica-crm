import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database.js';

interface ApoiadorAttributes {
  id: string;
  nomeCompleto: string;
  cpf: string | null;
  rg: string | null;
  dataNascimento: Date | null;
  genero: string | null;
  email: string | null;
  telefonePrincipal: string | null;
  telefoneSecundario: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  cep: string | null;
  latitude: number | null;
  longitude: number | null;
  tipoPessoa: string;
  fotoUrl: string | null;
  faixaEtaria: string | null;
  nivelInfluencia: string | null;
  cargoFuncao: string | null;
  pontuacao: number;
  tags: string[];
  observacoes: string | null;
  instagramUsername: string | null;
  regiaoId: string | null;
  apoiadorPaiId: string | null;
  usuarioCadastroId: string | null;
  ativo: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ApoiadorCreationAttributes extends Optional<ApoiadorAttributes, 'id' | 'cpf' | 'rg' | 'dataNascimento' | 'genero' | 'email' | 'telefonePrincipal' | 'telefoneSecundario' | 'logradouro' | 'numero' | 'complemento' | 'bairro' | 'cidade' | 'uf' | 'cep' | 'latitude' | 'longitude' | 'faixaEtaria' | 'nivelInfluencia' | 'cargoFuncao' | 'pontuacao' | 'tags' | 'observacoes' | 'instagramUsername' | 'regiaoId' | 'apoiadorPaiId' | 'usuarioCadastroId' | 'ativo'> {}

class Apoiador extends Model<ApoiadorAttributes, ApoiadorCreationAttributes> implements ApoiadorAttributes {
  declare id: string;
  declare nomeCompleto: string;
  declare cpf: string | null;
  declare rg: string | null;
  declare dataNascimento: Date | null;
  declare genero: string | null;
  declare email: string | null;
  declare telefonePrincipal: string | null;
  declare telefoneSecundario: string | null;
  declare logradouro: string | null;
  declare numero: string | null;
  declare complemento: string | null;
  declare bairro: string | null;
  declare cidade: string | null;
  declare uf: string | null;
  declare cep: string | null;
  declare latitude: number | null;
  declare longitude: number | null;
  declare tipoPessoa: string;
  declare fotoUrl: string | null;
  declare faixaEtaria: string | null;
  declare nivelInfluencia: string | null;
  declare cargoFuncao: string | null;
  declare pontuacao: number;
  declare tags: string[];
  declare observacoes: string | null;
  declare instagramUsername: string | null;
  declare regiaoId: string | null;
  declare apoiadorPaiId: string | null;
  declare usuarioCadastroId: string | null;
  declare ativo: boolean;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Apoiador.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    nomeCompleto: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    cpf: {
      type: DataTypes.STRING(14),
      allowNull: true,
      unique: true,
    },
    rg: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    dataNascimento: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    genero: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
      validate: { isEmail: true },
    },
    telefonePrincipal: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    telefoneSecundario: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    logradouro: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    numero: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    complemento: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    bairro: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    cidade: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    uf: {
      type: DataTypes.STRING(2),
      allowNull: true,
    },
    cep: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    latitude: {
      type: DataTypes.DECIMAL(10, 8),
      allowNull: true,
    },
    longitude: {
      type: DataTypes.DECIMAL(11, 8),
      allowNull: true,
    },
    tipoPessoa: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'ELEITOR',
    },
    fotoUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    faixaEtaria: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    nivelInfluencia: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    cargoFuncao: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    pontuacao: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    tags: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    observacoes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    instagramUsername: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'instagram_username',
    },
    regiaoId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'regioes', key: 'id' },
    },
    apoiadorPaiId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'apoiadores', key: 'id' },
    },
    usuarioCadastroId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'usuarios', key: 'id' },
    },
    ativo: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: 'apoiadores',
    timestamps: true,
    underscored: true,
  }
);

export default Apoiador;
