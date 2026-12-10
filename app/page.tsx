import { ContactForm, Faq, FloatingNav, Reveal, Roll, ScrollWords, VideoDeck } from './components';
import { marcas, perfil, preguntas, proceso, servicios, sobreMi, trabajos, videos } from './data';

const redes = perfil.redes.filter((r) => r.url);
const whatsappUrl = `https://wa.me/${perfil.whatsapp}`;

const Arrow = ({ dir = 'up-right' }: { dir?: 'up-right' | 'down' }) => (
  <span aria-hidden="true">{dir === 'down' ? '↓' : '↗'}</span>
);

function Hero() {
  return (
    <section className="relative h-[100svh] min-h-[620px] overflow-hidden bg-bone">
      {/* Retrato */}
      <div className="absolute inset-y-0 right-0 w-full overflow-hidden md:w-[68%]">
        <img
          src={perfil.foto}
          alt={`Retrato de ${perfil.nombre} ${perfil.apellido}`}
          className="slowzoom h-full w-full object-cover object-[50%_22%] contrast-[1.15] grayscale"
        />
        <div className="absolute inset-y-0 left-0 hidden w-1/4 bg-gradient-to-r from-bone to-transparent md:block" />
        <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/20 to-transparent md:hidden" />
      </div>

      {/* Brillo naranja */}
      <div className="glow pointer-events-none absolute -bottom-[34vh] left-1/2 h-[58vh] w-[115vw] rounded-[50%] bg-ember opacity-90 blur-[90px]" />

      {/* Nombre y datos */}
      <div className="absolute inset-x-5 bottom-24 text-bone sm:inset-x-8 md:bottom-auto md:left-8 md:right-auto md:top-[33%] md:text-night">
        <h1 className="wide text-[clamp(3rem,7.4vw,7rem)] font-semibold leading-[0.88] md:text-white md:mix-blend-difference">
          <span className="block overflow-hidden"><span className="rise">{perfil.nombre}</span></span>
          <span className="block overflow-hidden"><span className="rise rise-2">{perfil.apellido}</span></span>
        </h1>
        <p className="label mt-6">
          {perfil.rol[0]}
          <br />
          {perfil.rol[1]}
        </p>
        <div className="label mt-6 flex flex-wrap gap-x-5 gap-y-2">
          {redes.map((r) => (
            <a key={r.nombre} href={r.url} target="_blank" rel="noopener noreferrer" className="hover:text-ember">
              {r.nombre} <Arrow />
            </a>
          ))}
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ember">
            WhatsApp <Arrow />
          </a>
        </div>
      </div>

      <p className="label absolute right-5 top-20 z-10 text-right text-bone sm:right-8 md:top-[33%]">
        Portafolio
        <br />
        {new Date().getFullYear()}
      </p>
      <a href="#sobre-mi" className="label absolute bottom-8 right-5 z-10 text-bone hover:text-ember sm:right-8">
        Desliza <Arrow dir="down" />
      </a>
      <p className="label absolute bottom-8 left-5 z-10 text-bone sm:left-8 md:text-night">{perfil.usuario}</p>
    </section>
  );
}

function About() {
  return (
    <section id="sobre-mi" className="bg-night px-5 text-bone sm:px-8">
      <div className="mx-auto max-w-[90rem] pt-24">
        <p className="label text-smoke">Sobre mí</p>
      </div>
      <div className="mx-auto max-w-[90rem]">
        <ScrollWords text={sobreMi} image={perfil.foto} />
      </div>
    </section>
  );
}

function Videos() {
  return (
    <section id="videos" className="overflow-hidden bg-bone px-5 py-28 sm:px-8 md:py-36">
      <Reveal className="mb-16 text-center">
        <h2 className="wide text-[clamp(2.6rem,6vw,5.5rem)] font-semibold leading-[0.9]">
          Mejores
          <br />
          <span className="text-smoke">videos</span>
        </h2>
      </Reveal>
      <VideoDeck videos={videos} />
    </section>
  );
}

function BrandStrip() {
  const items = [...marcas, ...marcas];
  return (
    <section aria-label="Marcas con las que trabajé" className="overflow-hidden bg-bone py-16">
      <div className="-mx-10 -rotate-[4deg] border-y border-night bg-night py-5 text-bone">
        <div className="marquee flex w-max items-center gap-10">
          {items.map((m, i) => (
            <span key={i} className="flex items-center gap-10" aria-hidden={i >= marcas.length}>
              <span className="wide whitespace-nowrap text-[clamp(1.6rem,3.4vw,2.8rem)] font-semibold">{m}</span>
              <span className="h-3 w-3 rounded-full bg-ember" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Work() {
  return (
    <section className="bg-bone px-5 pb-28 pt-12 sm:px-8 md:pb-36">
      <div className="mx-auto max-w-[90rem]">
        <Reveal className="grid gap-6 md:grid-cols-12">
          <h2 className="wide text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[0.95] md:col-span-8 md:col-start-5">
            Marcas y trabajos
          </h2>
        </Reveal>
        <ul className="mt-12 border-t border-line">
          {trabajos.map((t, i) => (
            <li key={t.marca} className="grid grid-cols-[2.5rem_1fr] items-baseline gap-x-4 gap-y-1 border-b border-line py-6 md:grid-cols-12">
              <span className="label text-smoke md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <span className="wide text-[clamp(1.4rem,2.8vw,2.4rem)] font-semibold leading-none md:col-span-6 md:col-start-5">{t.marca}</span>
              <span className="label col-start-2 text-smoke md:col-span-2 md:col-start-11 md:text-right">{t.detalle}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="servicios" className="bg-night px-5 py-28 text-bone sm:px-8 md:py-36">
      <div className="mx-auto max-w-[90rem]">
        <Reveal>
          <h2 className="wide text-[clamp(2.6rem,6vw,5.5rem)] font-semibold leading-[0.9]">Servicios</h2>
        </Reveal>
        <ul className="mt-16 border-t border-line-dark">
          {servicios.map((s, i) => (
            <li key={s.titulo} className="grid gap-6 border-b border-line-dark py-10 md:grid-cols-12 md:gap-8">
              <span className="label text-smoke md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="wide text-[clamp(1.8rem,3.6vw,3.2rem)] font-semibold leading-[0.95] md:col-span-5">{s.titulo}</h3>
              <div className="md:col-span-5 md:col-start-8">
                <p className="text-[1.05rem] leading-[1.6] text-[#bdbab4]">{s.texto}</p>
                <a href="#videos" className="roll-host mt-6 inline-flex items-center gap-3 rounded-full border border-line-dark py-2 pl-5 pr-2 text-[0.9rem] hover:border-bone">
                  <Roll>Ver ejemplos</Roll>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ember text-night" aria-hidden="true">↗</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section id="proceso" className="bg-bone px-5 py-28 sm:px-8 md:py-36">
      <div className="mx-auto max-w-[90rem]">
        <Reveal>
          <h2 className="wide text-[clamp(2.6rem,6vw,5.5rem)] font-semibold leading-[0.9]">Proceso</h2>
        </Reveal>
        <ol className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {proceso.map((p, i) => (
            <li key={p.paso}>
              <Reveal delay={i * 90} className="border-t border-night pt-5">
                <span className="label text-smoke">Paso {String(i + 1).padStart(2, '0')}</span>
                <h3 className="wide mt-8 text-[1.9rem] font-semibold leading-none">{p.paso}</h3>
                <p className="mt-4 max-w-[22rem] text-[1rem] leading-[1.6] text-[#55534e]">{p.texto}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contacto" className="bg-night px-5 py-28 text-bone sm:px-8 md:py-36">
      <div className="mx-auto grid max-w-[90rem] gap-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="label text-smoke">Contacto</p>
          <h2 className="wide mt-6 text-[clamp(2.4rem,5vw,4.6rem)] font-semibold leading-[0.9]">
            Cuéntame tu proyecto
          </h2>
          <div className="mt-10 space-y-3 text-[1rem]">
            <a href={`mailto:${perfil.email}`} className="block underline decoration-line-dark underline-offset-[6px] hover:decoration-ember">
              {perfil.email}
            </a>
            <a href={perfil.cv} target="_blank" rel="noopener noreferrer" className="block underline decoration-line-dark underline-offset-[6px] hover:decoration-ember">
              Descargar mi CV
            </a>
          </div>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <ContactForm whatsapp={perfil.whatsapp} servicios={servicios.map((s) => s.titulo)} />
        </div>
      </div>
    </section>
  );
}

function Questions() {
  return (
    <section id="preguntas" className="bg-bone px-5 py-28 sm:px-8 md:py-36">
      <div className="mx-auto grid max-w-[90rem] gap-12 md:grid-cols-12">
        <Reveal className="md:col-span-4">
          <h2 className="wide text-[clamp(2.2rem,4.4vw,4rem)] font-semibold leading-[0.9]">
            Preguntas
            <br />
            <span className="text-smoke">frecuentes</span>
          </h2>
        </Reveal>
        <div className="md:col-span-8">
          <Faq items={preguntas} />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative overflow-hidden bg-night px-5 pb-8 pt-24 text-bone sm:px-8">
      <div className="pointer-events-none absolute -bottom-[30vh] left-1/2 h-[45vh] w-[90vw] -translate-x-1/2 rounded-[50%] bg-ember opacity-70 blur-[90px]" />
      <div className="relative mx-auto max-w-[90rem]">
        <p className="wide text-[clamp(3rem,13vw,13rem)] font-semibold leading-[0.82]">
          {perfil.nombre}
          <br />
          {perfil.apellido}
        </p>
        <div className="label mt-12 flex flex-wrap justify-between gap-4 text-[#a9a6a0]">
          <span>© {new Date().getFullYear()} {perfil.nombre} {perfil.apellido}</span>
          <span>{perfil.ciudad}</span>
          <a href="#" className="roll-host hover:text-bone">
            <Roll>Volver arriba</Roll> <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <>
      <FloatingNav />
      <main>
        <Hero />
        <About />
        <Videos />
        <BrandStrip />
        <Work />
        <Services />
        <Process />
        <Contact />
        <Questions />
      </main>
      <Footer />
    </>
  );
}
