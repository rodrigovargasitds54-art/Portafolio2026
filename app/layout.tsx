import type { Metadata } from 'next';
import { Archivo, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { Curtain } from './curtain';

const display = Archivo({
  variable: '--font-display',
  subsets: ['latin'],
  axes: ['wdth'],
});

const mono = IBM_Plex_Mono({
  variable: '--font-mono-text',
  subsets: ['latin'],
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: 'Rodrigo Miranda — Filmmaker y editor de video',
  description:
    'Filmmaker y editor de video en Santa Cruz, Bolivia. Reels, spots y videos con IA para marcas en TikTok, Instagram y YouTube.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${display.variable} ${mono.variable}`}>
        {children}
        <Curtain />
      </body>
    </html>
  );
}
