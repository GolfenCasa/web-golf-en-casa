import { lazy, Suspense, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import LandingSimuladoresGolf from "./pages/LandingSimuladoresGolf.jsx";
import LandingSimuladoresGolfAds2 from "./pages/LandingSimuladoresGolfAds2.jsx";
import ABLandingRouter from "./pages/ABLandingRouter.jsx";
import { guideRoutes } from "./data/golfGuides.js";
import { prerenderRoutes } from "./routeManifest.js";
import { hasOpenAIAdsClickReference } from "./lib/openai-ads-click-reference.js";
import { OPENAI_ADS_CLICK_REFERENCE_PARAM } from "../shared/openai-ads-measurement.js";

const GolfSimulatorLanding = lazy(() => import("./App.jsx"));
const LandingSignatureProjects = lazy(() => import("./pages/LandingSignatureProjects.jsx"));
const LandingSignatureProjectsEN = lazy(() => import("./pages/LandingSignatureProjectsEN.jsx"));
const PrivacyPolicyEN = lazy(() => import("./pages/PrivacyPolicyEN.jsx"));
const CookiePolicyEN = lazy(() => import("./pages/CookiePolicyEN.jsx"));
const LegalNoticeEN = lazy(() => import("./pages/LegalNoticeEN.jsx"));
const AvisoLegal = lazy(() => import("./pages/AvisoLegal.jsx"));
const PoliticaPrivacidad = lazy(() => import("./pages/PoliticaPrivacidad.jsx"));
const PoliticaCookies = lazy(() => import("./pages/PoliticaCookies.jsx"));
const PrimeDayAmazonGolfEnCasa = lazy(() => import("./pages/PrimeDayAmazonGolfEnCasa.jsx"));
const BenqProjectors = lazy(() => import("./pages/BenqProjectors.jsx"));
const GolfEnCasaCARE = lazy(() => import("./pages/GolfEnCasaCARE.jsx"));
const LinkManager = lazy(() => import("./pages/LinkManager.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));
const AboutAquiGolf = lazy(() => import("./pages/AboutAquiGolf.jsx"));
const GuidesIndexPage = lazy(() => import("./pages/GolfGuides.jsx").then((module) => ({ default: module.GuidesIndexPage })));
const GolfGuidePage = lazy(() => import("./pages/GolfGuides.jsx").then((module) => ({ default: module.GolfGuidePage })));
const PricePage = lazy(() => import("./pages/SeoGrowthPages.jsx").then((module) => ({ default: module.PricePage })));
const MeasuresPage = lazy(() => import("./pages/SeoGrowthPages.jsx").then((module) => ({ default: module.MeasuresPage })));
const ConsultingPage = lazy(() => import("./pages/SeoGrowthPages.jsx").then((module) => ({ default: module.ConsultingPage })));
const GardenPage = lazy(() => import("./pages/SeoGrowthPages.jsx").then((module) => ({ default: module.GardenPage })));
const BusinessPage = lazy(() => import("./pages/SeoGrowthPages.jsx").then((module) => ({ default: module.BusinessPage })));
const ProjectsPage = lazy(() => import("./pages/ProjectPages.jsx").then((module) => ({ default: module.ProjectsPage })));
const ProjectMadridPage = lazy(() => import("./pages/ProjectPages.jsx").then((module) => ({ default: module.ProjectMadridPage })));
const ProjectToledoPage = lazy(() => import("./pages/ProjectPages.jsx").then((module) => ({ default: module.ProjectToledoPage })));
const ProjectEcijaPage = lazy(() => import("./pages/ProjectPages.jsx").then((module) => ({ default: module.ProjectEcijaPage })));
const ProjectJerezPage = lazy(() => import("./pages/ProjectPages.jsx").then((module) => ({ default: module.ProjectJerezPage })));
const ProjectUbriquePage = lazy(() => import("./pages/ProjectPages.jsx").then((module) => ({ default: module.ProjectUbriquePage })));
const ProjectVillafrancaPage = lazy(() => import("./pages/ProjectPages.jsx").then((module) => ({ default: module.ProjectVillafrancaPage })));

export default function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <OpenAIAdsNavigation />
      <DocumentDefaults />
      <HashNavigation />
      <Routes>
        <Route path="/" element={<GolfSimulatorLanding />} />
        <Route path="/instalacion-simuladores-golf" element={<LandingSimuladoresGolf />} />
        <Route path="/estudio-simulador-golf" element={<LandingSimuladoresGolfAds2 />} />
        <Route path="/simulador-golf" element={<ABLandingRouter />} />
        <Route path="/signature" element={<LandingSignatureProjects />} />
        <Route path="/en/signature" element={<LandingSignatureProjectsEN />} />
        <Route path="/aviso-legal" element={<AvisoLegal />} />
        <Route path="/politica-privacidad" element={<PoliticaPrivacidad />} />
        <Route path="/politica-cookies" element={<PoliticaCookies />} />
        <Route path="/prime-day-amazon" element={<PrimeDayAmazonGolfEnCasa />} />
        <Route path="/proyectores-benq" element={<BenqProjectors />} />
        <Route path="/en/privacy-policy" element={<PrivacyPolicyEN />} />
        <Route path="/en/cookie-policy" element={<CookiePolicyEN />} />
        <Route path="/en/legal-notice" element={<LegalNoticeEN />} />
        <Route path="/care" element={<GolfEnCasaCARE />} />
        <Route path="/precio-simulador-golf" element={<PricePage />} />
        <Route path="/medidas-simulador-golf" element={<MeasuresPage />} />
        <Route path="/consultoria-simulador-golf" element={<ConsultingPage />} />
        <Route path="/simulador-golf-jardin" element={<GardenPage />} />
        <Route path="/simulador-golf-negocio" element={<BusinessPage />} />
        <Route path="/proyectos" element={<ProjectsPage />} />
        <Route path="/proyectos/simulador-golf-madrid" element={<ProjectMadridPage />} />
        <Route path="/proyectos/simulador-golf-toledo" element={<ProjectToledoPage />} />
        <Route path="/proyectos/simulador-golf-villafranca-de-los-barros" element={<ProjectVillafrancaPage />} />
        <Route path="/proyectos/simulador-golf-ecija" element={<ProjectEcijaPage />} />
        <Route path="/proyectos/simulador-golf-jerez" element={<ProjectJerezPage />} />
        <Route path="/proyectos/simulador-golf-ubrique" element={<ProjectUbriquePage />} />
        <Route path="/sobre-aqui-golf" element={<AboutAquiGolf />} />
        <Route path="/guias-simuladores-golf" element={<GuidesIndexPage />} />
        {guideRoutes.map(path => <Route key={path} path={path} element={<GolfGuidePage />} />)}
        <Route path="/admin/enlaces" element={<LinkManager />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

function OpenAIAdsNavigation() {
  const navigate = useNavigate();

  useEffect(() => {
    if (!hasOpenAIAdsClickReference()) return;

    // Keep an ad visit in the same document while it follows public site links.
    const handleClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

      const link = event.target instanceof Element && event.target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download") || link.relList.contains("external") ||
          (link.target && link.target !== "_self") ||
          link.getAttribute("href").startsWith("#")) return;

      const url = new URL(link.href, window.location.href);
      const pathname = url.pathname.replace(/\/$/, "") || "/";
      if (url.origin !== window.location.origin || !prerenderRoutes.includes(pathname) ||
          pathname.startsWith("/admin/") || url.searchParams.has(OPENAI_ADS_CLICK_REFERENCE_PARAM)) return;

      event.preventDefault();
      navigate(`${url.pathname}${url.search}${url.hash}`);
      if (!url.hash) window.scrollTo({ top: 0, behavior: "instant" });
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [navigate]);

  return null;
}

function HashNavigation() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (!hash) return undefined;

    let cancelled = false;
    const targetId = decodeURIComponent(hash.slice(1));
    const scrollToTarget = () => {
      if (cancelled) return;
      document.getElementById(targetId)?.scrollIntoView({
        behavior: "instant",
        block: "start",
      });
    };
    const timers = [0, 150, 600].map((delay) =>
      window.setTimeout(scrollToTarget, delay),
    );

    document.fonts?.ready.then(scrollToTarget).catch(() => {});

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [pathname, hash]);

  return null;
}

function DocumentDefaults() {
  const { pathname } = useLocation();
  const language = pathname.startsWith("/en/") ? "en" : "es";
  const signaturePaths = [
    "/signature", "/en/signature", "/en/privacy-policy",
    "/en/cookie-policy", "/en/legal-notice",
  ];
  const favicon = signaturePaths.includes(pathname.replace(/\/$/, ""))
    ? "/signature/ag-favicon.png?v=20260916"
    : "/brand/aqui-golf-circular.png?v=20260919";

  return (
    <Helmet htmlAttributes={{ lang: language }}>
      <link rel="icon" type="image/png" href={favicon} />
      <link rel="apple-touch-icon" href={favicon} />
      <meta property="og:site_name" content="Aquí Golf" />
      <meta name="twitter:card" content="summary_large_image" />
    </Helmet>
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
      <div className="text-center">
        <div
          className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-400 border-t-transparent"
          aria-hidden="true"
        />
        <p className="mt-4 text-sm text-zinc-400" role="status">
          Cargando...
        </p>
      </div>
    </div>
  );
}
