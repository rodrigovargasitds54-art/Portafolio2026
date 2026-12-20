import fs from 'node:fs';
import path from 'node:path';
import { carpetaMejores, infoVideos, planes, proceso, servicios, type VideoItem } from './data';

/* Lee las carpetas de public/Media para saber qué videos hay en cada sección.
   Se ejecuta en el servidor al construir la página, así que basta con poner
   un archivo en su carpeta y publicar. */
const ROOT = path.join(process.cwd(), 'public', 'Media');
const VIDEO = /\.(mp4|webm|mov|m4v)$/i;
// Servicios, Proceso y Planes aceptan también fotos.
const MEDIA = /\.(mp4|webm|mov|m4v|jpe?g|png|webp|avif|gif)$/i;

function filesIn(folder: string, kind: RegExp): string[] {
  try {
    return fs
      .readdirSync(path.join(ROOT, folder), { withFileTypes: true })
      .filter((d) => d.isFile() && kind.test(d.name))
      .map((d) => d.name)
      .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
  } catch {
    return [];
  }
}

const videosIn = (folder: string) => filesIn(folder, VIDEO);
const mediaIn = (folder: string) => filesIn(folder, MEDIA);

const url = (folder: string, file: string) => `/Media/${folder}/${file}`;

// "03 boda_hotel.mp4" → "boda hotel"
const titleFrom = (file: string) =>
  file
    .replace(/\.[^.]+$/, '')
    .replace(/^\d+[\s._-]+/, '')
    .replace(/[_-]+/g, ' ')
    .trim();

export function mejoresVideos(): VideoItem[] {
  const files = videosIn(carpetaMejores);
  const known = infoVideos
    .filter((v) => files.includes(v.archivo))
    .map((v) => ({ marca: v.marca, tipo: v.tipo, categoria: v.categoria, src: url(carpetaMejores, v.archivo) }));
  const extra = files
    .filter((f) => !infoVideos.some((v) => v.archivo === f))
    .map((f) => ({ marca: titleFrom(f), tipo: 'Video', categoria: 'Otros', src: url(carpetaMejores, f) }));
  return [...known, ...extra];
}

const firstIn = (folder: string) => {
  const f = mediaIn(folder)[0];
  return f ? url(folder, f) : '';
};

export function contenidoInicio() {
  return {
    videos: mejoresVideos(),
    servicios: servicios.map((s) => ({ titulo: s.titulo, texto: s.texto, media: firstIn(s.carpeta) })),
    proceso: proceso.map((p) => ({ paso: p.paso, texto: p.texto, media: firstIn(p.carpeta) })),
    planesClips: mediaIn(planes.carpeta).map((f) => url(planes.carpeta, f)),
  };
}
