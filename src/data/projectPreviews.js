import { madridProjectPreview } from "./madridProjectPreview.js";
import { toledoProjectPreview } from "./toledoProjectPreview.js";
import { ubriqueProjectPhotos } from "./ubriqueProjectPhotos.js";
import { villafrancaProjectPhotos } from "./villafrancaProjectPhotos.js";

export const featuredProjects = [madridProjectPreview, toledoProjectPreview];

export const projectPreviews = [
  ...featuredProjects,
  {
    title: 'Simulador de golf a medida en Villafranca de los Barros',
    location: 'Villafranca de los Barros, Badajoz',
    after: villafrancaProjectPhotos[0].src,
    photos: villafrancaProjectPhotos,
    path: '/proyectos/simulador-golf-villafranca-de-los-barros',
    highlight: 'A medida · 4K',
    description:
      'Una instalación hecha a medida, con diseño y acabados personalizados para el espacio del cliente. Tecnología 4K integrada para una experiencia de golf indoor adaptada a su forma de jugar.',
  },
  {
    title: 'Simulador de golf en Ubrique',
    location: 'Ubrique, Cádiz',
    after: '/proyectos/ubrique/simulador-golf-ubrique.webp',
    photos: ubriqueProjectPhotos,
    path: '/proyectos/simulador-golf-ubrique',
    description:
      'Instalación en una sala de ocio con ProTee VX, proyección BenQ 4K y GSPro. Pantalla protegida, zona de golpeo y puesta en marcha para entrenar y jugar indoor.',
  },
  {
    title: 'Simulador de golf residencial en Écija',
    location: 'Écija, Sevilla',
    before: '/antes_1.jpg',
    after: '/despues_1.webp',
    beforeSrcSet: '/proyectos/ecija/antes-ecija-480.webp 480w, /proyectos/ecija/antes-ecija-800.webp 800w, /proyectos/ecija/antes-ecija-1200.webp 1200w',
    afterSrcSet: '/proyectos/ecija/despues-ecija-480.webp 480w, /proyectos/ecija/despues-ecija-800.webp 800w, /proyectos/ecija/despues-ecija-1200.webp 1200w',
    path: '/proyectos/simulador-golf-ecija',
    description:
      'Transformación de un espacio doméstico en una zona de práctica indoor, optimizando pantalla de impacto, zona de golpeo, proyector, seguridad e iluminación.',
  },
  {
    title: 'Instalación de simulador de golf en Jerez',
    location: 'Jerez, Cádiz',
    before: '/antes_2.webp',
    after: '/despues_2.webp',
    beforeSrcSet: '/proyectos/jerez/antes-jerez-480.webp 480w, /proyectos/jerez/antes-jerez-800.webp 800w, /proyectos/jerez/antes-jerez-1200.webp 1200w',
    afterSrcSet: '/proyectos/jerez/despues-jerez-480.webp 480w, /proyectos/jerez/despues-jerez-800.webp 800w, /proyectos/jerez/despues-jerez-1200.webp 1200w',
    path: '/proyectos/simulador-golf-jerez',
    description:
      'Diseño de una solución personalizada según las medidas disponibles, el presupuesto, el tipo de jugador y el uso previsto del simulador.',
  },
];

export const projectRoutes = projectPreviews.map(({ path }) => path);
export const projectCities = new Intl.ListFormat("es").format(
  projectPreviews.map(({ location }) => location.split(",")[0]),
);
