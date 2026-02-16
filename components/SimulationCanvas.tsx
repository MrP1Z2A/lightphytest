
import React, { useRef, useEffect, useState } from 'react';
import { SimulationState, SurfaceType, SimulationMode } from '../types';

interface SimulationCanvasProps {
  state: SimulationState;
  onAngleChange: (angle: number) => void;
}

export const SimulationCanvas: React.FC<SimulationCanvasProps> = ({ state, onAngleChange }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateSize = () => {
      if (svgRef.current) {
        setDimensions({
          width: svgRef.current.clientWidth,
          height: svgRef.current.clientHeight
        });
      }
    };
    window.addEventListener('resize', updateSize);
    updateSize();
    const timer = setTimeout(updateSize, 100);
    return () => {
      window.removeEventListener('resize', updateSize);
      clearTimeout(timer);
    };
  }, []);

  const centerX = dimensions.width / 2;
  const centerY = dimensions.height * 0.5;
  const isMobile = dimensions.width < 768;
  const rayLength = Math.min(dimensions.width * 0.44, dimensions.height * 0.38);

  const globalAngleRad = (state.angle * Math.PI) / 180;
  const laserX = centerX + Math.sin(globalAngleRad) * rayLength;
  const laserY = centerY - Math.cos(globalAngleRad) * rayLength;

  const isTopMedium = laserY < centerY;
  const nInc = isTopMedium ? state.n1 : state.n2;
  const nTrans = isTopMedium ? state.n2 : state.n1;

  const thetaIDeg = state.angle % 180;
  const localThetaIDeg = thetaIDeg > 90 ? 180 - thetaIDeg : thetaIDeg;
  const localThetaIRad = (localThetaIDeg * Math.PI) / 180;

  const sinThetaR = (nInc / nTrans) * Math.sin(localThetaIRad);
  const isTIR = state.mode === SimulationMode.REFRACTION && sinThetaR > 1.0;
  
  const reflectedAngleDeg = (360 - state.angle) % 360;
  const reflectedRad = (reflectedAngleDeg * Math.PI) / 180;

  const localThetaRRad = !isTIR ? Math.asin(sinThetaR) : 0;
  const localThetaRDeg = (localThetaRRad * 180) / Math.PI;
  const isRightSide = (state.angle > 0 && state.angle < 180);
  
  let refractedAngleDeg = 0;
  if (isTopMedium) {
    refractedAngleDeg = isRightSide ? (180 - localThetaRDeg) : (180 + localThetaRDeg);
  } else {
    refractedAngleDeg = isRightSide ? localThetaRDeg : (360 - localThetaRDeg);
  }
  const refractedRad = (refractedAngleDeg * Math.PI) / 180;

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let newAngle = (Math.atan2(x - centerX, centerY - y) * 180) / Math.PI;
    if (newAngle < 0) newAngle += 360;
    onAngleChange(newAngle);
  };

  const getMediaColor = (n: number) => {
    if (n <= 1.01) return 'transparent';
    if (n < 1.40) return 'rgba(56, 189, 248, 0.25)';
    if (n < 1.50) return 'rgba(163, 230, 53, 0.20)';
    if (n < 1.70) return 'rgba(45, 212, 191, 0.25)';
    return 'rgba(251, 191, 36, 0.20)';
  };

  const getArcPath = (startDeg: number, endDeg: number, radius: number) => {
    const startRad = (startDeg * Math.PI) / 180;
    const endRad = (endDeg * Math.PI) / 180;
    const x1 = centerX + Math.sin(startRad) * radius;
    const y1 = centerY - Math.cos(startRad) * radius;
    const x2 = centerX + Math.sin(endRad) * radius;
    const y2 = centerY - Math.cos(endRad) * radius;
    const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    const sweep = endDeg > startDeg ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} ${sweep} ${x2} ${y2}`;
  };

  const normalAngle = isTopMedium ? 0 : 180;
  const incidentArcPath = getArcPath(normalAngle, state.angle, 40);
  const reflectedArcPath = getArcPath(normalAngle, reflectedAngleDeg, 50);

  const renderDiffuseRays = (baseRad: number, color: string, opacity: number) => {
    const rays = [];
    const count = 5;
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 0.15;
      const r = baseRad + spread;
      rays.push(
        <line
          key={`diffuse-${i}`}
          x1={centerX}
          y1={centerY}
          x2={centerX + Math.sin(r) * rayLength}
          y2={centerY - Math.cos(r) * rayLength}
          stroke={color}
          strokeWidth={1}
          strokeOpacity={opacity * 0.5}
          filter="url(#glow)"
        />
      );
    }
    return rays;
  };

  return (
    <svg 
      ref={svgRef}
      className={`w-full h-full touch-none select-none transition-colors duration-500 ${isDragging ? 'cursor-grabbing' : 'cursor-crosshair'}`}
      onPointerMove={handlePointerMove}
      onPointerUp={() => setIsDragging(false)}
      onPointerLeave={() => setIsDragging(false)}
      viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
    >
      <style>
        {`
          @keyframes pulse-ring {
            0% { transform: scale(0.8); opacity: 0.5; }
            100% { transform: scale(1.5); opacity: 0; }
          }
          .laser-handle-pulse { animation: pulse-ring 2s infinite; }
        `}
      </style>
      <defs>
        <radialGradient id="laserGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="1" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </radialGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <marker id="arrowhead-inc" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#f87171" />
        </marker>
        <marker id="arrowhead-refl" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#34d399" />
        </marker>
        <marker id="arrowhead-refr" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#38bdf8" />
        </marker>
        <marker id="arrowhead-tir" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#fbbf24" />
        </marker>
      </defs>

      {/* Background Mediums */}
      <rect x="0" y="0" width={dimensions.width} height={centerY} fill={getMediaColor(state.n1)} className="transition-all duration-500" />
      <rect x="0" y={centerY} width={dimensions.width} height={dimensions.height - centerY} fill={getMediaColor(state.n2)} className="transition-all duration-500" />

      {state.showProtractor && (
        <g transform={`translate(${centerX}, ${centerY})`} className="opacity-30">
          <circle r={rayLength * 0.9} fill="none" stroke="#475569" strokeWidth="1" strokeDasharray="2 4" />
          {Array.from({ length: 36 }).map((_, i) => {
            const deg = i * 10;
            const rad = (deg * Math.PI) / 180;
            const isMajor = deg % 30 === 0;
            const x1 = Math.sin(rad) * (rayLength * (isMajor ? 0.85 : 0.88));
            const y1 = -Math.cos(rad) * (rayLength * (isMajor ? 0.85 : 0.88));
            const x2 = Math.sin(rad) * (rayLength * 0.94);
            const y2 = -Math.cos(rad) * (rayLength * 0.94);
            return (
              <g key={deg}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64748b" strokeWidth={isMajor ? 2 : 0.5} />
                {isMajor && (
                  <text x={Math.sin(rad) * (rayLength * 1.02)} y={-Math.cos(rad) * (rayLength * 1.02)} fill="#94a3b8" fontSize={isMobile ? "7" : "10"} textAnchor="middle" alignmentBaseline="middle">{deg}°</text>
                )}
              </g>
            );
          })}
        </g>
      )}

      {/* Angle Arcs */}
      <g className="opacity-60">
        <path d={incidentArcPath} fill="none" stroke="#f87171" strokeWidth="1.5" strokeDasharray="2 2" />
        <path d={reflectedArcPath} fill="none" stroke={state.mode === SimulationMode.REFLECTION ? "#34d399" : (isTIR ? "#fbbf24" : "#34d399")} strokeWidth="1.5" strokeDasharray="2 2" strokeOpacity={state.mode === SimulationMode.REFLECTION || isTIR ? 1 : 0.4} />
        {state.mode === SimulationMode.REFRACTION && !isTIR && (
           <path d={getArcPath(isTopMedium ? 180 : 0, refractedAngleDeg, 60)} fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="2 2" />
        )}
      </g>

      {state.showNormal && (
        <g className="opacity-40">
          <line x1={centerX} y1={0} x2={centerX} y2={dimensions.height} stroke="#64748b" strokeWidth="1" strokeDasharray="8 8" />
          <text x={centerX + 8} y={isMobile ? dimensions.height - 15 : 40} fill="#94a3b8" fontSize={isMobile ? "8" : "10"} className="italic tracking-widest uppercase font-bold">Normal Axis</text>
        </g>
      )}

      {/* Interface Line */}
      <line x1={0} y1={centerY} x2={dimensions.width} y2={centerY} stroke="#475569" strokeWidth="1.5" strokeDasharray={state.mode === SimulationMode.REFRACTION ? "5 5" : "0"} />

      {/* Incident Ray with Direction Arrow */}
      <line 
        x1={laserX} y1={laserY} 
        x2={centerX + (laserX - centerX) * 0.4} y2={centerY + (laserY - centerY) * 0.4} 
        stroke="#f87171" strokeWidth={isDragging ? 3.5 : 2.5} filter="url(#glow)" 
        markerEnd="url(#arrowhead-inc)"
      />
      <line x1={laserX} y1={laserY} x2={centerX} y2={centerY} stroke="#f87171" strokeWidth={isDragging ? 3.5 : 2.5} filter="url(#glow)" />
      
      {/* Reflected Ray Logic with Direction Arrow */}
      {state.surfaceType === SurfaceType.ROUGH ? (
        renderDiffuseRays(reflectedRad, state.mode === SimulationMode.REFLECTION ? "#34d399" : (isTIR ? "#fbbf24" : "#34d399"), 0.6)
      ) : (
        <>
          <line 
            x1={centerX} y1={centerY} 
            x2={centerX + Math.sin(reflectedRad) * rayLength * 0.6} y2={centerY - Math.cos(reflectedRad) * rayLength * 0.6} 
            stroke={state.mode === SimulationMode.REFLECTION ? "#34d399" : (isTIR ? "#fbbf24" : "#34d399")} 
            strokeWidth={isDragging ? 3.5 : 2.5} 
            strokeOpacity={state.mode === SimulationMode.REFLECTION || isTIR ? 1 : 0.4}
            filter="url(#glow)" 
            markerEnd={isTIR ? "url(#arrowhead-tir)" : "url(#arrowhead-refl)"}
          />
          <line 
            x1={centerX} y1={centerY} 
            x2={centerX + Math.sin(reflectedRad) * rayLength} y2={centerY - Math.cos(reflectedRad) * rayLength} 
            stroke={state.mode === SimulationMode.REFLECTION ? "#34d399" : (isTIR ? "#fbbf24" : "#34d399")} 
            strokeWidth={isDragging ? 3.5 : 2.5} 
            strokeOpacity={state.mode === SimulationMode.REFLECTION || isTIR ? 1 : 0.4}
            filter="url(#glow)" 
          />
        </>
      )}
      
      {/* Refracted Ray with Direction Arrow */}
      {state.mode === SimulationMode.REFRACTION && !isTIR && (
        <>
          <line 
            x1={centerX} y1={centerY} 
            x2={centerX + Math.sin(refractedRad) * rayLength * 0.6} y2={centerY - Math.cos(refractedRad) * rayLength * 0.6} 
            stroke="#38bdf8" strokeWidth={isDragging ? 3.5 : 2.5} filter="url(#glow)" 
            markerEnd="url(#arrowhead-refr)"
          />
          <line 
            x1={centerX} y1={centerY} 
            x2={centerX + Math.sin(refractedRad) * rayLength} y2={centerY - Math.cos(refractedRad) * rayLength} 
            stroke="#38bdf8" strokeWidth={isDragging ? 3.5 : 2.5} filter="url(#glow)" 
          />
        </>
      )}

      {/* Ray Name Labels */}
      <g pointerEvents="none" className="select-none">
        {/* Incident Ray Label */}
        <text 
          x={centerX + (laserX - centerX) * 0.65} 
          y={centerY + (laserY - centerY) * 0.65 - 10} 
          fill="#f87171" 
          fontSize={isMobile ? "7" : "8"} 
          fontWeight="black" 
          textAnchor="middle" 
          className="uppercase tracking-widest opacity-80"
          transform={`rotate(${(state.angle - 90)}, ${centerX + (laserX - centerX) * 0.65}, ${centerY + (laserY - centerY) * 0.65 - 10})`}
        >
          Incident Ray
        </text>

        {/* Reflected Ray Label */}
        {state.surfaceType === SurfaceType.SMOOTH && (
          <text 
            x={centerX + Math.sin(reflectedRad) * rayLength * 0.65} 
            y={centerY - Math.cos(reflectedRad) * rayLength * 0.65 - 10} 
            fill={isTIR ? "#fbbf24" : "#34d399"} 
            fontSize={isMobile ? "7" : "8"} 
            fontWeight="black" 
            textAnchor="middle" 
            className="uppercase tracking-widest opacity-80"
            transform={`rotate(${(reflectedAngleDeg - 90)}, ${centerX + Math.sin(reflectedRad) * rayLength * 0.65}, ${centerY - Math.cos(reflectedRad) * rayLength * 0.65 - 10})`}
          >
            {isTIR ? "Total Reflected Ray" : "Reflected Ray"}
          </text>
        )}

        {/* Refracted Ray Label */}
        {state.mode === SimulationMode.REFRACTION && !isTIR && (
          <text 
            x={centerX + Math.sin(refractedRad) * rayLength * 0.65} 
            y={centerY - Math.cos(refractedRad) * rayLength * 0.65 + 15} 
            fill="#38bdf8" 
            fontSize={isMobile ? "7" : "8"} 
            fontWeight="black" 
            textAnchor="middle" 
            className="uppercase tracking-widest opacity-80"
            transform={`rotate(${(refractedAngleDeg - 90)}, ${centerX + Math.sin(refractedRad) * rayLength * 0.65}, ${centerY - Math.cos(refractedRad) * rayLength * 0.65 + 15})`}
          >
            Refracted Ray
          </text>
        )}
      </g>

      {/* Angle Data Overlays with Symbols */}
      <g pointerEvents="none">
        <text x={centerX + (isRightSide ? -15 : 15)} y={centerY + (isTopMedium ? -35 : 35)} fill="#f87171" fontSize={isMobile ? "12" : "14"} fontWeight="bold" textAnchor={isRightSide ? "end" : "start"}>θi: {localThetaIDeg.toFixed(0)}°</text>
        {!isTIR && (
          <text 
            x={centerX + (isRightSide ? 15 : -15)} 
            y={centerY + (isTopMedium ? (state.mode === SimulationMode.REFLECTION ? -35 : 35) : (state.mode === SimulationMode.REFLECTION ? 35 : -35))} 
            fill={state.mode === SimulationMode.REFLECTION ? "#34d399" : "#38bdf8"} 
            fontSize={isMobile ? "12" : "14"} 
            fontWeight="bold" 
            textAnchor={isRightSide ? "start" : "end"}
          >
            {state.mode === SimulationMode.REFLECTION ? 'θr' : 'θt'}: {state.mode === SimulationMode.REFLECTION ? localThetaIDeg.toFixed(0) : localThetaRDeg.toFixed(0)}°
          </text>
        )}
        {isTIR && (
          <text x={centerX + (isRightSide ? 15 : -15)} y={centerY + (isTopMedium ? 35 : -35)} fill="#fbbf24" fontSize={isMobile ? "10" : "12"} fontWeight="black" textAnchor={isRightSide ? "start" : "end"} className="uppercase tracking-widest">Total Internal Reflection</text>
        )}
      </g>

      {/* Laser Handle */}
      <g className="cursor-grab active:cursor-grabbing" onPointerDown={(e) => { e.stopPropagation(); setIsDragging(true); }}>
        <circle cx={laserX} cy={laserY} r={isMobile ? "30" : "28"} fill="transparent" />
        <circle cx={laserX} cy={laserY} r={isMobile ? "14" : "16"} fill="url(#laserGlow)" className="laser-handle-pulse" />
        <circle cx={laserX} cy={laserY} r={isMobile ? "8" : "10"} fill="#ef4444" stroke="white" strokeWidth="2" />
      </g>

      <circle cx={centerX} cy={centerY} r="3" fill="white" filter="url(#glow)" />
    </svg>
  );
};
