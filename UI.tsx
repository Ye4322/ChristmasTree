import React from 'react';
import { TreeMode } from '../types';

interface UIProps {
  mode: TreeMode;
  setMode: (mode: TreeMode) => void;
}

const UI: React.FC<UIProps> = ({ mode, setMode }) => {
  const toggleMode = () => {
    setMode(mode === TreeMode.CHAOS ? TreeMode.FORMED : TreeMode.CHAOS);
  };

  const isFormed = mode === TreeMode.FORMED;

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-8 z-10">
      
      {/* Top Header - Animated Merry Christmas */}
      <div className={`
          flex flex-col items-center justify-center pt-16
          transition-all duration-[2500ms] ease-out
          ${isFormed ? 'opacity-100 translate-y-0 blur-none' : 'opacity-0 -translate-y-16 blur-md'}
      `}>
        <h1 className="text-5xl md:text-7xl text-[#D4AF37] font-cinzel font-bold tracking-[0.2em] uppercase text-center drop-shadow-[0_0_15px_rgba(212,175,55,0.3)]">
          Merry Christmas
        </h1>
        {/* Decorative underline fading in/out */}
        <div className={`
            mt-6 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent
            transition-all duration-[3000ms] ease-in-out delay-500
            ${isFormed ? 'w-1/3 opacity-80' : 'w-0 opacity-0'}
        `} />
      </div>

      {/* Controls */}
      <div className="mb-12 text-center pointer-events-auto">
        <button
          onClick={toggleMode}
          className={`
            group relative px-12 py-4 bg-black/40 backdrop-blur-md 
            border-2 border-[#D4AF37] text-[#D4AF37] 
            font-cinzel text-lg tracking-[0.2em] uppercase transition-all duration-500
            hover:bg-[#D4AF37] hover:text-black hover:shadow-[0_0_30px_rgba(212,175,55,0.6)]
          `}
        >
          <span className="absolute inset-0 w-full h-full border border-[#D4AF37] blur-[2px] opacity-50 group-hover:opacity-100 transition-opacity"></span>
          {mode === TreeMode.CHAOS ? 'Assemble Greatness' : 'Unleash Chaos'}
        </button>
        
        <p className="mt-4 text-[#888] font-luxury text-sm italic transition-opacity duration-1000">
          {mode === TreeMode.CHAOS ? 'Status: Scattered Potential' : 'Status: Magnificent Form'}
        </p>
      </div>

      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-32 h-32 border-l-4 border-t-4 border-[#D4AF37]/30 rounded-tl-3xl m-4 pointer-events-none" />
      <div className="absolute top-0 right-0 w-32 h-32 border-r-4 border-t-4 border-[#D4AF37]/30 rounded-tr-3xl m-4 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 border-l-4 border-b-4 border-[#D4AF37]/30 rounded-bl-3xl m-4 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-32 h-32 border-r-4 border-b-4 border-[#D4AF37]/30 rounded-br-3xl m-4 pointer-events-none" />
    </div>
  );
};

export default UI;