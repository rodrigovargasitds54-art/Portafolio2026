// ─────────────────────────────────────────────────────────────
// TODO LO QUE SE VE EN LA PÁGINA SE EDITA AQUÍ.
//
// Los videos van en public/Media, en la carpeta de su sección:
//   1 Foto y CV        → tu foto (Perfil.jpg) y tu CV (rodrigocv.pdf)
//   2 Mejores videos   → la pila de videos y la página Trabajos
//   3 Servicios/…      → un video por servicio (se usa el primero)
//   4 Proceso/…        → un video por paso (se usa el primero)
//   5 Planes           → los clips que van cambiando (en orden de nombre)
//   Sin usar           → archivos guardados que la página no muestra
// La página lee esas carpetas sola: lo que pongas ahí aparece.
// ─────────────────────────────────────────────────────────────

export const perfil = {
  nombre: 'Rodrigo',
  apellido: 'Miranda',
  rol: ['Filmmaker', '& editor de video'],
  usuario: '@MadeInJueves',
  ciudad: 'Santa Cruz, Bolivia',
  foto: '/Media/1 Foto y CV/Perfil.jpg',
  email: 'rodrigo875es@gmail.com',
  whatsapp: '59163538496',
  cv: '/Media/1 Foto y CV/rodrigocv.pdf',
  // Agrega aquí tus redes. Las que dejes vacías ('') no se muestran.
  redes: [
    { nombre: 'Instagram', url: '' },
    { nombre: 'TikTok', url: '' },
    { nombre: 'LinkedIn', url: 'https://www.linkedin.com/in/rodrigo-miranda-574b65253/' },
  ],
};

// Frase grande que se ilumina palabra por palabra después de la portada.
export const enfoque =
  'Filmo y edito videos que hacen que la gente deje de deslizar, para que tu marca cuente algo de verdad.';

// Texto del panel "Sobre mí" (aparece cuando la foto crece a pantalla completa).
export const sobreMi = [
  'Soy Rodrigo, filmmaker y editor de video en Santa Cruz, Bolivia. Trabajo con marcas, restaurantes, hoteles y emprendedores que quieren contar algo de verdad en TikTok, Instagram y YouTube.',
  'Grabo, edito y creo videos con IA, en persona o en remoto. También vengo de la ingeniería eléctrica.',
];

// Carpeta de "Mejores videos" (también llena la página Trabajos).
export const carpetaMejores = '2 Mejores videos';

// Datos de cada video de esa carpeta, en el orden en que se muestran
// (el primero va adelante en la pila). "archivo" es el nombre exacto del
// archivo. Un video que esté en la carpeta pero no aquí también aparece, al
// final, con su nombre de archivo como título y la categoría "Otros".
// "categoria" es el filtro de Trabajos: escribe otro nombre para crear una.
export const infoVideos = [
  { archivo: 'Restobar 6.mp4', marca: 'Mojito Resto Bar', tipo: 'Reel para redes', categoria: 'Restaurantes y hoteles' },
  { archivo: 'HGZ10.mp4', marca: 'Gran Hotel Santa Cruz', tipo: 'Promocional', categoria: 'Restaurantes y hoteles' },
  { archivo: 'Cellate.mp4', marca: 'Cellate Joyería', tipo: 'Producto', categoria: 'Comercios' },
  { archivo: 'CCN6.mp4', marca: 'Centro Comercial Norte', tipo: 'Evento', categoria: 'Comercios' },
  { archivo: 'Spa7.mp4', marca: 'Bliss Spa', tipo: 'Campaña', categoria: 'Salud y bienestar' },
  { archivo: 'Aquaher3.mp4', marca: 'Aquaher', tipo: 'Promocional', categoria: 'Comercios' },
  { archivo: 'UEB.mp4', marca: 'Universidad UEB', tipo: 'Institucional', categoria: 'Educación y creadores' },
  { archivo: 'Broker.mp4', marca: 'Broker', tipo: 'Bienes raíces', categoria: 'Comercios' },
  { archivo: 'doctor.mp4', marca: 'Doctor', tipo: 'Salud', categoria: 'Salud y bienestar' },
  { archivo: 'Nutricion.mp4', marca: 'Nutrición', tipo: 'Salud', categoria: 'Salud y bienestar' },
  { archivo: 'MarcaPersonal.mp4', marca: 'Marca personal', tipo: 'Creador', categoria: 'Educación y creadores' },
  { archivo: 'Ads.mp4', marca: 'Ads', tipo: 'Anuncio', categoria: 'Anuncios y videos con IA' },
  { archivo: 'electric.mp4', marca: 'Electric', tipo: 'Video con IA', categoria: 'Anuncios y videos con IA' },
  { archivo: 'Moon.mp4', marca: 'Moon', tipo: 'Video con IA', categoria: 'Anuncios y videos con IA' },
];

export type VideoItem = { marca: string; tipo: string; categoria: string; src: string };

// Nombres que giran en el anillo 3D.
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

// Cifras que cuentan desde 0 al aparecer. "valor" es el número que se anima;
// "antes" y "despues" son el texto fijo a cada lado (por ejemplo + y M).
export const cifras = [
  { antes: '+', valor: 100, despues: '', texto: 'videos editados' },
  { antes: '+', valor: 15, despues: '', texto: 'marcas' },
  { antes: '', valor: 3, despues: '', texto: 'años de experiencia' },
  { antes: '+', valor: 2, despues: 'M', texto: 'vistas' },
];

// Filas de "Marcas y trabajos".
export const trabajos = [
  { marca: 'SunStar Solutions', detalle: 'Videos con IA, en remoto para Texas, EE. UU.' },
  { marca: 'MOV Producciones', detalle: 'Filmmaker y editor durante 12 meses' },
  { marca: 'Gran Hotel Santa Cruz', detalle: 'Contenido promocional' },
  { marca: 'Mojito Resto Bar', detalle: 'Spots y reels para redes' },
  { marca: 'Bliss Spa', detalle: 'Campañas audiovisuales' },
];

// "carpeta" es de donde sale el video de la tarjeta de cada servicio.
export const servicios = [
  {
    titulo: 'Contenido para redes',
    texto:
      'Reels, TikToks y anuncios verticales con ritmo, subtítulos animados y música, pensados para que tu marca se vea natural y cercana.',
    carpeta: '3 Servicios/1 Contenido para redes',
  },
  {
    titulo: 'Filmmaking',
    texto:
      'Piezas con look de cine para mostrar un lugar, un producto o un evento: guion, rodaje, corrección de color y sonido.',
    carpeta: '3 Servicios/2 Filmmaking',
  },
  {
    titulo: 'Videos con IA',
    texto:
      'Escenas, voces en off y efectos creados con inteligencia artificial cuando la idea necesita algo que no se puede grabar.',
    carpeta: '3 Servicios/3 Videos con IA',
  },
];

// Sección "Planes": el video crece entre las dos palabras y va cambiando
// de clip; después aparece la carpeta con pestañas.
export const planes = {
  palabras: ['Planes', 'a medida'],
  carpeta: '5 Planes', // los clips van en orden de nombre; el último queda de fondo
  nota: 'El precio depende de la duración, la producción, los plazos y el uso del video. Cuéntame tu idea y te paso un presupuesto.',
  opciones: [
    {
      pestana: 'Redes',
      titulo: 'Contenido para redes',
      incluye: ['Reels, TikToks o anuncios verticales', 'Ritmo y subtítulos animados', 'Música', 'Revisiones hasta que estés conforme'],
    },
    {
      pestana: 'Filmmaking',
      titulo: 'Filmmaking',
      incluye: ['Guion', 'Rodaje', 'Corrección de color y sonido', 'Revisiones hasta que estés conforme'],
    },
    {
      pestana: 'Videos con IA',
      titulo: 'Videos con IA',
      incluye: ['Escenas creadas con IA', 'Voces en off', 'Efectos', 'Trabajo en remoto'],
    },
  ],
};

// "carpeta" es de donde sale el video de la tarjeta de cada paso.
export const proceso = [
  { paso: 'Brief', texto: 'Me cuentas qué quieres lograr, para quién es el video y dónde se va a publicar.', carpeta: '4 Proceso/1 Brief' },
  { paso: 'Guion', texto: 'Escribo la idea, el gancho de los primeros segundos y la lista de tomas.', carpeta: '4 Proceso/2 Guion' },
  { paso: 'Rodaje', texto: 'Filmo en tu local o donde haga falta, con audio inalámbrico y estabilizador.', carpeta: '4 Proceso/3 Rodaje' },
  { paso: 'Edición', texto: 'Edito, corrijo color y subtitulo. Ajustamos juntos hasta que quede como lo quieres.', carpeta: '4 Proceso/4 Edicion' },
];

export const preguntas = [
  {
    q: '¿En qué formato me entregas el video?',
    tema: 'Entrega',
    a: 'En alta calidad, en MP4 y MOV, listo para subir a TikTok, Instagram o YouTube.',
  },
  {
    q: '¿Cuántas revisiones incluye?',
    tema: 'Revisiones',
    a: 'Las que hagan falta. Ajustamos el video hasta que estés conforme.',
  },
  {
    q: '¿También escribes el guion?',
    tema: 'Guion',
    a: 'Sí. Puedo escribir la idea y el guion desde cero, o trabajar sobre el que ya tengas.',
  },
  {
    q: '¿Con qué equipo grabas?',
    tema: 'Equipo',
    a: 'iPhone 15 Pro Max en 4K y ProRes, micrófonos DJI Mic, estabilizador DJI Osmo Mobile 6 y cage SmallRig.',
  },
  {
    q: '¿Trabajas en remoto?',
    tema: 'Remoto',
    a: 'Sí. He editado y creado videos con IA en remoto para una empresa de Texas, Estados Unidos.',
  },
];
