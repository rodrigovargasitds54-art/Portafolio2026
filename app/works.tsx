'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import type { VideoItem } from './data';
import { Roll, SwapArrow } from './components';
import { goToPage, prefersReduced } from './scroll';

/* ═════════════ Página Trabajos ═════════════
   A la izquierda el video elegido y su ficha; a la derecha el filtro por
   categoría y la lista. El filtro recuerda la última categoría en la sesión
   y acepta ?cat= en la dirección (tiene prioridad). */
const ALL = 'Todos';
const slug = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
const nn = (n: number) => String(n).padStart(2, '0');
const mmss = (s?: number) => {
  if (s == null || !Number.isFinite(s)) return '';
  const t = Math.round(s);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

function Chevron({ dir }: { dir: 'left' | 'right' | 'down' }) {
  const d = dir === 'left' ? 'M15 6l-6 6 6 6' : dir === 'right' ? 'M9 6l6 6-6 6' : 'M6 9l6 6 6-6';
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function Works({ videos }: { videos: VideoItem[] }) {
  const cats = useMemo(() => [ALL, ...Array.from(new Set(videos.map((v) => v.categoria)))], [videos]);
  const filterBy = (c: string) => (c === ALL ? videos : videos.filter((v) => v.categoria === c));
  const count = (c: string) => filterBy(c).length;
  const [cat, setCat] = useState(ALL);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [menu, setMenu] = useState(false);
  const [dur, setDur] = useState<Record<string, number>>({});
  const list = useMemo(() => (cat === ALL ? videos : videos.filter((v) => v.categoria === cat)), [cat, videos]);
  const cur = list[active] ?? list[0];

  const root = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const pickRef = useRef<HTMLDivElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const busy = useRef(false);
  const enterFicha = useRef(false);
  const enterRows = useRef(false);

  // categoría inicial (sin animación) y aviso para que el inicio sepa que se vuelve de aquí
  useLayoutEffect(() => {
    sessionStorage.setItem('from-works', '1');
    const find = (s: string | null) => cats.find((c) => slug(c) === s);
    const c = find(new URLSearchParams(window.location.search).get('cat')) ?? find(sessionStorage.getItem('wkcat'));
    if (c && c !== ALL) setCat(c);
  }, [cats]);

  // entrada de la página, mientras la cortina se retira
  useLayoutEffect(() => {
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.from('.wk-line', { yPercent: 115, rotate: 4, duration: 0.9, stagger: 0.09, ease: 'power4.out', delay: 0.45 });
      gsap.from('.wk-in', { y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', delay: 0.55 });
    }, root);
    return () => ctx.revert();
  }, []);

  // la ficha nueva aparece: video con un leve zoom y luego el texto
  useLayoutEffect(() => {
    if (!enterFicha.current) return;
    enterFicha.current = false;
    const r = root.current!;
    const fast = prefersReduced();
    gsap.fromTo(
      r.querySelectorAll('.wk-stage > *'),
      { autoAlpha: 0, scale: 1.015 },
      { autoAlpha: 1, scale: 1, duration: fast ? 0 : 0.5, ease: 'power3.out' },
    );
    gsap.fromTo(
      r.querySelectorAll('.wk-info > *'),
      { autoAlpha: 0, y: 10 },
      { autoAlpha: 1, y: 0, duration: fast ? 0 : 0.45, stagger: fast ? 0 : 0.04, delay: fast ? 0 : 0.2, ease: 'power3.out' },
    );
  }, [active, cat]);

  // al cambiar de categoría: el rótulo sube y las filas entran escalonadas
  useLayoutEffect(() => {
    if (!enterRows.current) return;
    enterRows.current = false;
    const r = root.current!;
    const fast = prefersReduced();
    gsap.fromTo(
      r.querySelector('.wk-current-in'),
      { autoAlpha: 1, yPercent: 100 },
      { yPercent: 0, duration: fast ? 0 : 0.5, ease: 'power4.out' },
    );
    if (listRef.current)
      gsap.fromTo(
        listRef.current.children,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: fast ? 0 : 0.45, stagger: fast ? 0 : 0.035, ease: 'power3.out' },
      );
  }, [cat]);

  // menú de categorías
  useLayoutEffect(() => {
    const m = menuRef.current;
    if (!m) return;
    const fast = prefersReduced();
    if (menu) gsap.fromTo(m, { autoAlpha: 0, y: -6, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: fast ? 0 : 0.32, ease: 'power3.out' });
    else gsap.to(m, { autoAlpha: 0, y: -4, duration: fast ? 0 : 0.18, ease: 'power1.in' });
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    const onDown = (e: PointerEvent) => {
      if (!pickRef.current?.contains(e.target as Node)) setMenu(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [menu]);

  useEffect(() => {
    const v = player.current;
    if (!v) return;
    if (playing) {
      v.muted = false;
      v.play().catch(() => {});
    } else v.pause();
  }, [playing, cur]);

  // la ficha actual se desvanece y se cambia por otra
  const show = (i: number, nextCat?: string) => {
    if (busy.current || (nextCat == null && i === active)) return;
    busy.current = true;
    setPlaying(false);
    const out = root.current!.querySelectorAll('.wk-stage > *, .wk-info > *');
    gsap.to(out, {
      autoAlpha: 0,
      duration: prefersReduced() ? 0 : 0.18,
      onComplete: () => {
        enterFicha.current = true;
        if (nextCat != null) {
          enterRows.current = true;
          setCat(nextCat);
        }
        setActive(i);
        busy.current = false;
      },
    });
  };

  const changeCat = (c: string) => {
    setMenu(false);
    if (c === cat || busy.current) return;
    sessionStorage.setItem('wkcat', slug(c));
    const url = new URL(window.location.href);
    if (c === ALL) url.searchParams.delete('cat');
    else url.searchParams.set('cat', slug(c));
    window.history.replaceState(window.history.state, '', url);
    gsap.to(root.current!.querySelector('.wk-current-in'), { autoAlpha: 0, duration: prefersReduced() ? 0 : 0.14, ease: 'power1.in' });
    listRef.current?.scrollTo({ top: 0 });
    show(0, c);
  };

  const ci = cats.indexOf(cat);
  const step = (d: number) => changeCat(cats[(ci + d + cats.length) % cats.length]);

  return (
    <div ref={root} className="min-h-[100svh] bg-bone text-night md:h-[100svh] md:overflow-hidden">
      <a href="#wk-lista" className="skip">
        Saltar a la lista
      </a>
      <div className="mx-auto flex h-full max-w-[90rem] flex-col px-5 pb-8 pt-5 sm:px-8 md:pb-10 md:pt-8">
        <header className="flex items-center justify-between gap-6">
          <h1 className="wide t-title font-semibold">
            <span className="block overflow-hidden pb-[0.06em]">
              <span className="wk-line block origin-[0%_100%]">Trabajos</span>
            </span>
          </h1>
          <Link
            href="/"
            onClick={(e) => {
              e.preventDefault();
              goToPage('/');
            }}
            className="wk-in roll-host pop flex h-10 shrink-0 items-center gap-3 rounded-full bg-night py-1.5 pl-1.5 pr-4 text-[0.85rem] text-bone"
          >
            <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-ember text-night">
              <SwapArrow className="rotate-180" />
            </span>
            <span className="md:hidden">
              <Roll>Inicio</Roll>
            </span>
            <span className="hidden md:inline">
              <Roll>Volver al inicio</Roll>
            </span>
          </Link>
        </header>

        <div className="mt-6 grid min-h-0 flex-1 gap-8 md:mt-8 md:grid-cols-[minmax(0,1fr)_minmax(320px,27rem)] md:gap-12">
          {/* Video elegido y su ficha */}
          <section aria-label="Video elegido" className="wk-in flex min-h-0 flex-col items-center gap-6 md:flex-row md:items-end md:gap-10">
            <div className="wk-stage relative aspect-[9/16] h-[64svh] max-h-full shrink-0 overflow-hidden rounded-[18px] bg-night shadow-[0_30px_60px_-24px_rgba(22,21,20,0.55)] md:h-full">
              <video
                key={cur.src}
                ref={player}
                src={`${encodeURI(cur.src)}#t=0.5`}
                playsInline
                preload="metadata"
                controls={playing}
                onEnded={() => setPlaying(false)}
                className="h-full w-full object-cover"
              />
              {!playing && (
                <button
                  type="button"
                  onClick={() => setPlaying(true)}
                  aria-label={`Reproducir video de ${cur.marca}`}
                  className="group absolute inset-0 flex items-center justify-center"
                >
                  <span className="pop flex h-16 w-16 items-center justify-center rounded-full bg-ember text-night">
                    <svg width="18" height="20" viewBox="0 0 10 12" fill="currentColor" aria-hidden="true">
                      <path d="M0 0l10 6-10 6z" />
                    </svg>
                  </span>
                </button>
              )}
            </div>
            <div className="wk-info w-full md:max-w-[24rem] md:pb-1" aria-live="polite">
              <p className="label inline-block rounded-full border border-line px-2.5 py-0.5 text-smoke">{cur.categoria}</p>
              <h2 className="wide t-sub mt-4 font-semibold">{cur.marca}</h2>
              <p className="label mt-2 text-smoke">
                {cur.tipo}
                {dur[cur.src] ? ` · ${mmss(dur[cur.src])}` : ''}
              </p>
              <p className="label mt-6 text-smoke">
                {nn(active + 1)} / {nn(list.length)}
              </p>
            </div>
          </section>

          {/* Filtro y lista */}
          <aside aria-label="Lista de trabajos" className="wk-in flex min-h-0 flex-col">
            <div ref={pickRef} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Categoría anterior"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line transition-colors hover:bg-night hover:text-bone"
              >
                <Chevron dir="left" />
              </button>
              <div className="relative min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setMenu((m) => !m)}
                  aria-expanded={menu}
                  aria-controls="wk-menu"
                  aria-label={`Categoría: ${cat}. Cambiar categoría`}
                  className="flex h-10 w-full items-center justify-between gap-3 rounded-full bg-night pl-4 pr-3 text-bone"
                >
                  <span className="block overflow-hidden">
                    <span className="wk-current-in block truncate text-[0.9rem]">{cat}</span>
                  </span>
                  <span className={`transition-transform duration-300 ${menu ? 'rotate-180' : ''}`}>
                    <Chevron dir="down" />
                  </span>
                </button>
                <ul
                  id="wk-menu"
                  ref={menuRef}
                  className="invisible absolute inset-x-0 top-12 z-20 origin-top rounded-[16px] bg-night p-1.5 text-bone opacity-0 shadow-[0_24px_50px_-20px_rgba(22,21,20,0.7)]"
                >
                  {cats.map((c) => (
                    <li key={c}>
                      <button
                        type="button"
                        onClick={() => changeCat(c)}
                        aria-pressed={c === cat}
                        tabIndex={menu ? 0 : -1}
                        className={`flex w-full items-baseline justify-between gap-3 rounded-[10px] px-3 py-2 text-left text-[0.9rem] transition-colors hover:bg-white/10 ${c === cat ? 'bg-white/[0.06]' : ''}`}
                      >
                        <span>{c}</span>
                        <sup className="label text-smoke">{nn(count(c))}</sup>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Categoría siguiente"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line transition-colors hover:bg-night hover:text-bone"
              >
                <Chevron dir="right" />
              </button>
            </div>

            <ol id="wk-lista" ref={listRef} tabIndex={-1} className="mt-5 outline-none md:min-h-0 md:flex-1 md:overflow-y-auto md:overscroll-contain md:pr-1">
              {list.map((v, i) => (
                <li key={v.src}>
                  <button
                    type="button"
                    onClick={() => show(i)}
                    aria-current={i === active ? 'true' : undefined}
                    className={`grid w-full grid-cols-[1.75rem_2.5rem_minmax(0,1fr)_auto] items-center gap-3 border-t border-line py-2.5 text-left transition-colors ${i === active ? '' : 'hover:bg-night/[0.04]'}`}
                  >
                    <span className="label text-smoke">{nn(i + 1)}</span>
                    <span className="relative block h-[3.4rem] w-10 overflow-hidden rounded-[6px] bg-night">
                      <video
                        src={`${encodeURI(v.src)}#t=0.5`}
                        muted
                        playsInline
                        preload="metadata"
                        tabIndex={-1}
                        aria-hidden="true"
                        onLoadedMetadata={(e) => {
                          const d = e.currentTarget.duration;
                          setDur((m) => (m[v.src] ? m : { ...m, [v.src]: d }));
                        }}
                        className="pointer-events-none h-full w-full object-cover"
                      />
                    </span>
                    <span className="min-w-0">
                      <span className={`wide block truncate text-[0.95rem] font-semibold uppercase ${i === active ? 'text-ember' : ''}`}>{v.marca}</span>
                      <span className="label block truncate text-smoke">{v.tipo}</span>
                    </span>
                    <span className="label flex items-center gap-2 text-smoke">
                      {mmss(dur[v.src])}
                      <span className={`h-1.5 w-1.5 rounded-full ${i === active ? 'bg-ember' : 'bg-transparent'}`} />
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </div>
    </div>
  );
}
