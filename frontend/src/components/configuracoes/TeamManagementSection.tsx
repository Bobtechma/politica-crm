import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/services/api';
import { toast } from 'sonner';
import { 
  UserPlus, Shield, Users, Mail, Loader2, X, 
  Key, Eye, EyeOff, Settings, ChevronDown, ChevronUp,
  Ban, Trash2
} from 'lucide-react';

interface Role {
  id: string;
  nome: string;
  permissoes: string[];
}

interface TeamMember {
  id: string;
  email: string;
  nomeCompleto: string;
  ativo: boolean;
  ultimoLogin?: string;
  role?: Role;
}

interface TeamManagementSectionProps {
  initialMembers?: TeamMember[];
}

const PAGES = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'eleitores', label: 'Eleitores' },
  { id: 'liderancas', label: 'Lideranças' },
  { id: 'apoiadores', label: 'Apoiadores' },
  { id: 'doadores', label: 'Doadores' },
  { id: 'demandas', label: 'Demandas' },
  { id: 'eventos', label: 'Eventos' },
  { id: 'tarefas', label: 'Tarefas' },
  { id: 'regioes', label: 'Regiões' },
  { id: 'pesquisas', label: 'Pesquisas' },
  { id: 'inteligencia', label: 'Inteligência' },
  { id: 'politico', label: 'Dados Políticos' },
  { id: 'comunicacao', label: 'Comunicação' },
  { id: 'relatorios', label: 'Relatórios' },
  { id: 'configuracoes', label: 'Configurações' },
];

const roleColors = {
  'Administrador': 'text-rose-600 bg-rose-50 border-rose-200',
  'COORDENADOR': 'text-[#0056A3] bg-[#0056A3]/10 border-[#0056A3]/20',
  'Mobilizador': 'text-purple-600 bg-purple-50 border-purple-200',
  'Cabo Eleitoral': 'text-green-600 bg-green-50 border-green-200',
};

const roleNames = {
  'ADMIN': 'Administrador',
  'COORDENADOR': 'Coordenador',
  'MOBILIZADOR': 'Mobilizador',
  'CABO_ELEITORAL': 'Cabo Eleitoral',
};

const roleNameToKey: Record<string, string> = {
  'Administrador': 'ADMIN',
  'Coordenador': 'COORDENADOR',
  'Mobilizador': 'MOBILIZADOR',
  'Cabo Eleitoral': 'CABO_ELEITORAL',
};

export function TeamManagementSection({ initialMembers }: TeamManagementSectionProps) {
  const { canAccess } = useAuthStore();
  const [members, setMembers] = useState<TeamMember[]>(initialMembers || []);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  
  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };
   
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteNome, setInviteNome] = useState('');
  const [inviteRole, setInviteRole] = useState('MOBILIZADOR');
  const [inviting, setInviting] = useState(false);

  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, rolesRes] = await Promise.all([
        api.get('/configuracoes/usuarios'),
        api.get('/configuracoes/roles'),
      ]);
      
      if (usersRes.success) {
        setMembers((usersRes.data as TeamMember[]) || []);
      }
      if (rolesRes.success) {
        setRoles((rolesRes.data as Role[]) || []);
      }
    } catch (error) {
      console.error('Erro ao carregar dados', error);
    }
    setLoading(false);
  };

  const handleInvite = async () => {
    if (!inviteEmail.trim() || !inviteNome.trim()) {
      toast.error('Nome e email são obrigatórios');
      return;
    }
    setInviting(true);
    try {
      const response = await api.post('/auth/registrar', {
        email: inviteEmail,
        senha: '123456',
        nomeCompleto: inviteNome,
        roleId: roles.find(r => r.nome === inviteRole)?.id,
      });
      
      if (response.success) {
        toast.success(`Usuário ${inviteEmail} criado com sucesso`);
        loadData();
        setInviteEmail('');
        setInviteNome('');
        setShowInviteForm(false);
      } else {
        toast.error(response.error || 'Erro ao criar usuário');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao criar usuário');
    }
    setInviting(false);
  };

  const handleRemove = async (id: string) => {
    if (!confirm('Tem certeza que deseja EXCLUIR PERMANENTEMENTE este usuário? Esta ação não pode ser desfeita.')) {
      return;
    }
    try {
      const response = await api.delete(`/configuracoes/usuarios/${id}/excluir`);
      if (response.success) {
        toast.success('Usuário excluído com sucesso');
        loadData();
      } else {
        toast.error(response.error || 'Erro ao excluir usuário');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao excluir usuário');
    }
  };

  const handleBlock = async (id: string) => {
    const member = members.find(m => m.id === id);
    const newStatus = !member?.ativo;
    const action = newStatus ? 'bloquear' : 'desbloquear';
    
    if (!confirm(`Tem certeza que deseja ${action} o acesso deste usuário?`)) {
      return;
    }
    try {
      const response = await api.put(`/configuracoes/usuarios/${id}/status`, { ativo: newStatus });
      if (response.success) {
        toast.success(newStatus ? 'Usuário bloqueado com sucesso' : 'Usuário desbloqueado com sucesso');
        loadData();
      } else {
        toast.error(response.error || 'Erro ao alterar status');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao alterar status');
    }
  };

  const handleRoleChange = async (memberId: string, newRoleName: string) => {
    const roleName = roleNameToKey[newRoleName] || newRoleName;
    const role = roles.find(r => r.nome === roleName);
    
    if (!role) {
      toast.error('Cargo não encontrado');
      return;
    }

    try {
      const response = await api.put(`/configuracoes/usuarios/${memberId}/role`, {
        roleId: role.id,
      });
      
      if (response.success) {
        toast.success('Função atualizada');
        loadData();
      } else {
        toast.error(response.error || 'Erro ao atualizar função');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao atualizar função');
    }
  };

  const handlePermissionChange = async (memberId: string, pageId: string, type: 'ler' | 'escrever', value: boolean) => {
    const member = members.find(m => m.id === memberId);
    if (!member?.role) return;

    const newPermissoes = [...(member.role.permissoes || [])];
    const pageKey = `${pageId}:${type}`;
    
    if (value && !newPermissoes.includes(pageKey)) {
      newPermissoes.push(pageKey);
    } else if (!value) {
      const index = newPermissoes.indexOf(pageKey);
      if (index > -1) newPermissoes.splice(index, 1);
    }

    try {
      const response = await api.put(`/configuracoes/usuarios/${memberId}/permissoes`, {
        permissoes: newPermissoes,
      });
      
      if (response.success) {
        loadData();
      } else {
        toast.error(response.error || 'Erro ao atualizar permissões');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao atualizar permissões');
    }
  };

  const handleResetPassword = (member: TeamMember) => {
    setEditingMember(member);
    setShowPasswordModal(true);
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleSavePassword = async () => {
    if (newPassword.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('As senhas não coincidem');
      return;
    }
    setSavingPassword(true);
    try {
      const response = await api.put(`/configuracoes/usuarios/${editingMember?.id}/senha`, {
        novaSenha: newPassword,
      });
      
      if (response.success) {
        toast.success('Senha alterada com sucesso');
        setShowPasswordModal(false);
      } else {
        toast.error(response.error || 'Erro ao alterar senha');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao alterar senha');
    }
    setSavingPassword(false);
  };

  const getRoleDisplayName = (roleNome?: string) => {
    if (!roleNome) return 'Sem cargo';
    return roleNames[roleNome] || roleNome;
  };

  const hasPermission = (member: TeamMember, pageId: string, type: 'ler' | 'escrever') => {
    if (!member.role?.permissoes) return false;
    return member.role.permissoes.includes(`${pageId}:${type}`);
  };

  if (loading) {
    return (
      <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 text-[#0056A3] animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center">
            <Users size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#002B5C]">Gestão de Equipe</h3>
            <p className="text-xs text-slate-500 font-medium">Convide membros e defina permissões</p>
          </div>
        </div>
        <Button 
          onClick={() => setShowInviteForm(true)}
          className="bg-[#0056A3] hover:bg-[#002B5C] text-white rounded-xl font-medium"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          CONVIDAR
        </Button>
      </div>

      {showInviteForm && (
        <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[#002B5C]">Novo usuário</h4>
            <button 
              onClick={() => setShowInviteForm(false)}
              className="text-slate-400 hover:text-slate-600"
            >
              <X size={18} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nome Completo</Label>
              <Input
                placeholder="Nome do usuário"
                value={inviteNome}
                onChange={(e) => setInviteNome(e.target.value)}
                className="bg-white border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <Input
                  type="email"
                  placeholder="usuario@email.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="pl-10 bg-white border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
                />
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Função</Label>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                className="w-full h-12 bg-white border border-slate-200 rounded-xl px-4 font-medium text-slate-900"
              >
                <option value="ADMIN">Administrador</option>
                <option value="COORDENADOR">Coordenador de Campanha</option>
                <option value="MOBILIZADOR">Mobilizador</option>
                <option value="CABO_ELEITORAL">Cabo Eleitoral</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button 
              variant="ghost"
              onClick={() => setShowInviteForm(false)}
              className="text-slate-500 hover:text-slate-700 rounded-xl font-medium"
            >
              CANCELAR
            </Button>
            <Button 
              onClick={handleInvite}
              disabled={!inviteEmail.trim() || !inviteNome.trim() || inviting}
              className="bg-[#0056A3] hover:bg-[#002B5C] text-white rounded-xl font-medium"
            >
              {inviting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  CRIANDO...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  CRIAR USUÁRIO
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {members.map((member) => (
          <MemberCard 
            key={member.id}
            member={member}
            roles={roles}
            onRoleChange={handleRoleChange}
            onPermissionChange={handlePermissionChange}
            onRemove={handleRemove}
            onBlock={handleBlock}
            onResetPassword={handleResetPassword}
            hasPermission={hasPermission}
            getRoleDisplayName={getRoleDisplayName}
            pages={PAGES}
            isExpanded={expandedIds.has(member.id)}
            onToggle={() => toggleExpanded(member.id)}
            hasAdminAccess={canAccess('configuracoes', 'escrever')}
          />
        ))}
        
        {members.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            Nenhum usuário encontrado
          </div>
        )}
      </div>

      <div className="mt-6 pt-6 border-t border-slate-100">
        <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">
          <Shield className="text-[#0056A3]" size={20} />
          <div>
            <h4 className="text-sm font-bold text-[#002B5C]">Níveis de Permissão</h4>
            <p className="text-xs text-slate-500">Administrador: acesso total | Coordenador: gestão de módulos | Mobilizador/Cabo: cadastro e tarefas</p>
          </div>
        </div>
      </div>

      {showPasswordModal && editingMember && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center">
                <Key size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#002B5C]">Alterar Senha</h3>
                <p className="text-xs text-slate-500">{editingMember.nomeCompleto}</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nova Senha</Label>
                <div className="relative">
                  <Input
                    type={showPass ? 'text' : 'password'}
                    placeholder="Mínimo 6 caracteres"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium pr-10"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Confirmar Senha</Label>
                <Input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Repita a senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="bg-slate-50 border-slate-200 rounded-xl h-12 text-slate-900 font-medium"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button 
                variant="ghost"
                onClick={() => setShowPasswordModal(false)}
                className="flex-1 text-slate-500 hover:text-slate-700 rounded-xl font-medium"
              >
                CANCELAR
              </Button>
              <Button 
                onClick={handleSavePassword}
                disabled={savingPassword || !newPassword || !confirmPassword}
                className="flex-1 bg-[#0056A3] hover:bg-[#002B5C] text-white rounded-xl font-bold"
              >
                {savingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    SALVANDO...
                  </>
                ) : 'SALVAR SENHA'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface MemberCardProps {
  member: TeamMember;
  roles: Role[];
  onRoleChange: (memberId: string, roleNome: string) => void;
  onPermissionChange: (memberId: string, pageId: string, type: 'ler' | 'escrever', value: boolean) => void;
  onRemove: (id: string) => void;
  onBlock: (id: string) => void;
  onResetPassword: (member: TeamMember) => void;
  hasPermission: (member: TeamMember, pageId: string, type: 'ler' | 'escrever') => boolean;
  getRoleDisplayName: (roleNome?: string) => string;
  pages: { id: string; label: string }[];
  isExpanded: boolean;
  onToggle: () => void;
  hasAdminAccess?: boolean;
}

function MemberCard({ member, roles, onRoleChange, onPermissionChange, onRemove, onBlock, onResetPassword, hasPermission, getRoleDisplayName, pages, isExpanded, onToggle, hasAdminAccess = false }: MemberCardProps) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-100 overflow-hidden">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center font-bold">
            {member.nomeCompleto?.charAt(0).toUpperCase() || '?'}
          </div>
          <div>
            <h4 className="text-[#002B5C] font-medium text-sm">{member.nomeCompleto}</h4>
            <p className="text-xs text-slate-500">{member.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={member.role?.nome || ''}
            onChange={(e) => {
              if (!hasAdminAccess) {
                toast.error('Você não tem permissão para alterar funções de usuários');
                return;
              }
              onRoleChange(member.id, e.target.value);
            }}
            disabled={!hasAdminAccess}
            className={`text-xs font-medium px-2 py-1 rounded-lg border bg-white ${hasAdminAccess ? '' : 'opacity-50 cursor-not-allowed'}`}
          >
            <option value="">Sem cargo</option>
            {roles.map((role) => (
              <option key={role.id} value={role.nome}>
                {getRoleDisplayName(role.nome)}
              </option>
            ))}
          </select>
          <span className={`text-xs font-medium px-2 py-1 rounded-lg border ${
            member.ativo 
              ? 'text-green-600 bg-green-50 border-green-200' 
              : 'text-red-600 bg-red-50 border-red-200'
          }`}>
            {member.ativo ? 'Ativo' : 'Bloqueado'}
          </span>
          <button
            onClick={() => onResetPassword(member)}
            className={`p-2 rounded-lg transition-all ${hasAdminAccess ? 'text-slate-400 hover:text-[#0056A3] hover:bg-[#0056A3]/10' : 'text-slate-200 cursor-not-allowed'}`}
            title={hasAdminAccess ? 'Alterar senha' : 'Sem permissão'}
            disabled={!hasAdminAccess}
          >
            <Key size={16} />
          </button>
          <button
            onClick={() => {
              if (!hasAdminAccess) {
                toast.error('Você não tem permissão para bloquear/desbloquear usuários');
                return;
              }
              onBlock(member.id);
            }}
            className={`p-2 rounded-lg transition-all ${hasAdminAccess ? (member.ativo ? 'text-orange-500 hover:text-orange-600 hover:bg-orange-50' : 'text-green-500 hover:text-green-600 hover:bg-green-50') : 'text-slate-200'}`}
            title={hasAdminAccess ? (member.ativo ? 'Bloquear acesso' : 'Desbloquear acesso') : 'Sem permissão'}
          >
            {member.ativo ? <Ban size={16} /> : <Shield size={16} />}
          </button>
          <button
            onClick={() => {
              if (!hasAdminAccess) {
                toast.error('Você não tem permissão para excluir usuários');
                return;
              }
              onRemove(member.id);
            }}
            className={`p-2 rounded-lg transition-all ${hasAdminAccess ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50' : 'text-slate-200 cursor-not-allowed'}`}
            title={hasAdminAccess ? 'Excluir usuário' : 'Sem permissão'}
          >
            <Trash2 size={16} />
          </button>
          <button
            onClick={onToggle}
            className="p-2 text-slate-400 hover:text-[#002B5C] hover:bg-slate-100 rounded-lg transition-all"
          >
            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-slate-100 p-4 bg-white">
          <div className="flex items-center gap-2 mb-4">
            <Settings size={16} className="text-[#0056A3]" />
            <h5 className="text-sm font-bold text-[#002B5C]">Permissões por Módulo</h5>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {pages.map((page) => {
              const canRead = hasPermission(member, page.id, 'ler');
              const canWrite = hasPermission(member, page.id, 'escrever');
              return (
                <div 
                  key={page.id}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-100 hover:border-[#0056A3]/20 transition-all"
                >
                  <p className="text-xs font-medium text-[#002B5C] mb-2">{page.label}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (!canWrite) {
                          toast.error('Você não tem permissão para alterar permissões de leitura');
                          return;
                        }
                        onPermissionChange(member.id, page.id, 'ler', !canRead);
                      }}
                      disabled={!canWrite}
                      className={`flex-1 text-[10px] font-bold uppercase px-2 py-1 rounded ${
                        canRead 
                          ? 'bg-[#0056A3] text-white' 
                          : 'bg-slate-200 text-slate-500'
                      } ${!canWrite ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      Ler
                    </button>
                    <button
                      onClick={() => {
                        if (!canWrite) {
                          toast.error('Você não tem permissão para editar permissões');
                          return;
                        }
                        onPermissionChange(member.id, page.id, 'escrever', !canWrite);
                      }}
                      className={`flex-1 text-[10px] font-bold uppercase px-2 py-1 rounded ${
                        canWrite 
                          ? 'bg-green-600 text-white' 
                          : 'bg-slate-200 text-slate-500 opacity-50'
                      }`}
                    >
                      Editar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}