import { TwinAsset } from '@/data/oilGasTwinData';

export type TwinModelMode = 'step' | 'procedural';

interface StepPlacement {
  position: [number, number, number];
  cameraTarget: [number, number, number];
  cameraOffset: [number, number, number];
}

const STEP_PLACEMENTS: Record<string, StepPlacement> = {
  'TK-101': {
    position: [-15.67, 0, 5.35],
    cameraTarget: [-15.67, 5.8, 5.35],
    cameraOffset: [15, 11, 15],
  },
  'TK-102': {
    position: [-19.3, 0, -8.34],
    cameraTarget: [-19.3, 4.5, -8.34],
    cameraOffset: [11, 8, 12],
  },
  'TK-103': {
    position: [-11.14, 0, -8.34],
    cameraTarget: [-11.14, 4.5, -8.34],
    cameraOffset: [11, 8, 12],
  },
  'VS-301': {
    position: [20.23, 0, -11.04],
    cameraTarget: [20.23, 4.3, -11.04],
    cameraOffset: [-10, 7, 11],
  },
  'VS-302': {
    position: [13.92, 0, 7.92],
    cameraTarget: [13.92, 2.5, 7.92],
    cameraOffset: [8, 6, 9],
  },
  'PL-401': {
    position: [6.72, 0, 0],
    cameraTarget: [6.72, 4.2, 0],
    cameraOffset: [14, 10, 14],
  },
  'P-103': {
    position: [17.28, 0, 3.31],
    cameraTarget: [13.0, 1.5, 3.31],
    cameraOffset: [6, 4.5, 7],
  },
  'C-204': {
    position: [9.6, 0, 12.2],
    cameraTarget: [9.6, 2.0, 12.2],
    cameraOffset: [7, 5, 8],
  },
  'DC-501': {
    position: [6.72, 0, -8.29],
    cameraTarget: [6.72, 11.0, -8.29],
    cameraOffset: [16, 12, 18],
  },
  'HX-502': {
    position: [1.73, 0, 6.24],
    cameraTarget: [1.73, 2.2, 6.24],
    cameraOffset: [10, 7, 10],
  },
  'CT-601': {
    position: [12.48, 0, 0],
    cameraTarget: [12.48, 7.8, 0],
    cameraOffset: [11, 8, 12],
  },
  'FL-701': {
    position: [22.43, 0, 12.48],
    cameraTarget: [21.0, 12.0, 12.48],
    cameraOffset: [-12, 10, 14],
  },
  'CR-901': {
    position: [-3.36, 0, 11.76],
    cameraTarget: [-3.36, 2.2, 11.76],
    cameraOffset: [9, 7, 10],
  },
};

export function resolveAssetPlacement(asset: TwinAsset, mode: TwinModelMode): StepPlacement {
  if (mode === 'step' && STEP_PLACEMENTS[asset.id]) {
    return STEP_PLACEMENTS[asset.id];
  }
  return {
    position: asset.position,
    cameraTarget: asset.cameraTarget,
    cameraOffset: asset.cameraOffset,
  };
}
