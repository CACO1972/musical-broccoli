
import React, { useState, useEffect } from 'react';
import ThreeBackground from './components/ThreeBackground';
import Teaser from './components/Teaser';
import NarrativeOverlay from './components/NarrativeOverlay';
import AIAssistant from './components/AIAssistant';
import LiveOrb from './components/LiveOrb';
import SmartAgenda from './components/SmartAgenda';
import { COLORS } from './constants';
import { AppMode } from './types';
import { audioService } from './services/audioService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<'IDLE' | 'TEASER' | 'NARRATIVE' | 'MAIN'>('IDLE');
  const [mode, setMode] = useState<AppMode>('CHAT');
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    if (appState === 'MAIN') audioService.startAmbient();
  }, [appState]);

  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      }
    };
    checkKey();
  }, []);

  const handleStart = () => {
    setAppState('TEASER');
  };

  const handleTeaserComplete = () => {
    setAppState('MAIN'); // Saltamos narrativa directa por ahora para fluidez tras teaser
  };

  const handleOpenKeySelection = async () => {
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const switchMode = (newMode: AppMode) => {
    audioService.playClick();
    audioService.playTransition();
    setMode(newMode);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#000000] text-white">
      <ThreeBackground />
      <div className="fixed inset-0 pointer-events-none z-1 bg-radial-vignette" 
        style={{ background: 'radial-gradient(circle, transparent 30%, rgba(0,0,0,1) 100%)' }} 
      />

      {appState === 'IDLE' && (
        <div className="relative z-10 flex flex-col items-center justify-center h-full px-8 text-center animate-in fade-in duration-1000">
          <div className="space-y-4 mb-16">
            <h1 className="text-5xl md:text-7xl font-extralight tracking-[0.8em] gold-glow uppercase" style={{ color: COLORS.GOLD }}>
              HUMANA
            </h1>
            <p className="text-[10px] tracking-[0.4em] uppercase text-white/20">La Nueva Era de Clínica Miró</p>
          </div>
          <button 
            onClick={handleStart}
            className="group relative px-16 py-6 border border-[#C9A86C]/30 text-[#C9A86C] overflow-hidden transition-all duration-700 hover:border-[#C9A86C]"
          >
            <div className="absolute inset-0 bg-[#C9A86C] translate-y-full group-hover:translate-y-0 transition-transform duration-700" />
            <span className="relative z-10 tracking-[0.6em] text-[10px] uppercase font-bold">Descubrir</span>
          </button>
        </div>
      )}

      {appState === 'TEASER' && (
        <Teaser onComplete={handleTeaserComplete} />
      )}

      {appState === 'NARRATIVE' && (
        <NarrativeOverlay onComplete={() => setAppState('MAIN')} />
      )}

      {appState === 'MAIN' && (
        <div className="relative z-10 h-full flex flex-col animate-in fade-in duration-1000">
          <header className="p-6 md:p-10 flex justify-between items-center shrink-0">
            <div className="flex flex-col">
              <span className="text-2xl font-light tracking-[0.4em]" style={{ color: COLORS.GOLD }}>HUMANA</span>
              <span className="text-[9px] tracking-[0.3em] text-white/20 uppercase">Inteligencia Empática</span>
            </div>
            <nav className="hidden lg:flex space-x-12">
              <button onClick={() => switchMode('CHAT')} className={`text-[10px] tracking-[0.4em] uppercase transition-all ${mode === 'CHAT' ? 'text-[#C9A86C]' : 'text-white/30 hover:text-white/60'}`}>CHAT</button>
              <button onClick={() => switchMode('GENERATE')} className={`text-[10px] tracking-[0.4em] uppercase transition-all ${mode === 'GENERATE' ? 'text-[#C9A86C]' : 'text-white/30 hover:text-white/60'}`}>GENERAR</button>
              <button onClick={() => switchMode('ANALYZE')} className={`text-[10px] tracking-[0.4em] uppercase transition-all ${mode === 'ANALYZE' ? 'text-[#C9A86C]' : 'text-white/30 hover:text-white/60'}`}>ANALIZAR</button>
              <button onClick={() => switchMode('LIVE')} className={`text-[10px] tracking-[0.4em] uppercase transition-all ${mode === 'LIVE' ? 'text-[#C9A86C]' : 'text-white/30 hover:text-white/60'}`}>EN VIVO</button>
            </nav>
            <div className="flex items-center space-x-4">
              {!hasKey && (
                <button 
                  onClick={handleOpenKeySelection}
                  className="text-[8px] tracking-[0.2em] uppercase border border-[#C9A86C]/30 px-3 py-1 text-[#C9A86C] hover:bg-[#C9A86C]/10 transition-colors"
                >
                  Clave API
                </button>
              )}
              <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-[#C9A86C] animate-pulse" />
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-hidden relative">
            <div className="h-full max-w-5xl mx-auto">
              {mode === 'CHAT' && <AIAssistant />}
              {mode === 'LIVE' && <LiveOrb />}
              {mode === 'GENERATE' && (
                <div className="h-full p-8 flex flex-col items-center justify-center text-center space-y-6">
                  <h2 className="text-2xl font-extralight tracking-[0.3em] text-[#C9A86C]">VISUALIZADOR</h2>
                  <p className="text-white/40 font-light max-w-md">Proyecta el futuro de tu bienestar dental.</p>
                </div>
              )}
              {mode === 'ANALYZE' && <SmartAgenda />}
            </div>
          </main>

          <footer className="p-6 shrink-0 flex justify-between items-center text-[9px] tracking-[0.4em] text-white/10 uppercase">
            <span>© 2025 HUMANA.AI</span>
            <div className="flex space-x-6">
              <span>Status: Online</span>
            </div>
          </footer>
        </div>
      )}
    </div>
  );
};

export default App;
