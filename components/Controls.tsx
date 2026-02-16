
import React from 'react';
import { SimulationState, SurfaceType, SimulationMode, MATERIALS } from '../types';

interface ControlsProps {
  state: SimulationState;
  onUpdate: (updates: Partial<SimulationState>) => void;
}

export const Controls: React.FC<ControlsProps> = ({ state, onUpdate }) => {
  const isRefraction = state.mode === SimulationMode.REFRACTION;

  const snapAngle = (deg: number) => {
    onUpdate({ angle: deg });
  };

  return (
    <div className="space-y-4 md:space-y-6 pb-6 select-none">
      {/* Laser Control Group */}
      <section className="bg-slate-900/50 p-3 md:p-4 rounded-xl border border-slate-800 space-y-3">
        <div className="flex justify-between items-center">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Laser Direction</label>
          <span className="text-emerald-400 font-mono text-lg font-bold bg-emerald-500/10 px-2 rounded border border-emerald-500/20">{state.angle.toFixed(0)}°</span>
        </div>
        
        <input 
          type="range" min="0" max="360" step="1"
          value={state.angle}
          onChange={(e) => onUpdate({ angle: parseFloat(e.target.value) })}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
        />

        <div className="grid grid-cols-4 gap-1">
          {[0, 45, 135, 180].map(deg => (
            <button 
              key={deg} 
              onClick={() => snapAngle(deg)}
              className="py-1 text-[9px] bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold rounded border border-slate-700 transition-colors"
            >
              {deg}°
            </button>
          ))}
        </div>
      </section>

      {/* Mode Specific Settings */}
      {isRefraction ? (
        <section className="space-y-3">
          <div className="space-y-2 bg-slate-900/50 p-3 md:p-4 rounded-xl border border-slate-800">
            <h4 className="text-[9px] font-bold text-slate-500 uppercase mb-1">Medium 1 (Top)</h4>
            <div className="flex gap-1.5 mb-2 flex-wrap">
              {Object.entries(MATERIALS).map(([key, mat]) => (
                <button 
                  key={key} 
                  onClick={() => onUpdate({ n1: mat.n })}
                  className={`px-1.5 py-0.5 text-[8px] rounded font-bold transition-all border ${state.n1 === mat.n ? 'bg-sky-500 text-white border-sky-400' : 'bg-slate-800 text-slate-500 border-slate-700'}`}
                >
                  {mat.name}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-slate-400">n₁</span>
              <span className="text-sky-400 font-mono">{state.n1.toFixed(2)}</span>
            </div>
            <input 
              type="range" min="1.0" max="2.5" step="0.01"
              value={state.n1}
              onChange={(e) => onUpdate({ n1: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
            />
          </div>

          <div className="space-y-2 bg-slate-900/50 p-3 md:p-4 rounded-xl border border-slate-800">
            <h4 className="text-[9px] font-bold text-slate-500 uppercase mb-1">Medium 2 (Bottom)</h4>
            <div className="flex gap-1.5 mb-2 flex-wrap">
              {Object.entries(MATERIALS).map(([key, mat]) => (
                <button 
                  key={key} 
                  onClick={() => onUpdate({ n2: mat.n })}
                  className={`px-1.5 py-0.5 text-[8px] rounded font-bold transition-all border ${state.n2 === mat.n ? 'bg-amber-500 text-white border-amber-400' : 'bg-slate-800 text-slate-500 border-slate-700'}`}
                >
                  {mat.name}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-slate-400">n₂</span>
              <span className="text-amber-400 font-mono">{state.n2.toFixed(2)}</span>
            </div>
            <input 
              type="range" min="1.0" max="2.5" step="0.01"
              value={state.n2}
              onChange={(e) => onUpdate({ n2: parseFloat(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>
        </section>
      ) : (
        <section className="bg-slate-900/50 p-3 md:p-4 rounded-xl border border-slate-800">
          <label className="text-[9px] font-bold text-slate-500 uppercase mb-2 block">Surface Type</label>
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => onUpdate({ surfaceType: SurfaceType.SMOOTH })}
              className={`py-2 rounded-lg border text-[10px] font-bold transition-all flex flex-col items-center gap-0.5 ${state.surfaceType === SurfaceType.SMOOTH ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg>
              SPECULAR
            </button>
            <button 
              onClick={() => onUpdate({ surfaceType: SurfaceType.ROUGH })}
              className={`py-2 rounded-lg border text-[10px] font-bold transition-all flex flex-col items-center gap-0.5 ${state.surfaceType === SurfaceType.ROUGH ? 'bg-amber-500/20 border-amber-500 text-amber-400' : 'bg-slate-800 border-slate-700 text-slate-500'}`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 12l8-8 8 8M4 12h16" /></svg>
              DIFFUSE
            </button>
          </div>
        </section>
      )}

      {/* Visual Toggles */}
      <section className="bg-slate-900/50 p-3 md:p-4 rounded-xl border border-slate-800">
        <label className="text-[9px] font-bold text-slate-500 uppercase mb-2 block">Visual Aids</label>
        <div className="grid grid-cols-2 gap-2">
          <button 
            onClick={() => onUpdate({ showNormal: !state.showNormal })}
            className={`flex items-center justify-between p-2 rounded-lg border transition-all ${state.showNormal ? 'bg-slate-800 border-slate-600' : 'bg-slate-950 border-slate-900'}`}
          >
            <span className="text-[10px] font-semibold text-slate-300">Normal</span>
            <div className={`w-8 h-4 rounded-full relative transition-colors ${state.showNormal ? 'bg-emerald-500' : 'bg-slate-700'}`}>
              <div className={`absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full transition-transform ${state.showNormal ? 'translate-x-4' : ''}`} />
            </div>
          </button>
          <button 
            onClick={() => onUpdate({ showProtractor: !state.showProtractor })}
            className={`flex items-center justify-between p-2 rounded-lg border transition-all ${state.showProtractor ? 'bg-slate-800 border-slate-600' : 'bg-slate-950 border-slate-900'}`}
          >
            <span className="text-[10px] font-semibold text-slate-300">Scale</span>
            <div className={`w-8 h-4 rounded-full relative transition-colors ${state.showProtractor ? 'bg-emerald-500' : 'bg-slate-700'}`}>
              <div className={`absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full transition-transform ${state.showProtractor ? 'translate-x-4' : ''}`} />
            </div>
          </button>
        </div>
      </section>

      {/* Reset Button */}
      <button 
        onClick={() => onUpdate({ angle: 45, n1: 1.0, n2: 1.5, surfaceType: SurfaceType.SMOOTH })}
        className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[10px] font-bold rounded-lg border border-red-500/30 transition-all uppercase tracking-widest"
      >
        Reset
      </button>
    </div>
  );
};
