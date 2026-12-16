import type { Metadata } from 'next';
import { Works } from '../works';

export const metadata: Metadata = {
  title: 'Trabajos — Rodrigo Miranda',
  description: 'Todos los videos de Rodrigo Miranda, filmmaker y editor en Santa Cruz, Bolivia, filtrados por tipo de marca.',
};

export default function TrabajosPage() {
  return <Works />;
}
