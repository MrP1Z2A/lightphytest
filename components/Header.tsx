
import React from 'react';
import { SimulationMode } from '../types';

interface HeaderProps {
  mode: SimulationMode;
  onModeChange: (mode: SimulationMode) => void;
}

export const Header: React.FC<HeaderProps> = ({ mode, onModeChange }) => {
  return (
    <header className="h-14 md:h-16 border-b border-slate-800 px-4 md:px-6 flex items-center justify-between bg-slate-950 flex-shrink-0">
      <div className="flex items-center space-x-2 md:space-x-3">
        {/* Custom IED Lab Logo (3x3 grid pattern) */}
        <div className="w-6 h-6 md:w-8 md:h-8 bg-slate-950 rounded overflow-hidden grid grid-cols-3 grid-rows-3 border border-slate-800 shadow-[0_0_10px_rgba(255,255,255,0.1)]">
          <div className="bg-white"></div>
          <div className="bg-slate-950"></div>
          <div className="bg-white"></div>
          <div className="bg-slate-950"></div>
          <div className="bg-white"></div>
          <div className="bg-slate-950"></div>
          <div className="bg-white"></div>
          <div className="bg-slate-950"></div>
          <div className="bg-white"></div>
        </div>
        <div className="leading-tight">
          <h1 className="text-sm md:text-lg font-bold tracking-tight">IED Lab</h1>
          <p className="hidden xs:block text-[8px] md:text-[10px] uppercase tracking-widest text-slate-500">Physics Lab</p>
        </div>
      </div>
      
      <div className="flex items-center bg-slate-900 rounded-lg p-0.5 md:p-1 border border-slate-800">
        <button 
          onClick={() => onModeChange(SimulationMode.REFLECTION)}
          className={`px-3 md:px-4 py-1 md:py-1.5 text-[10px] md:text-xs font-bold rounded transition-all ${mode === SimulationMode.REFLECTION ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
        >
          Reflection
        </button>
        <button 
          onClick={() => onModeChange(SimulationMode.REFRACTION)}
          className={`px-3 md:px-4 py-1 md:py-1.5 text-[10px] md:text-xs font-bold rounded transition-all ${mode === SimulationMode.REFRACTION ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
        >
          Refraction
        </button>
      </div>
    </header>
  );
};
