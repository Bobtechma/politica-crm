import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Instagram, 
  Plus, 
  Calendar, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  BarChart3, 
  Link as LinkIcon,
  Image as ImageIcon,
  Send
} from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const InstagramPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'publish' | 'schedule' | 'engagement'>('overview');
  const [accountStatus, setAccountStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Estados para o novo post
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const response = await axios.get(`${API_URL}/instagram/status`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setAccountStatus(response.data);
    } catch (error) {
      console.error('Erro ao buscar status do Instagram', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    try {
      const response = await axios.get(`${API_URL}/instagram/auth/url`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      window.location.href = response.data.url;
    } catch (error) {
      alert('Erro ao obter URL de autenticação');
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/instagram/posts`, {
        caption,
        media_url: mediaUrl,
        scheduled_at: scheduledAt || null
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      alert('Post criado/agendado com sucesso!');
      setCaption('');
      setMediaUrl('');
      setScheduledAt('');
      setActiveTab('schedule');
    } catch (error) {
      alert('Erro ao criar post');
    }
  };

  if (loading) return <div className="p-8 text-center text-slate-400">Carregando...</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-slate-900/50 p-6 rounded-2xl border border-slate-800 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 rounded-xl shadow-lg shadow-red-500/20">
            <Instagram className="text-white w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Instagram Marketing</h1>
            <p className="text-slate-400 text-sm">Gestão de conteúdo e engajamento da campanha</p>
          </div>
        </div>
        
        {!accountStatus?.connected ? (
          <button 
            onClick={handleConnect}
            className="flex items-center gap-2 px-6 py-3 bg-white text-slate-900 font-bold rounded-xl hover:bg-slate-100 transition-all active:scale-95 shadow-lg"
          >
            <LinkIcon size={18} />
            Conectar Conta Business
          </button>
        ) : (
          <div className="flex items-center gap-3 bg-slate-800/50 px-4 py-2 rounded-xl border border-green-500/30">
            <img 
              src={accountStatus.profile_picture} 
              alt={accountStatus.username} 
              className="w-10 h-10 rounded-full border-2 border-green-500"
            />
            <div>
              <p className="text-white font-bold text-sm">@{accountStatus.username}</p>
              <p className="text-green-400 text-xs flex items-center gap-1">
                <CheckCircle size={12} /> Conectado
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-slate-900/80 rounded-xl border border-slate-800 w-fit">
        {[
          { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
          { id: 'publish', label: 'Novo Post', icon: Plus },
          { id: 'schedule', label: 'Agendamentos', icon: Calendar },
          { id: 'engagement', label: 'Engajamento', icon: Send },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id 
                ? 'bg-slate-800 text-white shadow-inner shadow-white/5' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Forms/Lists */}
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'overview' && (
            <div className="bg-slate-900/50 p-8 rounded-2xl border border-slate-800 text-center space-y-4">
              <BarChart3 className="w-16 h-16 text-slate-700 mx-auto" />
              <h2 className="text-xl font-bold text-white">Bem-vindo ao Painel Instagram</h2>
              <p className="text-slate-400 max-w-md mx-auto">
                Conecte sua conta para começar a agendar postagens e rastrear quais eleitores e lideranças estão interagindo com sua campanha.
              </p>
              {!accountStatus?.connected && (
                <button onClick={handleConnect} className="text-blue-400 hover:underline">Clique aqui para conectar agora</button>
              )}
            </div>
          )}

          {activeTab === 'publish' && (
            <form onSubmit={handleCreatePost} className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 space-y-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Plus className="text-blue-400" /> Nova Publicação
              </h2>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Legenda (Caption)</label>
                <textarea 
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white focus:ring-2 focus:ring-blue-500 outline-none h-32"
                  placeholder="Escreva algo impactante..."
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">URL da Imagem (Pública)</label>
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <ImageIcon className="absolute left-4 top-3.5 text-slate-500" size={18} />
                    <input 
                      type="url" 
                      value={mediaUrl}
                      onChange={(e) => setMediaUrl(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="https://exemplo.com/foto.jpg"
                      required
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-500">A Meta exige uma URL pública acessível. No futuro integraremos com Cloudinary.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">Agendar para (Opcional)</label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-3.5 text-slate-500" size={18} />
                    <input 
                      type="datetime-local" 
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg"
              >
                {scheduledAt ? 'Agendar Publicação' : 'Publicar Agora'}
              </button>
            </form>
          )}

          {activeTab === 'schedule' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white">Fila de Agendamento</h2>
              <div className="bg-slate-900/50 p-12 rounded-2xl border border-slate-800 text-center space-y-2">
                <Clock className="w-12 h-12 text-slate-700 mx-auto" />
                <p className="text-slate-400">Nenhum post agendado no momento.</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Preview/Summary */}
        <div className="space-y-6">
          <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-white font-bold mb-4">Preview do Post</h3>
            {mediaUrl ? (
              <div className="rounded-xl overflow-hidden border border-slate-800 bg-black">
                <img src={mediaUrl} alt="Preview" className="w-full aspect-square object-cover" />
                <div className="p-4 space-y-2">
                  <div className="flex gap-3 text-white">
                    <Instagram size={20} />
                    <Send size={20} />
                  </div>
                  <p className="text-sm text-slate-300 line-clamp-3">{caption || 'Sua legenda aparecerá aqui...'}</p>
                </div>
              </div>
            ) : (
              <div className="aspect-square bg-slate-950 rounded-xl border-2 border-dashed border-slate-800 flex flex-col items-center justify-center text-slate-600 gap-2">
                <ImageIcon size={48} />
                <p className="text-xs">Insira uma URL de imagem</p>
              </div>
            )}
          </div>

          <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-white font-bold flex items-center gap-2">
              <AlertCircle size={18} className="text-yellow-500" /> Status da API
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Publicação Direta:</span>
                <span className="text-green-400 font-medium">Habilitado</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Insights:</span>
                <span className="text-green-400 font-medium">Habilitado</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Cota Diária:</span>
                <span className="text-slate-300">25 posts</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstagramPage;
