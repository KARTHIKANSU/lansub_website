# 3D GLB / GLTF Facility Asset Directory

Place optional CAD-exported `.glb` models in this folder to override the built-in procedural PBR meshes defined in `src/lib/twin/gltfAssetLoader.ts`:

- `tank-fixed-roof.glb` (`TK-101`)
- `tank-floating-roof.glb` (`TK-102`)
- `lpg-hortonsphere.glb` (`VS-301`, `VS-302`)
- `gas-compressor.glb` or `gas-compressor.stl` (`C-204`, e.g., exported from https://grabcad.com/library/gas-compressor)
- `distillation-column.glb` (`DC-501`)

When `.glb` files are omitted, the Digital Twin renders high-detail procedural Three.js PBR assets with zero network overhead.
