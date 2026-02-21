
import React, { useState, useRef, useEffect } from 'react';
import { COLORS } from '../constants';
import { GeminiService } from '../services/geminiService';
import { ChatMessage } from '../types';
import { audioService } from '../services/audioService';

const AIAssistant: React.FC = () => {
  const gemini = new GeminiService();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: "Interfaz activa. Pregúntame sobre la evolución de Clínica Miró o usa nuestra búsqueda predictiva." }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);
    audioService.playClick();

    try {
      const response = await gemini.chat(userMsg, useSearch);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: response.text, 
        grounding: response.grounding,
        type: useSearch ? 'search' : 'text'
      }]);
      
      const buffer = await gemini.speak(response.text.slice(0, 100));
      const source = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000}).createBufferSource();
      source.buffer = buffer;
      source.connect(new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000}).destination);
      source.start();

    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto p-4 md:p-6 pb-24 lg:pb-6">
      <div className="flex-1 overflow-y-auto space-y-6 px-2 py-4 scroll-smooth hide-scrollbar" ref={scrollRef}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`max-w-[85%] px-5 py-4 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-white/10 text-white font-light rounded-tr-none' 
                  : 'bg-[#C9A86C]/5 text-[#C9A86C] font-normal border border-[#C9A86C]/10 rounded-tl-none'
              }`}>
              {msg.content}
              {msg.grounding && (
                <div className="mt-4 pt-4 border-t border-[#C9A86C]/10 space-y-2">
                  <p className="text-[9px] uppercase tracking-widest opacity-40">Fuentes Verificadas:</p>
                  {msg.grounding.map((chunk: any, idx: number) => (
                    <a key={idx} href={chunk.web?.uri} target="_blank" className="block text-[10px] underline opacity-60 truncate">
                      {chunk.web?.title || chunk.web?.uri}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
           <div className="flex justify-start">
             <div className="bg-[#C9A86C]/5 px-5 py-3 rounded-2xl animate-pulse text-[#C9A86C] text-[10px] tracking-[0.2em] uppercase">Calculando...</div>
           </div>
        )}
      </div>

      <div className="mt-4 space-y-4">
        <div className="flex justify-center space-x-4">
          <button 
            onClick={() => setUseSearch(!useSearch)}
            className={`text-[9px] tracking-widest px-4 py-1.5 rounded-full border transition-all ${useSearch ? 'bg-[#C9A86C] text-[#050508] border-[#C9A86C]' : 'border-white/10 text-white/30'}`}
          >
            {useSearch ? 'BÚSQUEDA ACTIVA' : 'MOTOR LOCAL'}
          </button>
        </div>
        <div className="relative group">
          <div className="absolute inset-0 bg-[#C9A86C]/5 blur-2xl group-focus-within:bg-[#C9A86C]/10 transition-all" />
          <div className="relative flex items-center bg-black/40 border border-white/10 rounded-full px-6 py-2 focus-within:border-[#C9A86C]/40 transition-all">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Pregunta a HUMANA..."
              className="flex-1 bg-transparent border-none outline-none text-white font-light text-sm placeholder:text-white/10 py-4"
            />
            <button 
              onClick={handleSend}
              className="ml-2 w-10 h-10 flex items-center justify-center rounded-full bg-[#C9A86C] text-[#050508]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-4 h-4 stroke-[3px]">
                <path d="M5 12h14m-7-7 7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
