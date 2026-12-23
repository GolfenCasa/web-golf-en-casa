import assert from "node:assert/strict";
import { after, test } from "node:test";
import { OPENAI_ADS_NOTICE_VERSION } from "../shared/openai-ads-measurement.js";

const RESEND_URL = "https://api.resend.com/emails";
const CRM_URL = "https://crm.test.invalid/lead";
const CONVERSIONS_URL = "https://bzr.openai.com/v1/events?pid=test-pixel";
const TEST_ENV = {
  RESEND_API_KEY: "re_test_local_only",
  CRM_WEBHOOK_URL: CRM_URL,
  CRM_WEBHOOK_SECRET: "crm_test_local_only",
  SIGNATURE_LEAD_TO: "leads.test@golfencasa.invalid",
  SIGNATURE_LEAD_FROM: "Aquí Golf Test <noreply@golfencasa.invalid>",
  OPENAI_ADS_PIXEL_ID: "test-pixel",
  OPENAI_ADS_CONVERSIONS_API_KEY: "test-conversions-only",
};

const originalEnvironment = new Map(
  Object.keys(TEST_ENV).map((key) => [key, process.env[key]]),
);
Object.assign(process.env, TEST_ENV);

const [{ default: websiteLead }, { default: signatureLead }, { default: viabilityLead }] =
  await Promise.all([
    import("../api/website-lead.js"),
    import("../api/signature-lead.js"),
    import("../api/viability-lead.js"),
  ]);

after(() => {
  for (const [key, value] of originalEnvironment) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

const attribution = Object.freeze({
  source: "google",
  medium: "cpc",
  campaign: "seo-local-contract",
  content: "landing-a",
  term: "simulador golf casa",
  gclid: "gclid-test-123",
  gbraid: "gbraid-test-234",
  wbraid: "wbraid-test-345",
  msclkid: "msclkid-test-456",
  fbclid: "fbclid-test-456",
  landingPage: "https://aquigolf.es/instalacion-simuladores-golf?utm_source=google",
  conversionPage: "/instalacion-simuladores-golf#formulario",
  referrer: "https://www.google.com/",
  capturedAt: "2026-09-03T12:00:00.000Z",
});

const extendedAttribution = Object.freeze({
  version: 2,
  attributionModel: "last_touch",
  source: "meta",
  medium: "paid_social",
  campaign: "meta-retargeting",
  content: "video-proyecto",
  term: "",
  // Los IDs legacy incluyen el fallback recibido del cliente. El API no debe
  // reconstruirlos ni descartar el clic de Google porque el último toque sea Meta.
  gclid: "gclid-first-google-123",
  gbraid: "gbraid-first-google-234",
  wbraid: "wbraid-first-google-345",
  msclkid: "",
  fbclid: "fbclid-last-meta-456",
  landingPage:
    "https://aquigolf.es/proyectos?utm_source=meta&utm_medium=paid_social",
  conversionPage: "/estudio-simulador-golf#formulario",
  referrer: "https://www.facebook.com/",
  capturedAt: "2026-09-03T13:00:00.000Z",
  firstTouch: {
    source: "google",
    medium: "cpc",
    campaign: "google-search-simulador",
    content: "anuncio-a",
    term: "simulador de golf para casa",
    gclid: "gclid-first-google-123",
    gbraid: "gbraid-first-google-234",
    wbraid: "wbraid-first-google-345",
    msclkid: "",
    fbclid: "",
    landingPage:
      "https://aquigolf.es/instalacion-simuladores-golf?utm_source=google",
    referrer: "https://www.google.com/",
    capturedAt: "2026-09-03T12:00:00.000Z",
  },
  lastTouch: {
    source: "meta",
    medium: "paid_social",
    campaign: "meta-retargeting",
    content: "video-proyecto",
    term: "",
    gclid: "",
    gbraid: "",
    wbraid: "",
    msclkid: "",
    fbclid: "fbclid-last-meta-456",
    landingPage:
      "https://aquigolf.es/proyectos?utm_source=meta&utm_medium=paid_social",
    referrer: "https://www.facebook.com/",
    capturedAt: "2026-09-03T13:00:00.000Z",
  },
});

const endpoints = [
  {
    name: "website-lead",
    handler: websiteLead,
    validBody: {
      privacyConsent: true,
      name: "Lead Web",
      email: "web.lead@example.com",
      phone: "+34 600 111 222",
      city: "Sevilla",
      projectType: "Garaje / sótano",
      budget: "10.000 € - 20.000 €",
      height: "2,9",
      width: "4,2",
      depth: "5,5",
      dimensionsUnknown: false,
      sourceDeclared: "Google",
      message: "Quiero una propuesta llave en mano.",
      attribution,
    },
    crmKeys: [
      "secret",
      "leadType",
      "name",
      "email",
      "phone",
      "city",
      "projectType",
      "budget",
      "dimensions",
      "height",
      "width",
      "depth",
      "dimensionsUnknown",
      "sourceDeclared",
      "message",
      "attribution",
    ],
    crmValues: {
      leadType: "website_general_enquiry",
      name: "Lead Web",
      email: "web.lead@example.com",
      phone: "+34 600 111 222",
      city: "Sevilla",
      projectType: "Garaje / sótano",
      budget: "10.000 € - 20.000 €",
      dimensions: "Altura: 2.9 m · Anchura: 4.2 m · Fondo: 5.5 m",
      height: "2.9",
      width: "4.2",
      depth: "5.5",
      dimensionsUnknown: false,
      sourceDeclared: "Google",
    },
  },
  {
    name: "signature-lead",
    handler: signatureLead,
    validBody: {
      privacyConsent: true,
      leadType: "signature_project",
      name: "Lead Signature",
      company: "Arquitectura Ejemplo",
      email: "signature.lead@example.com",
      phone: "+34 600 333 444",
      location: "Madrid",
      profile: "Cliente particular",
      projectType: "Sala dedicada",
      stage: "Proyecto definido",
      height: "3,2",
      width: "5",
      depth: "6",
      dimensionsUnknown: false,
      investment: "Más de 40.000 €",
      sourceDeclared: "Google",
      message: "Busco integración arquitectónica completa.",
      attribution: {
        ...attribution,
        landingPage: "https://aquigolf.es/signature?utm_source=google",
        conversionPage: "/signature#contact",
      },
    },
    crmKeys: [
      "secret",
      "leadType",
      "name",
      "email",
      "phone",
      "city",
      "projectType",
      "budget",
      "dimensions",
      "height",
      "width",
      "depth",
      "dimensionsUnknown",
      "sourceDeclared",
      "message",
      "attribution",
    ],
    crmValues: {
      leadType: "signature_project",
      name: "Lead Signature",
      email: "signature.lead@example.com",
      phone: "+34 600 333 444",
      city: "Madrid",
      projectType: "Sala dedicada",
      budget: "Más de 40.000 €",
      dimensions: "Altura: 3.2 m · Anchura: 5 m · Fondo: 6 m",
      height: "3.2",
      width: "5",
      depth: "6",
      dimensionsUnknown: false,
      sourceDeclared: "Google",
    },
  },
  {
    name: "signature-technical-lead",
    handler: signatureLead,
    validBody: {
      privacyConsent: true,
      leadType: "signature_technical_request",
      name: "Lead Técnico",
      company: "Estudio Ejemplo",
      email: "tecnico.lead@example.com",
      phone: "+34 600 777 888",
      location: "Málaga",
      profile: "Arquitecto",
      projectType: "Villa",
      height: "3,2",
      width: "5,2",
      depth: "6,5",
      dimensionsUnknown: false,
      investment: "€35,000 – €50,000",
      sourceDeclared: "Google",
      message: "Necesito documentación técnica de integración.",
      attribution: {
        ...attribution,
        landingPage: "https://aquigolf.es/signature?utm_source=google",
        conversionPage: "/signature#professionals",
      },
    },
    crmKeys: [
      "secret",
      "leadType",
      "name",
      "email",
      "phone",
      "city",
      "projectType",
      "budget",
      "dimensions",
      "height",
      "width",
      "depth",
      "dimensionsUnknown",
      "sourceDeclared",
      "message",
      "attribution",
    ],
    crmValues: {
      leadType: "signature_technical_request",
      name: "Lead Técnico",
      email: "tecnico.lead@example.com",
      phone: "+34 600 777 888",
      city: "Málaga",
      projectType: "Villa",
      budget: "€35,000 – €50,000",
      dimensions: "Altura: 3.2 m · Anchura: 5.2 m · Fondo: 6.5 m",
      height: "3.2",
      width: "5.2",
      depth: "6.5",
      dimensionsUnknown: false,
      sourceDeclared: "Google",
    },
  },
  {
    name: "viability-lead",
    handler: viabilityLead,
    validBody: {
      privacyConsent: true,
      name: "Lead Viabilidad",
      email: "viability.lead@example.com",
      phone: "+34 600 555 666",
      city: "Sevilla",
      projectType: "Simulador para vivienda",
      budget: "15.000–25.000 €",
      height: "3,1",
      width: "4,6",
      depth: "5,8",
      dimensionsUnknown: false,
      sourceDeclared: "Google",
      message: "Necesito validar altura y profundidad.",
      attribution: {
        ...attribution,
        conversionPage: "/instalacion-simuladores-golf#estudio",
      },
    },
    crmKeys: [
      "secret",
      "name",
      "email",
      "phone",
      "city",
      "projectType",
      "budget",
      "dimensions",
      "height",
      "width",
      "depth",
      "dimensionsUnknown",
      "sourceDeclared",
      "message",
      "attribution",
    ],
    crmValues: {
      name: "Lead Viabilidad",
      email: "viability.lead@example.com",
      phone: "+34 600 555 666",
      city: "Sevilla",
      projectType: "Simulador para vivienda",
      budget: "15.000–25.000 €",
      dimensions: "Altura: 3.1 m · Anchura: 4.6 m · Fondo: 5.8 m",
      height: "3.1",
      width: "4.6",
      depth: "5.8",
      dimensionsUnknown: false,
      sourceDeclared: "Google",
    },
  },
];

function clone(value) {
  return structuredClone(value);
}

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return clone(body);
    },
  };
}

function responseRecorder() {
  return {
    statusCode: null,
    payload: null,
    headers: new Map(),
    setHeader(name, value) {
      this.headers.set(String(name).toLowerCase(), value);
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };
}

function parseRequestBody(options) {
  assert.equal(typeof options?.body, "string", "el fetch saliente debe serializar JSON");
  return JSON.parse(options.body);
}

async function invoke(endpoint, body, fetchImplementation) {
  const originalFetch = globalThis.fetch;
  const originalConsoleError = console.error;
  const calls = [];

  globalThis.fetch = async (url, options = {}) => {
    const call = { url: String(url), options };
    calls.push(call);
    return fetchImplementation(call, calls.length - 1);
  };
  console.error = () => {};

  const response = responseRecorder();
  try {
    await endpoint.handler({ method: "POST", body: clone(body) }, response);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
  }

  return { response, calls };
}

function unexpectedFetch({ url }) {
  throw new Error(`Acceso de red no esperado en la prueba: ${url}`);
}

function successfulFetch({ url }) {
  if (url === RESEND_URL) return jsonResponse(200, { id: "email-test-id" });
  if (url === CRM_URL) return jsonResponse(200, { ok: true, leadId: "crm-test-id" });
  return unexpectedFetch({ url });
}

test("viability-lead: registra conversiones confirmadas sin datos de contacto y respeta el permiso", async () => {
  const endpoint = endpoints.find(({ name }) => name === "viability-lead");
  const createBody = (clickReference) => ({
    ...clone(endpoint.validBody),
    openAIAdsMeasurement: {
      consentGranted: true,
      noticeVersion: OPENAI_ADS_NOTICE_VERSION,
      clickReference,
    },
  });
  const clickReference = "gAAAAAB_example_from_ad_click=";
  const successfulConversionFetch = (call) => call.url === CONVERSIONS_URL
    ? jsonResponse(200, {})
    : successfulFetch(call);

  const result = await invoke(endpoint, createBody(clickReference), successfulConversionFetch);
  assertSuccessAfterEmail(result.response);
  const adsCalls = result.calls.filter(({ url }) => url === CONVERSIONS_URL);
  assert.equal(adsCalls.length, 1);
  assert.equal(result.calls[0].url, RESEND_URL);
  assert.equal(adsCalls[0].options.method, "POST");
  assert.equal(adsCalls[0].options.headers.Authorization, "Bearer test-conversions-only");
  const payload = parseRequestBody(adsCalls[0].options);
  const [event] = payload.events;
  assert.match(event.id, /^[a-f0-9]{64}$/);
  assert.ok(Number.isInteger(event.timestamp_ms));
  assert.deepEqual(payload, {
    events: [{
      id: event.id,
      type: "lead_created",
      timestamp_ms: event.timestamp_ms,
      action_source: "web",
      source_url: "https://aquigolf.es/instalacion-simuladores-golf",
      opt_out: true,
      data: { type: "customer_action" },
      oppref: clickReference,
    }],
  });

  for (const reference of [undefined, "preview_mock", endpoint.validBody.email, endpoint.validBody.phone]) {
    const submission = createBody(reference);
    if (reference === undefined) delete submission.openAIAdsMeasurement.clickReference;
    const { response, calls } = await invoke(endpoint, submission, successfulConversionFetch);
    assertSuccessAfterEmail(response);
    const call = calls.find(({ url }) => url === CONVERSIONS_URL);
    const [withoutReference] = parseRequestBody(call.options).events;
    assert.equal(withoutReference.oppref, undefined);
    assert.equal(withoutReference.id, event.id);
  }

  const denied = createBody(clickReference);
  denied.openAIAdsMeasurement.consentGranted = false;
  const outdated = createBody(clickReference);
  outdated.openAIAdsMeasurement.noticeVersion = "outdated";
  for (const body of [denied, outdated, { ...createBody(clickReference), companyWebsite: "bot" }]) {
    const { response, calls } = await invoke(endpoint, body, successfulFetch);
    assert.equal(response.statusCode, 200);
    assert.ok(calls.every(({ url }) => url !== CONVERSIONS_URL));
  }

  const rejected = await invoke(endpoint, createBody(clickReference), (call) => (
    call.url === RESEND_URL ? jsonResponse(502, {}) : unexpectedFetch(call)
  ));
  assert.equal(rejected.response.statusCode, 502);
  assert.deepEqual(rejected.calls.map(({ url }) => url), [RESEND_URL]);

  const adsUnavailable = await invoke(endpoint, createBody(clickReference), (call) => (
    call.url === CONVERSIONS_URL ? jsonResponse(503, {}) : successfulFetch(call)
  ));
  assertSuccessAfterEmail(adsUnavailable.response);
});

for (const endpoint of endpoints) {
  test(`${endpoint.name}: exige altura, anchura y fondo aunque exista dimensions legacy`, async () => {
    for (const field of ["height", "width", "depth"]) {
      const body = { ...clone(endpoint.validBody), dimensions: "6 x 5 x 3 m" };
      delete body[field];
      const { response, calls } = await invoke(endpoint, body, unexpectedFetch);
      assert.equal(response.statusCode, 400, field);
      assert.equal(response.payload.ok, false);
      assert.equal(calls.length, 0, "medidas ausentes no contactan servicios externos");
    }
    const body = { ...clone(endpoint.validBody), dimensions: "6 x 5 x 3 m" };
    for (const field of ["height", "width", "depth"]) delete body[field];
    const { response, calls } = await invoke(endpoint, body, unexpectedFetch);
    assert.equal(response.statusCode, 400);
    assert.equal(calls.length, 0);
  });

  test(`${endpoint.name}: rechaza cero, negativos, texto y formatos no permitidos antes de Resend/CRM`, async () => {
    const invalidValues = [
      "", "0", "0,00", "-1", "NaN", "Infinity", "12 m²", "3 m", "6 x 5", "1e2", "3.141", "3,141", 3, null, {}, [],
    ];
    for (const field of ["height", "width", "depth"]) {
      for (const value of invalidValues) {
        const body = { ...clone(endpoint.validBody), [field]: value, dimensions: "6 x 5 x 3 m" };
        const { response, calls } = await invoke(endpoint, body, unexpectedFetch);
        assert.equal(response.statusCode, 400, `${field}=${JSON.stringify(value)}`);
        assert.equal(response.payload.ok, false);
        assert.equal(calls.length, 0, "no contacta Resend ni CRM");
      }
    }
  });

  test(`${endpoint.name}: normaliza coma/punto y conserva tres ejes inequívocos en correo y CRM`, async () => {
    const body = {
      ...clone(endpoint.validBody), height: " 03,20 ", width: "04.10", depth: "06,00",
      dimensions: "TEXTO LEGACY QUE NO DEBE UTILIZARSE",
    };
    const { response, calls } = await invoke(endpoint, body, successfulFetch);
    assertSuccessAfterEmail(response);
    assert.equal(calls.length, 2);
    const email = parseRequestBody(calls[0].options);
    const crm = parseRequestBody(calls[1].options);
    assert.equal(crm.height, "3.2");
    assert.equal(crm.width, "4.1");
    assert.equal(crm.depth, "6");
    assert.equal(crm.dimensionsUnknown, false);
    assert.equal(crm.dimensions, "Altura: 3.2 m · Anchura: 4.1 m · Fondo: 6 m");
    assert.ok(crm.message.startsWith("Medidas del espacio: Altura: 3.2 m · Anchura: 4.1 m · Fondo: 6 m | "));
    assert.ok(crm.message.indexOf(body.message) > crm.message.indexOf("Fondo: 6 m"));
    for (const [label, value] of [["Altura", "3.2 m"], ["Anchura", "4.1 m"], ["Fondo", "6 m"]]) {
      assert.ok(email.text.includes(`${label}: ${value}`));
      assert.ok(email.html.includes(label));
      assert.ok(email.html.includes(value));
    }
    assert.ok(!email.text.includes(body.dimensions));
    assert.ok(!email.html.includes(body.dimensions));
  });

  test(`${endpoint.name}: dimensionsUnknown true ignora valores contradictorios y explica planificación`, async () => {
    const body = {
      ...clone(endpoint.validBody), dimensionsUnknown: true,
      height: "-50", width: "<script>invalid</script>", depth: "NaN", dimensions: "LEGACY CONFLICTIVO",
    };
    const { response, calls } = await invoke(endpoint, body, successfulFetch);
    assertSuccessAfterEmail(response);
    assert.equal(calls.length, 2);
    const email = parseRequestBody(calls[0].options);
    const crm = parseRequestBody(calls[1].options);
    assert.equal(crm.dimensionsUnknown, true);
    for (const field of ["height", "width", "depth"]) assert.equal(crm[field], "");
    assert.equal(crm.dimensions, "Todavía no las sabe (proyecto en planificación)");
    assert.ok(crm.message.startsWith("Medidas del espacio: Todavía no las sabe (proyecto en planificación) | "));
    for (const output of [email.text, email.html]) {
      assert.ok(output.includes(crm.dimensions));
      assert.ok(!output.includes("LEGACY CONFLICTIVO"));
      assert.ok(!output.includes("-50"));
      assert.ok(!output.includes("NaN"));
      assert.ok(!output.includes("invalid"));
    }
  });

  test(`${endpoint.name}: dimensionsUnknown no admite el string true`, async () => {
    for (const hasDimensions of [true, false]) {
      const body = { ...clone(endpoint.validBody), dimensionsUnknown: "true" };
      if (!hasDimensions) {
        for (const field of ["height", "width", "depth"]) delete body[field];
      }
      const { response, calls } = await invoke(endpoint, body, unexpectedFetch);
      assert.equal(response.statusCode, 400);
      assert.equal(calls.length, 0);
    }
  });

  test(`${endpoint.name}: CRM.message conserva medidas primero, notas completas y privacidad con mensaje vacío o largo`, async () => {
    for (const dimensionsUnknown of [false, true]) {
      for (const message of ["", `INICIO-MENSAJE-${"x".repeat(4500)}-FIN-MENSAJE`]) {
        const body = {
          ...clone(endpoint.validBody), dimensionsUnknown, message,
          height: "3", width: "4", depth: "6",
        };
        const { response, calls } = await invoke(endpoint, body, successfulFetch);
        assertSuccessAfterEmail(response);
        assert.equal(calls.length, 2);
        const email = parseRequestBody(calls[0].options);
        const crm = parseRequestBody(calls[1].options);
        const expectedSummary = dimensionsUnknown
          ? "Todavía no las sabe (proyecto en planificación)"
          : "Altura: 3 m · Anchura: 4 m · Fondo: 6 m";
        const expectedPrefix = `Medidas del espacio: ${expectedSummary} | `;
        assert.ok(crm.message.startsWith(expectedPrefix), "resumen inequívoco al principio de message");
        assert.equal(crm.dimensions, expectedSummary, "campo legacy conservado");
        assert.equal(crm.height, dimensionsUnknown ? "" : "3");
        assert.equal(crm.width, dimensionsUnknown ? "" : "4");
        assert.equal(crm.depth, dimensionsUnknown ? "" : "6");
        assert.equal(crm.dimensionsUnknown, dimensionsUnknown);
        assertConsentEvidence(crm.message, `${endpoint.name}: CRM con medidas`);
        assert.ok(crm.message.includes("policyVersion: 2026-09-20"));
        assert.ok(crm.message.includes("Landing inicial: /instalacion-simuladores-golf") || crm.message.includes("Landing inicial: /signature"));
        assert.ok(crm.message.includes(`Página conversión: ${body.attribution.conversionPage}`));
        if (body.company && body.leadType === "signature_technical_request") {
          assert.ok(crm.message.includes(`Empresa / estudio: ${body.company}`));
          assert.ok(crm.message.includes(`Perfil profesional: ${body.profile}`));
        } else if (body.leadType === "signature_project") {
          assert.ok(crm.message.includes(`Perfil: ${body.profile}`));
          assert.ok(crm.message.includes(`Estado del proyecto: ${body.stage}`));
        }
        if (message) {
          const cleanedMessage = message.slice(0, 4000);
          assert.ok(crm.message.includes(cleanedMessage), "conserva los 4000 caracteres admitidos del mensaje");
          assert.ok(crm.message.indexOf(cleanedMessage) >= expectedPrefix.length);
          assert.ok(!crm.message.includes("FIN-MENSAJE"), "mantiene el límite preexistente del mensaje de usuario");
          assert.ok(email.text.includes(cleanedMessage));
          assert.ok(email.html.includes(cleanedMessage));
        }
        assert.ok(!email.text.includes("Medidas del espacio:"), "prefijo de compatibilidad solo en CRM");
        assert.ok(!email.html.includes("Medidas del espacio:"));
      }
    }
  });
}

for (const endpoint of endpoints) {
  test(`${endpoint.name}: permiso opcional normalizado y consulta conservada`, async () => {
    for (const granted of [true, false, undefined, 'true']) {
      const body = clone(endpoint.validBody);
      body.measurementConsent = { granted, noticeVersion:'2026-09-20-v1',
        source:'optional_form_checkbox', locale:'es', capturedAt:new Date().toISOString(),
        receivedAt:'2000-01-01', status:'GRANTED', adPersonalization:'GRANTED' };
      const {response,calls} = await invoke(endpoint,body, ({url}) => {
        if (url === RESEND_URL) return jsonResponse(200,{id:'email-test-id'});
        if (url === CRM_URL) return jsonResponse(200,{ok:true});
        throw new Error('Red inesperada');
      });
      assertSuccessAfterEmail(response);
      const payload = parseRequestBody(calls.find(c=>c.url===CRM_URL).options);
      assert.equal(payload.measurementConsent.status, granted===true?'GRANTED':granted===false?'DENIED':'UNKNOWN');
      assert.equal(payload.measurementConsent.adPersonalization,'DENIED');
      assert.notEqual(payload.measurementConsent.receivedAt,'2000-01-01');
      assert.equal(payload.email,endpoint.validBody.email);
    }
  });
}

function assertSuccessAfterEmail(response, resendId = "email-test-id") {
  assert.equal(response.statusCode, 200);
  assert.equal(response.payload.ok, true);
  assert.equal(response.payload.id, resendId);
}

function assertConsentEvidence(value, label) {
  const text = String(value ?? "");
  assert.match(text, /consent/i, `${label}: debe documentar el consentimiento`);
  assert.match(
    text,
    /pol[ií]tica|policy|versi[oó]n|version/i,
    `${label}: debe documentar policyVersion`,
  );
  assert.match(
    text,
    /\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z\b/,
    `${label}: debe documentar acceptedAt como fecha ISO`,
  );
}

function assertCrmContract(endpoint, crmPayload) {
  assert.deepEqual(
    Object.keys(crmPayload).sort(),
    [...endpoint.crmKeys, "measurementConsent"].sort(),
    `${endpoint.name}: conserva exactamente las claves top-level del CRM`,
  );
  assert.equal(crmPayload.secret, TEST_ENV.CRM_WEBHOOK_SECRET);
  for (const [key, expected] of Object.entries(endpoint.crmValues)) {
    assert.deepEqual(crmPayload[key], expected, `${endpoint.name}: preserva CRM.${key}`);
  }
  assert.deepEqual(
    crmPayload.attribution,
    endpoint.validBody.attribution,
    `${endpoint.name}: preserva atribución en el CRM`,
  );
  assert.ok(!Object.hasOwn(crmPayload, "consent"), "consent no debe ser top-level en CRM");
  assert.ok(
    !Object.hasOwn(crmPayload, "privacyConsent"),
    "privacyConsent no debe ser top-level en CRM",
  );
  assertConsentEvidence(crmPayload.message, `${endpoint.name} CRM.message`);
  assert.ok(
    crmPayload.message.startsWith(`Medidas del espacio: ${endpoint.crmValues.dimensions} | `),
    `${endpoint.name}: el receptor puede guardar medidas al conservar solo message`,
  );
  assert.ok(crmPayload.message.includes(endpoint.validBody.message), "preserva el mensaje original en notas");
}

function assertResendContract(endpoint, resendPayload) {
  assert.equal(resendPayload.reply_to, endpoint.validBody.email);
  assert.ok(!Object.hasOwn(resendPayload, "consent"));
  assert.ok(!Object.hasOwn(resendPayload, "privacyConsent"));
  assertConsentEvidence(resendPayload.text, `${endpoint.name} email.text`);
  assertConsentEvidence(resendPayload.html, `${endpoint.name} email.html`);
}

function assertFirstLastTouchEmail(endpoint, resendPayload) {
  for (const [format, value] of [
    ["text", resendPayload.text],
    ["html", resendPayload.html],
  ]) {
    const output = String(value ?? "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ");
    const label = `${endpoint.name} email.${format}`;

    assert.match(output, /Modelo de atribución[^\n]*last_touch/i, label);
    assert.match(output, /Primer contacto[^\n<]*Fuente \/ medio/i, label);
    assert.match(output, /google \/ cpc/i, label);
    assert.match(output, /google-search-simulador/i, label);
    assert.match(output, /gclid-first-google-123/i, label);
    assert.match(output, /instalacion-simuladores-golf/i, label);
    assert.match(output, /Último contacto[^\n<]*Fuente \/ medio/i, label);
    assert.match(output, /meta \/ paid_social/i, label);
    assert.match(output, /meta-retargeting/i, label);
    assert.match(output, /fbclid-last-meta-456/i, label);
    assert.match(output, /\/proyectos/i, label);

    // Las filas históricas continúan presentes además del nuevo resumen.
    assert.match(output, /Fuente \/ medio[^\n<]*meta \/ paid_social/i, label);
    assert.match(output, /GCLID[^\n<]*gclid-first-google-123/i, label);
    assert.match(output, /FBCLID[^\n<]*fbclid-last-meta-456/i, label);
  }
}

test("formularios: conserva la variante asignada aunque se envíen desde otra página", async () => {
  const abAssignment = {
    experimentName: "landing_control_vs_landing_2",
    variant: "control",
    assignedAt: Date.now() - 5000,
    assignmentId: "fca8f1d5-450e-4be2-8dea-b4c85a44fcb4",
  };
  const reference = `AGAB1:control:${abAssignment.assignedAt}:${abAssignment.assignmentId}`;
  const conversionPage = "/estudio-simulador-golf#formulario";

  for (const endpoint of endpoints) {
    const body = clone(endpoint.validBody);
    body.attribution = {
      ...body.attribution,
      conversionPage,
      abAssignment: { ...abAssignment, unrelatedValue: "never-forward" },
    };
    const { response, calls } = await invoke(endpoint, body, ({ url }) => {
      if (url === RESEND_URL) return jsonResponse(200, { id: "email-ab" });
      if (url === CRM_URL) return jsonResponse(200, { ok: true, leadId: "crm-ab" });
      return unexpectedFetch({ url });
    });
    assertSuccessAfterEmail(response, "email-ab");
    assert.equal(response.payload.crmStatus, "confirmed", endpoint.name);
    const mail = parseRequestBody(calls[0].options);
    const crm = parseRequestBody(calls[1].options);
    assert.equal(crm.attribution.conversionPage, conversionPage, endpoint.name);
    assert.deepEqual(crm.attribution.abAssignment, abAssignment, endpoint.name);
    assert.deepEqual(crm.abAssignment, abAssignment, endpoint.name);
    assert.ok(crm.message.includes(` | Referencia A/B: ${reference} | `), endpoint.name);
    assert.ok(mail.text.includes(`Referencia A/B: ${reference}`), endpoint.name);
  }
});

test("formularios: un mensaje libre no ocupa la posición de la referencia A/B", async () => {
  const endpoint = endpoints.find(({ name }) => name === "viability-lead");
  const disguisedReference = `AGAB1:control:${Date.now()}:fca8f1d5-450e-4be2-8dea-b4c85a44fcb4`;
  const body = {
    ...clone(endpoint.validBody),
    message: `Referencia A/B: ${disguisedReference} | Una consulta`,
  };
  const { response, calls } = await invoke(endpoint, body, ({ url }) => {
    if (url === RESEND_URL) return jsonResponse(200, { id: "email-ab-unassigned" });
    if (url === CRM_URL) return jsonResponse(200, { ok: true, leadId: "crm-ab-unassigned" });
    return unexpectedFetch({ url });
  });
  assertSuccessAfterEmail(response, "email-ab-unassigned");
  const crm = parseRequestBody(calls[1].options);
  assert.equal(crm.abAssignment, undefined);
  assert.equal(crm.attribution.abAssignment, undefined);
  assert.ok(crm.message.startsWith(`Medidas del espacio: ${endpoint.crmValues.dimensions} | Mensaje: ${body.message}`));
  assert.doesNotMatch(crm.message, /^Medidas del espacio: [^|\r\n]* \| Referencia A\/B:/);
});

test("viability-lead: elimina el ID de Meta y oppref de las notas y la atribución del formulario", async () => {
  const endpoint = endpoints.find(({ name }) => name === "viability-lead");
  const id = "120256425353750311";
  const clickReference = "OpprefQaCheck20261211_no_send";
  const cleanConversionPage = "/estudio-simulador-golf?utm_source=meta&utm_content=video%20final#formulario";
  const touch = {
    landingPage: `https://aquigolf.es/simulador-golf?oppref=${clickReference}&meta_ad_id=${id}&utm_source=meta`,
    referrer: `https://www.facebook.com/?utm_medium=paid_social&meta_ad_id=${id}&oppref=${clickReference}`,
    metaAdId: id,
  };
  const body = clone(endpoint.validBody);
  body.attribution = {
    ...body.attribution,
    ...touch,
    conversionPage: `/estudio-simulador-golf?utm_source=meta&meta_ad_id=${id}&utm_content=video%20final&meta%5Fad%5Fid=${id}&%6fppref=${clickReference}#formulario`,
    firstTouch: touch,
    lastTouch: touch,
  };

  const { response, calls } = await invoke(endpoint, body, successfulFetch);
  assertSuccessAfterEmail(response);
  const crm = parseRequestBody(calls[1].options);
  const email = parseRequestBody(calls[0].options);
  assert.match(crm.message, /Página conversión: \/estudio-simulador-golf/);
  assert.ok(crm.message.includes(cleanConversionPage));
  assert.equal(crm.attribution.conversionPage, cleanConversionPage);
  assert.equal(crm.attribution.landingPage, "https://aquigolf.es/simulador-golf?utm_source=meta");
  assert.equal(crm.attribution.referrer, "https://www.facebook.com/?utm_medium=paid_social");
  assert.doesNotMatch(JSON.stringify([crm, email]), /120256425353750311|meta_ad_id|metaAdId|oppref/i);
});

for (const endpoint of endpoints) {
  test(`${endpoint.name}: confirma una escritura tardía sin duplicar solicitudes`, async () => {
    const { response, calls } = await invoke(endpoint, endpoint.validBody, async ({ url, options }) => {
      if (url === RESEND_URL) return jsonResponse(200, { id: "email-late-crm" });
      assert.equal(url, CRM_URL);
      await new Promise((resolve, reject) => {
        const timer = setTimeout(resolve, 2700);
        options.signal.addEventListener("abort", () => {
          clearTimeout(timer);
          reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
        }, { once: true });
      });
      return jsonResponse(200, { ok: true, leadId: "crm-late-write" });
    });
    assertSuccessAfterEmail(response, "email-late-crm");
    assert.equal(response.payload.crmStatus, "confirmed");
    assert.equal(response.payload.crmLeadId, "crm-late-write");
    assert.equal(calls.filter(call => call.url === CRM_URL).length, 1);
  });

  test(`${endpoint.name}: rechaza consentimiento ausente, falso o no booleano`, async () => {
    const invalidValues = [undefined, false, "true", 1, null];

    for (const invalidValue of invalidValues) {
      const body = clone(endpoint.validBody);
      if (invalidValue === undefined) delete body.privacyConsent;
      else body.privacyConsent = invalidValue;

      const { response, calls } = await invoke(endpoint, body, unexpectedFetch);
      assert.equal(response.statusCode, 400, `privacyConsent=${String(invalidValue)}`);
      assert.equal(response.payload.ok, false);
      assert.match(response.payload.error, /consent/i);
      assert.equal(calls.length, 0, "no contacta Resend ni CRM");
    }
  });

  test(`${endpoint.name}: filtra honeypot antes de validar consentimiento`, async () => {
    const body = clone(endpoint.validBody);
    delete body.privacyConsent;
    body.companyWebsite = "https://spam.invalid";

    const { response, calls } = await invoke(endpoint, body, unexpectedFetch);
    assert.equal(response.statusCode, 200);
    assert.equal(response.payload.ok, true);
    assert.equal(calls.length, 0, "un bot filtrado no contacta Resend ni CRM");
  });

  test(`${endpoint.name}: éxito Resend + CRM conserva contrato y evidencia`, async () => {
    const { response, calls } = await invoke(endpoint, endpoint.validBody, ({ url }) => {
      if (url === RESEND_URL) return jsonResponse(200, { id: "email-success" });
      if (url === CRM_URL) return jsonResponse(200, { ok: true, leadId: "crm-success" });
      return unexpectedFetch({ url });
    });

    assertSuccessAfterEmail(response, "email-success");
    assert.equal(response.payload.crmSynced, true);
    assert.equal(response.payload.crmLeadId, "crm-success");
    assert.equal(response.payload.crmStatus, "confirmed");
    assert.equal(calls.length, 2);
    assert.equal(calls[0].url, RESEND_URL);
    assert.equal(calls[1].url, CRM_URL);

    const resendPayload = parseRequestBody(calls[0].options);
    const crmPayload = parseRequestBody(calls[1].options);
    assertResendContract(endpoint, resendPayload);
    assertCrmContract(endpoint, crmPayload);
  });

  test(`${endpoint.name}: conserva Google first-touch y Meta last-touch en CRM y email`, async () => {
    const body = clone(endpoint.validBody);
    body.attribution = clone(extendedAttribution);
    const extendedEndpoint = { ...endpoint, validBody: body };

    const { response, calls } = await invoke(endpoint, body, ({ url }) => {
      if (url === RESEND_URL) return jsonResponse(200, { id: "email-first-last" });
      if (url === CRM_URL) return jsonResponse(200, { ok: true, leadId: "crm-first-last" });
      return unexpectedFetch({ url });
    });

    assertSuccessAfterEmail(response, "email-first-last");
    assert.equal(response.payload.crmSynced, true);
    assert.equal(calls.length, 2);

    const resendPayload = parseRequestBody(calls[0].options);
    const crmPayload = parseRequestBody(calls[1].options);
    assertResendContract(extendedEndpoint, resendPayload);
    assertCrmContract(extendedEndpoint, crmPayload);
    assert.equal(crmPayload.attribution.version, 2);
    assert.equal(crmPayload.attribution.attributionModel, "last_touch");
    assert.equal(
      crmPayload.attribution.gclid,
      extendedAttribution.gclid,
      `${endpoint.name}: conserva el GCLID legacy recibido`,
    );
    assert.equal(
      crmPayload.attribution.fbclid,
      extendedAttribution.fbclid,
      `${endpoint.name}: conserva el FBCLID legacy recibido`,
    );
    assert.deepEqual(crmPayload.attribution.firstTouch, extendedAttribution.firstTouch);
    assert.deepEqual(crmPayload.attribution.lastTouch, extendedAttribution.lastTouch);
    assertFirstLastTouchEmail(endpoint, resendPayload);
  });

  test(`${endpoint.name}: marca nueva e inglés respetan el desplegable real del CRM`, async () => {
    const cases = [
      ['Ya conocía Aquí Golf', 'Ya conocía Golf en Casa'],
      ['I already knew Aquí Golf', 'Ya conocía Golf en Casa'],
      ['YouTube', 'Youtube'],
      ['Recommendation', 'Recomendación'],
      ['Other', 'Otro'],
      ['Not sure / Do not remember', 'No sabe / No recuerda'],
      ['Prueba técnica interna', 'Otro'],
    ];
    for (const [sourceDeclared, expected] of cases) {
      const body = { ...clone(endpoint.validBody), sourceDeclared };
      const { response, calls } = await invoke(endpoint, body, ({ url, options }) => {
        if (url === RESEND_URL) return jsonResponse(200, { id: 'email-source' });
        if (url === CRM_URL) {
          const payload = parseRequestBody(options);
          return payload.sourceDeclared === expected
            ? jsonResponse(200, { ok: true, leadId: 'crm-source' })
            : jsonResponse(200, { ok: false, error: 'Dropdown validation failed' });
        }
        return unexpectedFetch({ url });
      });
      assert.equal(response.payload.crmSynced, true, sourceDeclared);
      const email = parseRequestBody(calls[0].options);
      assert.ok(email.text.includes(sourceDeclared), 'Email retains original answer');
    }
  });

  test(`${endpoint.name}: si Resend responde error no llama al CRM`, async () => {
    const { response, calls } = await invoke(endpoint, endpoint.validBody, ({ url }) => {
      assert.equal(url, RESEND_URL);
      return jsonResponse(503, { message: "resend unavailable in test" });
    });

    assert.equal(response.statusCode, 502);
    assert.equal(response.payload.ok, false);
    assert.equal(calls.length, 1);
  });

  test(`${endpoint.name}: tolera error de red del CRM tras entregar email`, async () => {
    const { response, calls } = await invoke(endpoint, endpoint.validBody, ({ url }) => {
      if (url === RESEND_URL) return jsonResponse(200, { id: "email-before-crm-error" });
      if (url === CRM_URL) throw new Error("simulated CRM network error");
      return unexpectedFetch({ url });
    });

    assertSuccessAfterEmail(response, "email-before-crm-error");
    assert.equal(response.payload.crmStatus, "unconfirmed");
    assert.equal(response.payload.crmSynced, false);
    assert.equal(response.payload.crmLeadId, null);
    assert.equal(calls.length, 2);
  });

  test(`${endpoint.name}: tolera respuesta 500 del CRM tras entregar email`, async () => {
    const { response, calls } = await invoke(endpoint, endpoint.validBody, ({ url }) => {
      if (url === RESEND_URL) return jsonResponse(200, { id: "email-before-crm-500" });
      if (url === CRM_URL) return jsonResponse(500, { ok: false, error: "test" });
      return unexpectedFetch({ url });
    });

    assertSuccessAfterEmail(response, "email-before-crm-500");
    assert.equal(response.payload.crmSynced, false);
    assert.equal(response.payload.crmLeadId, null);
    assert.equal(calls.length, 2);
  });

  test(`${endpoint.name}: aborta CRM por timeout sin convertir el lead en error`, async () => {
    const originalSetTimeout = globalThis.setTimeout;
    const observedTimeouts = [];
    let crmSignal = null;

    globalThis.setTimeout = (callback, milliseconds, ...args) => {
      observedTimeouts.push(milliseconds);
      return originalSetTimeout(callback, 1, ...args);
    };

    try {
      const { response, calls } = await invoke(endpoint, endpoint.validBody, ({ url, options }) => {
        if (url === RESEND_URL) return jsonResponse(200, { id: "email-before-crm-timeout" });
        if (url !== CRM_URL) return unexpectedFetch({ url });

        crmSignal = options.signal ?? null;
        if (!crmSignal) throw new Error("CRM fetch sin AbortSignal");
        return new Promise((resolve, reject) => {
          if (crmSignal.aborted) {
            const error = new Error("aborted");
            error.name = "AbortError";
            reject(error);
            return;
          }
          crmSignal.addEventListener(
            "abort",
            () => {
              const error = new Error("aborted");
              error.name = "AbortError";
              reject(error);
            },
            { once: true },
          );
        });
      });

      assertSuccessAfterEmail(response, "email-before-crm-timeout");
      assert.equal(response.payload.crmStatus, "unconfirmed");
      assert.equal(response.payload.crmSynced, false);
      assert.equal(response.payload.crmLeadId, null);
      assert.equal(calls.length, 2);
      assert.ok(crmSignal instanceof AbortSignal, "el CRM recibe un AbortSignal");
      assert.equal(crmSignal.aborted, true, "el timeout aborta la petición CRM");
      assert.ok(
        observedTimeouts.includes(15000),
        "el CRM dispone de 15 segundos para confirmar y no se reintenta",
      );
    } finally {
      globalThis.setTimeout = originalSetTimeout;
    }
  });
}

for (const endpoint of endpoints.filter(({ name }) => ["website-lead", "viability-lead"].includes(name))) {
  test(`${endpoint.name}: garden rejects insufficient or unknown budgets before email/CRM`, async () => {
    for (const budget of ["Menos de 5.000 €", "5.000 € - 10.000 €", "10.000 € - 20.000 €", "Aún no lo sé", "19999", ""]) {
      const { response, calls } = await invoke(endpoint, {
        ...endpoint.validBody, projectType: "Golf Studio en jardín", budget,
      }, unexpectedFetch);
      assert.equal(response.statusCode, 400, budget);
      assert.equal(calls.length, 0);
    }
  });
  test(`${endpoint.name}: garden >= 20000 reaches email and CRM`, async () => {
    for (const budget of ["20.000 € o más", "Más de 20.000 €"]) {
      const { response, calls } = await invoke(endpoint, {
        ...endpoint.validBody, projectType: "Golf Studio en jardín", budget,
      }, ({ url }) => url === RESEND_URL
        ? jsonResponse(200, { id: "email-test-id" })
        : jsonResponse(200, { ok: true }));
      assertSuccessAfterEmail(response);
      assert.equal(calls.length, 2);
      assert.equal(parseRequestBody(calls[1].options).budget, budget);
    }
  });
}

test("OpenAI Ads: diagnósticos acotados, sin secretos, referencias ni datos de contacto", async () => {
  const { reportStudyConversion } = await import("../api/_lib/openai-ads-conversions.js");
  const originalFetch = globalThis.fetch;
  const originalInfo = console.info;
  const originalError = console.error;
  const originalKey = process.env.OPENAI_ADS_CONVERSIONS_API_KEY;
  const originalPixel = process.env.OPENAI_ADS_PIXEL_ID;
  const messages = [];
  let calls = 0;
  const sensitiveReference = "PrivateFixtureReference_do_not_log";
  const receipt = "private-receipt-test@example.invalid";
  const input = { consentGranted: true, clickReference: sensitiveReference, leadReceiptId: receipt };
  try {
    console.info = (...args) => messages.push(args.join(" "));
    console.error = (...args) => messages.push(args.join(" "));
    globalThis.fetch = async () => { calls++; return jsonResponse(200, {}); };
    await reportStudyConversion({ ...input, consentGranted: false });
    await reportStudyConversion({ ...input, consentGranted: "true" });
    assert.equal(calls, 0);
    delete process.env.OPENAI_ADS_CONVERSIONS_API_KEY;
    await reportStudyConversion(input);
    assert.equal(calls, 0);
    process.env.OPENAI_ADS_CONVERSIONS_API_KEY = "PRIVATE_MOCK_KEY";
    process.env.OPENAI_ADS_PIXEL_ID = "PRIVATE_MOCK_PIXEL";
    await reportStudyConversion({ ...input, leadReceiptId: undefined });
    assert.equal(calls, 0);
    await reportStudyConversion(input);
    await reportStudyConversion({ ...input, clickReference: undefined });
    assert.equal(calls, 2);
    globalThis.fetch = async () => { calls++; return jsonResponse(403, { message: receipt }); };
    await reportStudyConversion(input);
    globalThis.fetch = async () => { calls++; throw new Error(receipt); };
    await reportStudyConversion(input);
    globalThis.fetch = async () => { calls++; throw new DOMException(receipt, "TimeoutError"); };
    await reportStudyConversion(input);
    const log = messages.join("\n");
    for (const outcome of ["consent_not_granted", "configuration_missing", "receipt_missing", "http_ok", "http_rejected", "transport_error"]) {
      assert.match(log, new RegExp(outcome));
    }
    assert.match(log, /"hasClickReference":true/);
    assert.match(log, /"hasClickReference":false/);
    assert.match(log, /"reason":"timeout"/);
    assert.doesNotMatch(log, /private-receipt|PrivateFixtureReference|PRIVATE_MOCK_KEY|PRIVATE_MOCK_PIXEL|@|bzr\.openai\.com/);
    assert.equal(calls, 5);
  } finally {
    globalThis.fetch = originalFetch;
    console.info = originalInfo;
    console.error = originalError;
    process.env.OPENAI_ADS_CONVERSIONS_API_KEY = originalKey;
    process.env.OPENAI_ADS_PIXEL_ID = originalPixel;
  }
});
