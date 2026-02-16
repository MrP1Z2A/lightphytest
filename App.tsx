
import React, { useState, useCallback } from 'react';
import { SimulationCanvas } from './components/SimulationCanvas';
import { Controls } from './components/Controls';
import { Header } from './components/Header';
import { SurfaceType, SimulationState, SimulationMode } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<SimulationState>({
    mode: SimulationMode.REFLECTION,
    angle: 45,
    showNormal: true,
    showProtractor: false,
    surfaceType: SurfaceType.SMOOTH,
    laserPower: 0.9,
    n1: 1.0, 
    n2: 1.5, 
  });

  const updateState = useCallback((updates: Partial<SimulationState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  return (
    <div className="flex flex-col h-screen w-full bg-[#0a0f1d] text-slate-100 overflow-hidden font-sans">
      <Header mode={state.mode} onModeChange={(mode) => updateState({ mode })} />
      
      <main className="flex-1 relative flex flex-col md:flex-row min-h-0 overflow-hidden">
        {/* Simulation Area - Set to 3 parts of the flex container */}
        <div className="flex-[3] relative bg-[#0f172a] overflow-hidden border-b md:border-b-0 md:border-r border-slate-800 shadow-inner">
          <SimulationCanvas state={state} onAngleChange={(a) => updateState({ angle: a })} />
          
          {/* Legend / Stats HUD - Compact Size Optimized for Mobile and Desktop */}
          <div className="absolute top-0 left-0 right-0 md:top-3 md:left-3 md:right-auto p-1.5 md:p-3 bg-[#0a0f1d]/85 md:bg-[#0a0f1d]/90 backdrop-blur-xl md:rounded-xl border-b md:border border-slate-700/30 md:border-slate-700/50 pointer-events-none shadow-xl z-20 transition-all">
            <h3 className="hidden md:block text-[8px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2 border-b border-slate-800 pb-1.5">Analysis</h3>
            
            <div className="flex flex-row md:flex-col items-center justify-around md:justify-start gap-3 md:gap-1.5">
              <div className="flex items-center gap-1.5 md:gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400 shadow-[0_0_6px_rgba(248,113,113,0.4)]"></div>
                <span className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase">Inc.</span>
                <span className="text-red-400 font-mono text-[9px] md:text-[11px] font-bold">{state.angle.toFixed(0)}°</span>
              </div>
              
              <div className="flex items-center gap-1.5 md:gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${state.mode === SimulationMode.REFLECTION ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.4)]' : 'bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.4)]'}`}></div>
                <span className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase">{state.mode === SimulationMode.REFLECTION ? 'Refl.' : 'Refr.'}</span>
                <span className={`font-mono text-[9px] md:text-[11px] font-bold ${state.mode === SimulationMode.REFLECTION ? 'text-emerald-400' : 'text-sky-400'}`}>
                   {state.mode === SimulationMode.REFLECTION ? `${state.angle.toFixed(0)}°` : 'Live'}
                </span>
              </div>

              {state.mode === SimulationMode.REFRACTION && (
                <div className="flex items-center gap-1.5 md:gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-500"></div>
                  <span className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase">n₁/n₂</span>
                  <span className="text-slate-300 font-mono text-[9px] md:text-[11px] font-bold">{state.n1.toFixed(1)}/{state.n2.toFixed(1)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Interaction Prompt */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-slate-900/60 rounded-full border border-slate-700/50 text-[8px] md:text-[9px] uppercase font-bold tracking-widest text-slate-400 animate-pulse pointer-events-none">
            Rotate Handle
          </div>
        </div>

        {/* Control Sidebar - Set to 1 part of the flex container (1:3 ratio with simulator) */}
        <div className="flex-1 p-4 md:p-6 bg-[#0a0f1d] overflow-y-auto custom-scrollbar shadow-2xl z-30">
          <Controls state={state} onUpdate={updateState} />
        </div>
      </main>
      
      <footer className="h-10 px-6 bg-[#0a0f1d] border-t border-slate-800 flex items-center justify-between text-[9px] text-slate-600 uppercase tracking-[0.2em] font-black z-40">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          LAB READY
        </div>
        <div className="hidden sm:block">© 2026 IED LAB SIMULATOR</div>
      </footer>
    </div>
  );
};

export default App;
