'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { goToPage, jumpTo, lockScroll, prefersReduced, targetY } from './scroll';

/* ───────────── Letras que ruedan desde el centro ─────────────
   Cada letra va en una celda que la recorta, con dos copias apiladas. Al pasar
   el cursor la pila sube una letra; las del centro salen primero (30 ms por
   letra hacia los lados) y la copia nueva destella en naranja. */
export function Roll({ children }: { children: string }) {
  const chars = children.split('');
  const mid = (chars.length - 1) / 2;
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="roll" aria-hidden="true">
        {chars.map((ch, i) => (
          <span key={i} className="roll-c" style={{ ['--d' as string]: `${Math.round(Math.abs(i - mid) * 30)}ms` }}>
            <span>
              <span>{ch}</span>
              <span>{ch}</span>
            </span>
          </span>
        ))}
      </span>
    </>
  );
}

/* ───────────── Flecha que sale por la derecha y entra por la izquierda ───────────── */
export function SwapArrow({ className = '', onLoad = false }: { className?: string; onLoad?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    const host = svg?.closest('.roll-host, a, button');
    if (!svg || !host) return;
    const swap = () => {
      svg.classList.remove('arrow-swap');
      void svg.getBoundingClientRect();
      svg.classList.add('arrow-swap');
    };
    host.addEventListener('mouseenter', swap);
    host.addEventListener('mouseleave', swap);
    const t = onLoad ? window.setTimeout(swap, 1500) : 0;
    return () => {
      window.clearTimeout(t);
      host.removeEventListener('mouseenter', swap);
      host.removeEventListener('mouseleave', swap);
    };
  }, [onLoad]);
  return (
    <svg ref={ref} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/* ───────────── Menú: isla que se despliega con rebote ───────────── */
const secciones = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#enfoque', label: 'Enfoque' },
  { href: '#sobre-mi', label: 'Sobre mí' },
  { href: '#videos', label: 'Mejores videos' },
  { href: '#marcas', label: 'Marcas' },
  { href: '#servicios', label: 'Servicios' },
  { href: '#proceso', label: 'Proceso' },
  { href: '#planes', label: 'Planes' },
  { href: '#contacto', label: 'Contacto' },
  { href: '#preguntas', label: 'Preguntas frecuentes' },
  { href: '/trabajos', label: 'Todos los trabajos' },
];

/* Enlace oculto para teclado: aparece al pulsar Tab y salta la intro animada. */
export function SkipIntro() {
  return (
    <a
      href="#marcas"
      onClick={(e) => {
        e.preventDefault();
        jumpTo('#marcas');
        document.getElementById('marcas')?.focus({ preventScroll: true });
      }}
      className="skip"
    >
      Saltar la intro
    </a>
  );
}

export function FloatingNav() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  const island = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closed = useRef({ w: 112, h: 40 });

  useLayoutEffect(() => {
    if (toggle.current) closed.current = { w: toggle.current.offsetWidth, h: toggle.current.offsetHeight };
    gsap.set(island.current, { width: closed.current.w, height: closed.current.h });
  }, []);

  useEffect(() => {
    const isl = island.current;
    const pnl = panel.current;
    if (!isl || !pnl) return;
    const items = pnl.querySelectorAll('[data-item]');
    const fast = prefersReduced();
    gsap.killTweensOf([isl, items, toggle.current, pnl]);
    if (open) {
      const y = window.scrollY + window.innerHeight * 0.45;
      let idx = 0;
      secciones.forEach((s, i) => {
        if (!s.href.startsWith('#')) return;
        const t = targetY(s.href);
        if (t != null && t <= y) idx = i;
      });
      setCurrent(idx);
      gsap.to(toggle.current, { autoAlpha: 0, duration: 0.15 });
      gsap.set(pnl, { autoAlpha: 1 });
      gsap.to(isl, {
        width: Math.min(300, window.innerWidth - 150),
        height: pnl.scrollHeight,
        borderRadius: 22,
        duration: fast ? 0 : 0.7,
        ease: 'back.out(1.25)',
      });
      gsap.fromTo(items, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: fast ? 0 : 0.5, stagger: 0.03, delay: 0.12, ease: 'power3.out' });
    } else {
      gsap.to(items, { opacity: 0, duration: 0.12 });
      gsap.to(isl, {
        width: closed.current.w,
        height: closed.current.h,
        borderRadius: 999,
        duration: fast ? 0 : 0.55,
        ease: 'back.out(1.1)',
        onComplete: () => {
          gsap.set(pnl, { autoAlpha: 0 });
        },
      });
      gsap.to(toggle.current, { autoAlpha: 1, duration: 0.25, delay: 0.25 });
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!island.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    if (href.startsWith('/')) goToPage(href);
    else jumpTo(href, document.getElementById('nav-bar'));
  };

  return (
    <div id="nav-bar" className="nav-in fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-start gap-1.5">
      <div
        ref={island}
        className={`relative overflow-hidden rounded-[999px] bg-night/90 text-bone shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] backdrop-blur-md ${open ? '' : 'pop'}`}
      >
        <button
          ref={toggle}
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="menu-panel"
          className="roll-host absolute left-0 top-0 flex h-10 items-center gap-3 whitespace-nowrap py-2 pl-4 pr-4 text-[0.85rem]"
        >
          <Roll>Menú</Roll>
          <span className="h-1.5 w-1.5 rounded-full bg-bone" />
        </button>

        <div ref={panel} id="menu-panel" className="invisible absolute left-0 top-0 w-[min(300px,calc(100vw-150px))] p-2 opacity-0">
          <div data-item className="flex items-center justify-between px-3 pb-2 pt-1.5">
            <span className="label text-smoke">Secciones</span>
            <button type="button" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="roll-host label text-smoke hover:text-bone">
              <Roll>Cerrar</Roll>
            </button>
          </div>
          <nav aria-label="Secciones">
            <ul>
              {secciones.map((s, i) => (
                <li key={s.href} data-item>
                  <a
                    href={s.href}
                    onClick={go(s.href)}
                    tabIndex={open ? 0 : -1}
                    className={`roll-host flex items-center gap-3 rounded-[12px] px-3 py-[0.45rem] text-[0.92rem] transition-colors hover:bg-white/10 ${current === i ? 'bg-white/[0.06]' : ''}`}
                  >
                    <span className="label w-5 text-smoke">{String(i + 1).padStart(2, '0')}</span>
                    <Roll>{s.label}</Roll>
                    {current === i && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-ember" aria-label="(estás aquí)" />}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <a
        href="#contacto"
        onClick={go('#contacto')}
        className="roll-host pop flex h-10 items-center gap-3 rounded-full bg-night/90 py-1.5 pl-4 pr-1.5 text-[0.85rem] text-bone shadow-[0_18px_40px_-18px_rgba(0,0,0,0.6)] backdrop-blur-md"
      >
        <Roll>Contacto</Roll>
        <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-ember text-night">
          <SwapArrow onLoad />
        </span>
      </a>
    </div>
  );
}

/* ───────────── Pila de videos que se abre en galería ───────────── */
type Video = { marca: string; tipo: string; src: string; categoria?: string };

const pile = [
  { x: 0, y: 0, r: 0, s: 1 },
  { x: -30, y: -10, r: -4, s: 0.95 },
  { x: 28, y: -18, r: 4, s: 0.9 },
  { x: -46, y: -24, r: -7, s: 0.85 },
];

export function VideoStack({ videos }: { videos: Video[] }) {
  const box = useRef<HTMLDivElement>(null);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [gallery, setGallery] = useState(false);
  const [hover, setHover] = useState(false);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  const n = videos.length;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const close = () => {
    setGallery(false);
    setPlaying(false);
  };

  useEffect(() => {
    // el título de la sección se esconde mientras la galería está abierta
    document.documentElement.toggleAttribute('data-gallery', gallery);
    // al cerrar, el foco vuelve a donde estaba antes de abrir
    if (wasOpen.current && !gallery) opener.current?.focus({ preventScroll: true });
    wasOpen.current = gallery;
  }, [gallery]);

  useEffect(() => {
    if (!gallery) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => {
      // Tab no sale de la galería mientras está abierta
      if (e.key === 'Tab' && box.current) {
        const items = Array.from(
          box.current.querySelectorAll<HTMLElement>('button, a[href], video[controls]'),
        ).filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const inside = box.current.contains(document.activeElement);
        if (e.shiftKey && (document.activeElement === first || !inside)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') pick((active + 1) % n);
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') pick((active - 1 + n) % n);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      lockScroll(false);
    };
  });

  useEffect(() => {
    vids.current.forEach((v, i) => {
      if (!v) return;
      if (playing && i === active) {
        v.muted = false;
        v.controls = true;
        v.play().catch(() => {});
      } else {
        v.pause();
        v.controls = false;
        v.muted = true;
      }
    });
  }, [playing, active]);

  const open = () => {
    // la galería siempre se abre con la sección quieta y centrada
    const y = window.__anchors?.['#videos'];
    if (y != null && Math.abs(window.scrollY - y) > 4) window.__lenis?.scrollTo(y, { immediate: true, force: true });
    opener.current = document.activeElement as HTMLElement | null;
    setGallery(true);
  };

  const pick = (i: number) => {
    setPlaying(false);
    setActive(i);
  };

  const narrow = size.w < 760;
  const cardH = gallery ? (narrow ? size.h * 0.74 : size.h * 1.12) : Math.min(size.h, 560);
  const cardW = (cardH * 9) / 16;

  const layout = (i: number) => {
    const d = (i - active + n) % n;
    if (!gallery) {
      const f = pile[Math.min(d, pile.length - 1)];
      const k = hover ? 2.6 : 1;
      return { x: f.x * k, y: f.y * (hover ? 1.4 : 1), r: f.r * (hover ? 2 : 1), s: f.s, o: d < pile.length ? 1 : 0, z: n - d };
    }
    if (d === 0) return { x: narrow ? 0 : -size.w * 0.06, y: narrow ? -size.h * 0.11 : -size.h * 0.1, r: 0, s: 1, o: 1, z: n + 1 };
    const t = narrow ? 0.17 : 0.2;
    const tw = cardW * t;
    const th = cardH * t;
    const slot = Math.min(d, 5);
    const visible = d <= 5 ? 1 : 0;
    if (narrow) return { x: (slot - 3) * (tw + 8), y: size.h / 2 - th / 2, r: 0, s: t, o: visible, z: n - d };
    return { x: -size.w / 2 + tw / 2 + 4, y: (slot - 3) * (th + 10), r: 0, s: t, o: visible, z: n - d };
  };

  const cur = videos[active];

  return (
    <div className="relative">
      <div
        ref={box}
        role={gallery ? 'dialog' : undefined}
        aria-modal={gallery ? true : undefined}
        aria-label={gallery ? 'Galería de videos' : undefined}
        className="relative mx-auto h-[min(56vh,540px)] w-full select-none"
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onClick={(e) => {
          if (gallery && e.target === e.currentTarget) close();
        }}
      >
        {size.h > 0 &&
          videos.map((v, i) => {
            const L = layout(i);
            const isMain = i === active;
            return (
              <div
                key={v.src}
                className="absolute left-1/2 top-1/2 overflow-hidden rounded-[18px] bg-night shadow-[0_30px_60px_-24px_rgba(22,21,20,0.55)]"
                style={{
                  width: cardW,
                  height: cardH,
                  marginLeft: -cardW / 2,
                  marginTop: -cardH / 2,
                  transform: `translate(${L.x}px, ${L.y}px) rotate(${L.r}deg) scale(${L.s})`,
                  opacity: L.o,
                  zIndex: L.z,
                  transition: 'transform 0.85s var(--ease-window), opacity 0.5s ease, width 0.85s var(--ease-window), height 0.85s var(--ease-window), margin 0.85s var(--ease-window)',
                  pointerEvents: L.o ? 'auto' : 'none',
                }}
              >
                <video
                  ref={(el) => {
                    vids.current[i] = el;
                  }}
                  src={`${encodeURI(v.src)}#t=0.5`}
                  muted
                  playsInline
                  preload="metadata"
                  className={`h-full w-full object-cover ${playing && isMain ? '' : 'pointer-events-none'}`}
                />
                {!(playing && isMain) && (
                  <button
                    type="button"
                    aria-label={!gallery ? 'Abrir galería de videos' : isMain ? `Reproducir video de ${v.marca}` : `Ver video de ${v.marca}`}
                    tabIndex={(!gallery && isMain) || gallery ? 0 : -1}
                    onClick={() => {
                      if (!gallery) open();
                      else if (isMain) setPlaying(true);
                      else pick(i);
                    }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    {gallery && isMain && (
                      <span className="pop flex h-16 w-16 items-center justify-center rounded-full bg-ember text-night">
                        <svg width="18" height="20" viewBox="0 0 10 12" fill="currentColor" aria-hidden="true"><path d="M0 0l10 6-10 6z" /></svg>
                      </span>
                    )}
                  </button>
                )}
              </div>
            );
          })}

        {gallery && (
          <>
            <div key={active} className="pointer-events-none absolute right-0 top-1/2 hidden w-[min(26vw,300px)] -translate-y-1/2 md:block">
              <p className="label inline-block rounded-full border border-line px-2.5 py-0.5 text-smoke">{cur.tipo}</p>
              <p className="wide mt-4 text-[1.6rem] font-semibold leading-tight">{cur.marca}</p>
              <p className="label mt-3 text-smoke">
                {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar galería"
              className="pop absolute -top-2 right-0 z-[100] flex h-10 w-10 items-center justify-center rounded-full border border-line bg-bone"
              autoFocus
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </>
        )}
      </div>
      <p className={`label mt-5 text-center text-smoke transition-opacity duration-500 ${gallery ? 'opacity-0' : ''}`}>Pulsa para ver</p>
    </div>
  );
}

/* ───────────── Formulario que abre WhatsApp ───────────── */
export function ContactForm({ whatsapp, servicios }: { whatsapp: string; servicios: string[] }) {
  const [nombre, setNombre] = useState('');
  const [servicio, setServicio] = useState('');
  const [detalles, setDetalles] = useState('');

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = [`Hola Rodrigo, soy ${nombre}.`, servicio && `Me interesa: ${servicio}.`, detalles].filter(Boolean).join('\n');
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };

  const field =
    'mt-2 w-full rounded-[12px] border border-line bg-white/70 px-4 py-3 text-[0.98rem] text-night outline-none transition-colors placeholder:text-[#a09d97] focus:border-night';

  return (
    <form onSubmit={send} className="grid gap-5 md:grid-cols-2">
      <label className="block">
        <span className="label text-smoke">Nombre *</span>
        <input required value={nombre} onChange={(e) => setNombre(e.target.value)} className={field} placeholder="Tu nombre o el de tu marca" autoComplete="name" />
      </label>
      <label className="block">
        <span className="label text-smoke">Servicio</span>
        <select value={servicio} onChange={(e) => setServicio(e.target.value)} className={`${field} appearance-none`}>
          <option value="">¿Qué necesitas?</option>
          {servicios.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
          <option value="Otra cosa">Otra cosa</option>
        </select>
      </label>
      <label className="block md:col-span-2">
        <span className="label text-smoke">Detalles del proyecto *</span>
        <textarea required rows={3} value={detalles} onChange={(e) => setDetalles(e.target.value)} className={`${field} resize-none`} placeholder="Qué quieres grabar, para qué red y para cuándo" />
      </label>
      <button type="submit" className="roll-host flex w-full items-center justify-center gap-3 rounded-full bg-night py-2 pl-6 pr-2 text-bone md:col-span-2">
        <Roll>Enviar por WhatsApp</Roll>
        <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-ember text-night">
          <SwapArrow />
        </span>
      </button>
      <p className="label text-smoke md:col-span-2">El mensaje se abre en WhatsApp para que lo revises antes de enviarlo.</p>
    </form>
  );
}

/* ───────────── Preguntas frecuentes ─────────────
   Computadora: al pasar por una pregunta se ilumina la fila y a la izquierda
   aparece un cuadro con la respuesta, alineado con la fila.
   Celular: la respuesta se abre debajo. */
export function Faq({ items }: { items: { q: string; a: string; tema: string }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [desk, setDesk] = useState(false);
  const [top, setTop] = useState(0);
  const rows = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (min-width: 1024px)');
    const set = () => setDesk(mq.matches);
    set();
    mq.addEventListener('change', set);
    return () => mq.removeEventListener('change', set);
  }, []);

  const show = (i: number) => {
    setActive(i);
    const r = rows.current[i];
    if (r) setTop(r.offsetTop + r.offsetHeight / 2);
  };

  return (
    <div className="relative" onMouseLeave={() => desk && setActive(null)}>
      {desk && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 z-10 w-[30%] -translate-y-1/2 rounded-[14px] bg-night p-5 text-[0.95rem] leading-[1.55] text-bone shadow-[0_24px_50px_-20px_rgba(0,0,0,0.5)]"
          style={{
            top,
            opacity: active === null ? 0 : 1,
            transform: `translateY(-50%) scale(${active === null ? 0.94 : 1})`,
            transition: 'top 0.45s var(--ease-window), opacity 0.3s ease, transform 0.45s var(--ease-pop)',
          }}
        >
          {active !== null && items[active].a}
        </div>
      )}
      <ul className="border-t border-line">
        {items.map((it, i) => {
          const on = active === i;
          return (
            <li
              key={it.q}
              ref={(el) => {
                rows.current[i] = el;
              }}
              className={`border-b border-line transition-colors duration-300 ${on && desk ? 'bg-[#e6e4df]' : ''}`}
              onMouseEnter={() => desk && show(i)}
            >
              <button
                type="button"
                onClick={() => (desk ? show(i) : setActive(on ? null : i))}
                onFocus={() => desk && show(i)}
                aria-expanded={on}
                className="grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-4 px-2 py-5 text-left relative lg:grid-cols-[1fr_8rem] lg:pl-[36%]"
              >
                <span className="label text-smoke lg:absolute lg:left-2">{String(i + 1).padStart(2, '0')}</span>
                <span className="wide text-[clamp(0.98rem,1.4vw,1.15rem)] font-medium">{it.q}</span>
                <span className="label hidden text-right text-smoke lg:block">{it.tema}</span>
                <span className={`flex h-8 w-8 items-center justify-center rounded-full border border-line transition-transform duration-500 lg:hidden ${on ? 'rotate-45 bg-night text-bone' : ''}`} aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
                </span>
              </button>
              <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.2,0.7,0.1,1)] ${desk ? 'sr-only' : on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                  <p className="max-w-[40rem] pb-6 pl-[3.5rem] pr-4 text-[1rem] leading-[1.6] text-[#55534e]">{it.a}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ───────────── Carpeta con pestañas (Planes) ───────────── */
type Opcion = { pestana: string; titulo: string; incluye: string[] };

export function PlanFolder({ opciones, nota, whatsapp }: { opciones: Opcion[]; nota: string; whatsapp: string }) {
  const [sel, setSel] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const pill = useRef<HTMLSpanElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = tabs.current[sel];
    if (!t || !pill.current) return;
    gsap.to(pill.current, {
      x: t.offsetLeft,
      width: t.offsetWidth,
      duration: prefersReduced() ? 0 : 0.8,
      ease: 'elastic.out(1, 0.6)',
    });
    if (body.current && !prefersReduced()) {
      gsap.fromTo(
        body.current.querySelectorAll('[data-line]'),
        { y: 16, opacity: 0, filter: 'blur(6px)' },
        { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.6, stagger: 0.05, ease: 'power3.out' },
      );
    }
  }, [sel]);

  const o = opciones[sel];
  const msg = encodeURIComponent(`Hola Rodrigo, quiero un presupuesto de ${o.titulo}.`);

  return (
    <div className="glass-dark w-full max-w-[860px] rounded-[26px] border border-white/10 p-2 text-bone">
      <div role="tablist" aria-label="Planes" className="relative flex gap-1 overflow-x-auto rounded-[20px] bg-white/[0.04] p-1">
        <span ref={pill} className="absolute left-0 top-1 h-[calc(100%-0.5rem)] rounded-[16px] bg-white/[0.14]" aria-hidden="true" />
        {opciones.map((op, i) => (
          <button
            key={op.pestana}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            aria-selected={sel === i}
            onClick={() => setSel(i)}
            className={`roll-host relative z-10 whitespace-nowrap rounded-[16px] px-4 py-2.5 text-[0.85rem] transition-colors ${sel === i ? 'text-bone' : 'text-smoke hover:text-bone'}`}
          >
            <Roll>{op.pestana}</Roll>
          </button>
        ))}
      </div>
      <div ref={body} role="tabpanel" className="grid gap-8 p-5 md:grid-cols-2 md:p-7">
        <div>
          <p data-line className="label text-smoke">Plan</p>
          <p data-line className="wide t-sub mt-2 font-semibold">{o.titulo}</p>
          <p data-line className="mt-5 text-[0.95rem] leading-[1.6] text-[#bdbab4]">{nota}</p>
          <a
            data-line
            href={`https://wa.me/${whatsapp}?text=${msg}`}
            target="_blank"
            rel="noopener noreferrer"
            className="roll-host pop mt-6 inline-flex items-center gap-3 rounded-full bg-bone py-1.5 pl-5 pr-1.5 text-[0.9rem] text-night"
          >
            <Roll>Pedir presupuesto</Roll>
            <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-night text-bone">
              <SwapArrow />
            </span>
          </a>
        </div>
        <div>
          <p data-line className="label text-smoke">Incluye</p>
          <ul className="mt-3">
            {o.incluye.map((x) => (
              <li data-line key={x} className="flex items-center gap-3 border-b border-white/10 py-3 text-[0.95rem]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/30 text-[0.65rem]" aria-hidden="true">✓</span>
                {x}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
