import { existsSync, writeFileSync } from 'node:fs';

// This file is generated locally and excluded from Git. Only browser tokens belong here.
const localConfig = new URL('../src/environments/mapbox.local.ts', import.meta.url);
const publicToken = process.env.MAPBOX_PUBLIC_TOKEN?.trim();

if (publicToken) {
  if (!publicToken.startsWith('pk.')) {
    throw new Error('MAPBOX_PUBLIC_TOKEN debe ser un token público de Mapbox con prefijo pk.');
  }
  writeFileSync(localConfig, `export const mapboxAccessToken = ${JSON.stringify(publicToken)};\n`, 'utf8');
} else if (!existsSync(localConfig)) {
  writeFileSync(localConfig, "export const mapboxAccessToken = '';\n", 'utf8');
  console.warn('Mapbox sin configurar. Define MAPBOX_PUBLIC_TOKEN para visualizar los mapas.');
}
