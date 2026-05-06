import { useState } from 'react';
import { 
  Calendar, MessageSquare, Instagram, Twitter, Facebook, 
  Send, Clock, Sparkles, Image as ImageIcon, Video, 
  MoreVertical, CheckCircle2, AlertCircle, TrendingUp,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface ScheduledPost {
  id: string;
  platform: 'Instagram' | 'Facebook' | 'Twitter/X';
  text: string;
  time: string;
  status: 'Postado' | 'Agendado';
}

export function ComunicacaoPage() {
  const [postText, setPostText] = useState('');
  const [scheduledPosts] = useState<ScheduledPost[]>([
    { id: '1', platform: 'Instagram', text: 'Bom dia cidade! Hoje estarei na feira central...', time: 'Hoje, 09:00', status: 'Postado' },
    { id: '2', platform: 'Facebook', text: 'Confira nossas propostas para a saúde no bairro...', time: 'Hoje, 14:30', status: 'Agendado' },
    { id: '3', platform: 'Twitter/X', text: 'Reunião produtiva com representantes do comércio local.', time: 'Amanhã, 10:00', status: 'Agendado' },
  ]);
  const [publishing, setPublishing] = useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<string>>(new Set(['Instagram', 'Facebook', 'Twitter/X']));

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms(prev => {
      const newSet = new Set(prev);
      if (newSet.has(platform)) {
        newSet.delete(platform);
      } else {
        newSet.add(platform);
      }
      return newSet;
    });
  };

  const handlePublish = async () => {
    if (!postText.trim()) return;
    setPublishing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setPostText('');
    setPublishing(false);
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'Instagram': return 'bg-pink-50 text-pink-600 border-pink-200';
      case 'Facebook': return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'Twitter/X': return 'bg-slate-100 text-slate-700 border-slate-300';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Postado': return 'text-green-600 bg-green-50 border-green-200';
      case 'Agendado': return 'text-[#0056A3] bg-[#0056A3]/10 border-[#0056A3]/20';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-1 bg-[#0056A3] rounded-full" />
            <span className="text-xs font-bold text-[#0056A3] uppercase tracking-widest">Presença Digital</span>
          </div>
          <h1 className="text-4xl font-black text-[#002B5C] tracking-tight">Central de Comunicação</h1>
          <p className="text-slate-500 mt-2 font-medium">Gestão de Narrativa de Campanha</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center">
                  <Sparkles className="text-[#0056A3]" size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#002B5C]">Nova Publicação</h3>
                  <p className="text-xs text-slate-500 font-medium">Draft de mensagem</p>
                </div>
              </div>
              <div className="flex gap-2">
                {[
                  { id: 'Instagram', icon: Instagram, color: 'text-pink-600', activeColor: 'bg-pink-50 text-pink-600 border-pink-200' },
                  { id: 'Facebook', icon: Facebook, color: 'text-blue-600', activeColor: 'bg-blue-50 text-blue-600 border-blue-200' },
                  { id: 'Twitter/X', icon: Twitter, color: 'text-slate-700', activeColor: 'bg-slate-100 text-slate-700 border-slate-300' },
                ].map((platform) => (
                  <button
                    key={platform.id}
                    onClick={() => togglePlatform(platform.id)}
                    className={`p-2.5 rounded-xl border transition-all ${selectedPlatforms.has(platform.id) ? platform.activeColor : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'}`}
                  >
                    <platform.icon size={18} />
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Mensagem</Label>
              <textarea 
                placeholder="O que vamos comunicar agora?"
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                className="w-full h-32 bg-slate-50 border border-slate-200 rounded-xl p-4 text-[#002B5C] placeholder:text-slate-400 focus:ring-2 focus:ring-[#0056A3]/20 focus:border-[#0056A3]/30 outline-none resize-none transition-all font-medium"
              />
            </div>

            <div className="flex flex-wrap gap-4 justify-between items-center pt-4 border-t border-slate-100">
              <div className="flex gap-2">
                <Button variant="outline" className="text-slate-600 hover:text-[#0056A3] hover:bg-slate-50 px-4 h-11 rounded-xl font-medium border-slate-200">
                  <ImageIcon size={16} className="mr-2" /> Imagem
                </Button>
                <Button variant="outline" className="text-slate-600 hover:text-[#0056A3] hover:bg-slate-50 px-4 h-11 rounded-xl font-medium border-slate-200">
                  <Video size={16} className="mr-2" /> Vídeo
                </Button>
                <Button variant="outline" className="text-slate-600 hover:text-[#0056A3] hover:bg-slate-50 px-4 h-11 rounded-xl font-medium border-slate-200">
                  <Calendar size={16} className="mr-2" /> Agendar
                </Button>
              </div>
              <Button 
                onClick={handlePublish}
                disabled={!postText.trim() || publishing}
                className="bg-[#0056A3] hover:bg-[#002B5C] text-white px-8 h-12 rounded-xl font-bold"
              >
                {publishing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    PUBLICANDO...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" />
                    PUBLICAR AGORA
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#0056A3]/10 text-[#0056A3] flex items-center justify-center">
                <Clock className="text-[#0056A3]" size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#002B5C]">Cronograma de Postagens</h3>
                <p className="text-xs text-slate-500 font-medium">Publicações agendadas</p>
              </div>
            </div>
            <div className="space-y-4">
              {scheduledPosts.map((post) => (
                <div key={post.id} className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 group hover:border-[#0056A3]/20 transition-all">
                  <div className={`p-3 rounded-xl border ${getPlatformColor(post.platform)}`}>
                    {post.platform === 'Instagram' ? <Instagram size={20} /> : 
                     post.platform === 'Facebook' ? <Facebook size={20} /> : 
                     <Twitter size={20} />}
                  </div>
                  <div className="flex-1">
                    <p className="text-[#002B5C] text-sm font-medium line-clamp-1">{post.text}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-[10px] text-slate-500 font-bold uppercase">{post.time}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border ${getStatusColor(post.status)}`}>
                        {post.status}
                      </span>
                    </div>
                  </div>
                  <button className="p-2 text-slate-400 hover:text-[#002B5C] transition-colors rounded-lg hover:bg-slate-100">
                    <MoreVertical size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0056A3]/5 to-purple-50 border border-[#0056A3]/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#0056A3]/20 text-[#0056A3] flex items-center justify-center">
                <MessageSquare size={20} />
              </div>
              <div>
                <h3 className="text-[#002B5C] font-bold">Sentimento Social</h3>
                <p className="text-xs text-slate-500 font-medium">Média geral</p>
              </div>
            </div>
            <div className="flex items-end gap-3 mb-6">
              <span className="text-4xl font-black text-[#002B5C]">78%</span>
              <span className="text-green-600 text-sm font-bold flex items-center mb-1">
                <TrendingUp size={14} className="mr-1" /> +12%
              </span>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Apoio', val: 78, color: 'bg-green-500' },
                { label: 'Neutro', val: 15, color: 'bg-slate-400' },
                { label: 'Oposição', val: 7, color: 'bg-rose-500' },
              ].map((s, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <span>{s.label}</span>
                    <span className="text-[#002B5C]">{s.val}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${s.color}`} style={{ width: `${s.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
            <h3 className="text-[#002B5C] font-bold mb-4 flex items-center gap-2 uppercase tracking-tight">
              <AlertCircle className="text-amber-500" size={18} />
              Menções Críticas
            </h3>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-xs">
                <p className="text-amber-800 font-medium">Discussão sobre infraestrutura no Bairro Novo...</p>
                <p className="text-amber-600 mt-1">12 novas menções nos últimos 30min</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500">
                Nenhum outro alerta crítico no momento.
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm group cursor-pointer hover:border-green-200 hover:bg-green-50/30 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <h4 className="text-[#002B5C] font-bold">Respostas Rápidas</h4>
                <p className="text-xs text-slate-500">12 sugestões de IA pendentes</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComunicacaoPage;