import { updateLeadForm, isGardenBudgetValid, isGardenProject, GARDEN_BUDGET_NOTICE } from "../../shared/garden-budget.js";
import LeadBudgetOptions from "../components/LeadBudgetOptions.jsx";
import SpaceMeasurements from "../components/SpaceMeasurements.jsx";
import { ContinueStudyButton, StudyFormProgress } from "../components/StudyFormSteps.jsx";
import { useStudyInView } from "../lib/use-study-in-view.js";
import { EMPTY_SPACE_MEASUREMENTS, getSpaceMeasurementsError } from "../../shared/space-measurements.js";
import GardenBudgetNotice from "../components/GardenBudgetNotice.jsx";
import { ubriqueProjectPhotos, landingProjectImageSizes } from "../data/ubriqueProjectPhotos.js";
import { villafrancaProjectPhotos } from "../data/villafrancaProjectPhotos.js";
import { madridProjectPreview } from "../data/madridProjectPreview.js";
import { featuredProjects, projectCities } from "../data/projectPreviews.js";
import MeasurementConsent from "../components/MeasurementConsent.jsx";
import HydratedForm from "../components/HydratedForm.jsx";
import { captureFormMeasurementConsent } from "../lib/form-measurement-consent.js";
import { AB_VARIANTS, scheduleAbExposure } from "../lib/ab-experiment.js";
import { enhancedConversionData } from "../lib/consent.js";
import { normalizeSpanishLeadPhone } from "../lib/lead-phone.js";
import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  CircleCheckBig,
  Clock3,
  Euro,
  Expand,
  Layers3,
  HelpCircle,
  Home,
  MapPin,
  MessageCircle,
  Monitor,
  Quote,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  TreePine,
  Trophy,
  UserCheck,
  Wrench,
} from "lucide-react";
import {
  FaFacebook,
  FaInstagram,
  FaTiktok,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import { Helmet } from "react-helmet-async";
import {
  EMPTY_ATTRIBUTION,
  appendAttributionToUrl,
  attributionEventData as getAttributionEventData,
  buildWhatsAppUrl as buildAttributedWhatsAppUrl,
  captureAttribution,
  getCurrentBrowserPath,
  getWhatsAppReference,
  prepareAttributedLink,
  prepareWhatsAppLink,
  toLeadAttribution,
} from "../lib/attribution";

const WHATSAPP_PHONE = "34678107234";
const CALENDLY_URL = "https://calendly.com/simuladores-aquigolf/30min";
const LANDING_VERSION = AB_VARIANTS.landing_2.landingVersion;
const HOME_PRICE_RANGE = "6.000–10.000 €";

const getCurrentPage = () => {
  return getCurrentBrowserPath({
    includeSearch: true,
    fallback: "/estudio-simulador-golf",
  });
};

const attributionEventData = (attribution) => ({
  ...getAttributionEventData(attribution, {
    landingFallback: "/estudio-simulador-golf",
    conversionPage: getCurrentPage(),
  }),
  landing_version: LANDING_VERSION,
});

const buildCalendlyUrl = (attribution) =>
  appendAttributionToUrl(CALENDLY_URL, attribution);

const buildWhatsAppUrl = ({ message, attribution, button }) =>
  buildAttributedWhatsAppUrl({
    phone: WHATSAPP_PHONE,
    message,
    attribution,
    pagePath: getCurrentPage(),
    button,
  });

const technologies = [
  { name: "GSPro", logo: "/logos/gspro.png" },
  { name: "Garmin", logo: "/logos/garmin.png" },
  { name: "Rapsodo", logo: "/logos/rapsodo.png" },
  { name: "Bushnell", logo: "/logos/bushnell.png" },
  { name: "Uneekor", logo: "/logos/uneekor.png" },
  { name: "Foresight Sports", logo: "/logos/foresight.png" },
  { name: "ProTee", logo: "/logos/protee.png" },
  { name: "TrackMan", logo: "/logos/trackman.png" },
  { name: "BenQ", logo: "/logos/benq.png" },
  { name: "Optoma", logo: "/logos/optoma.png" },
];

const testimonials = [
  {
    name: "Cliente en Écija",
    role: "Diseño e instalación residencial",
    text: "Queríamos montar un simulador en casa, pero no sabíamos por dónde empezar. Francisco diseñó una solución adaptada al espacio, presupuesto y uso que queríamos darle, y dejó todo listo para jugar.",
  },
  {
    name: "Cliente en Jerez",
    role: "Instalación llave en mano",
    text: "Se encargó del diseño, la elección de componentes, la instalación y la configuración final. Tener una única persona responsable de todo el proyecto nos dio mucha tranquilidad.",
  },
  {
    name: "Consulta online",
    role: "Estudio técnico inicial",
    text: "En una llamada aclaramos medidas, presupuesto y qué tecnología tenía sentido. Salí con una idea clara de la viabilidad y de los siguientes pasos, sin comprar material a ciegas.",
  },
];

const faqItems = [
  {
    question: "¿Qué espacio mínimo necesito?",
    answer:
      "Depende de tu altura, swing, lateralidad y palo más largo. Como referencia, revisamos ancho, fondo, altura, distancia a pantalla y zona de seguridad antes de recomendar cualquier equipo.",
  },
  {
    question: "¿Cuánto cuesta un simulador de golf en casa?",
    answer:
      "Como orientación, una solución Esencial puede partir de unos 3.000 €, una instalación Home suele situarse entre 6.000 € y 10.000 €, y un proyecto Premium puede superar los 10.000 €. El presupuesto final depende del espacio, la tecnología y los acabados.",
  },
  {
    question: "¿Hay que hacer obra?",
    answer:
      "No siempre. Muchas instalaciones se resuelven con estructura, pantalla, protección, césped técnico y equipamiento. Si el proyecto necesita electricidad, climatización, aislamiento o carpintería, lo contemplamos desde el diseño.",
  },
  {
    question: "¿Instaláis en toda España?",
    answer:
      "Sí. Realizamos estudios, diseño, selección de componentes e instalaciones a medida en toda España, tanto para viviendas como academias, clubes y negocios indoor.",
  },
  {
    question: "¿Puedo instalarlo en un jardín?",
    answer:
      "Sí. Con Golf Studio estudiamos una construcción o caseta independiente diseñada alrededor del simulador, incluyendo dimensiones, aislamiento, climatización, electricidad y condicionantes urbanísticos.",
  },
  {
    question: "¿Qué recibo en el estudio gratuito?",
    answer:
      "Una primera valoración de viabilidad, condicionantes del espacio, rango de inversión y tecnología que puede encajar. Si el proyecto tiene sentido, avanzamos a una propuesta personalizada.",
  },
];



export default function LandingSimuladoresGolfAds2() {
  const studyInView = useStudyInView("estudio");
  const [step, setStep] = useState(1);
  const [attribution, setAttribution] = useState(EMPTY_ATTRIBUTION);
  const [submitState, setSubmitState] = useState("idle");
  const [submitError, setSubmitError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    projectType: "",
    ...EMPTY_SPACE_MEASUREMENTS,
    budget: "",
    sourceDeclared: "",
    message: "",
    privacyConsent: false,
  });

  useEffect(() => {
    const captured = captureAttribution();
    setAttribution(captured);

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "landing_2_view",
      ...attributionEventData(captured),
    });
  }, []);

  useEffect(() => {
    return scheduleAbExposure({
      expectedVariant: "landing_2",
      landingVersion: LANDING_VERSION,
    });
  }, []);

  const whatsappUrls = useMemo(
    () => ({
      floating_button: buildWhatsAppUrl({
        message:
          "Hola, quiero saber si mi espacio es apto para instalar un simulador de golf. Mis medidas aproximadas son:",
        attribution,
        button: "floating_button",
      }),
      hero: buildWhatsAppUrl({
        message:
          "Hola, quiero comprobar si mi espacio es viable para instalar un simulador de golf.",
        attribution,
        button: "hero",
      }),
      golf_studio_section: buildWhatsAppUrl({
        message:
          "Hola, he visto la opción Golf Studio y quiero estudiar la instalación de una caseta con simulador de golf en mi jardín. La parcela está en:",
        attribution,
        button: "golf_studio_section",
      }),
      form_success: buildWhatsAppUrl({
        message:
          "Hola, acabo de solicitar el estudio gratuito y quiero enviar fotos de mi espacio.",
        attribution,
        button: "form_success",
      }),
    }),
    [attribution]
  );

  const calendlyUrl = useMemo(
    () => buildCalendlyUrl(attribution),
    [attribution]
  );

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => updateLeadForm(current, name, type === "checkbox" ? checked : value));
  };

  const pushDataLayer = (event, location, extra = {}, attributionOverride = attribution) => {
    if (typeof window === "undefined") return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event,
      location,
      ...attributionEventData(attributionOverride),
      ...extra,
    });
  };

  const refreshCalendlyLink = (event) => {
    const prepared = prepareAttributedLink(event, CALENDLY_URL, attribution);
    setAttribution(prepared.attribution);
    return prepared;
  };

  const trackCalendlyClick = (event, location, extra = {}) => {
    const prepared = refreshCalendlyLink(event);
    pushDataLayer("calendly_click", location, extra, prepared.attribution);
  };

  const trackWhatsAppClick = (event, location) => {
    const messages = {
      floating_button: "Hola, quiero saber si mi espacio es apto para instalar un simulador de golf. Mis medidas aproximadas son:",
      hero: "Hola, quiero comprobar si mi espacio es viable para instalar un simulador de golf.",
      golf_studio_section: "Hola, he visto la opción Golf Studio y quiero estudiar la instalación de una caseta con simulador de golf en mi jardín. La parcela está en:",
      form_success: "Hola, acabo de solicitar el estudio gratuito y quiero enviar fotos de mi espacio.",
    };
    const prepared = prepareWhatsAppLink(event, {
      phone: WHATSAPP_PHONE,
      message: messages[location],
      attribution,
      pagePath: getCurrentPage(),
      button: location,
    });
    pushDataLayer("click_whatsapp", location, {
      contact_channel: "whatsapp",
      whatsapp_reference: getWhatsAppReference(prepared.attribution),
    }, prepared.attribution);
  };

  const moveToStepTwo = () => {
    if (!form.projectType || getSpaceMeasurementsError(form) || !form.budget || !isGardenBudgetValid(form)) return;
    setSubmitError("");
    setSubmitState("idle");
    setStep(2);
    pushDataLayer("form_step_completed", "hero_form", {
      form_step: 1,
      project_type: form.projectType,
      budget_range: form.budget,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const dimensionsError = getSpaceMeasurementsError(form);
    if (dimensionsError) {
      setStep(1);
      setSubmitState("error");
      setSubmitError(dimensionsError);
      return;
    }
    if (step === 1) {
      moveToStepTwo();
      return;
    }
    if (!isGardenBudgetValid(form)) {
      setSubmitState("error");
      setSubmitError(GARDEN_BUDGET_NOTICE);
      return;
    }
    const measurementConsent = captureFormMeasurementConsent(event.currentTarget, "es");
    if (!form.privacyConsent || submitState === "sending") return;

    setSubmitState("sending");
    setSubmitError("");

    const conversionPage = getCurrentPage();
    const phone = normalizeSpanishLeadPhone(form.phone);

    try {
      const response = await fetch("/api/viability-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          measurementConsent,
          ...form,
          phone,
          privacyConsent: form.privacyConsent === true,
          companyWebsite:
            event.currentTarget.elements.companyWebsite?.value || "",
          attribution: toLeadAttribution(attribution, { conversionPage }),
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        throw new Error(result.error || "No se pudo enviar la solicitud.");
      }

      if (result.filtered) {
        setSubmitState("success");
        return;
      }

      pushDataLayer("generate_lead", "hero_form", {
        form_name: "landing_2_estudio_viabilidad",
        lead_type: "formulario_estudio_viabilidad",
        project_type: form.projectType,
        budget_range: form.budget,
        source_declared: form.sourceDeclared,
        crm_synced: Boolean(result.crmSynced),
        user_data: enhancedConversionData({
          email_address: form.email.trim().toLowerCase(),
          phone_number: phone,
        }, measurementConsent),
      });

      pushDataLayer("form_submit", "hero_form", {
        form_name: "landing_2_estudio_viabilidad",
        project_type: form.projectType,
        budget_range: form.budget,
        source_declared: form.sourceDeclared,
      });

      setSubmitState("success");
    } catch (error) {
      console.error(error);
      setSubmitError(
        "No hemos podido enviar tu solicitud. Inténtalo de nuevo o escríbenos por WhatsApp."
      );
      setSubmitState("error");
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      <Helmet>
        <title>Instalación de simuladores de golf en España | Estudio gratuito</title>
        <meta
          name="description"
          content="Diseño e instalación de simuladores de golf a medida en toda España. Comprueba gratuitamente la viabilidad de tu vivienda, garaje, jardín, academia o negocio."
        />
        <meta name="robots" content="noindex,follow" />
        <link
          rel="canonical"
          href="https://aquigolf.es/instalacion-simuladores-golf"
        />
      </Helmet>

      <a
        href={whatsappUrls.floating_button}
        target="_blank"
        rel="noreferrer"
        aria-label="Enviar medidas por WhatsApp"
        onClick={(event) => trackWhatsAppClick(event, "floating_button")}
        className={`fixed bottom-5 right-5 z-[999] h-14 w-14 items-center justify-center rounded-full bg-green-700 text-3xl text-white shadow-2xl transition hover:scale-110 hover:bg-green-600 ${studyInView ? "hidden 2xl:flex" : "flex"}`}
      >
        <FaWhatsapp />
      </a>

      <header className="sticky top-0 z-50 border-b border-white/10 bg-zinc-950/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-5 sm:py-3">
          <a href="/" className="flex items-center gap-3" aria-label="Aquí Golf">
            <img
              src="/brand/aqui-golf-circular.png"
              alt="Aquí Golf"
              width="56"
              height="56"
              className="h-11 w-auto sm:h-14"
            />
            <div className="hidden sm:block">
              <p className="text-sm font-bold">Aquí Golf</p>
              <p className="text-xs text-zinc-400">Diseño · Instalación · Soporte</p>
            </div>
          </a>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-2 text-sm text-zinc-300 md:flex">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              Estudio inicial gratuito
            </span>
            {studyInView && (
              <a
                href={whatsappUrls.floating_button}
                target="_blank"
                rel="noreferrer"
                aria-label="Enviar medidas por WhatsApp"
                onClick={(event) => trackWhatsAppClick(event, "floating_button")}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-700 text-2xl text-white hover:bg-green-600 2xl:hidden"
              >
                <FaWhatsapp />
              </a>
            )}
            <a
              href="#estudio"
              onClick={() => pushDataLayer("click_solicitar_presupuesto", "header")}
              className="rounded-xl bg-emerald-400 px-4 py-3 text-sm font-black text-zinc-950 transition hover:bg-emerald-300"
            >
              Comprobar espacio
            </a>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(16,185,129,0.24),transparent_32%),radial-gradient(circle_at_85%_80%,rgba(34,197,94,0.10),transparent_30%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-7 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-12 lg:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1.5 text-xs font-bold text-emerald-300 sm:px-4 sm:py-2 sm:text-sm">
              <Sparkles className="h-4 w-4" />
              Estudio gratuito · Toda España
            </p>

            <h1 className="mt-4 text-[2.15rem] font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Tu simulador de golf, diseñado e instalado a medida
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-300 sm:mt-5 sm:text-lg sm:leading-8">
              Comprueba gratis si tu espacio es viable y qué rango de inversión necesita antes de comprar ningún componente.
            </p>

            <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold text-zinc-200 sm:mt-6 sm:text-sm">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">Llave en mano</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">Diseño independiente</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2">Sin compromiso</span>
            </div>

            <div className="mt-6 grid gap-3 sm:flex sm:flex-wrap">
              <a
                href="#estudio"
                onClick={() => pushDataLayer("click_solicitar_estudio", "hero")}
                className="inline-flex items-center justify-center rounded-2xl bg-emerald-400 px-5 py-4 font-black text-zinc-950 shadow-2xl shadow-emerald-400/20 transition hover:bg-emerald-300 sm:px-6"
              >
                Comprobar mi espacio gratis
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>
              <a
                href={whatsappUrls.hero}
                target="_blank"
                rel="noreferrer"
                onClick={(event) => trackWhatsAppClick(event, "hero")}
                className="inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-5 py-4 font-bold transition hover:bg-white/10 sm:px-6"
              >
                <FaWhatsapp className="mr-2 text-xl" />
                Prefiero WhatsApp
              </a>
            </div>

            <p className="mt-4 text-xs leading-5 text-zinc-400 sm:text-sm">
              Primera orientación personalizada · Normalmente en menos de 48 h laborables
            </p>

            <div className="mt-6 hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 sm:block lg:mt-8">
              <div className="grid gap-3 sm:grid-cols-2">
                <CompactBenefit text="Viabilidad del espacio" />
                <CompactBenefit text="Condicionantes a resolver" />
                <CompactBenefit text="Rango de inversión" />
                <CompactBenefit text="Tecnología que puede encajar" />
              </div>
            </div>
          </div>

          <div id="estudio" className="min-w-0 scroll-mt-20">
            <LeadForm
              step={step}
              setStep={setStep}
              onContinue={moveToStepTwo}
              form={form}
              setForm={setForm}
              handleChange={handleChange}
              handleSubmit={handleSubmit}
              submitState={submitState}
              submitError={submitError}
              whatsappSuccessUrl={whatsappUrls.form_success}
              trackWhatsAppClick={trackWhatsAppClick}
            />
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-emerald-400 text-zinc-950">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          <TrustNumber value="< 48 h" label="Primera orientación" />
          <TrustNumber value="Toda España" label="Cobertura de servicio" />
          <TrustNumber value="Llave en mano" label="Diseño e instalación" />
          <TrustNumber value="1 responsable" label="De principio a fin" />
        </div>
      </section>

      <section id="proyectos" className="scroll-mt-10 bg-white px-4 py-16 text-zinc-950 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-bold uppercase tracking-[0.22em] text-emerald-700">
              Prueba real antes que promesas
            </p>
            <h2 className="mt-3 text-4xl font-black sm:text-5xl">
              Espacios reales transformados en simuladores listos para jugar
            </h2>
            <p className="mt-5 text-lg leading-8 text-zinc-600">
              Conoce instalaciones realizadas en {projectCities}. Cada proyecto parte de un espacio, un presupuesto y un uso distintos. Consulta las fotografías y compara el antes y después donde está disponible.
            </p>
          </div>

          <div className="mt-12 grid gap-7 lg:grid-cols-2">
            {featuredProjects.map((project) => (
              <ProjectCard
                key={project.path}
                title={project.title}
                location={project.location}
                after={project.after}
                afterAlt={project.afterAlt}
                srcSet={project.afterSrcSet}
                sizes={landingProjectImageSizes}
                path={project.path}
                description={project.description}
              />
            ))}
            <ProjectCard
              title="Simulador a medida con tecnología 4K"
              location="Villafranca de los Barros, Badajoz"
              after={villafrancaProjectPhotos[0].src}
              srcSet={villafrancaProjectPhotos[0].srcSet}
              sizes={landingProjectImageSizes}
              path="/proyectos/simulador-golf-villafranca-de-los-barros"
              description="Instalación hecha a medida, con diseño y acabados personalizados para el espacio del cliente y tecnología 4K integrada. Descubre las tres fotografías del resultado."
            />
            <ProjectCard
              title="Simulador residencial a medida"
              location="Écija, Sevilla"
              before="/antes_1.jpg"
              after="/despues_1.webp"
              path="/proyectos/simulador-golf-ecija"
              description="Diseño de pantalla, zona de golpeo, proyección, protección e iluminación adaptado a una estancia doméstica."
            />
            <ProjectCard
              title="Instalación llave en mano"
              location="Jerez, Cádiz"
              before="/antes_2.webp"
              after="/despues_2.webp"
              path="/proyectos/simulador-golf-jerez"
              description="Solución personalizada según espacio disponible, tipo de jugador, presupuesto y uso frecuente del simulador."
            />
            <ProjectCard
              title="Instalación de simulador de golf en Ubrique"
              location="Ubrique, Cádiz"
              after={ubriqueProjectPhotos[0].src}
              srcSet={ubriqueProjectPhotos[0].srcSet}
              sizes={landingProjectImageSizes}
              path="/proyectos/simulador-golf-ubrique"
              description="Instalación indoor integrada en una sala compartida para ocio y entrenamiento. Las fotografías muestran el simulador terminado desde dos perspectivas."
            />
          </div>

          <div className="mt-10 text-center">
            <a
              href="#estudio"
              onClick={() => pushDataLayer("click_solicitar_presupuesto", "projects")}
              className="inline-flex items-center justify-center rounded-2xl bg-zinc-950 px-7 py-4 font-black text-white transition hover:bg-zinc-800"
            >
              Solicitar estudio gratuito
              <ArrowRight className="ml-2 h-5 w-5" />
            </a>
          </div>
        </div>
      </section>

      {/* GOLF STUDIO */}
      <section
        id="golf-studio"
        className="relative overflow-hidden border-b border-white/10 bg-zinc-900"
        style={{ contentVisibility: "auto", containIntrinsicSize: "900px" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(16,185,129,0.18),transparent_32%),radial-gradient(circle_at_85%_75%,rgba(34,197,94,0.10),transparent_30%)]" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-4 py-2 text-sm font-bold text-emerald-300">
              <Sparkles className="h-4 w-4" />
              Nueva solución: Golf Studio
            </p>

            <h2 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
              ¿No tienes espacio dentro de casa? Créalo en tu jardín.
            </h2>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-300">
              Golf Studio es un espacio independiente diseñado específicamente para albergar un simulador de golf. Estudiamos la parcela, definimos las dimensiones y coordinamos la caseta, las instalaciones y el equipamiento para entregarte una solución completa y lista para jugar.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <StudioFeature
                icon={<TreePine />}
                title="Aprovecha tu jardín"
                text="Convierte una parte de la parcela en una sala de golf sin ocupar ninguna estancia de la vivienda."
              />
              <StudioFeature
                icon={<Expand />}
                title="Diseñado alrededor del swing"
                text="Definimos ancho, fondo y altura pensando desde el inicio en seguridad, comodidad y tipo de jugador."
              />
              <StudioFeature
                icon={<Layers3 />}
                title="Proyecto integral"
                text="Caseta, aislamiento, climatización, electricidad, iluminación y simulador coordinados como un único proyecto."
              />
              <StudioFeature
                icon={<ShieldCheck />}
                title="Uso durante todo el año"
                text="Planteamos un espacio protegido y confortable para entrenar, jugar y recibir invitados en cualquier temporada."
              />
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <a
                href="#estudio"
                onClick={() => pushDataLayer("click_golf_studio", "golf_studio_section")}
                className="inline-flex items-center justify-center rounded-2xl bg-emerald-400 px-6 py-4 font-black text-zinc-950 transition hover:bg-emerald-300"
              >
                Solicitar estudio de mi parcela
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>

              <a
                href={whatsappUrls.golf_studio_section}
                target="_blank"
                rel="noreferrer"
                onClick={(event) => trackWhatsAppClick(event, "golf_studio_section")}
                className="inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-6 py-4 font-bold text-white transition hover:bg-white/10"
              >
                <FaWhatsapp className="mr-2 text-xl" />
                Enviar fotos del jardín
              </a>
            </div>

            <p className="mt-4 text-xs leading-5 text-zinc-500">
              La solución se presupuesta de forma personalizada. La viabilidad de la construcción está sujeta a las características de la parcela y a la normativa urbanística municipal aplicable.
            </p>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 rounded-[3rem] bg-emerald-400/10 blur-3xl" />

            <figure className="relative overflow-hidden rounded-[2.25rem] border border-white/10 bg-zinc-950 p-3 shadow-2xl sm:p-4">
              <picture>
                <source
                  media="(max-width: 639px)"
                  srcSet="/images/golf-studio-480.webp"
                  type="image/webp"
                />
                <source
                  media="(max-width: 1023px)"
                  srcSet="/images/golf-studio-768.webp"
                  type="image/webp"
                />
                <source
                  media="(max-width: 1439px)"
                  srcSet="/images/golf-studio-1280.webp"
                  type="image/webp"
                />
                <img
                  src="/images/golf-studio-1536.webp"
                  srcSet="/images/golf-studio-480.webp 480w, /images/golf-studio-768.webp 768w, /images/golf-studio-1280.webp 1280w, /images/golf-studio-1536.webp 1536w"
                  sizes="(max-width: 639px) calc(100vw - 48px), (max-width: 1023px) calc(100vw - 64px), 46vw"
                  width="1536"
                  height="1024"
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  alt="Golf Studio de madera instalado en un jardín, con puertas correderas de cristal y un simulador de golf en funcionamiento"
                  className="aspect-[3/2] h-auto w-full rounded-[1.75rem] border border-white/10 object-cover"
                />
              </picture>

              <figcaption className="sr-only">
                Ejemplo conceptual de Golf Studio: una caseta independiente en el jardín diseñada para integrar un simulador de golf.
              </figcaption>

              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <StudioStat value="A medida" label="Diseño" />
                <StudioStat value="Integral" label="Proyecto" />
                <StudioStat value="365 días" label="Uso" />
              </div>
            </figure>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.03]">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-bold uppercase tracking-[0.22em] text-emerald-300">
              Cómo trabajamos
            </p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              Un proceso claro para reducir riesgos y evitar compras incompatibles
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <ProcessCard
              number="01"
              icon={<Ruler />}
              title="Estudio de viabilidad"
              text="Revisamos medidas, fotos, lateralidad, swing y objetivo del proyecto."
            />
            <ProcessCard
              number="02"
              icon={<Monitor />}
              title="Diseño personalizado"
              text="Definimos distribución, pantalla, proyector, monitor, software y acabados."
            />
            <ProcessCard
              number="03"
              icon={<Wrench />}
              title="Instalación y ajuste"
              text="Montamos, configuramos y probamos todos los elementos del sistema."
            />
            <ProcessCard
              number="04"
              icon={<UserCheck />}
              title="Formación y soporte"
              text="Te enseñamos a utilizarlo y seguimos disponibles después de la entrega."
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="font-bold uppercase tracking-[0.22em] text-emerald-300">
              Una solución para cada espacio
            </p>
            <h2 className="mt-3 text-4xl font-black">
              Vivienda, garaje, jardín, academia o negocio indoor
            </h2>
            <p className="mt-5 text-lg leading-8 text-zinc-300">
              No todos los simuladores se diseñan igual. La ubicación, la altura, si jugarán diestros y zurdos, el nivel de precisión y la experiencia deseada cambian por completo la solución.
            </p>
            <div className="mt-7 space-y-3">
              <UseCase icon={<Home />} title="Viviendas y garajes" />
              <UseCase icon={<TreePine />} title="Golf Studio independiente en jardín" />
              <UseCase icon={<Building2 />} title="Academias, clubes y negocios" />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <ValueCard
              icon={<Expand />}
              title="Espacio optimizado"
              text="Aprovechamos cada centímetro manteniendo seguridad y comodidad de swing."
            />
            <ValueCard
              icon={<Trophy />}
              title="Experiencia realista"
              text="Equilibramos precisión, imagen, sonido, software y sensación de juego."
            />
            <ValueCard
              icon={<ShieldCheck />}
              title="Menos riesgo"
              text="Evitamos incompatibilidades, errores de tiro, zonas inseguras y gastos innecesarios."
            />
            <ValueCard
              icon={<MessageCircle />}
              title="Un único responsable"
              text="Hablas directamente con quien diseña, coordina y supervisa el proyecto."
            />
          </div>
        </div>
      </section>

      <section className="overflow-hidden border-y border-white/10 bg-zinc-900 py-10">
        <p className="px-6 text-center text-sm font-bold uppercase tracking-[0.24em] text-zinc-400">
          Tecnología seleccionada según cada proyecto
        </p>
        <div className="mt-7 flex overflow-hidden">
          <div className="animate-[marquee_32s_linear_infinite] flex min-w-full shrink-0 items-center gap-5 px-4">
            {[...technologies, ...technologies].map((item, index) => (
              <TechnologyBadge key={`${item.name}-${index}`} {...item} />
            ))}
          </div>
        </div>
        <p className="mx-auto mt-5 max-w-4xl px-6 text-center text-xs leading-5 text-zinc-500">
          Marcas mostradas como tecnologías compatibles o habituales. Aquí Golf selecciona soluciones de forma independiente y no representa oficialmente a estas marcas salvo indicación expresa.
        </p>
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
        `}</style>
      </section>

      <section className="bg-white px-4 py-16 text-zinc-950 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div>
              <p className="font-bold uppercase tracking-[0.22em] text-emerald-700">
                Presupuesto orientativo
              </p>
              <h2 className="mt-3 text-4xl font-black">
                ¿Cuánto cuesta montar un simulador de golf?
              </h2>
              <p className="mt-5 text-lg leading-8 text-zinc-600">
                El precio depende principalmente de las medidas, el monitor de lanzamiento, el sistema de proyección, los acabados y el alcance de la instalación.
              </p>
              <div className="mt-6 rounded-3xl bg-emerald-50 p-6 text-sm leading-6 text-emerald-950">
                El estudio gratuito sirve para evitar presupuestos irreales: primero comprobamos la viabilidad y después definimos el nivel de solución que tiene sentido.
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <PriceCard
                title="Esencial"
                price="Desde 3.000 €"
                text="Para comenzar con una configuración funcional y escalable."
              />
              <PriceCard
                featured
                title="Home"
                price={HOME_PRICE_RANGE}
                text="La opción más habitual para viviendas y uso frecuente."
              />
              <PriceCard
                title="Premium"
                price="10.000 €+"
                text="Mayor precisión, integración, acabados y experiencia llave en mano."
              />
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href="#estudio"
              onClick={() => pushDataLayer("click_solicitar_presupuesto", "pricing")}
              className="inline-flex items-center justify-center rounded-2xl bg-zinc-950 px-7 py-4 font-black text-white transition hover:bg-zinc-800"
            >
              Solicitar orientación de presupuesto
              <ArrowRight className="ml-2 h-5 w-5" />
            </a>
            <span className="text-sm text-zinc-500">Sin compromiso y antes de comprar material</span>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.03] px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-bold uppercase tracking-[0.22em] text-emerald-300">Opiniones</p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              Clientes que necesitaban claridad antes de invertir
            </h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.name} {...testimonial} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div className="relative">
            <div className="absolute -inset-5 rounded-[3rem] bg-emerald-400/10 blur-3xl" />
            <img
              src="/francisco-aqui-golf.webp"
              alt="Francisco Menacho, fundador de Aquí Golf"
              width="768"
              height="1024"
              loading="lazy"
              decoding="async"
              className="relative max-h-[590px] w-full rounded-[2.25rem] object-cover shadow-2xl"
            />
          </div>
          <div>
            <p className="font-bold uppercase tracking-[0.22em] text-emerald-300">
              Trato directo
            </p>
            <h2 className="mt-3 text-4xl font-black">
              Soy Francisco Menacho y seré tu interlocutor durante todo el proyecto
            </h2>
            <p className="mt-5 text-lg leading-8 text-zinc-300">
              Soy ingeniero, creador de contenido especializado en simuladores de golf y responsable de Aquí Golf. Mi trabajo no consiste en venderte una marca concreta, sino en diseñar una solución coherente que funcione de verdad en tu espacio.
            </p>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <PersonalPoint text="Diseño independiente" />
              <PersonalPoint text="Responsable único" />
              <PersonalPoint text="Instalación y pruebas" />
              <PersonalPoint text="Soporte postventa" />
            </div>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <a
                href="#estudio"
                onClick={() => pushDataLayer("click_solicitar_presupuesto", "personal")}
                className="inline-flex items-center justify-center rounded-2xl bg-emerald-400 px-6 py-4 font-black text-zinc-950 transition hover:bg-emerald-300"
              >
                Solicitar estudio gratuito
                <ArrowRight className="ml-2 h-5 w-5" />
              </a>
              <a
                href={calendlyUrl}
                target="_blank"
                rel="noreferrer"
                onPointerDown={refreshCalendlyLink}
                onClick={(event) =>
                  trackCalendlyClick(event, "personal", {
                    contact_channel: "calendly",
                  })
                }
                className="inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/5 px-6 py-4 font-bold transition hover:bg-white/10"
              >
                <CalendarDays className="mr-2 h-5 w-5" />
                Reservar llamada
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 bg-zinc-900">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-bold uppercase tracking-[0.22em] text-emerald-300">
              Preguntas frecuentes
            </p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              Resolvemos las dudas antes de que inviertas
            </h2>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {faqItems.map((item) => (
              <FAQItem key={item.question} {...item} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-emerald-400 text-zinc-950">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <h2 className="text-3xl font-black sm:text-4xl">
              Descubre si tu espacio es viable antes de comprar ningún componente
            </h2>
            <p className="mt-3 max-w-3xl text-lg text-zinc-800">
              Envíanos tus medidas y te daremos una primera orientación sobre viabilidad, presupuesto y siguientes pasos.
            </p>
          </div>
          <a
            href="#estudio"
            onClick={() => pushDataLayer("click_solicitar_presupuesto", "final_cta")}
            className="inline-flex items-center justify-center rounded-2xl bg-zinc-950 px-7 py-4 font-black text-white transition hover:bg-zinc-800"
          >
            Solicitar estudio gratuito
            <ArrowRight className="ml-2 h-5 w-5" />
          </a>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-zinc-950 px-5 py-10 text-center">
        <img
          src="/brand/aqui-golf-circular.png"
          alt="Aquí Golf"
          width="88"
          height="88"
          loading="lazy"
          decoding="async"
          className="mx-auto h-20 w-auto"
        />
        <p className="mt-5 font-bold">Aquí Golf</p>
        <p className="mt-2 text-sm text-zinc-400">
          Diseño e instalación de simuladores de golf a medida en España
        </p>
        <div className="mt-6 flex justify-center gap-6 text-2xl text-zinc-400">
          <a href="https://www.youtube.com/@Aqui_Golf" target="_blank" rel="noreferrer" aria-label="YouTube" className="hover:text-red-500"><FaYoutube /></a>
          <a href="https://www.instagram.com/aqui.golf/" target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-pink-500"><FaInstagram /></a>
          <a href="https://www.facebook.com/AquiGolfSimuladores/" target="_blank" rel="noreferrer" aria-label="Facebook" className="hover:text-blue-500"><FaFacebook /></a>
          <a href="https://www.tiktok.com/@aqui_golf" target="_blank" rel="noreferrer" aria-label="TikTok" className="hover:text-white"><FaTiktok /></a>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-zinc-500">
          <a href="/politica-privacidad" className="hover:text-white">Privacidad</a>
          <a href="/aviso-legal" className="hover:text-white">Aviso legal</a>
          <a href="/politica-cookies" className="hover:text-white">Cookies</a>
        </div>
      </footer>
    </main>
  );
}

function LeadForm({
  step,
  setStep,
  onContinue,
  form,
  setForm,
  handleChange,
  handleSubmit,
  submitState,
  submitError,
  whatsappSuccessUrl,
  trackWhatsAppClick,
}) {
  if (submitState === "success") {
    return (
      <div role="status" aria-live="polite" aria-atomic="true" className="rounded-[2rem] border border-emerald-400/30 bg-zinc-900 p-7 shadow-2xl">
        <CircleCheckBig className="h-14 w-14 text-emerald-300" />
        <h2 className="mt-5 text-3xl font-black">Solicitud enviada</h2>
        <p className="mt-4 leading-7 text-zinc-300">
          Hemos recibido tus datos correctamente. Revisaremos el espacio y te enviaremos una primera orientación personalizada.
        </p>
        <p className="mt-4 text-sm text-zinc-400">
          También puedes enviarnos fotos del espacio por WhatsApp para agilizar la valoración.
        </p>
        <a
          href={whatsappSuccessUrl}
          target="_blank"
          rel="noreferrer"
          onClick={(event) => trackWhatsAppClick(event, "form_success")}
          className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-green-700 px-6 py-4 font-black transition hover:bg-green-600"
        >
          <FaWhatsapp className="mr-2 text-xl" />
          Enviar fotos por WhatsApp
        </a>
      </div>
    );
  }

  return (
    <HydratedForm
      onSubmit={handleSubmit}
      aria-labelledby="study-step"
      className="rounded-[1.5rem] border border-white/10 bg-zinc-900/95 p-5 shadow-2xl shadow-black/40 sm:rounded-[2rem] sm:p-7"
    >
      <input
        type="text"
        name="companyWebsite"
        tabIndex="-1"
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <StudyFormProgress step={step} title={step === 1 ? "Estudio gratuito" : "Tus datos de contacto"} />

      <fieldset disabled={step !== 1} hidden={step !== 1} className="min-w-0">
        <div className="space-y-4">
          <a
            href={madridProjectPreview.path}
            target="_blank"
            rel="noopener"
            className="group flex items-center gap-3 rounded-xl text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
          >
            <img
              src={madridProjectPreview.after}
              srcSet={madridProjectPreview.afterSrcSet}
              sizes="(min-width: 640px) 96px, 80px"
              width="80"
              height="60"
              alt=""
              decoding="async"
              className="h-15 w-20 shrink-0 rounded-xl object-cover sm:h-18 sm:w-24"
            />
            <span>
              <span className="block font-bold">{madridProjectPreview.location} · Golf y cine en 4K</span>
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 group-hover:underline sm:text-sm">
                Ver el antes y el después
                <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span className="sr-only"> (se abre en otra pestaña)</span>
              </span>
            </span>
          </a>
          <div>
            <FieldLabel htmlFor="projectType" text="¿Dónde quieres instalarlo?" />
            <select
              id="projectType"
              name="projectType"
              value={form.projectType}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white px-4 py-3 text-zinc-950 outline-none focus:border-emerald-500"
            >
              <option value="">Selecciona una opción</option>
              <option>Vivienda particular</option>
              <option>Garaje / sótano</option>
              <option>Golf Studio en jardín</option>
              <option>Academia / club</option>
              <option>Negocio indoor</option>
              <option>Otro</option>
            </select>
          </div>
          <GardenBudgetNotice projectType={form.projectType} />

          <SpaceMeasurements values={form} setValues={setForm} appearance="dark" unknownFirst />

          <div>
            <FieldLabel htmlFor="budget" text="Rango de inversión previsto" />
            {!isGardenProject(form.projectType) && (
              <p id="budget-hint" className="mt-1 text-sm leading-5 text-zinc-300">
                La opción Home para viviendas suele costar{" "}
                <strong className="whitespace-nowrap text-emerald-300">{HOME_PRICE_RANGE}</strong>.
              </p>
            )}
            <select
              id="budget"
              name="budget"
              value={form.budget}
              onChange={handleChange}
              aria-describedby={isGardenProject(form.projectType) ? undefined : "budget-hint"}
              required
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white px-4 py-3 text-zinc-950 outline-none focus:border-emerald-500"
            >
              <option value="">Selecciona un rango</option>
              <LeadBudgetOptions projectType={form.projectType} allowUnknown />
            </select>
          </div>

          <ContinueStudyButton onContinue={onContinue} />
        </div>
      </fieldset>
      <fieldset disabled={step !== 2 || submitState === "sending"} hidden={step !== 2} className="min-w-0">
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="name" text="Nombre" />
              <input id="name" name="name" type="text" autoComplete="name" value={form.name} onChange={handleChange} required placeholder="Tu nombre" className="mt-2 w-full rounded-2xl border border-white/10 bg-white px-4 py-3 text-zinc-950 outline-none focus:border-emerald-500" />
            </div>
            <div>
              <FieldLabel htmlFor="phone" text="Teléfono" />
              <input id="phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} required placeholder="Teléfono" className="mt-2 w-full rounded-2xl border border-white/10 bg-white px-4 py-3 text-zinc-950 outline-none focus:border-emerald-500" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="email" text="Email" />
              <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required placeholder="Email" className="mt-2 w-full rounded-2xl border border-white/10 bg-white px-4 py-3 text-zinc-950 outline-none focus:border-emerald-500" />
            </div>
            <div>
              <FieldLabel htmlFor="city" text="Ciudad / provincia" />
              <input id="city" name="city" type="text" autoComplete="address-level2" value={form.city} onChange={handleChange} placeholder="Ciudad / provincia" className="mt-2 w-full rounded-2xl border border-white/10 bg-white px-4 py-3 text-zinc-950 outline-none focus:border-emerald-500" />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="sourceDeclared" text="¿Cómo nos has conocido?" />
            <select
              id="sourceDeclared"
              name="sourceDeclared"
              value={form.sourceDeclared}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-2xl border border-white/10 bg-white px-4 py-3 text-zinc-950 outline-none focus:border-emerald-500"
            >
              <option value="">Selecciona una opción</option>
              <option>Google</option>
              <option>Instagram / Facebook</option>
              <option>YouTube</option>
              <option>Recomendación</option>
              <option>Ya conocía Aquí Golf</option>
              <option>Otro</option>
              <option>No sabe / No recuerda</option>
            </select>
          </div>

          <div>
            <FieldLabel htmlFor="message" text="Información adicional (opcional)" />
            <textarea id="message" name="message" value={form.message} onChange={handleChange} rows="3" placeholder="Cuéntanos cualquier duda o material que ya tengas" className="mt-2 w-full rounded-2xl border border-white/10 bg-white px-4 py-3 text-zinc-950 outline-none focus:border-emerald-500" />
          </div>

          <label className="flex items-start gap-3 text-sm leading-6 text-zinc-300">
            <input name="privacyConsent" type="checkbox" checked={form.privacyConsent} onChange={handleChange} required className="mt-1" />
            <span>
              He leído y acepto la{" "}
              <a href="/politica-privacidad" className="text-emerald-300 underline">
                Política de Privacidad
              </a>.
            </span>
          </label>
          <MeasurementConsent className="text-zinc-300" />

          <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
            <button
              type="button"
              onClick={() => setStep(1)}
              disabled={submitState === "sending"}
              className="inline-flex items-center justify-center rounded-2xl border border-white/15 px-5 py-4 font-bold transition hover:bg-white/5"
            >
              <ChevronLeft className="mr-1 h-5 w-5" />
              Atrás
            </button>
            <button
              type="submit"
              disabled={submitState === "sending"}
              className="inline-flex items-center justify-center rounded-2xl bg-emerald-400 px-6 py-4 font-black text-zinc-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitState === "sending" ? "Enviando..." : "Solicitar estudio gratuito"}
              {submitState !== "sending" && <ArrowRight className="ml-2 h-5 w-5" />}
            </button>
          </div>
        </div>
      </fieldset>

      {submitState === "error" && submitError && (
        <div
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
          className="mt-4 rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-100"
        >
          {submitError}
        </div>
      )}

      <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-zinc-400">
        <Clock3 className="h-4 w-4 text-emerald-300" />
        Respuesta personalizada · Sin compromiso · Tú eliges el permiso de medición
      </div>
    </HydratedForm>
  );
}

function FieldLabel({ htmlFor, text }) {
  return <label htmlFor={htmlFor} className="block text-sm font-bold text-zinc-200">{text}</label>;
}

function HeroProof({ icon, text }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-zinc-200">
      {React.cloneElement(icon, { className: "h-5 w-5 shrink-0 text-emerald-300" })}
      {text}
    </div>
  );
}

function CompactBenefit({ text }) {
  return (
    <div className="flex items-center gap-2 text-sm text-zinc-300">
      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
      {text}
    </div>
  );
}

function StudioFeature({ icon, title, text }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300">
        {React.cloneElement(icon, { className: "h-5 w-5" })}
      </div>
      <h3 className="font-bold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-zinc-300">{text}</p>
    </article>
  );
}

function StudioStat({ value, label }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-4">
      <strong className="block text-sm text-white sm:text-base">{value}</strong>
      <span className="mt-1 block text-xs uppercase tracking-[0.18em] text-zinc-500">
        {label}
      </span>
    </div>
  );
}

function TrustNumber({ value, label }) {
  return (
    <div className="text-center sm:text-left">
      <strong className="block text-xl font-black">{value}</strong>
      <span className="mt-1 block text-sm text-zinc-800">{label}</span>
    </div>
  );
}

function ProcessCard({ number, icon, title, text }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-zinc-950 p-6">
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300">
          {React.cloneElement(icon, { className: "h-5 w-5" })}
        </div>
        <span className="text-sm font-black text-emerald-300">{number}</span>
      </div>
      <h3 className="mt-5 text-xl font-bold">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-zinc-300">{text}</p>
    </article>
  );
}

function UseCase({ icon, title }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
        {React.cloneElement(icon, { className: "h-5 w-5" })}
      </div>
      <span className="font-bold">{title}</span>
    </div>
  );
}

function ValueCard({ icon, title, text }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300">
        {React.cloneElement(icon, { className: "h-6 w-6" })}
      </div>
      <h3 className="mt-5 text-xl font-bold">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-zinc-300">{text}</p>
    </article>
  );
}

function TechnologyBadge({ name, logo }) {
  return (
    <div className="flex h-20 w-48 shrink-0 items-center justify-center px-5 py-3">
      <img src={logo} alt={name} width="160" height="56" loading="lazy" decoding="async" className="max-h-14 max-w-[160px] object-contain brightness-110 contrast-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.65)]" />
    </div>
  );
}

function PriceCard({ title, price, text, featured = false }) {
  return (
    <article className={`rounded-3xl border p-6 ${featured ? "border-emerald-500 bg-emerald-400 text-zinc-950 shadow-2xl" : "border-zinc-200 bg-zinc-50"}`}>
      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${featured ? "bg-zinc-950 text-emerald-300" : "bg-emerald-100 text-emerald-800"}`}>
        <Euro className="h-5 w-5" />
      </div>
      <h3 className="mt-5 text-xl font-black">{title}</h3>
      <p className="mt-3 text-2xl font-black">{price}</p>
      <p className={`mt-4 text-sm leading-6 ${featured ? "text-zinc-800" : "text-zinc-600"}`}>{text}</p>
    </article>
  );
}

function PersonalPoint({ text }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 font-bold">
      <CircleCheckBig className="h-5 w-5 shrink-0 text-emerald-300" />
      {text}
    </div>
  );
}

function TestimonialCard({ name, role, text }) {
  return (
    <article className="rounded-[2rem] border border-white/10 bg-zinc-950 p-6 shadow-2xl">
      <div className="flex gap-1 text-emerald-300">
        {[1, 2, 3, 4, 5].map((star) => <Star key={star} className="h-4 w-4 fill-current" />)}
      </div>
      <Quote className="mt-6 h-8 w-8 text-emerald-300/60" />
      <p className="mt-4 leading-7 text-zinc-300">“{text}”</p>
      <div className="mt-6 border-t border-white/10 pt-5">
        <p className="font-black">{name}</p>
        <p className="mt-1 text-sm text-zinc-400">{role}</p>
      </div>
    </article>
  );
}

function FAQItem({ question, answer }) {
  return (
    <article className="rounded-3xl border border-white/10 bg-zinc-950 p-6">
      <div className="flex gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300">
          <HelpCircle className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-lg font-bold">{question}</h3>
          <p className="mt-3 text-sm leading-6 text-zinc-300">{answer}</p>
        </div>
      </div>
    </article>
  );
}

function ProjectCard({ title, location, before, after, afterAlt, description, path, srcSet, sizes }) {
  return (
    <article className="overflow-hidden rounded-[2rem] border border-zinc-200 bg-zinc-50 shadow-xl">
      {before ? (
        <BeforeAfterSlider before={before} after={after} alt={title} />
      ) : (
        <img src={after} srcSet={srcSet} sizes={sizes} alt={afterAlt ?? `${title}: instalación terminada`} width="1600" height="1200" loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
      )}
      <div className="p-6">
        <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-emerald-700">
          <MapPin className="h-4 w-4" />
          {location}
        </p>
        <h3 className="mt-3 text-2xl font-black">{title}</h3>
        <p className="mt-4 leading-7 text-zinc-600">{description}</p>
        {path && (
          <a href={path} className="mt-6 inline-flex items-center font-bold text-emerald-800 transition hover:text-emerald-700">
            Ver proyecto completo<ArrowRight className="ml-2 h-4 w-4" />
          </a>
        )}
      </div>
    </article>
  );
}

function BeforeAfterSlider({ before, after, alt }) {
  const [position, setPosition] = useState(50);
  const safePosition = Math.min(Math.max(Number(position), 1), 99);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-200">
      <img src={before} width="1600" height="1200" loading="lazy" decoding="async" alt={`${alt} antes`} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${safePosition}%` }}>
        <img src={after} width="1600" height="1200" loading="lazy" decoding="async" alt={`${alt} después`} className="h-full w-full object-cover" style={{ width: `${100 / (safePosition / 100)}%`, maxWidth: "none" }} />
      </div>
      <div className="absolute bottom-4 left-4 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white">Después</div>
      <div className="absolute bottom-4 right-4 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white">Antes</div>
      <div className="absolute bottom-0 top-0 z-10 w-1 bg-white shadow-2xl" style={{ left: `${safePosition}%` }} />
      <input type="range" min="1" max="99" value={safePosition} onChange={(event) => setPosition(event.target.value)} className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0" aria-label="Comparador antes y después" />
      <div className="pointer-events-none absolute top-1/2 z-30 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white bg-black/70 text-sm font-black text-white shadow-xl" style={{ left: `${safePosition}%` }}>↔</div>
    </div>
  );
}
