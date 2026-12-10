'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

/* ───────────── Texto con letras que ruedan al pasar el mouse ───────────── */
export function Roll({ children }: { children: string }) {
  return (
    <>
      <span className="sr-only">{children}</span>
      <span className="roll" aria-hidden="true">
        {children.split('').map((ch, i) => (
          <span key={i} style={{ transitionDelay: `${i * 14}ms` }}>
            {ch}
          </span>
        ))}
      </span>
    </>
  );
}

/* ───────────── Aparece al entrar en pantalla ───────────── */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('in');
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ───────────── Menú flotante en píldora ───────────── */
const links = [
  { href: '#sobre-mi', label: 'Sobre mí' },
  { href: '#videos', label: 'Videos' },
  { href: '#servicios', label: 'Servicios' },
  { href: '#proceso', label: 'Proceso' },
  { href: '#contacto', label: 'Contacto' },
  { href: '#preguntas', label: 'Preguntas' },
];

export function FloatingNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = open ? 'hidden' : '';
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <div className="fixed left-1/2 top-4 z-50 flex -translate-x-1/2 gap-1.5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="menu-overlay"
          className="roll-host flex items-center gap-3 rounded-full bg-night/85 py-2 pl-4 pr-3 text-[0.85rem] text-bone backdrop-blur-md"
        >
          <Roll>{open ? 'Cerrar' : 'Menú'}</Roll>
          <span className={`h-1.5 w-1.5 rounded-full bg-bone transition-transform duration-300 ${open ? 'scale-[2.2]' : ''}`} />
        </button>
        <a
          href="#contacto"
          onClick={() => setOpen(false)}
          className="roll-host flex items-center gap-3 rounded-full bg-night/85 py-1.5 pl-4 pr-1.5 text-[0.85rem] text-bone backdrop-blur-md"
        >
          <Roll>Contacto</Roll>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ember text-night">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </a>
      </div>

      <div
        id="menu-overlay"
        className={`fixed inset-0 z-40 flex flex-col justify-end bg-night px-5 pb-10 text-bone transition-[clip-path] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] sm:px-10 ${
          open ? '[clip-path:inset(0_0_0_0)]' : 'pointer-events-none [clip-path:inset(0_0_100%_0)]'
        }`}
        aria-hidden={!open}
      >
        <nav aria-label="Secciones">
          <ul>
            {links.map((l, i) => (
              <li key={l.href} className="overflow-hidden border-t border-line-dark">
                <a
                  href={l.href}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className="roll-host flex items-baseline justify-between py-2 transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.1,1)]"
                  style={{ transform: open ? 'none' : 'translateY(100%)', transitionDelay: open ? `${150 + i * 50}ms` : '0ms' }}
                >
                  <span className="wide text-[clamp(2.4rem,8vw,6rem)] font-medium leading-[1.05]">
                    <Roll>{l.label}</Roll>
                  </span>
                  <span className="label text-smoke">{String(i + 1).padStart(2, '0')}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}

/* ───────────── Frase que se ilumina palabra por palabra ───────────── */
export function ScrollWords({ text, image }: { text: string; image: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const words = text.split(' ');

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      setProgress(p);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const lit = Math.round(progress * 1.15 * words.length);

  return (
    <div ref={ref} className="relative h-[220vh]">
      <div className="sticky top-0 flex h-[100svh] items-center">
        <p className="wide max-w-[68rem] text-[clamp(1.6rem,3.6vw,3.4rem)] font-medium leading-[1.08]">
          <img
            src={image}
            alt=""
            className="mr-3 inline-block h-[0.85em] w-[1.6em] translate-y-[0.06em] rounded-[0.2em] object-cover object-[50%_30%] grayscale"
          />
          {words.map((w, i) => (
            <span key={i} className={`transition-colors duration-300 ${i < lit ? 'text-bone' : 'text-[#3d3b38]'}`}>
              {w}{' '}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

/* ───────────── Mazo de videos ───────────── */
type Video = { marca: string; tipo: string; src: string };

const fan = [
  { x: 0, y: 0, r: 0, s: 1 },
  { x: 34, y: -10, r: 6, s: 0.95 },
  { x: -30, y: -16, r: -5, s: 0.91 },
  { x: 58, y: -22, r: 10, s: 0.87 },
];

export function VideoDeck({ videos }: { videos: Video[] }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState<Video | null>(null);
  const startX = useRef<number | null>(null);
  const n = videos.length;

  const next = useCallback(() => setActive((a) => (a + 1) % n), [n]);
  const prev = useCallback(() => setActive((a) => (a - 1 + n) % n), [n]);

  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPlaying(null);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [playing]);

  const current = videos[active];

  return (
    <div>
      <div
        className="relative mx-auto h-[min(68vh,640px)] select-none"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') next();
          if (e.key === 'ArrowLeft') prev();
        }}
      >
        {videos.map((v, i) => {
          const d = (i - active + n) % n;
          const f = fan[Math.min(d, fan.length - 1)];
          const visible = d < fan.length;
          return (
            <button
              key={v.src}
              type="button"
              tabIndex={d === 0 ? 0 : -1}
              aria-label={d === 0 ? `Ver video de ${v.marca}` : undefined}
              aria-hidden={d !== 0}
              onClick={() => (d === 0 ? setPlaying(v) : setActive(i))}
              className="absolute left-1/2 top-1/2 aspect-[9/16] h-full overflow-hidden rounded-[18px] bg-night shadow-[0_30px_60px_-20px_rgba(22,21,20,0.45)] transition-all duration-700 ease-[cubic-bezier(0.2,0.7,0.1,1)]"
              style={{
                transform: `translate(-50%, -50%) translate(${f.x}px, ${f.y}px) rotate(${f.r}deg) scale(${f.s})`,
                zIndex: n - d,
                opacity: visible ? 1 : 0,
              }}
            >
              <video
                src={`${encodeURI(v.src)}#t=0.5`}
                muted
                playsInline
                preload="metadata"
                className="pointer-events-none h-full w-full object-cover"
              />
              {d === 0 && (
                <span className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-bone/90 px-4 py-2 text-[0.8rem] text-night backdrop-blur">
                  <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor" aria-hidden="true"><path d="M0 0l10 6-10 6z" /></svg>
                  Ver video
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mx-auto mt-10 flex max-w-md items-center justify-between gap-4">
        <button type="button" onClick={prev} aria-label="Video anterior" className="flex h-11 w-11 items-center justify-center rounded-full border border-line hover:bg-night hover:text-bone">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        </button>
        <div className="text-center" aria-live="polite">
          <p className="wide text-[1.15rem] font-medium">{current.marca}</p>
          <p className="label mt-1 text-smoke">
            {current.tipo} · {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
          </p>
        </div>
        <button type="button" onClick={next} aria-label="Video siguiente" className="flex h-11 w-11 items-center justify-center rounded-full border border-line hover:bg-night hover:text-bone">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div>

      {playing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Video de ${playing.marca}`}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-night/95 p-4"
          onClick={() => setPlaying(null)}
        >
          <video
            src={encodeURI(playing.src)}
            controls
            autoPlay
            playsInline
            className="max-h-[88vh] max-w-full rounded-[14px]"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            onClick={() => setPlaying(null)}
            className="roll-host absolute right-4 top-4 rounded-full bg-bone px-4 py-2 text-[0.85rem] text-night"
            autoFocus
          >
            <Roll>Cerrar</Roll>
          </button>
          <p className="label absolute bottom-5 left-1/2 -translate-x-1/2 text-smoke">{playing.marca}</p>
        </div>
      )}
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

  const field = 'mt-2 w-full border-b border-line-dark bg-transparent pb-3 text-[1.05rem] text-bone outline-none placeholder:text-[#5d5a55] focus:border-ember';

  return (
    <form onSubmit={send} className="grid gap-8">
      <label className="block">
        <span className="label text-smoke">Nombre *</span>
        <input required value={nombre} onChange={(e) => setNombre(e.target.value)} className={field} placeholder="Tu nombre o el de tu marca" autoComplete="name" />
      </label>
      <label className="block">
        <span className="label text-smoke">Servicio</span>
        <select value={servicio} onChange={(e) => setServicio(e.target.value)} className={`${field} appearance-none`}>
          <option value="" className="bg-night">¿Qué necesitas?</option>
          {servicios.map((s) => (
            <option key={s} value={s} className="bg-night">{s}</option>
          ))}
          <option value="Otra cosa" className="bg-night">Otra cosa</option>
        </select>
      </label>
      <label className="block">
        <span className="label text-smoke">Detalles del proyecto *</span>
        <textarea required rows={4} value={detalles} onChange={(e) => setDetalles(e.target.value)} className={`${field} resize-none`} placeholder="Qué quieres grabar, para qué red y para cuándo" />
      </label>
      <button type="submit" className="roll-host flex w-fit items-center gap-3 rounded-full bg-ember py-2 pl-6 pr-2 text-night">
        <Roll>Enviar por WhatsApp</Roll>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-night text-ember">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </button>
      <p className="label text-[#6f6c67]">El mensaje se abre en WhatsApp para que lo revises antes de enviarlo.</p>
    </form>
  );
}

/* ───────────── Preguntas frecuentes ───────────── */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="border-t border-line">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <li key={it.q} className="border-b border-line">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="grid w-full grid-cols-[3rem_1fr_auto] items-center gap-4 py-6 text-left"
            >
              <span className="label text-smoke">{String(i + 1).padStart(2, '0')}</span>
              <span className="wide text-[clamp(1.05rem,1.8vw,1.5rem)] font-medium">{it.q}</span>
              <span className={`flex h-9 w-9 items-center justify-center rounded-full border border-line transition-transform duration-500 ${isOpen ? 'rotate-45 bg-night text-bone' : ''}`} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
              </span>
            </button>
            <div className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.2,0.7,0.1,1)] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <div className="overflow-hidden">
                <p className="max-w-[40rem] pb-7 pl-[4rem] text-[1.02rem] leading-[1.6] text-[#55534e]">{it.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
