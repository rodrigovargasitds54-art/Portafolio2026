'use client';

import type Lenis from 'lenis';

declare global {
  interface Window {
    __lenis?: Lenis;
    /** Posiciones de scroll de lugares que viven dentro de secciones fijadas. */
    __anchors?: Record<string, number>;
    /** true durante un salto del menú: las animaciones se colocan sin reproducirse. */
    __jumping?: boolean;
    /** Lo rellena la sección de portada para avisar de un salto. */
    __afterJump?: () => void;
    /** Cambia de página con la cortina (la registra el componente Curtain). */
    __curtain?: (href: string) => void;
  }
}

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Bloquea o libera el scroll de la página. */
export function lockScroll(lock: boolean) {
  const lenis = window.__lenis;
  if (lenis) {
    if (lock) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = lock ? 'hidden' : '';
}

/** Dónde está cada destino del menú, contando con las secciones fijadas. */
export function targetY(hash: string): number | null {
  if (hash === '#' || hash === '#inicio') return 0;
  const a = window.__anchors?.[hash];
  if (a != null) return a;
  const el = document.querySelector<HTMLElement>(hash);
  if (!el) return null;
  const host = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
  return host.getBoundingClientRect().top + window.scrollY;
}

/** Coloca la página en `y` de golpe, con las animaciones en su estado final. */
export function placeAt(y: number) {
  window.__jumping = true;
  const lenis = window.__lenis;
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
  window.__afterJump?.();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      window.__jumping = false;
    }),
  );
}

/**
 * Salto del menú: la vista actual se queda quieta y la sección de destino
 * aparece por una ventana que nace en `from` (la barra del menú) y crece
 * hasta llenar la pantalla.
 */
export function jumpTo(hash: string, from?: Element | null) {
  const y = targetY(hash);
  if (y == null) return;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (prefersReduced() || !doc.startViewTransition) {
    placeAt(y);
    return;
  }
  const root = document.documentElement;
  const r = (from ?? document.getElementById('nav-bar'))?.getBoundingClientRect();
  if (r) {
    root.style.setProperty('--vt-top', `${r.top}px`);
    root.style.setProperty('--vt-left', `${r.left}px`);
    root.style.setProperty('--vt-right', `${window.innerWidth - r.right}px`);
    root.style.setProperty('--vt-bottom', `${window.innerHeight - r.bottom}px`);
  }
  doc.startViewTransition(() => placeAt(y));
}

/** Ir a otra página del sitio con la cortina; sin ella, navegación normal. */
export function goToPage(href: string) {
  if (window.__curtain) window.__curtain(href);
  else window.location.href = href;
}
