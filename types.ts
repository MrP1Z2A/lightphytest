
export enum SurfaceType {
  SMOOTH = 'SMOOTH',
  ROUGH = 'ROUGH'
}

export enum SimulationMode {
  REFLECTION = 'REFLECTION',
  REFRACTION = 'REFRACTION'
}

export interface Material {
  name: string;
  n: number;
  color: string;
}

export const MATERIALS: Record<string, Material> = {
  AIR: { name: 'Air', n: 1.0, color: 'transparent' },
  WATER: { name: 'Water', n: 1.33, color: 'rgba(56, 189, 248, 0.2)' },
  GLASS: { name: 'Glass', n: 1.52, color: 'rgba(148, 163, 184, 0.25)' },
  DIAMOND: { name: 'Diamond', n: 2.42, color: 'rgba(251, 191, 36, 0.15)' },
  OIL: { name: 'Oil', n: 1.47, color: 'rgba(163, 230, 53, 0.15)' }
};

export interface SimulationState {
  mode: SimulationMode;
  angle: number; 
  showNormal: boolean;
  showProtractor: boolean;
  surfaceType: SurfaceType;
  laserPower: number;
  n1: number; 
  n2: number; 
}
