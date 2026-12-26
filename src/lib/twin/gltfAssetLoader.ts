import * as THREE from 'three';

export interface GlbAssetDescriptor {
  assetId: string;
  url: string;
  scale?: number;
  fallbackProcedural: boolean;
}

export const GLB_ASSET_MANIFEST: Record<string, GlbAssetDescriptor> = {
  'TK-101': { assetId: 'TK-101', url: '/models/tank-fixed-roof.glb', fallbackProcedural: true },
  'TK-102': { assetId: 'TK-102', url: '/models/tank-floating-roof.glb', fallbackProcedural: true },
  'VS-301': { assetId: 'VS-301', url: '/models/lpg-hortonsphere.glb', fallbackProcedural: true },
  'C-204': { assetId: 'C-204', url: '/models/gas-compressor.glb', fallbackProcedural: true },
  'DC-501': { assetId: 'DC-501', url: '/models/distillation-column.glb', fallbackProcedural: true },
};

/**
 * Generates a bright light-theme architectural blueprint ground texture matching
 * crisp technical 3D CAD sketch renders.
 */
export function createIndustrialConcreteTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(27, 100, 216, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  tex.needsUpdate = true;
  return tex;
}

export function createHazardStripeTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#1e293b';
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i - 48, 128);
    ctx.lineTo(i - 64, 128);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 1);
  tex.needsUpdate = true;
  return tex;
}

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}
