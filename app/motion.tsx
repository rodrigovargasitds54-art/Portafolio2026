'use client';

import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import Link from 'next/link';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { cifras, enfoque, marcas, perfil, planes, servicios, sobreMi, trabajos, type VideoItem } from './data';

import { ContactForm, PlanFolder, Roll, SwapArrow, VideoStack } from './components';
import { goToPage, jumpTo, lockScroll, placeAt, prefersReduced } from './scroll';

type Tarjeta = { titulo: string; texto: string; media: string };
type Paso = { paso: string; texto: string; media: string };

/* Muestra un video o una foto según el archivo que haya en la carpeta. */
const IMG = /\.(jpe?g|png|webp|avif|gif)$/i;
function Clip({
  src,
  className,
  style,
  loop,
  videoRef,
}: {
  src: string;
  className: string;
  style?: React.CSSProperties;
  loop?: boolean;
  videoRef?: React.Ref<HTMLVideoElement>;
}) {
  if (!src) return <div className={className} style={style} />;
  if (IMG.test(src))
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={encodeURI(src)} alt="" loading="lazy" decoding="async" className={className} style={style} />;
  return (
    <video ref={videoRef} src={`${encodeURI(src)}#t=1`} muted loop={loop} playsInline preload="metadata" className={className} style={style} />
  );
}

gsap.registerPlugin(ScrollTrigger, useGSAP);
// En el celular la barra del navegador aparece y desaparece al hacer scroll:
// eso cambia el alto de la ventana, pero no debe recalcular las animaciones.
ScrollTrigger.config({ ignoreMobileResize: true });

const BONE = '#f2f1ee';
const NIGHT = '#161514';
const isMobile = () => window.matchMedia('(max-width: 767px)').matches;

/* ═════════════ Scroll suave, enlaces internos y entrada de la web ═════════════ */
export function SmoothScroll() {
  useEffect(() => {
    const reduce = prefersReduced();
    const lenis = new Lenis({ lerp: reduce ? 1 : 0.09 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // tras un salto del menú todo queda directamente en su estado final
    window.__afterJump = () => {
      ScrollTrigger.update();
      ScrollTrigger.getAll().forEach((st) => {
        const t = st.getTween?.() as unknown as gsap.core.Tween | undefined;
        if (t && typeof t.progress === 'function') t.progress(1);
      });
    };

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || e.defaultPrevented) return;
      e.preventDefault();
      jumpTo(a.getAttribute('href') ?? '#', document.getElementById('nav-bar'));
    };
    document.addEventListener('click', onClick);

    // la ventana de entrada solo se usa al cargar: después se quita el recorte
    const page = document.getElementById('page');
    const done = () => page?.classList.remove('page-open');
    page?.addEventListener('animationend', done, { once: true });
    const back = sessionStorage.getItem('from-works') === '1';
    if (reduce || back) done();

    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    const t = window.setTimeout(refresh, 500);

    // Al volver de Trabajos, la página vuelve a donde estaba (si la ventana
    // mide lo mismo y no era el principio). Si la persona mueve la página
    // antes, no se la recoloca.
    const cancelers: [string, () => void][] = [];
    if (back) {
      sessionStorage.removeItem('from-works');
      let ret: { y: number; w: number; h: number } | null = null;
      try {
        ret = JSON.parse(sessionStorage.getItem('home-ret') ?? 'null');
      } catch {}
      if (ret && ret.w === window.innerWidth && Math.abs(ret.h - window.innerHeight) < 2 && ret.y >= 40) {
        let moved = false;
        const cancel = () => (moved = true);
        for (const ev of ['wheel', 'touchstart', 'keydown']) {
          window.addEventListener(ev, cancel, { passive: true });
          cancelers.push([ev, cancel]);
        }
        const y = ret.y;
        refresh();
        placeAt(y);
        // las fuentes pueden mover algo la página: se vuelve a colocar una vez
        document.fonts?.ready.then(() => {
          if (moved) return;
          refresh();
          placeAt(y);
        });
      } else {
        window.scrollTo(0, 0);
      }
    }

    return () => {
      cancelers.forEach(([ev, fn]) => window.removeEventListener(ev, fn));
      window.clearTimeout(t);
      window.removeEventListener('load', refresh);
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);
  return null;
}

/* ═════════════ Fundido con borde de magma ═════════════
   Un color sube con forma de campana: el centro va primero, los lados lo
   alcanzan después y la campana se ensancha mientras sube. El borde brilla en
   naranja y se apaga al final. Se dibuja a un cuarto de resolución en un canvas
   más grande que la pantalla y el desenfoque de CSS lo suaviza.
   p va de 0 (reposo) a 1 (pantalla cubierta).
   rest: en reposo ya asoma un poco de brillo abajo (invita a bajar). Donde
   hay contenido encima del fundido se desactiva para que no moleste. */
function paintVeil(cv: HTMLCanvasElement, p: number, fill: string, rest = false) {
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  const Q = 0.25;
  const w = Math.max(2, Math.round(cv.clientWidth * Q));
  const h = Math.max(2, Math.round(cv.clientHeight * Q));
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  ctx.clearRect(0, 0, w, h);
  p = Math.min(1, Math.max(0, p));
  const mobile = window.innerWidth < 768;

  const v = h / 1.28; // alto visible: el canvas sobresale un 14 % arriba y abajo
  const base = v * (1.19 - 1.4 * Math.pow(p, 1.6)) - (mobile ? 0.07 * v * Math.max(0, 1 - p / 0.6) : 0);
  const amp = v * (0.11 + 0.5 * Math.min(p / 0.65, 1));
  const sigma = Math.max(w, 0.9 * h) * ((mobile ? 0.085 : 0.12) + 0.45 * p);
  const edge = v * (0.2 - 0.07 * p);
  const fadeOut = Math.min(1, Math.max(0, (0.95 - p) / 0.25)) * (mobile ? 0.9 : 1);
  const glow = rest ? fadeOut : fadeOut * Math.min(1, p / 0.06);
  const step = Math.max(1, Math.round(w / 90));

  const bell = (lift: number) => {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + step; x += step) {
      const d = (x - w / 2) / sigma;
      ctx.lineTo(x, base - amp * Math.exp(-0.5 * d * d) - lift);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
  };

  if (glow > 0) {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, `rgba(84,30,4,${0.3 * glow})`);
    g.addColorStop(0.24, `rgba(255,112,22,${0.6 * glow})`);
    g.addColorStop(0.5, `rgba(255,138,40,${0.8 * glow})`);
    g.addColorStop(0.76, `rgba(255,112,22,${0.6 * glow})`);
    g.addColorStop(1, `rgba(84,30,4,${0.3 * glow})`);
    ctx.fillStyle = g;
    bell(edge);
    ctx.fill();
    ctx.fillStyle = `rgba(255,112,22,${0.5 * glow})`;
    bell(edge * 0.45);
    ctx.fill();
  }
  ctx.fillStyle = fill;
  bell(0);
  ctx.fill();
}

function VeilCanvas({ className = '' }: { className?: string }) {
  return (
    <canvas
      aria-hidden="true"
      className={`veil pointer-events-none absolute left-[-35%] top-[-14%] h-[128%] w-[170%] blur-[38px] md:left-[-10%] md:w-[120%] md:blur-[clamp(22px,3vw,46px)] ${className}`}
    />
  );
}

/** Franja entre dos secciones: el color de abajo sube con borde de magma. */
export function VeilBand({ from, to }: { from: string; to: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const cv = root.current!.querySelector('canvas')!;
      const v = { p: 0 };
      const paint = () => paintVeil(cv, v.p, to);
      paint();
      gsap.to(v, {
        p: 1,
        ease: 'none',
        onUpdate: paint,
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.4, onRefresh: paint },
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} aria-hidden="true" className="relative h-[100svh] overflow-hidden" style={{ background: from }}>
      <VeilCanvas />
    </div>
  );
}

/* ═════════════ Títulos: cada línea sube algo inclinada y se endereza ═════════════
   Entra al asomar en pantalla y se reinicia cuando vuelve a salir por abajo. */
export function Title({
  lines,
  className = '',
  dim = [],
  as: Tag = 'h2',
}: {
  lines: string[];
  className?: string;
  dim?: number[];
  as?: 'h2' | 'h3' | 'p';
}) {
  const root = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      const parts = gsap.utils.toArray<HTMLElement>('.t-line', root.current);
      const tl = gsap.timeline({ paused: true }).fromTo(
        parts,
        { yPercent: 115, rotate: 4 },
        { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.09, ease: 'power4.out' },
      );
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top 92%',
        onEnter: () => (window.__jumping || prefersReduced() ? tl.progress(1) : tl.play()),
      });
      ScrollTrigger.create({ trigger: root.current, start: 'top bottom', onLeaveBack: () => tl.pause(0) });
    },
    { scope: root },
  );
  return (
    <Tag ref={root} className={className}>
      <span className="sr-only">{lines.join(' ')}</span>
      {lines.map((l, i) => (
        <span key={i} aria-hidden="true" className="block overflow-hidden pb-[0.06em]">
          <span className={`t-line block origin-[0%_100%] ${dim.includes(i) ? 'text-smoke' : ''}`}>{l}</span>
        </span>
      ))}
    </Tag>
  );
}

const redes = perfil.redes.filter((r) => r.url);
const whatsappUrl = `https://wa.me/${perfil.whatsapp}`;

/* ═════════════ 1. Portada → Enfoque → Sobre mí → Mejores videos ═════════════
   A · el negro sube en forma de colina con borde de magma y cubre la portada
   B · la frase entra (sube y se enfoca) y se ilumina palabra por palabra
   C · la miniatura entra sola en la frase (por tiempo, no por scroll)
   D · la miniatura crece a pantalla completa y empuja la frase; mientras
       crece, el scroll se queda quieto
   E · la foto se abre como dos puertas y detrás aparece la pila de videos
   F · un tramo quieto para ver la pila; aparece «Mejores videos»
   La línea de tiempo mide 5.65 unidades de scroll. Los hitos son:
   velo completo 1.5 · frase 1.1 · palabras 1.4 · miniatura 2.75 ·
   ampliación 2.95 · puertas 3.25 · título de videos 4.57 · reposo hasta 5.65 */
const TOTAL = 5.65;
const AT = { thumb: 2.75, grow: 2.95, split: 3.25, best: 4.57, bestReset: 3.05 };
export function Intro({ videos }: { videos: VideoItem[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const mobile = isMobile();
      const reduce = prefersReduced();
      const blur = (n: number) => (mobile ? 'blur(0px)' : `blur(${n}px)`);

      const cv = q('.veil')[0] as HTMLCanvasElement;
      const veil = { p: 0 };
      const paint = () => paintVeil(cv, veil.p, NIGHT, true);
      paint();
      const ro = new ResizeObserver(paint);
      ro.observe(cv);

      const thumb = q('.thumb')[0] as HTMLElement;
      const about = q('.about')[0] as HTMLElement;
      const inner = q('.about-inner')[0] as HTMLElement;
      const best = q('.best')[0] as HTMLElement;

      // C · miniatura
      const tlC = gsap
        .timeline({ paused: true })
        .to(thumb, { width: '1.46em', marginRight: '0.3em', duration: 1, ease: 'expo.out' })
        .fromTo(
          q('.thumb img'),
          { scale: 1.5, filter: blur(6) },
          { scale: 1, filter: blur(0), duration: 1, ease: 'expo.out' },
          0,
        );

      // D · ampliación (se mide en el momento, desde donde esté la miniatura)
      let tlD: gsap.core.Timeline | null = null;
      const makeD = () => {
        tlD?.kill();
        const r = thumb.getBoundingClientRect();
        const W = window.innerWidth;
        const H = window.innerHeight;
        const s = Math.max(r.width / W, r.height / H);
        tlD = gsap
          .timeline({ paused: true })
          .set(about, { autoAlpha: 1 }, 0)
          .set(q('.thumb img'), { opacity: 0 }, 0)
          .fromTo(
            about,
            { clipPath: `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round 6px)` },
            { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1.4, ease: 'power3.inOut' },
            0,
          )
          .fromTo(
            inner,
            { x: r.left + r.width / 2 - W / 2, y: r.top + r.height / 2 - H / 2, scale: s },
            { x: 0, y: 0, scale: 1, duration: 1.4, ease: 'power3.inOut' },
            0,
          )
          .to(q('.focus-push'), { x: W * 0.95, duration: 1.4, ease: 'power3.inOut' }, 0)
          .fromTo(
            q('.about-title'),
            { yPercent: 120, skewY: 4 },
            { yPercent: 0, skewY: 0, duration: 0.9, ease: 'power4.out' },
            1,
          )
          .fromTo(
            q('.about-copy > :not(h2)'),
            { y: 34, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.08, ease: 'power2.out' },
            1.15,
          )
          .set(best, { autoAlpha: 1 }, 1.4);
      };

      // F · título de Mejores videos (sube y pasa de borroso a nítido)
      const tlT = gsap
        .timeline({ paused: true })
        .fromTo(
          q('.best-line'),
          { yPercent: 60, opacity: 0, filter: blur(12) },
          { yPercent: 0, opacity: 1, filter: blur(0), duration: 0.9, stagger: 0.12, ease: 'power3.out' },
        );

      const P_C = AT.thumb / TOTAL;
      const P_D = AT.grow / TOTAL;
      const P_T = AT.best / TOTAL;
      const P_T_RESET = AT.bestReset / TOTAL;
      let cOn = false;
      let dOn = false;
      let tOn = false;

      // Colocar una animación de golpe. Si venía reproduciéndose al revés, se
      // detiene antes: si no, seguiría hacia atrás desde donde la dejamos.
      const snap = (t: gsap.core.Timeline, v: number) => t.reversed(false).pause().progress(v);

      const sync = (p: number) => {
        const now = !!window.__jumping || reduce;
        const wantC = p >= P_C;
        const wantD = p >= P_D;
        const wantT = tOn ? p >= P_T_RESET : p >= P_T;
        // al subir se deshace primero la ampliación
        if (!wantD && dOn) {
          dOn = false;
          if (tlD) {
            if (now) snap(tlD, 0);
            else tlD.reverse();
          }
        }
        if (wantC !== cOn) {
          cOn = wantC;
          if (wantC) {
            if (now) snap(tlC, 1);
            else tlC.play();
          } else if (now) snap(tlC, 0);
          else tlC.reverse();
        }
        if (wantD && !dOn) {
          dOn = true;
          snap(tlC, 1);
          makeD();
          if (now || p > P_D + 0.06) snap(tlD!, 1);
          else {
            lockScroll(true);
            tlD!.eventCallback('onComplete', () => {
              window.setTimeout(() => lockScroll(false), 220);
            });
            tlD!.play();
          }
        }
        if (wantT !== tOn) {
          tOn = wantT;
          if (now) snap(tlT, wantT ? 1 : 0);
          else if (wantT) tlT.play();
          else tlT.reverse();
        }
      };

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * (mobile ? 3.75 : 4.25))}`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (s) => sync(s.progress),
          onRefresh: (s) => {
            const L = s.end - s.start;
            window.__anchors = {
              ...window.__anchors,
              '#enfoque': Math.round(s.start + (L * 2.6) / TOTAL),
              '#sobre-mi': Math.round(s.start + (L * 3.05) / TOTAL),
              '#videos': Math.round(s.start + (L * 4.65) / TOTAL),
            };
          },
        },
      });

      const words = q('.focus-word');
      tl.to(veil, { p: 1, duration: 1.5, onUpdate: paint }, 0)
        .to(q('.hero-media'), { scale: 1.08, duration: 1.5 }, 0)
        .set(q('.hero-row'), { autoAlpha: 0 }, 1.52)
        .fromTo(
          q('.focus-text'),
          { autoAlpha: 0, y: 36, filter: blur(10) },
          { autoAlpha: 1, y: 0, filter: blur(0), duration: 0.55, ease: 'power2.out' },
          1.1,
        )
        .fromTo(words, { opacity: 0.14 }, { opacity: 1, duration: 0.2, stagger: 0.95 / words.length }, 1.4)
        .fromTo(
          q('.door-l'),
          { xPercent: 0, z: 0, rotationY: 0 },
          { xPercent: -60, z: -60, rotationY: 6, duration: 1.4, ease: 'sine.inOut' },
          AT.split,
        )
        .fromTo(
          q('.door-r'),
          { xPercent: 0, z: 0, rotationY: 0 },
          { xPercent: 60, z: -60, rotationY: -6, duration: 1.4, ease: 'sine.inOut' },
          AT.split,
        )
        .to(
          q('.about-copy'),
          mobile
            ? { opacity: 0, duration: 0.5 }
            : {
                x: () => window.innerWidth * 0.6,
                z: -60,
                rotationY: -6,
                transformPerspective: 2000,
                transformOrigin: '100% 50%',
                duration: 1.4,
                ease: 'sine.inOut',
              },
          AT.split,
        )
        .fromTo(q('.best-stack'), { scale: 0.86 }, { scale: 1, duration: 1.4, ease: 'sine.out' }, AT.split)
        .to({}, { duration: TOTAL - (AT.split + 1.4) }, AT.split + 1.4);

      return () => {
        ro.disconnect();
        tlD?.kill();
      };
    },
    { scope: root },
  );

  const words = enfoque.split(' ');

  return (
    <section id="inicio" ref={root} className="relative h-[100svh] overflow-hidden bg-night">
      {/* ── Portada ── */}
      <div className="absolute inset-0 overflow-hidden bg-bone">
        <div className="hero-media absolute inset-y-0 right-0 w-full origin-bottom md:w-[60%]">
          <img
            src={perfil.foto}
            alt={`Retrato de ${perfil.nombre} ${perfil.apellido}`}
            className="h-full w-full object-cover object-[50%_22%] contrast-[1.15] grayscale"
          />
          <div className="absolute inset-y-0 left-0 hidden w-1/4 bg-gradient-to-r from-bone to-transparent md:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-night/80 via-night/10 to-transparent md:hidden" />
        </div>

        <div className="hero-row absolute inset-0 z-[3] md:mix-blend-difference">
          <div className="absolute inset-x-5 bottom-28 text-bone sm:inset-x-8 md:bottom-auto md:left-8 md:right-auto md:top-[30%] md:text-white">
            <h1 className="wide t-name font-semibold">
              <span className="block overflow-hidden"><span className="rise">{perfil.nombre}</span></span>
              <span className="block overflow-hidden"><span className="rise rise-2">{perfil.apellido}</span></span>
            </h1>
            <p className="label mt-6">
              {perfil.rol[0]}
              <br />
              {perfil.rol[1]}
            </p>
            <div className="label mt-5 flex flex-wrap gap-x-5 gap-y-2">
              {redes.map((r) => (
                <a key={r.nombre} href={r.url} target="_blank" rel="noopener noreferrer" className="roll-host hover:text-ember">
                  <Roll>{r.nombre}</Roll> <span aria-hidden="true">↗</span>
                </a>
              ))}
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="roll-host hover:text-ember">
                <Roll>WhatsApp</Roll> <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <p className="label absolute right-5 top-20 text-right text-bone sm:right-8 md:top-[30%]">
            Portafolio
            <br />
            {new Date().getFullYear()}
          </p>
          <p className="label absolute bottom-8 left-5 text-bone sm:left-8 md:text-white">{perfil.usuario}</p>
          <p className="label absolute bottom-8 right-5 text-bone sm:right-8">
            Desliza <span aria-hidden="true">↓</span>
          </p>
        </div>

        <VeilCanvas className="z-[4]" />
      </div>

      {/* ── Enfoque ── */}
      <div id="enfoque" className="absolute inset-0 z-[5] flex items-center px-5 sm:px-8">
        <div className="focus-push mx-auto w-full max-w-[90rem]">
          <p className="focus-text wide t-phrase invisible max-w-[72rem] font-semibold text-bone">
            <span className="thumb inline-block h-[0.82em] w-0 translate-y-[0.06em] overflow-hidden rounded-[0.2em] align-baseline">
              <img src={perfil.foto} alt="" className="h-full w-[1.46em] max-w-none object-cover object-[50%_30%]" />
            </span>
            {words.map((w, i) => (
              <span key={i} className="focus-word">
                {w}{' '}
              </span>
            ))}
          </p>
        </div>
      </div>

      {/* ── Mejores videos (detrás de las puertas) ── */}
      <div id="videos" className="best invisible absolute inset-0 z-[6] flex flex-col justify-center bg-bone px-5 pt-16 sm:px-8">
        <h2 className="best-title wide t-title mb-6 text-center font-semibold">
          <span className="best-line block opacity-0">Mejores</span>
          <span className="best-line block text-smoke opacity-0">videos</span>
        </h2>
        <div className="best-stack mx-auto w-full max-w-[1200px]">
          <VideoStack videos={videos} />
        </div>
      </div>

      {/* ── Sobre mí: la foto que crece y se abre como dos puertas ── */}
      <div id="sobre-mi" className="about pointer-events-none invisible absolute inset-0 z-[7] overflow-hidden">
        <div className="about-inner absolute inset-0" style={{ perspective: '2000px' }}>
          {(['l', 'r'] as const).map((side) => (
            <div
              key={side}
              className={`door door-${side} absolute inset-0 overflow-hidden bg-night`}
              style={{
                clipPath: side === 'l' ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)',
                transformOrigin: side === 'l' ? '0% 50%' : '100% 50%',
              }}
            >
              <img src={perfil.foto} alt="" className="h-full w-full object-cover object-[50%_30%] md:w-[62%]" />
              <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/30 to-transparent md:bg-gradient-to-l md:from-night md:from-[38%] md:via-night/40 md:via-[55%]" />
            </div>
          ))}
        </div>
        <div className="about-copy pointer-events-auto absolute inset-x-5 bottom-12 text-bone md:inset-x-auto md:bottom-auto md:left-[54%] md:right-10 md:top-1/2 md:-translate-y-1/2">
          <h2 className="wide t-title overflow-hidden pb-[0.04em] font-semibold">
            <span className="about-title block origin-[0%_100%]">Sobre mí</span>
          </h2>
          {sobreMi.map((t) => (
            <p key={t} className="t-body mt-5 max-w-[34rem] text-[#d6d3cd]">
              {t}
            </p>
          ))}
          <div className="label mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[#d6d3cd]">
            {redes.map((r) => (
              <a key={r.nombre} href={r.url} target="_blank" rel="noopener noreferrer" className="roll-host hover:text-ember">
                <Roll>{r.nombre}</Roll> <span aria-hidden="true">↗</span>
              </a>
            ))}
            <a href={`mailto:${perfil.email}`} className="roll-host hover:text-ember">
              <Roll>{perfil.email}</Roll>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═════════════ 2. Marcas: anillo 3D que gira con el scroll ═════════════
   Gira solo, despacio, hacia donde fue el último scroll y acelera con la
   velocidad del dedo. Solo se anima mientras se ve. */
const skins = [
  'bg-night text-bone',
  'border-2 border-night text-night bg-bone',
  'bg-ember text-night',
  'bg-white text-night',
];

export function Brands() {
  const root = useRef<HTMLElement>(null);
  const spin = useRef<HTMLDivElement>(null);
  const [radius, setRadius] = useState(0);

  useEffect(() => {
    const set = () => setRadius(Math.min(window.innerWidth * (window.innerWidth < 768 ? 0.4 : 0.33), 520));
    set();
    window.addEventListener('resize', set);
    return () => window.removeEventListener('resize', set);
  }, []);

  useEffect(() => {
    let visible = false;
    let angle = 0;
    let dir = 1;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (root.current) io.observe(root.current);
    const reduce = prefersReduced();
    const tick = (_t: number, dt: number) => {
      if (!visible || !spin.current) return;
      const v = window.__lenis?.velocity ?? 0;
      if (Math.abs(v) > 0.2) dir = Math.sign(v);
      angle += dir * ((reduce ? 0.002 : 0.011) * dt + Math.min(Math.abs(v), 60) * 0.035);
      spin.current.style.transform = `rotateY(${angle}deg)`;
    };
    gsap.ticker.add(tick);
    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
    };
  }, []);

  const n = marcas.length;

  return (
    <section id="marcas" ref={root} tabIndex={-1} aria-label="Marcas con las que trabajé" className="relative overflow-hidden bg-bone pt-24 outline-none">
      <div className="flex h-[46vh] min-h-[300px] items-center justify-center" style={{ perspective: '1300px' }}>
        <div style={{ transformStyle: 'preserve-3d', transform: 'rotateX(-14deg) rotateZ(-7deg)' }}>
          <div ref={spin} className="relative" style={{ transformStyle: 'preserve-3d' }}>
            {radius > 0 &&
              marcas.map((m, i) => (
                <span
                  key={m}
                  className={`wide absolute left-0 top-0 whitespace-nowrap rounded-full px-[1em] py-[0.45em] text-[clamp(0.72rem,1.35vw,1.2rem)] font-semibold ${skins[i % skins.length]}`}
                  style={{ transform: `translate(-50%,-50%) rotateY(${(i * 360) / n}deg) translateZ(${radius}px)` }}
                >
                  {m}
                </span>
              ))}
          </div>
        </div>
      </div>
      <Stats />
      <WorkRows />
    </section>
  );
}

/* Cifras: cada número cuenta desde 0 cuando el bloque está visible al 60 %.
   Sin JavaScript, o con movimiento reducido, se ven directamente los valores finales. */
function Stats() {
  const root = useRef<HTMLDListElement>(null);
  useGSAP(
    () => {
      const el = root.current!;
      const nums = gsap.utils.toArray<HTMLElement>('.stat-num', el);
      const items = gsap.utils.toArray<HTMLElement>('.stat', el);
      const show = (v: number) =>
        nums.forEach((n) => (n.textContent = String(Math.round(Number(n.dataset.to) * v))));
      if (prefersReduced()) return;
      show(0);
      gsap.set(items, { y: 28, opacity: 0 });
      const k = { v: 0 };
      let done = false;
      const run = () => {
        if (done) return;
        done = true;
        io.disconnect();
        if (window.__jumping) {
          gsap.set(items, { y: 0, opacity: 1 });
          show(1);
          return;
        }
        gsap.to(items, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out' });
        gsap.to(k, { v: 1, duration: 1.8, ease: 'power2.out', onUpdate: () => show(k.v) });
      };
      const io = new IntersectionObserver(([e]) => e.isIntersecting && run(), { threshold: 0.6 });
      io.observe(el);
      return () => io.disconnect();
    },
    { scope: root },
  );
  return (
    <div className="px-5 pb-10 pt-6 sm:px-8 md:pb-16">
      <dl ref={root} className="mx-auto grid max-w-[90rem] grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
        {cifras.map((c) => (
          <div key={c.texto} className="stat flex flex-col border-t border-line pt-5">
            <dt className="label order-2 mt-3 block text-smoke">{c.texto}</dt>
            <dd className="wide t-title order-1 font-semibold tabular-nums" aria-label={`${c.antes}${c.valor}${c.despues}`}>
              <span aria-hidden="true">
                {c.antes}
                <span className="stat-num" data-to={c.valor}>{c.valor}</span>
                <span className="text-ember">{c.despues}</span>
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function WorkRows() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('.work-row', root.current).forEach((row) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 92%' } });
        tl.from(row.querySelector('.work-rule'), { scaleX: 0, duration: 1.1, ease: 'power3.inOut' }).from(
          row.querySelectorAll('.work-cell'),
          { yPercent: 110, opacity: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out' },
          0.25,
        );
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="px-5 pb-28 pt-10 sm:px-8 md:pb-36">
      <div className="mx-auto max-w-[90rem]">
        <Title lines={['Marcas y trabajos']} className="wide t-title font-semibold md:ml-[33.33%]" />
        <ul className="mt-10">
          {trabajos.map((t, i) => (
            <li key={t.marca} className="work-row relative grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-1 overflow-hidden py-6 md:grid-cols-12">
              <span className="work-rule absolute inset-x-0 top-0 h-px origin-left bg-line" />
              <span className="work-cell label text-smoke md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <span className="work-cell wide t-sub font-semibold md:col-span-6 md:col-start-5">{t.marca}</span>
              <span className="work-cell label col-start-2 text-smoke md:col-span-2 md:col-start-11 md:text-right">{t.detalle}</span>
            </li>
          ))}
        </ul>
        <div className="mt-10 md:ml-[33.33%]">
          <Link
            href="/trabajos"
            onClick={(e) => {
              e.preventDefault();
              goToPage('/trabajos');
            }}
            className="roll-host pop inline-flex h-11 items-center gap-3 rounded-full bg-night py-1.5 pl-5 pr-1.5 text-[0.9rem] text-bone"
          >
            <Roll>Ver todos los trabajos</Roll>
            <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-ember text-night">
              <SwapArrow />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ═════════════ 3. Servicios: las tarjetas suben y la palabra se queda ═════════════ */
export function ServicesStage({ tarjetas }: { tarjetas: Tarjeta[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const cards = q('.svc-cards')[0] as HTMLElement;
      const travel = () => window.innerHeight + cards.offsetHeight;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          // las tarjetas van más rápido que el dedo: con poco scroll recorren todo
          end: () => `+=${travel() * 0.62}`,
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(q('.svc-word'), { y: () => window.innerHeight * 0.18 }, { y: 0, duration: 0.8, ease: 'power2.out' }, 0)
        .fromTo(cards, { y: () => window.innerHeight }, { y: () => -cards.offsetHeight, duration: 4 }, 0.35)
        .to(q('.svc-word'), { y: () => -window.innerHeight * 0.2, duration: 0.8, ease: 'power1.in' }, 3.75);
    },
    { scope: root },
  );

  return (
    <section id="servicios" ref={root} className="relative h-[100svh] overflow-hidden bg-bone">
      <h2 className="svc-word wide pointer-events-none absolute inset-0 flex items-center justify-center t-giant font-semibold">
        Servicios
      </h2>
      <div className="svc-cards absolute left-1/2 top-0 z-10 flex w-[min(92vw,820px)] -translate-x-1/2 flex-col gap-[34vh]">
        {tarjetas.map((s, i) => (
          <article key={s.titulo} className="glass flex flex-col gap-4 rounded-[26px] border border-white/70 p-3 shadow-[0_40px_80px_-40px_rgba(22,21,20,0.45)] md:flex-row md:p-3.5">
            <Clip src={s.media} className="aspect-[4/3] w-full rounded-[18px] bg-night object-cover md:w-[46%]" />
            <div className="flex flex-col px-2 pb-2 md:py-3 md:pr-4">
              <span className="label text-smoke">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="wide t-sub mt-1 font-semibold">{s.titulo}</h3>
              <p className="mt-3 text-[0.98rem] leading-[1.6] text-[#4f4d48]">{s.texto}</p>
              <a href="#videos" className="roll-host pop mt-5 inline-flex w-fit items-center gap-3 rounded-full border border-line bg-bone py-1.5 pl-4 pr-1.5 text-[0.85rem] md:mt-auto">
                <Roll>Ver ejemplos</Roll>
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-night text-bone">
                  <SwapArrow />
                </span>
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ═════════════ 4. Proceso: la barra se llena y los pasos aparecen en orden ═════════════ */
export function ProcessStage({ pasos }: { pasos: Paso[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const steps = q('.pr-step');
      const mm = gsap.matchMedia();
      const show = { opacity: 1, y: 0, filter: 'blur(0px)' };
      const hide = { opacity: 0, y: 40, filter: 'blur(10px)' };

      mm.add('(min-width: 768px)', () => {
        const n = steps.length;
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root.current, start: 'top top', end: '+=180%', pin: true, scrub: 0.5, anticipatePin: 1 },
        });
        tl.to({}, { duration: 0.4 }) // reposo al llegar
          .fromTo(q('.pr-fill'), { scaleX: 0 }, { scaleX: 1, duration: 4 }, 0.4)
          .fromTo(q('.pr-dot'), { left: '0%' }, { left: '100%', duration: 4 }, 0.4);
        steps.forEach((s, i) => {
          tl.fromTo(s, hide, { ...show, duration: 0.5, ease: 'power2.out' }, 0.4 + (4 * i) / n);
        });
        tl.to({}, { duration: 0.6 });
      });

      mm.add('(max-width: 767px)', () => {
        steps.forEach((s) => {
          gsap.fromTo(s, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 85%' } });
        });
        gsap.fromTo(q('.pr-vfill'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: q('.pr-list')[0], start: 'top 70%', end: 'bottom 70%', scrub: 0.4 } });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="proceso" ref={root} className="relative bg-bone px-5 py-24 sm:px-8 md:flex md:h-[100svh] md:flex-col md:justify-center md:py-0">
      <div className="mx-auto w-full max-w-[90rem]">
        <Title lines={['Proceso']} className="wide t-title font-semibold" />
        <div className="relative mt-10 hidden h-px bg-line md:block">
          <span className="pr-fill absolute inset-0 origin-left bg-night" />
          <span className="pr-dot absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember" />
        </div>
        <ol className="pr-list relative mt-10 grid gap-10 pl-8 md:grid-cols-4 md:gap-5 md:pl-0">
          <span className="absolute bottom-0 left-[5px] top-0 w-px bg-line md:hidden" />
          <span className="pr-vfill absolute bottom-0 left-[5px] top-0 w-px origin-top bg-night md:hidden" />
          {pasos.map((p, i) => (
            <li key={p.paso} className="pr-step">
              <div className="relative overflow-hidden rounded-[16px] bg-night">
                <Clip src={p.media} className="aspect-[16/10] w-full object-cover opacity-80" />
                <div className="absolute inset-0 bg-gradient-to-t from-night/70 to-transparent" />
                <span className="wide absolute bottom-3 left-4 text-[clamp(1.2rem,1.8vw,1.6rem)] font-semibold text-bone">{p.paso}</span>
              </div>
              <span className="label mt-4 block text-smoke">{String(i + 1).padStart(2, '0')}</span>
              <p className="mt-1 max-w-[22rem] text-[0.98rem] leading-[1.6] text-[#4f4d48]">{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ═════════════ 5. Planes: el video crece entre las dos palabras ═════════════
   Crece hasta llenar la pantalla cambiando de clip, se oscurece, aparece la
   carpeta con pestañas y, al seguir, sube el blanco con borde de magma. */
export function PlanesStage({ clips }: { clips: string[] }) {
  const root = useRef<HTMLElement>(null);
  const last = useRef<HTMLVideoElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const cv = q('.veil')[0] as HTMLCanvasElement;
      const veil = { p: 0 };
      const paint = () => paintVeil(cv, veil.p, BONE);
      paint();
      const clips = q('.pl-clip');
      const frame0 = () => {
        const W = window.innerWidth;
        const H = window.innerHeight;
        const fh = Math.min(H * 0.34, 300);
        const fw = fh * 0.82;
        return `inset(${(H - fh) / 2}px ${(W - fw) / 2}px ${(H - fh) / 2}px ${(W - fw) / 2}px round 16px)`;
      };

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=420%',
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: paint,
        },
      });
      tl.fromTo(q('.pl-frame'), { clipPath: frame0 }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 4, ease: 'power2.inOut' }, 0)
        .to(q('.pl-left'), { x: () => -window.innerWidth * 0.6, duration: 3.6, ease: 'power2.in' }, 0)
        .to(q('.pl-right'), { x: () => window.innerWidth * 0.6, duration: 3.6, ease: 'power2.in' }, 0);
      clips.forEach((c, i) => {
        if (i > 0) tl.fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.6 + i * 0.9);
      });
      tl.fromTo(q('.pl-shade'), { opacity: 0 }, { opacity: 0.62, duration: 0.8 }, 3.6)
        .fromTo(q('.pl-content'), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power2.out' }, 4.1)
        .to({}, { duration: 2.6 }, 5)
        .to(q('.pl-content'), { autoAlpha: 0, y: -40, duration: 0.8 }, 7.6)
        .to(veil, { p: 1, duration: 2.2, onUpdate: paint }, 7.8);

      // Imán de la carpeta: si se suelta el scroll mientras la carpeta está
      // llegando, la página se acomoda sola. Antes de la mitad vuelve al
      // inicio de la llegada; después, a la carpeta completa.
      const st = tl.scrollTrigger!;
      const FOLDER = 4.1;
      const ARRIVE = 0.9;
      const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
      let snapCall: gsap.core.Tween | null = null;
      const onEnd = () => {
        const lenis = window.__lenis;
        if (!lenis || window.__jumping || prefersReduced()) return;
        const total = tl.duration();
        const p0 = FOLDER / total;
        const p1 = (FOLDER + ARRIVE) / total;
        const p = st.progress;
        if (!st.isActive || p <= p0 + 0.002 || p >= p1 - 0.002) return;
        const target = p < (p0 + p1) / 2 ? p0 : p1;
        const y = st.start + (st.end - st.start) * target;
        const dist = Math.abs(y - window.scrollY) / window.innerHeight;
        snapCall?.kill();
        snapCall = gsap.delayedCall(0.12, () =>
          lenis.scrollTo(y, { duration: Math.min(0.8, Math.max(0.35, dist * 1.6)), easing: ease }),
        );
      };
      ScrollTrigger.addEventListener('scrollEnd', onEnd);

      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (s) => {
          if (s.isActive) last.current?.play().catch(() => {});
          else last.current?.pause();
        },
      });
      return () => {
        snapCall?.kill();
        ScrollTrigger.removeEventListener('scrollEnd', onEnd);
      };
    },
    { scope: root },
  );

  return (
    <section id="planes" ref={root} className="relative h-[100svh] overflow-hidden bg-bone">
      <div className="pl-frame absolute inset-0 overflow-hidden bg-night">
        {clips.map((c, i) => (
          <Clip
            key={c}
            src={c}
            loop
            videoRef={i === clips.length - 1 ? last : undefined}
            className="pl-clip absolute inset-0 h-full w-full object-cover"
            style={{ opacity: i === 0 ? 1 : 0 }}
          />
        ))}
        <div className="pl-shade absolute inset-0 bg-night opacity-0" />
      </div>

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-[calc(min(34svh,300px)*0.82+4rem)] px-4">
        <span className="pl-left wide text-[clamp(1.6rem,5.4vw,5.4rem)] font-semibold leading-none">{planes.palabras[0]}</span>
        <span className="pl-right wide text-[clamp(1.6rem,5.4vw,5.4rem)] font-semibold leading-none text-smoke">{planes.palabras[1]}</span>
      </div>

      <div className="pl-content invisible absolute inset-0 z-10 flex flex-col justify-start overflow-y-auto px-5 pb-6 pt-20 opacity-0 sm:px-8 md:justify-center md:pb-0 md:pt-0">
        <div className="mx-auto w-full max-w-[860px]">
          <h2 className="wide t-title mb-6 font-semibold text-bone">{planes.palabras.join(' ')}</h2>
          <PlanFolder opciones={planes.opciones} nota={planes.nota} whatsapp={perfil.whatsapp} />
        </div>
      </div>

      <VeilCanvas className="z-20" />
    </section>
  );
}

/* ═════════════ 6. Contacto: palabra gigante y formulario de cristal encima ═════════════ */
export function ContactStage() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const st = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 };
      gsap.fromTo(q('.ct-word'), { y: -40 }, { y: 60, ease: 'none', scrollTrigger: st });
      gsap.fromTo(q('.ct-card'), { y: 160 }, { y: -60, ease: 'none', scrollTrigger: st });
    },
    { scope: root },
  );
  return (
    <section id="contacto" ref={root} className="relative overflow-hidden bg-bone px-5 pb-28 pt-24 sm:px-8">
      <div className="ct-word">
        <Title lines={['Contacto']} className="wide t-giant text-center font-semibold" />
      </div>
      <div className="ct-card glass relative z-10 mx-auto -mt-[5vw] max-w-[760px] rounded-[26px] border border-white/70 p-5 shadow-[0_40px_90px_-40px_rgba(22,21,20,0.45)] md:p-8">
        <p className="wide mb-6 text-[1.3rem] font-semibold">Cuéntame tu proyecto</p>
        <ContactForm whatsapp={perfil.whatsapp} servicios={servicios.map((s) => s.titulo)} />
        <div className="label mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-smoke">
          <a href={`mailto:${perfil.email}`} className="roll-host hover:text-night">
            <Roll>{perfil.email}</Roll>
          </a>
          <a href={perfil.cv} target="_blank" rel="noopener noreferrer" className="roll-host hover:text-night">
            <Roll>Descargar mi CV</Roll>
          </a>
        </div>
      </div>
    </section>
  );
}

/* ═════════════ Nombre gigante del pie, letra por letra ═════════════ */
export function FooterName() {
  const root = useRef<HTMLParagraphElement>(null);
  useGSAP(
    () => {
      gsap.from(gsap.utils.toArray('.fn-char', root.current), {
        yPercent: 105,
        rotate: 6,
        stagger: 0.03,
        duration: 0.9,
        ease: 'power4.out',
        scrollTrigger: { trigger: root.current, start: 'top 92%' },
      });
    },
    { scope: root },
  );
  return (
    <p ref={root} className="wide t-giant font-semibold">
      <span className="sr-only">{`${perfil.nombre} ${perfil.apellido}`}</span>
      {[perfil.nombre, perfil.apellido].map((word, w) => (
        <span key={word} className="block overflow-hidden pb-[0.04em]" aria-hidden="true">
          {word.split('').map((c, i) => (
            <span key={i} className="fn-char inline-block origin-[0%_100%]">{c}</span>
          ))}
          {w === 1 && <span className="fn-char inline-block text-ember">.</span>}
        </span>
      ))}
    </p>
  );
}
