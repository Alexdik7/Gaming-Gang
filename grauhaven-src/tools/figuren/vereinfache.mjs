// Netz vereinfachen mit meshoptimizer (liegt in node_modules). Aufruf: node vereinfache.mjs <pos.f32> <idx.u32> <zielIndizes> <aus.u32> [rand]
import fs from 'node:fs';
import { MeshoptSimplifier } from 'meshoptimizer';
const [, , pp, ip, ziel, aus, rand] = process.argv;
await MeshoptSimplifier.ready;
const P = new Float32Array(new Uint8Array(fs.readFileSync(pp)).buffer); const I = new Uint32Array(new Uint8Array(fs.readFileSync(ip)).buffer);
const [R] = MeshoptSimplifier.simplify(I, P, 3, Math.floor(+ziel / 3) * 3, 0.05, rand === '1' ? ['LockBorder'] : []);
fs.writeFileSync(aus, Buffer.from(R.buffer, R.byteOffset, R.byteLength));
