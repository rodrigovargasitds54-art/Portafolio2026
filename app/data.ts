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

// Frase grande que se ilumina palabra por palabra después de la portada.
export const enfoque =
  'Filmo y edito videos que hacen que la gente deje de deslizar, para que tu marca cuente algo de verdad.';

// Texto del panel "Sobre mí" (aparece cuando la foto crece a pantalla completa).
export const sobreMi = [
  'Soy Rodrigo, filmmaker y editor de video en Santa Cruz, Bolivia. Trabajo con marcas, restaurantes, hoteles y emprendedores que quieren contar algo de verdad en TikTok, Instagram y YouTube.',
  'Grabo, edito y creo videos con IA, en persona o en remoto. También vengo de la ingeniería eléctrica.',
];

// Mazo de "Mejores videos" y lista de la página Trabajos.
// El primero es el que aparece adelante. "categoria" es el filtro de Trabajos:
// para crear una categoría nueva basta con escribir otro nombre.
export const videos = [
  { marca: 'Mojito Resto Bar', tipo: 'Reel para redes', categoria: 'Restaurantes y hoteles', src: '/Media/Restobar 6.mp4' },
  { marca: 'Gran Hotel Santa Cruz', tipo: 'Promocional', categoria: 'Restaurantes y hoteles', src: '/Media/HGZ10.mp4' },
  { marca: 'Cellate Joyería', tipo: 'Producto', categoria: 'Comercios', src: '/Media/Cellate.mp4' },
  { marca: 'Centro Comercial Norte', tipo: 'Evento', categoria: 'Comercios', src: '/Media/CCN6.mp4' },
  { marca: 'Bliss Spa', tipo: 'Campaña', categoria: 'Salud y bienestar', src: '/Media/Spa7.mp4' },
  { marca: 'Aquaher', tipo: 'Promocional', categoria: 'Comercios', src: '/Media/Aquaher3.mp4' },
  { marca: 'Universidad UEB', tipo: 'Institucional', categoria: 'Educación y creadores', src: '/Media/UEB.mp4' },
  { marca: 'Broker', tipo: 'Bienes raíces', categoria: 'Comercios', src: '/Media/Broker.mp4' },
  { marca: 'Doctor', tipo: 'Salud', categoria: 'Salud y bienestar', src: '/Media/doctor.mp4' },
  { marca: 'Nutrición', tipo: 'Salud', categoria: 'Salud y bienestar', src: '/Media/Nutricion.mp4' },
  { marca: 'Marca personal', tipo: 'Creador', categoria: 'Educación y creadores', src: '/Media/MarcaPersonal.mp4' },
  { marca: 'Ads', tipo: 'Anuncio', categoria: 'Anuncios y videos con IA', src: '/Media/Ads.mp4' },
  { marca: 'Electric', tipo: 'Video con IA', categoria: 'Anuncios y videos con IA', src: '/Media/electric.mp4' },
  { marca: 'Moon', tipo: 'Video con IA', categoria: 'Anuncios y videos con IA', src: '/Media/Moon.mp4' },
];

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

// "media" es el video que se ve en la tarjeta de cada servicio.
export const servicios = [
  {
    titulo: 'Contenido para redes',
    texto:
      'Reels, TikToks y anuncios verticales con ritmo, subtítulos animados y música, pensados para que tu marca se vea natural y cercana.',
    media: '/Media/Restobar 6.mp4',
  },
  {
    titulo: 'Filmmaking',
    texto:
      'Piezas con look de cine para mostrar un lugar, un producto o un evento: guion, rodaje, corrección de color y sonido.',
    media: '/Media/HGZ10.mp4',
  },
  {
    titulo: 'Videos con IA',
    texto:
      'Escenas, voces en off y efectos creados con inteligencia artificial cuando la idea necesita algo que no se puede grabar.',
    media: '/Media/electric.mp4',
  },
];

// Sección "Planes": el video crece entre las dos palabras y va cambiando
// de clip; después aparece la carpeta con pestañas.
export const planes = {
  palabras: ['Planes', 'a medida'],
  clips: ['/Media/Spa7.mp4', '/Media/Aquaher3.mp4', '/Media/CCN6.mp4', '/Media/Restobar 6.mp4'],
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

// "media" es el video que se ve en la tarjeta de cada paso.
export const proceso = [
  { paso: 'Brief', texto: 'Me cuentas qué quieres lograr, para quién es el video y dónde se va a publicar.', media: '/Media/MarcaPersonal.mp4' },
  { paso: 'Guion', texto: 'Escribo la idea, el gancho de los primeros segundos y la lista de tomas.', media: '/Media/doctor.mp4' },
  { paso: 'Rodaje', texto: 'Filmo en tu local o donde haga falta, con audio inalámbrico y estabilizador.', media: '/Media/CCN6.mp4' },
  { paso: 'Edición', texto: 'Edito, corrijo color y subtitulo. Ajustamos juntos hasta que quede como lo quieres.', media: '/Media/Ads.mp4' },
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
