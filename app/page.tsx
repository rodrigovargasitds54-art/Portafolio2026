import { Faq, FloatingNav, Roll, SkipIntro } from './components';
import {
  Brands,
  ContactStage,
  FooterName,
  Intro,
  PlanesStage,
  ProcessStage,
  ServicesStage,
  SmoothScroll,
  Title,
  VeilBand,
} from './motion';
import { perfil, preguntas } from './data';
import { contenidoInicio } from './media';

function Questions() {
  return (
    <section id="preguntas" className="bg-bone px-5 pb-28 pt-10 sm:px-8 md:pb-36">
      <div className="mx-auto max-w-[90rem]">
        <Title
          lines={['Preguntas', 'frecuentes']}
          dim={[1]}
          className="wide t-title mb-10 font-semibold lg:ml-[36%]"
        />
        <Faq items={preguntas} />
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative overflow-hidden bg-night px-5 pb-8 pt-10 text-bone sm:px-8">
      <div className="pointer-events-none absolute -bottom-[30vh] left-1/2 h-[45vh] w-[90vw] -translate-x-1/2 rounded-[50%] bg-ember opacity-60 blur-[90px]" />
      <div className="relative mx-auto max-w-[90rem]">
        <p className="wide t-sub mb-12 font-medium">¿Tienes una marca que merece ser contada?</p>
        <FooterName />
        <div className="label mt-12 flex flex-wrap justify-between gap-4 text-[#a9a6a0]">
          <span>
            © {new Date().getFullYear()} {perfil.nombre} {perfil.apellido}
          </span>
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
  const c = contenidoInicio();
  return (
    <>
      <SkipIntro />
      <SmoothScroll />
      <FloatingNav />
      <div id="page" className="page-open">
        <main>
          <Intro videos={c.videos} />
          <Brands />
          <ServicesStage tarjetas={c.servicios} />
          <ProcessStage pasos={c.proceso} />
          <PlanesStage clips={c.planesClips} />
          <ContactStage />
          <Questions />
        </main>
        <VeilBand from="#f2f1ee" to="#161514" />
        <Footer />
      </div>
    </>
  );
}
