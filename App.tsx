import React, { useState, Suspense } from 'react';
import Scene from './components/Scene';
import UI from './components/UI';
import { TreeMode } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<TreeMode>(TreeMode.CHAOS);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Suspense fallback={
            <div className="flex items-center justify-center w-full h-full text-[#D4AF37] font-cinzel text-xl tracking-widest animate-pulse">
                Preparing Luxury...
            </div>
        }>
            <Scene mode={mode} />
        </Suspense>
      </div>

      {/* UI Overlay */}
      <UI mode={mode} setMode={setMode} />
      
      {/* Noise Overlay for Film Grain Texture */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-20 mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
    </div>
  );
};

export default App;