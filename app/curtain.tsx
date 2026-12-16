'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { prefersReduced } from './scroll';

/* ═════════════ Cortina entre páginas ═════════════
   Un panel oscuro con el borde inclinado cruza la pantalla y tapa la página.
   A los 0.5625 s se cambia de página; cuando la nueva está lista (fuentes
   cargadas y un fotograma, o como mucho 1.5 s) la cortina sigue su camino y
   la descubre. Hacia Trabajos entra por la izquierda; al volver, por la
   derecha. La inclinación mide un 20 % del ancho, hasta 280 px. */
const DUR = 0.75;
const NAV_AT = 0.5625;

function shape(el: HTMLElement, p: number, mode: 'cover' | 'uncover', mirror: boolean) {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const S = Math.min(0.2 * W, 280);
  let pts: [number, number][];
  if (mode === 'cover') {
    const c = -S / 2 + p * (W + S / 2);
    const sl = S * (1 - p);
    pts = [[0, 0], [c + sl / 2, 0], [c - sl / 2, H], [0, H]];
  } else {
    const x0 = p * (W + S / 2);
    const sl = S * p;
    pts = [[x0 + sl / 2, 0], [W + S, 0], [W + S, H], [x0 - sl / 2, H]];
  }
  if (mirror) pts = pts.map(([x, y]) => [W - x, y]);
  el.style.clipPath = `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y}px`).join(', ')})`;
}

export function Curtain() {
  const el = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const state = useRef<{ covering: boolean; mirror: boolean; covered: Promise<void> }>({
    covering: false,
    mirror: false,
    covered: Promise.resolve(),
  });

  useEffect(() => {
    window.__curtain = (href: string) => {
      const back = href === '/' || href.startsWith('/#');
      // al salir del inicio se guarda dónde estaba, para volver al mismo sitio
      if (window.location.pathname === '/') {
        sessionStorage.setItem(
          'home-ret',
          JSON.stringify({ y: Math.round(window.scrollY), w: window.innerWidth, h: window.innerHeight }),
        );
      }
      if (prefersReduced()) {
        router.push(href, { scroll: !back });
        return;
      }
      const node = el.current!;
      const s = state.current;
      s.covering = true;
      s.mirror = back;
      const k = { p: 0 };
      shape(node, 0, 'cover', back);
      gsap.set(node, { autoAlpha: 1, pointerEvents: 'auto' });
      s.covered = new Promise((done) => {
        gsap.to(k, {
          p: 1,
          duration: DUR,
          ease: 'power3.inOut',
          onUpdate: () => shape(node, k.p, 'cover', back),
          onComplete: () => done(),
        });
      });
      gsap.delayedCall(NAV_AT, () => router.push(href, { scroll: !back }));
    };

    // las dos páginas se precargan cuando el navegador está libre
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    idle(() => {
      router.prefetch('/trabajos');
      router.prefetch('/');
    });
    return () => {
      delete window.__curtain;
    };
  }, [router]);

  useEffect(() => {
    const s = state.current;
    if (!s.covering) return;
    const node = el.current!;
    let started = false;
    const reveal = () => {
      if (started) return;
      started = true;
      s.covered.then(() => {
        s.covering = false;
        const k = { p: 0 };
        gsap.to(k, {
          p: 1,
          duration: DUR,
          ease: 'power3.inOut',
          onUpdate: () => shape(node, k.p, 'uncover', s.mirror),
          onComplete: () => {
            gsap.set(node, { autoAlpha: 0, pointerEvents: 'none' });
          },
        });
      });
    };
    const t = window.setTimeout(reveal, 1500);
    document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(reveal)));
    return () => window.clearTimeout(t);
  }, [pathname]);

  return <div ref={el} aria-hidden="true" className="pointer-events-none invisible fixed inset-0 z-[300] bg-night" />;
}
