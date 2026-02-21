
import React, { useState, useEffect } from 'react';
import { NARRATIVE_SCENES, COLORS } from '../constants';

interface NarrativeOverlayProps {
  onComplete: () => void;
}

const NarrativeOverlay: React.FC<NarrativeOverlayProps> = ({ onComplete }) => {
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let startTime = Date.now();
    let currentScene = NARRATIVE_SCENES[currentSceneIdx];
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const sceneProgress = (elapsed / currentScene.duration) * 100;
      
      if (elapsed >= currentScene.duration) {
        if (currentSceneIdx < NARRATIVE_SCENES.length - 1) {
          setCurrentSceneIdx(prev => prev + 1);
          setProgress(0);
          startTime = Date.now();
        } else {
          setIsVisible(false);
          setTimeout(onComplete, 1000);
          clearInterval(interval);
        }
      } else {
        setProgress(sceneProgress);
      }
    }, 16);

    return () => clearInterval(interval);
  }, [currentSceneIdx, onComplete]);

  if (!isVisible) return null;

  const scene = NARRATIVE_SCENES[currentSceneIdx];

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-8 bg-black/60 backdrop-blur-sm transition-opacity duration-1000">
      <div className="max-w-xl text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <h1 
          className="text-4xl md:text-6xl font-extralight tracking-[0.6em] uppercase gold-glow"
          style={{ color: COLORS.GOLD }}
        >
          {scene.title}
        </h1>
        <p className="text-lg md:text-xl font-light leading-relaxed text-white/80 max-w-lg mx-auto">
          {scene.description}
        </p>
      </div>

      <div className="fixed bottom-0 left-0 w-full h-1 bg-white/10">
        <div 
          className="h-full transition-all duration-100 ease-linear"
          style={{ 
            width: `${progress}%`,
            backgroundColor: COLORS.GOLD,
            boxShadow: `0 0 10px ${COLORS.GOLD}`
          }}
        />
      </div>

      <button 
        onClick={() => { setIsVisible(false); onComplete(); }}
        className="fixed top-8 right-8 text-[10px] uppercase tracking-[0.3em] text-white/40 hover:text-white transition-colors"
      >
        Saltar Experiencia
      </button>
    </div>
  );
};

export default NarrativeOverlay;
