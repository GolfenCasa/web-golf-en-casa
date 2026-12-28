import { ArrowDown, ArrowRight, MapPin, ShieldCheck, Wrench } from "lucide-react";
import BeforeAfterSlider from "../components/BeforeAfterSlider.jsx";
import { madridProjectPreview } from "../data/madridProjectPreview.js";
import { projectCities, projectPreviews } from "../data/projectPreviews.js";
import { toledoProjectPreview } from "../data/toledoProjectPreview.js";
import { ubriqueProjectPhotos, projectCardImageSizes, projectDetailImageSizes } from "../data/ubriqueProjectPhotos.js";
import { villafrancaProjectPhotos } from "../data/villafrancaProjectPhotos.js";
import {
  Breadcrumbs,
  Checklist,
  LeadBand,
  PublicFooter,
  PublicHeader,
  SeoHead,
} from "../components/SeoLandingShell.jsx";

const projects = {
  madrid: {
    ...madridProjectPreview,
    title: `${madridProjectPreview.title} | Aquí Golf`,
    h1: madridProjectPreview.title,
    summary: madridProjectPreview.description,
    heroPhoto: {
      src: "/proyectos/madrid/despues-madrid-1200.webp",
      srcSet: madridProjectPreview.afterSrcSet,
      alt: madridProjectPreview.afterAlt,
      width: 1200,
      height: 900,
    },
    showComparison: true,
    reviewed: "2026-12-08",
    reviewedLabel: "8 de diciembre de 2026",
    facts: [
      ["Ubicación", madridProjectPreview.location],
      ["Golf y cine", "Proyector 4K y cortinas opacas"],
      ["Monitor portátil", "Uneekor EYE MINI"],
      ["Zonas de golpeo", "Una para diestros y otra para zurdos"],
    ],
    decisions: [
      ["Proyector 4K", "La misma pantalla sirve para recorrer un campo de golf virtual y para ver películas en 4K."],
      ["Cortinas opacas", "Al cerrar las cortinas se oscurece la sala y se reducen los reflejos en la pantalla."],
      ["Dos zonas de golpeo", "Cada jugador elige la zona que le corresponde según sea diestro o zurdo. Ambas quedan integradas en el césped."],
      ["Uneekor EYE MINI portátil", "El monitor de lanzamiento se coloca junto a la bola. El jugador puede llevárselo al campo de prácticas para seguir midiendo sus golpes fuera de casa."],
    ],
    scope: [
      "Instalación de la pantalla y el proyector 4K para golf y cine",
      "Montaje de las cortinas opacas laterales",
      "Integración de dos zonas de golpeo en el césped",
      "Configuración del monitor de lanzamiento Uneekor EYE MINI",
    ],
    challenge: "La sala debía servir tanto para jugar al golf como para ver películas. Había que dejar espacio para el swing de diestros y zurdos y poder llevar el simulador fuera de casa.",
    solution: "Preparamos dos zonas de golpeo frente a la misma pantalla. El Uneekor EYE MINI se puede mover de una a otra o llevar al campo de prácticas. Para una sesión de cine, basta con cerrar las cortinas opacas y usar el proyector 4K.",
    notes: "La parte portátil del simulador es el monitor de lanzamiento. La pantalla y el proyector 4K permanecen instalados en la sala.",
  },
  toledo: {
    ...toledoProjectPreview,
    title: "Simulador de golf a medida en Toledo | Aquí Golf",
    h1: toledoProjectPreview.title,
    summary: toledoProjectPreview.description,
    showComparison: true,
    reviewed: "2026-11-28",
    reviewedLabel: "28 de noviembre de 2026",
    facts: [
      ["Ubicación", "Toledo"],
      ["Proyección", "Full HD"],
      ["Control de juego", "Pantalla táctil frente al jugador"],
      ["Superficie", "Putting green en todo el simulador"],
    ],
    decisions: [
      ["Proyector Full HD", "Proyector de alta gama diseñado específicamente para simuladores de golf."],
      ["Pantalla táctil frente al jugador", "Deja los controles al alcance del jugador para manejar el simulador cómodamente desde la zona de juego."],
      ["Recinto a medida", "El recinto se diseñó para encajar en el espacio disponible, con paneles acolchados y tapizados elegidos por el cliente."],
      ["Putting green", "Toda la superficie del simulador sirve también como putting green para practicar el putt."],
    ],
    scope: [
      "Diseño del recinto según la geometría del espacio",
      "Integración del proyector Full HD y de la pantalla táctil",
      "Instalación de paneles acolchados con el tapizado elegido por el cliente",
      "Preparación de toda la superficie del simulador para practicar el putt",
    ],
    challenge: "Integrar la pantalla de impacto, las protecciones y la zona de juego en el espacio disponible, con el control del simulador al alcance del jugador.",
    solution: "El recinto se ajustó a la estancia y se revistió con paneles acolchados. La pantalla táctil quedó frente al jugador y la superficie de juego se preparó para practicar el putt en todo el simulador.",
  },
  villafranca: {
    path: "/proyectos/simulador-golf-villafranca-de-los-barros",
    title: "Simulador de golf en Villafranca de los Barros | Aquí Golf",
    description: "Conoce la instalación a medida de Aquí Golf en Villafranca de los Barros, Badajoz: simulador personalizado con tecnología 4K y fotografías del resultado.",
    h1: "Simulador de golf a medida en Villafranca de los Barros",
    location: "Villafranca de los Barros, Badajoz",
    after: villafrancaProjectPhotos[0].src,
    afterSrcSet: villafrancaProjectPhotos[0].srcSet,
    afterAlt: villafrancaProjectPhotos[0].alt,
    highlight: "A medida · 4K",
    summary: "Una instalación hecha a medida que combina tecnología 4K, revestimiento de listones, protecciones acolchadas y un mueble integrado para el equipo. Diseño, acabados y configuración personalizados para crear un espacio de golf propio.",
    facts: [["Ubicación", "Villafranca de los Barros, Badajoz"], ["Diseño", "Hecho a medida y personalizado"], ["Tecnología", "4K"], ["Estado", "Instalación terminada"]],
    gallery: villafrancaProjectPhotos,
    heroPhoto: villafrancaProjectPhotos[0],
    reviewed: "2026-10-26",
    reviewedLabel: "26 de octubre de 2026",
    decisions: [
      ["Diseño a medida", "Configuración adaptada al espacio y a las necesidades del cliente, sin partir de una solución estándar."],
      ["Personalización y acabados", "Revestimiento de listones y mueble para el equipo integrados en el diseño del espacio."],
      ["Área de juego", "Pantalla de impacto, protecciones acolchadas y superficie de césped con zona de golpeo."],
      ["Tecnología 4K", "Proyección 4K integrada en el conjunto para disfrutar de la simulación de golf."],
      ["Instalación", "Coordinación del montaje y la configuración del simulador hasta su puesta en marcha."],
    ],
    scope: [
      "Diseño del simulador a medida del espacio",
      "Configuración personalizada para el cliente",
      "Integración de pantalla, protección y zona de golpeo",
      "Tecnología de proyección 4K",
      "Instalación, configuración y puesta en marcha",
    ],
    challenge: "El objetivo era crear un simulador adaptado a este espacio, con una distribución y una integración visual propias. La personalización debía formar parte del proyecto desde el diseño, coordinando el área de juego y la tecnología.",
    solution: "Aquí Golf desarrolló una instalación a medida con tecnología 4K. El revestimiento de listones enmarca el recinto acolchado, mientras el monitor mural y el mueble para el equipo quedan integrados junto al área de juego. Una solución personalizada en su diseño, sus acabados y su configuración.",
    notes: "Las tres fotografías muestran la instalación terminada. El diseño y la configuración de cada proyecto se personalizan según el espacio y las necesidades del cliente.",
  },
  ubrique: {
    path: "/proyectos/simulador-golf-ubrique",
    title: "Simulador de golf en Ubrique, Cádiz | Proyecto realizado",
    description: "Instalación de simulador de golf en Ubrique con ProTee VX, proyección BenQ 4K y GSPro: pantalla protegida, zona de golpeo y puesta en marcha en una sala de ocio.",
    h1: "Simulador de golf en Ubrique, Cádiz",
    location: "Ubrique, Cádiz",
    after: ubriqueProjectPhotos[0].src,
    afterSrcSet: ubriqueProjectPhotos[0].srcSet,
    afterAlt: "Vista general del simulador de golf instalado en una sala de ocio en Ubrique",
    summary: "Una sala de ocio incorpora un simulador de golf con ProTee VX, proyección 4K y GSPro. La instalación integra pantalla de impacto, protección y una zona de golpeo preparada para entrenar y jugar indoor.",
    use: "Sala de ocio: entrenamiento y juego indoor",
    startingPoint: "Sala de ocio compartida con otras actividades",
    completed: "Octubre de 2026",
    gallery: ubriqueProjectPhotos,
    decisions: [
      ["Monitor de lanzamiento", "ProTee VX de instalación cenital, integrado en la configuración del simulador."],
      ["Proyección", "Proyector BenQ LK835ST 4K de tiro corto y pantalla de impacto con recinto de protección."],
      ["Superficie de juego", "Suelo amortiguado, césped de putting y alfombra de golpeo."],
      ["Simulación", "PC dedicado y configuración de GSPro para la práctica y el juego en campos virtuales."],
      ["Luz y puesta en marcha", "Control de la entrada de luz, configuración y calibración del conjunto."],
    ],
    scope: [
      "Integración del simulador en una sala de ocio",
      "Pantalla de impacto y protección del área de juego",
      "Monitor cenital ProTee VX y proyección BenQ 4K",
      "Superficie de putting y zona de golpeo",
      "PC dedicado y configuración de GSPro",
      "Control de luz, calibración y puesta en marcha",
    ],
    challenge: "La sala comparte espacio con otras actividades de ocio y recibe luz natural. El diseño debía integrar el área de golpeo, la pantalla y las protecciones, y controlar la luz para disfrutar de una proyección clara sin perder de vista el uso del conjunto de la estancia.",
    solution: "Aquí Golf coordinó la instalación de un recinto de impacto protegido, la superficie de juego y la tecnología del simulador. El monitor cenital ProTee VX, la proyección BenQ 4K y GSPro se configuraron como un conjunto, con control de la entrada de luz y puesta en marcha final.",
    notes: "Esta ficha muestra la instalación terminada y los componentes de este proyecto. El diseño y la configuración de otro simulador se estudian según su espacio, uso y presupuesto.",
  },
  ecija: {
    path: "/proyectos/simulador-golf-ecija",
    title: "Simulador de golf en Écija, Sevilla | Proyecto realizado",
    description: "Proyecto residencial de simulador de golf en Écija: transformación de una estancia doméstica con pantalla, proyección, zona de golpeo y protección.",
    h1: "Simulador de golf residencial en Écija, Sevilla",
    location: "Écija, Sevilla",
    before: "/antes_1.jpg",
    after: "/despues_1.webp",
    beforeAlt: "Estancia antes de instalar el simulador de golf en Écija",
    afterAlt: "Simulador de golf terminado en una vivienda de Écija",
    summary: "El proyecto transformó una estancia doméstica en una zona de práctica indoor preparada para entrenar y jugar en casa.",
    startingPoint: "Estancia de una vivienda particular",
    decisions: [
      ["Pantalla y zona de golpeo", "Adaptación de la pantalla de impacto y la zona de práctica al espacio doméstico."],
      ["Protección", "Protección del entorno como parte de la integración del simulador."],
      ["Proyección e iluminación", "Coordinación de la proyección y la iluminación en la estancia."],
      ["Entrega", "Configuración y puesta en marcha para entrenar y jugar en casa."],
    ],
    scope: [
      "Diseño adaptado a una vivienda particular",
      "Pantalla de impacto y protección del entorno",
      "Zona de golpeo y superficie de juego",
      "Proyección, configuración e iluminación",
      "Puesta en marcha para comenzar a jugar",
    ],
    challenge: "Integrar el simulador en un espacio doméstico exige estudiar cómo conviven el swing, la pantalla, la zona de golpeo y los elementos de la estancia. El resultado no podía partir de un kit genérico: la geometría disponible marcaba el diseño.",
    solution: "Se definió una solución residencial a medida, coordinando pantalla, protección, proyección y superficie de juego. Las imágenes muestran la transformación real del espacio antes y después de la instalación.",
    quote: "Queríamos montar un simulador de golf en casa, pero no sabíamos por dónde empezar. Francisco nos diseñó e instaló una solución adaptada a nuestro espacio, presupuesto y necesidades, dejando todo listo para poder entrenar y jugar desde casa.",
  },
  jerez: {
    path: "/proyectos/simulador-golf-jerez",
    title: "Simulador de golf en Jerez, Cádiz | Proyecto realizado",
    description: "Instalación llave en mano de un simulador de golf en una vivienda de Jerez: diseño, componentes, pantalla, proyección, configuración y puesta en marcha.",
    h1: "Instalación de simulador de golf en Jerez, Cádiz",
    location: "Jerez, Cádiz",
    before: "/antes_2.webp",
    after: "/despues_2.webp",
    beforeAlt: "Espacio vacío antes del proyecto de simulador de golf en Jerez",
    afterAlt: "Simulador de golf instalado y configurado en Jerez",
    summary: "Una estancia vacía se convirtió en un simulador listo para uso residencial mediante un proyecto coordinado de diseño, componentes, instalación y configuración.",
    startingPoint: "Estancia vacía destinada a uso residencial",
    decisions: [
      ["Diseño", "Adaptación a las medidas disponibles, el presupuesto, el jugador y el uso previsto."],
      ["Componentes", "Selección coordinada de los elementos de la solución personalizada."],
      ["Pantalla y superficie", "Integración de pantalla, protección y superficie de juego."],
      ["Entrega", "Instalación, configuración final y puesta en marcha."],
    ],
    scope: [
      "Diseño según las medidas disponibles",
      "Selección coordinada de componentes",
      "Pantalla, protección y superficie de juego",
      "Instalación y configuración final",
      "Entrega de la solución lista para utilizar",
    ],
    challenge: "El espacio debía albergar una experiencia de juego completa sin perder seguridad ni comodidad. La selección de cada componente tenía que responder al tamaño de la estancia, al tipo de jugador y al uso previsto.",
    solution: "Aquí Golf coordinó el diseño, la elección de componentes, la instalación y la configuración final. La comparación visual permite comprobar el cambio entre el espacio de partida y el resultado terminado.",
    quote: "Estoy empezando en el golf y tener un simulador en casa me parecía una opción inmejorable para entrenar y jugar cuando quisiera. Francisco se encargó de todo: diseño, elección de componentes, instalación y configuración final.",
  },
};

export function ProjectsPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <SeoHead
        title="Proyectos de simuladores de golf realizados | Aquí Golf"
        description={`Proyectos de simuladores de golf a medida de Aquí Golf en ${projectCities}. Fotografías y detalles de cada instalación.`}
        path="/proyectos"
        image={projects.madrid.after}
        pageType="CollectionPage"
        breadcrumbs={[{ label: "Proyectos" }]}
      />
      <PublicHeader />

      <section className="border-b border-white/10 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.2),transparent_40%)]">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
          <Breadcrumbs items={[{ label: "Proyectos" }]} />
          <p className="mt-10 text-sm font-black uppercase tracking-[0.2em] text-emerald-300">Casos reales</p>
          <h1 className="mt-4 max-w-5xl text-4xl font-black tracking-tight sm:text-6xl">Proyectos de simuladores de golf a medida en España</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-zinc-300">Descubre las {projectPreviews.length} instalaciones de Aquí Golf en {projectCities}. En Madrid, una misma sala permite jugar al golf y ver cine en 4K. En Toledo, toda la superficie de juego sirve también como putting green.</p>
        </div>
      </section>

      <section className="bg-zinc-100 text-zinc-950">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 md:grid-cols-2 lg:px-8 lg:py-24">
          {Object.values(projects).map((project) => (
            <article key={project.path} className="overflow-hidden rounded-[2rem] border border-zinc-200 bg-white shadow-sm">
              <a href={project.path} aria-label={`Ver proyecto en ${project.location}`}><img src={project.after} srcSet={project.afterSrcSet} sizes={project.afterSrcSet ? projectCardImageSizes : undefined} alt={project.afterAlt} width="1280" height="960" loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" /></a>
              <div className="p-7 sm:p-8">
                <p className="flex items-center text-sm font-bold text-emerald-800"><MapPin className="mr-2 h-4 w-4" />{project.location}</p>
                {project.highlight ? <p className="mt-3 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">{project.highlight}</p> : null}
                {project.completed ? <p className="mt-2 text-xs font-bold uppercase tracking-wider text-zinc-500">Instalación · {project.completed}</p> : null}
                <h2 className="mt-3 text-3xl font-black">{project.h1}</h2>
                <p className="mt-4 leading-7 text-zinc-600">{project.summary}</p>
                <a href={project.path} className="mt-6 inline-flex items-center font-bold text-emerald-800 hover:text-emerald-700">Ver proyecto completo <ArrowRight className="ml-2 h-4 w-4" /></a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10">
        <div className="mx-auto grid max-w-7xl gap-7 px-6 py-16 lg:grid-cols-3 lg:px-8">
          <Value icon={ShieldCheck} title="Diseño a medida" text="El espacio se valida antes de elegir componentes o cerrar el presupuesto." />
          <Value icon={Wrench} title="Un proyecto coordinado" text="Diseño, selección, instalación y configuración se plantean como un único sistema." />
          <Value icon={MapPin} title="Cobertura en España" text="Estudiamos la ubicación, el alcance y la logística de cada instalación." />
        </div>
      </section>

      <LeadBand context="un proyecto de simulador de golf parecido a estos" />
      <PublicFooter />
    </main>
  );
}

export function ProjectMadridPage() { return <ProjectDetail project={projects.madrid} />; }
export function ProjectToledoPage() { return <ProjectDetail project={projects.toledo} />; }
export function ProjectEcijaPage() { return <ProjectDetail project={projects.ecija} />; }
export function ProjectJerezPage() { return <ProjectDetail project={projects.jerez} />; }
export function ProjectUbriquePage() { return <ProjectDetail project={projects.ubrique} />; }
export function ProjectVillafrancaPage() { return <ProjectDetail project={projects.villafranca} />; }

function ProjectDetail({ project }) {
  const gallery = project.gallery ? project.gallery.slice(project.heroPhoto ? 1 : 0) : [
    { src: project.before, alt: project.beforeAlt, caption: "Antes: espacio de partida" },
    { src: project.after, alt: project.afterAlt, caption: "Después: simulador instalado" },
  ];
  const facts = project.facts || [["Ubicación", project.location], ["Uso", project.use || "Residencial: práctica y juego en casa"], ["Espacio de partida", project.startingPoint], ...(project.completed ? [["Instalación", project.completed]] : [])];
  const reviewed = project.reviewed || "2026-10-11";
  const reviewedLabel = project.reviewedLabel || "11 de octubre de 2026";
  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <SeoHead
        title={project.title}
        description={project.description}
        path={project.path}
        image={project.after}
        serviceType="Diseño e instalación de simuladores de golf a medida"
        breadcrumbs={[{ label: "Proyectos", href: "/proyectos" }, { label: project.location }]}
        article={{ headline: project.h1, dateModified: reviewed, author: "Aquí Golf" }}
      />
      <PublicHeader />

      <section className="border-b border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
          <Breadcrumbs items={[{ label: "Proyectos", href: "/proyectos" }, { label: project.location }]} />
          <div className={`mt-10 grid gap-10 lg:grid-cols-[1fr_0.75fr] ${project.heroPhoto ? "lg:items-start" : "lg:items-end"}`}>
            <div>
              <p className="flex items-center text-sm font-black uppercase tracking-[0.18em] text-emerald-300"><MapPin className="mr-2 h-4 w-4" />{project.location}</p>
              <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-6xl">{project.h1}</h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-zinc-300">{project.summary}</p>
              {project.heroPhoto && project.showComparison ? (
                <a href="#antes-y-despues" className="mt-6 inline-flex items-center font-bold text-emerald-300 hover:text-emerald-200">
                  Comparar el antes y el después <ArrowDown className="ml-2 h-4 w-4" />
                </a>
              ) : null}
              <p className="mt-4 text-sm leading-6 text-zinc-400">Caso publicado por <a href="/sobre-aqui-golf" className="underline hover:text-emerald-300">Aquí Golf</a> · Revisado el <time dateTime={reviewed}>{reviewedLabel}</time></p>
            </div>
            <div>
              {project.heroPhoto ? <figure className="mb-6">
                <a href={project.heroPhoto.src} target="_blank" rel="noopener noreferrer" aria-label={`Ampliar fotografía: ${project.heroPhoto.alt}`}>
                  <img src={project.heroPhoto.src} srcSet={project.heroPhoto.srcSet} sizes="(min-width: 1280px) 512px, (min-width: 1024px) 43vw, calc(100vw - 48px)" alt={project.heroPhoto.alt} width={project.heroPhoto.width} height={project.heroPhoto.height} fetchPriority="high" className="aspect-[4/3] w-full rounded-[2rem] object-cover" />
                </a>
                {project.heroPhoto.caption ? <figcaption className="mt-3 text-sm leading-6 text-zinc-400">{project.heroPhoto.caption}</figcaption> : null}
              </figure> : null}
              <a href="/instalacion-simuladores-golf#formulario" className="inline-flex w-full items-center justify-center rounded-2xl bg-emerald-400 px-6 py-4 font-bold text-zinc-950 hover:bg-emerald-300">Estudiar un proyecto similar <ArrowRight className="ml-2 h-5 w-5" /></a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white text-zinc-950">
        <div className="mx-auto max-w-7xl px-6 pt-14 lg:px-8">
          <h2 className="text-3xl font-black">Ficha del proyecto</h2>
          <dl className={`mt-6 grid gap-4 ${facts.length === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}>
            {facts.map(([label, value]) => <div key={label} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5"><dt className="text-sm font-bold text-emerald-800">{label}</dt><dd className="mt-2 font-semibold leading-7">{value}</dd></div>)}
          </dl>
        </div>
        {project.showComparison ? (
          <div id="antes-y-despues" className="mx-auto max-w-5xl px-6 py-16 lg:px-8 lg:py-24">
            <h2 className="text-3xl font-black">Antes y después de la instalación</h2>
            <p className="mt-3 leading-7 text-zinc-600">Desliza la barra para comparar el espacio antes de la instalación con el simulador terminado.</p>
            <div className="mt-6 overflow-hidden rounded-[2rem]">
              <BeforeAfterSlider
                before={project.before}
                after={project.after}
                beforeSrcSet={project.beforeSrcSet}
                afterSrcSet={project.afterSrcSet}
                beforeAlt={project.beforeAlt}
                afterAlt={project.afterAlt}
                sizes="(min-width: 1024px) 960px, calc(100vw - 48px)"
              />
            </div>
          </div>
        ) : (
          <div className="mx-auto grid max-w-7xl gap-6 px-6 py-16 md:grid-cols-2 lg:px-8 lg:py-24">
            {gallery.map(({ src, srcSet, alt, caption, width = 1200, height = 900, fit }) => <figure key={src}>
              <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`Ampliar fotografía: ${alt}`}><img src={src} srcSet={srcSet} sizes={srcSet ? projectDetailImageSizes : undefined} alt={alt} width={width} height={height} loading="lazy" decoding="async" className={`w-full rounded-[2rem] ${fit === "contain" ? "h-auto" : "aspect-[4/3] object-cover"}`} /></a>
              <figcaption className="mt-3 text-sm text-zinc-600">{caption}</figcaption>
            </figure>)}
          </div>
        )}
      </section>

      <section className="bg-zinc-100 text-zinc-950">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-16 lg:grid-cols-2 lg:px-8 lg:py-24">
          <article className="rounded-[2rem] bg-white p-8 shadow-sm">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-700">El reto</p>
            <h2 className="mt-3 text-3xl font-black">Diseñar desde el espacio real</h2>
            <p className="mt-5 text-lg leading-8 text-zinc-600">{project.challenge}</p>
          </article>
          <article className="rounded-[2rem] bg-white p-8 shadow-sm">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-700">La solución</p>
            <h2 className="mt-3 text-3xl font-black">Una instalación coordinada</h2>
            <p className="mt-5 text-lg leading-8 text-zinc-600">{project.solution}</p>
          </article>
          <article className="rounded-[2rem] bg-zinc-950 p-8 text-white lg:col-span-2">
            <h2 className="text-3xl font-black">Alcance del proyecto</h2>
            <Checklist items={project.scope} dark />
          </article>
          <article className="min-w-0 rounded-[2rem] bg-white p-8 shadow-sm lg:col-span-2">
            <h2 className="text-3xl font-black">Decisiones de la instalación</h2>
            <dl className="mt-6 space-y-5 md:hidden">
              {project.decisions.map(([element, text]) => <div key={element} className="border-b border-zinc-200 pb-5"><dt className="font-bold text-emerald-800">{element}</dt><dd className="mt-2 leading-7 text-zinc-600">{text}</dd></div>)}
            </dl>
            <div className="mt-6 hidden overflow-x-auto md:block">
              <table className="w-full min-w-[32rem] text-left text-base leading-7">
                <caption className="sr-only">Elementos y alcance de la instalación en {project.location}</caption>
                <thead><tr className="border-b-2 border-zinc-200"><th scope="col" className="px-4 py-3 font-bold text-emerald-800">Elemento</th><th scope="col" className="px-4 py-3 font-bold text-emerald-800">Alcance de este proyecto</th></tr></thead>
                <tbody>{project.decisions.map(([element, text]) => <tr key={element} className="border-b border-zinc-200"><th scope="row" className="px-4 py-4 align-top font-semibold">{element}</th><td className="px-4 py-4 text-zinc-600">{text}</td></tr>)}</tbody>
              </table>
            </div>
            <p className="mt-5 text-sm leading-7 text-zinc-500">{project.notes || "La ficha recoge el alcance publicado del caso y sus fotografías. Las medidas, los modelos de equipo y el presupuesto no se detallan en esta página; la configuración de otro proyecto se estudia según su propio espacio."}</p>
          </article>
        </div>
      </section>

      {project.quote ? <section className="border-y border-white/10">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center lg:py-24">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-300">Experiencia del cliente</p>
          <blockquote className="mt-6 text-2xl font-semibold leading-10 sm:text-3xl">“{project.quote}”</blockquote>
          <p className="mt-5 text-zinc-400">Cliente en {project.location}</p>
        </div>
      </section> : null}

      <section className="bg-zinc-100 text-zinc-950">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <h2 className="text-2xl font-black">Planifica una instalación parecida</h2>
          <div className="mt-5 flex flex-wrap gap-x-8 gap-y-4 font-semibold text-emerald-800">
            <a href="/medidas-simulador-golf" className="underline">Comprobar medidas y swing</a>
            <a href="/precio-simulador-golf" className="underline">Comparar rangos de precio y alcance</a>
            <a href="/guias-simuladores-golf" className="underline">Elegir la tecnología del simulador</a>
          </div>
        </div>
      </section>

      <LeadBand context={`un simulador de golf a medida como el proyecto de ${project.location}`} />
      <PublicFooter />
    </main>
  );
}

function Value({ icon: Icon, title, text }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/5 p-7">
      <Icon className="h-8 w-8 text-emerald-300" />
      <h2 className="mt-5 text-2xl font-black">{title}</h2>
      <p className="mt-3 leading-7 text-zinc-300">{text}</p>
    </article>
  );
}

