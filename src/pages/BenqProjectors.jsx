import { ArrowDown, ArrowUp, ArrowUpRight, ShoppingBag } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import {
  Breadcrumbs,
  PublicFooter,
  PublicHeader,
  SeoHead,
  WhatsAppLink,
} from "../components/SeoLandingShell.jsx";
import { benqProductUrl, projectorGroups } from "../data/benqProjectors.js";

const path = "/proyectores-benq";
const breadcrumbs = [{ label: "Tienda", href: "/#tienda" }, { label: "Proyectores BenQ" }];

function ProjectorCard({ projector }) {
  const { model, alias, resolution, throwRatio, lumens, light } = projector;
  const slug = model.toLowerCase().replace("+", "-plus");
  const specs = [
    ["Resolución", resolution],
    ["Relación de tiro", throwRatio],
    ["Brillo", `${lumens} lúmenes ANSI`],
    ["Fuente de luz", light],
  ];

  return (
    <article id={slug} className="flex scroll-mt-6 flex-col rounded-3xl border border-zinc-200 bg-white p-5 pl-8 shadow-sm sm:p-6">
      <img
        src={`${path}/${slug}.webp`}
        alt={`Proyector BenQ ${model}`}
        className="mb-5 h-36 w-full object-contain"
        loading="lazy"
        decoding="async"
      />
      <h3 className="text-xl font-black tracking-tight sm:text-2xl">
        <a
          href={benqProductUrl(slug)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Ver BenQ ${model}${alias ? " (" + alias + ")" : ""} en la web del fabricante`}
          className="flex items-center justify-between gap-2 hover:text-emerald-800"
        >
          <span>
            BenQ {model}
            {alias && <span className="ml-2 inline-block text-sm font-medium tracking-normal text-zinc-600">({alias})</span>}
          </span>
          <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-emerald-700" />
        </a>
      </h3>
      <dl className="mt-3 mb-5 flex-1 divide-y divide-zinc-100 text-sm">
        {specs.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-3 py-2.5">
            <dt className="shrink-0 text-zinc-600">{label}</dt>
            <dd className="text-right font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <WhatsAppLink
        pagePath={path}
        button={`benq_${slug}`}
        message={`Hola, me gustaría conocer el precio y la disponibilidad del proyector BenQ ${model}.`}
        aria-label={`Consultar precio del BenQ ${model} por WhatsApp`}
        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-3 py-3 font-bold text-white transition hover:bg-emerald-900"
      >
        <FaWhatsapp aria-hidden="true" className="size-5" /> Consultar precio
      </WhatsAppLink>
    </article>
  );
}

export default function BenqProjectors() {
  return (
    <div id="catalogo" className="min-h-screen bg-zinc-950 text-white">
      <SeoHead
        title="Proyectores BenQ para simuladores de golf | Aquí Golf"
        description="Compara los proyectores BenQ para tu simulador de golf por resolución, tiro, brillo y fuente de luz. Consulta precio y disponibilidad con Aquí Golf."
        path={path}
        image="/proyectores-benq/ak900st.webp"
        pageType="CollectionPage"
        breadcrumbs={breadcrumbs}
      />
      <PublicHeader action={
        <a
          href="/#tienda"
          aria-label="Volver a la tienda"
          className="order-2 inline-flex items-center gap-2 rounded-xl bg-emerald-400 p-3 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300 lg:order-3"
        >
          <ShoppingBag className="size-5" aria-hidden="true" />
          <span className="hidden min-[380px]:inline">Tienda</span>
        </a>
      } />
      <main>
        <div className="bg-linear-to-br from-zinc-950 via-zinc-950 to-emerald-950">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:pb-9 lg:px-8">
            <div className="mb-6 hidden sm:block">
              <Breadcrumbs items={breadcrumbs} />
            </div>
            <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-4 sm:gap-x-6">
              <h1 className="text-[clamp(1.5rem,7vw,2.25rem)] font-black leading-tight tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Proyectores <span className="text-emerald-400">BenQ</span> para simuladores de golf
              </h1>
              <img
                src="/logos/benq-golf-distribuidor-autorizado.webp"
                alt="Aquí Golf, distribuidor autorizado de BenQ para simulación de golf"
                width="384"
                height="351"
                className="w-[22vw] sm:col-start-2 sm:row-span-3 sm:row-start-1 sm:w-32 lg:w-44"
              />
              <p className="col-span-2 max-w-2xl leading-relaxed text-pretty text-zinc-200 sm:col-span-1 sm:text-lg">
                ¿Te interesa algún proyector? Escríbenos por{" "}
                <WhatsAppLink
                  pagePath={path}
                  button="benq_catalogo"
                  message="Hola, me gustaría consultar precios de proyectores BenQ para mi simulador de golf."
                  className="font-bold text-emerald-300 underline underline-offset-4 hover:text-white"
                >
                  WhatsApp
                </WhatsAppLink>{" "}
                o <a href="mailto:info@aquigolf.es?subject=Proyectores%20BenQ" className="font-bold text-emerald-300 underline underline-offset-4 hover:text-white">por correo</a> para conocer el precio y la disponibilidad.
              </p>
              <nav aria-label="Ir a una resolución" className="col-span-2 flex flex-wrap gap-1.5 sm:col-span-1 sm:mt-2 sm:gap-3">
                {projectorGroups.map(({ id, title }) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full border border-white/25 bg-white/5 px-2.5 text-xs font-semibold transition hover:border-emerald-300 hover:text-emerald-300 sm:gap-3 sm:px-5 sm:text-sm"
                  >
                    {title} <ArrowDown className="hidden size-4 text-emerald-300 min-[375px]:block" aria-hidden="true" />
                  </a>
                ))}
              </nav>
            </div>
          </div>
        </div>

        <div className="bg-zinc-100 text-zinc-950">
          <div className="mx-auto grid max-w-7xl gap-14 px-4 pt-5 pb-16 sm:px-6 sm:pt-9 lg:px-8">
            {projectorGroups.map(({ id, title, models }) => (
              <section key={id} id={id} aria-labelledby={`heading-${id}`} className="scroll-mt-6">
                <div className="mb-5 flex items-center justify-between gap-2">
                  <h2 id={`heading-${id}`} className="text-2xl font-black tracking-tight sm:text-3xl">
                    {title}
                    <span className="ml-3 inline-block align-middle text-sm font-medium tracking-normal text-zinc-600">
                      {models.length} modelos
                    </span>
                  </h2>
                  <a href="#catalogo" aria-label="Volver al inicio del catálogo" className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-sm font-semibold text-emerald-800 hover:underline">
                    <span className="hidden sm:inline">Volver arriba</span> <ArrowUp className="size-5" aria-hidden="true" />
                  </a>
                </div>
                <div className="grid gap-5 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-3">
                  {models.map(projector => <ProjectorCard key={projector.model} projector={projector} />)}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
