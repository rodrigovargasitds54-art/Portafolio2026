// ─────────────────────────────────────────────────────────────
// TODO LO QUE SE VE EN LA PÁGINA SE EDITA AQUÍ.
// Cambia textos, agrega videos o marcas, y guarda el archivo.
// Los videos e imágenes van en la carpeta public/Media.
// ─────────────────────────────────────────────────────────────

export const perfil = {
  nombre: 'Rodrigo',
  apellido: 'Miranda',
  rol: ['Filmmaker', '& editor de video'],
  usuario: '@MadeInJueves',
  ciudad: 'Santa Cruz, Bolivia',
  foto: '/Media/Perfil.jpg',
  email: 'rodrigo875es@gmail.com',
  whatsapp: '59163538496',
  cv: '/Media/rodrigocv.pdf',
  // Agrega aquí tus redes. Las que dejes vacías ('') no se muestran.
  redes: [
    { nombre: 'Instagram', url: '' },
    { nombre: 'TikTok', url: '' },
    { nombre: 'LinkedIn', url: 'https://www.linkedin.com/in/rodrigo-miranda-574b65253/' },
  ],
};

// Frase grande de "Sobre mí": se ilumina palabra por palabra al bajar.
export const sobreMi =
  'Filmo y edito videos que hacen que la gente deje de deslizar. Trabajo desde Santa Cruz con marcas, restaurantes, hoteles y emprendedores que quieren contar algo de verdad en TikTok, Instagram y YouTube.';

// Mazo de "Mejores videos". El primero es el que aparece adelante.
export const videos = [
  { marca: 'Mojito Resto Bar', tipo: 'Reel para redes', src: '/Media/Restobar 6.mp4' },
  { marca: 'Gran Hotel Santa Cruz', tipo: 'Promocional', src: '/Media/HGZ10.mp4' },
  { marca: 'Cellate Joyería', tipo: 'Producto', src: '/Media/Cellate.mp4' },
  { marca: 'Centro Comercial Norte', tipo: 'Evento', src: '/Media/CCN6.mp4' },
  { marca: 'Bliss Spa', tipo: 'Campaña', src: '/Media/Spa7.mp4' },
  { marca: 'Aquaher', tipo: 'Promocional', src: '/Media/Aquaher3.mp4' },
  { marca: 'Universidad UEB', tipo: 'Institucional', src: '/Media/UEB.mp4' },
  { marca: 'Broker', tipo: 'Bienes raíces', src: '/Media/Broker.mp4' },
  { marca: 'Doctor', tipo: 'Salud', src: '/Media/doctor.mp4' },
  { marca: 'Nutrición', tipo: 'Salud', src: '/Media/Nutricion.mp4' },
  { marca: 'Marca personal', tipo: 'Creador', src: '/Media/MarcaPersonal.mp4' },
  { marca: 'Ads', tipo: 'Anuncio', src: '/Media/Ads.mp4' },
  { marca: 'Electric', tipo: 'Video con IA', src: '/Media/electric.mp4' },
  { marca: 'Moon', tipo: 'Video con IA', src: '/Media/Moon.mp4' },
];

// Nombres que pasan en la cinta inclinada.
export const marcas = [
  'Gran Hotel Santa Cruz',
  'Mojito Resto Bar',
  'Cellate Joyería',
  'Kralicenter',
  'Bliss Spa',
  'Centro Comercial Norte',
  'Aquaher',
  'SunStar Solutions',
  'MOV Producciones',
];

// Filas de "Marcas y trabajos".
export const trabajos = [
  { marca: 'SunStar Solutions', detalle: 'Videos con IA, en remoto para Texas, EE. UU.' },
  { marca: 'MOV Producciones', detalle: 'Filmmaker y editor durante 12 meses' },
  { marca: 'Gran Hotel Santa Cruz', detalle: 'Contenido promocional' },
  { marca: 'Mojito Resto Bar', detalle: 'Spots y reels para redes' },
  { marca: 'Bliss Spa', detalle: 'Campañas audiovisuales' },
];

export const servicios = [
  {
    titulo: 'Contenido para redes',
    texto:
      'Reels, TikToks y anuncios verticales con ritmo, subtítulos animados y música, pensados para que tu marca se vea natural y cercana.',
  },
  {
    titulo: 'Filmmaking',
    texto:
      'Piezas con look de cine para mostrar un lugar, un producto o un evento: guion, rodaje, corrección de color y sonido.',
  },
  {
    titulo: 'Videos con IA',
    texto:
      'Escenas, voces en off y efectos creados con inteligencia artificial cuando la idea necesita algo que no se puede grabar.',
  },
];

export const proceso = [
  { paso: 'Brief', texto: 'Me cuentas qué quieres lograr, para quién es el video y dónde se va a publicar.' },
  { paso: 'Guion', texto: 'Escribo la idea, el gancho de los primeros segundos y la lista de tomas.' },
  { paso: 'Rodaje', texto: 'Filmo en tu local o donde haga falta, con audio inalámbrico y estabilizador.' },
  { paso: 'Edición', texto: 'Edito, corrijo color y subtitulo. Ajustamos juntos hasta que quede como lo quieres.' },
];

export const preguntas = [
  {
    q: '¿En qué formato me entregas el video?',
    a: 'En alta calidad, en MP4 y MOV, listo para subir a TikTok, Instagram o YouTube.',
  },
  {
    q: '¿Cuántas revisiones incluye?',
    a: 'Las que hagan falta. Ajustamos el video hasta que estés conforme.',
  },
  {
    q: '¿También escribes el guion?',
    a: 'Sí. Puedo escribir la idea y el guion desde cero, o trabajar sobre el que ya tengas.',
  },
  {
    q: '¿Con qué equipo grabas?',
    a: 'iPhone 15 Pro Max en 4K y ProRes, micrófonos DJI Mic, estabilizador DJI Osmo Mobile 6 y cage SmallRig.',
  },
  {
    q: '¿Trabajas en remoto?',
    a: 'Sí. He editado y creado videos con IA en remoto para una empresa de Texas, Estados Unidos.',
  },
];
