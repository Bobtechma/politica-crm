import { useState } from 'react';
import { 
  User, Award, FileText, Image, Video, Share2, 
  MessageCircle, BookOpen
} from 'lucide-react';

interface TalkingPoint {
  id: string;
  topic: string;
  message: string;
  category: 'Saúde' | 'Segurança' | 'Educação' | 'Economia';
}

export function CandidatoPage() {
  const [activeTab, setActiveTab] = useState<'profile' | 'talking-points' | 'media'>('profile');

  const talkingPoints: TalkingPoint[] = [
    { 
      id: '1', 
      topic: 'Fim das filas no SUS', 
      message: 'Implementação do Corujão da Saúde e telemedicina em 100% dos postos de saúde.',
      category: 'Saúde' 
    },
    { 
      id: '2', 
      topic: 'Tolerância Zero', 
      message: 'Ampliação do monitoramento inteligente e valorização salarial imediata dos policiais.',
      category: 'Segurança' 
    },
    { 
      id: '3', 
      topic: 'Educação do Amanhã', 
      message: 'Escolas de tempo integral com foco em programação e tecnologia desde o nível fundamental.',
      category: 'Educação' 
    },
    { 
      id: '4', 
      topic: 'Mais Empregos', 
      message: 'Redução drástica do ISS para empresas que contratarem jovens no primeiro emprego.',
      category: 'Economia' 
    },
  ];

  const mediaItems = [
    { name: 'Fotos Oficiais 2024', type: 'image', url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&auto=format&fit=crop&q=60' },
    { name: 'Vídeo Manifesto', type: 'video', url: '#' },
    { name: 'Jingle Oficial', type: 'audio', url: '#' },
    { name: 'Manual da Marca', type: 'pdf', url: '#' },
  ];

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Saúde': return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'Segurança': return 'bg-red-50 text-red-600 border-red-200';
      case 'Educação': return 'bg-green-50 text-green-600 border-green-200';
      case 'Economia': return 'bg-amber-50 text-amber-600 border-amber-200';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <div className="flex flex-col md:flex-row gap-8 items-center">
          <div className="relative group">
            <div className="w-48 h-48 rounded-2xl overflow-hidden border-4 border-[#0056A3]/20">
              <img 
                src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&auto=format&fit=crop&q=80" 
                alt="Candidato"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-[#0056A3] rounded-xl flex items-center justify-center text-white shadow-lg">
              <Award size={24} />
            </div>
          </div>

          <div className="flex-1 space-y-4 text-center md:text-left">
            <div>
              <span className="px-3 py-1 bg-[#0056A3]/10 text-[#0056A3] text-xs font-semibold border border-[#0056A3]/20 rounded-full">
                Prefeito 2026
              </span>
              <h1 className="text-4xl font-bold text-[#002B5C] mt-4">
                Dr. Adriano <span className="text-[#0056A3]">Silva</span>
              </h1>
            </div>
            <p className="text-slate-500 text-lg max-w-2xl">
              "Minha missão é transformar nossa cidade com tecnologia, 
              eficiência e acima de tudo, respeito ao cidadão."
            </p>
            <div className="flex flex-wrap gap-3 pt-2 justify-center md:justify-start">
              <button className="flex items-center gap-2 px-5 py-2.5 bg-[#0056A3] text-white rounded-xl font-semibold hover:bg-[#002B5C] transition-colors">
                <MessageCircle size={18} />
                WhatsApp
              </button>
              <button className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-[#002B5C] rounded-xl font-semibold hover:bg-slate-200 transition-colors border border-slate-200">
                <Share2 size={18} />
                Compartilhar
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit">
        {[
          { id: 'profile', icon: User, label: 'Perfil' },
          { id: 'talking-points', icon: MessageCircle, label: 'Propostas' },
          { id: 'media', icon: Image, label: 'Mídia' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              activeTab === tab.id 
                ? 'bg-[#0056A3] text-white shadow-md' 
                : 'text-slate-600 hover:text-[#0056A3] hover:bg-white'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-[#002B5C] flex items-center gap-2">
                <BookOpen className="text-[#0056A3]" />
                Biografia
              </h3>
              <p className="text-slate-600 leading-relaxed">
                Dr. Adriano Silva é médico com mais de 20 anos de experiência na rede pública. 
                Pós-graduado em Gestão Hospitalar, dedicou os últimos anos à modernização de sistemas 
                de atendimento emergencial.
              </p>
              <div className="pt-4 grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-medium text-slate-500 mb-1">Idade</p>
                  <p className="text-lg font-bold text-[#002B5C]">48 Anos</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-medium text-slate-500 mb-1">Formação</p>
                  <p className="text-lg font-bold text-[#002B5C]">Medicina</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#0056A3]/5 border border-[#0056A3]/20 space-y-4">
              <h3 className="text-lg font-bold text-[#002B5C]">Valores</h3>
              <ul className="space-y-3">
                {[
                  'Transparência em Gastos Públicos',
                  'Modernização de Serviços',
                  'Valorização do Empreendedor',
                  'Saúde Humanizada'
                ].map((v, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-700 font-medium">
                    <span className="w-2 h-2 rounded-full bg-[#0056A3]" />
                    {v}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'talking-points' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {talkingPoints.map((tp) => (
              <div key={tp.id} className="p-5 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-[#0056A3]/30 transition-colors">
                <div className="flex justify-between items-start mb-3">
                  <span className={`px-2 py-1 text-xs font-medium rounded border ${getCategoryColor(tp.category)}`}>
                    {tp.category}
                  </span>
                  <button className="p-1.5 text-slate-400 hover:text-[#0056A3] transition-colors">
                    <Share2 size={14} />
                  </button>
                </div>
                <h4 className="text-base font-semibold text-[#002B5C] mb-2">{tp.topic}</h4>
                <p className="text-sm text-slate-500">{tp.message}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'media' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {mediaItems.map((item, i) => (
              <div key={i} className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-[#0056A3]/30 transition-colors">
                <div className="aspect-square rounded-lg bg-slate-100 mb-3 overflow-hidden relative">
                  {item.type === 'image' ? (
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      {item.type === 'video' ? <Video size={32} /> : item.type === 'audio' ? <MessageCircle size={32} /> : <FileText size={32} />}
                    </div>
                  )}
                </div>
                <p className="text-sm font-medium text-[#002B5C] text-center">{item.name}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}