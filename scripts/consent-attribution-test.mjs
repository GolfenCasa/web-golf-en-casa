import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { captureAttribution, readStoredAttribution, toLeadAttribution, attributionEventData,
  observeAttributionConsent, ATTRIBUTION_STORAGE_KEY, buildWhatsAppUrl, prepareWhatsAppLink } from '../src/lib/attribution.js';
import { AB_MEASURED_KEY, saveMeasuredAbAssignment } from '../src/lib/ab-consent.js';
import { AB_EXPERIMENT_NAME, serializeAbAssignment } from '../src/lib/ab-assignment.js';
import { enhancedConversionData } from '../src/lib/consent.js';
import { getOpenAIAdsMeasurement, initializeOpenAIAdsClickReference } from '../src/lib/openai-ads-click-reference.js';
import { OPENAI_ADS_NOTICE_VERSION } from '../shared/openai-ads-measurement.js';

after(() => { delete globalThis.window; delete globalThis.document; });

test('la referencia de OpenAI sigue disponible tras navegar y solo sale con el consentimiento del formulario', () => {
  const clickReference = 'OpprefQaCheck20261211_no_send';
  const storage = new Map();
  globalThis.window = {
    __aquiGolfOpenAIAdsClickReference: clickReference,
    location: {
      href: `https://aquigolf.es/instalacion-simuladores-golf?utm_source=chatgpt&oppref=${clickReference}`,
      hostname: 'aquigolf.es',
    },
    getCkyConsent: () => ({ isUserActionCompleted: true, categories: { analytics: true, advertisement: true } }),
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key),
    },
  };
  globalThis.document = { referrer: '' };
  initializeOpenAIAdsClickReference();
  assert.equal(window.__aquiGolfOpenAIAdsClickReference, undefined);
  captureAttribution();

  window.location.href = 'https://aquigolf.es/proyectos/simulador-golf-toledo';
  window.location.href = 'https://aquigolf.es/instalacion-simuladores-golf#formulario';
  const attribution = toLeadAttribution(undefined, {
    conversionPage: `/instalacion-simuladores-golf?oppref=${clickReference}#formulario`,
  });
  assert.equal(attribution.landingPage, '/instalacion-simuladores-golf?utm_source=chatgpt');
  assert.equal(attribution.conversionPage, '/instalacion-simuladores-golf#formulario');
  assert.doesNotMatch(JSON.stringify([attribution, [...storage.values()]]), /oppref/i);

  assert.equal(getOpenAIAdsMeasurement(false), undefined);
  assert.equal(getOpenAIAdsMeasurement(undefined), undefined);
  assert.deepEqual(getOpenAIAdsMeasurement(true), {
    consentGranted: true,
    noticeVersion: OPENAI_ADS_NOTICE_VERSION,
    clickReference,
  });
});

test('CMP ausente, aceptación parcial, retirada y envío con estado React antiguo', () => {
  const storage = new Map();
  const listeners = new Map();
  let reads = 0, writes = 0;
  globalThis.window = {
    location: { href: 'https://aquigolf.es/?utm_source=google&utm_campaign=test&gclid=PRIVATE-ID', hostname: 'aquigolf.es' },
    localStorage: {
      getItem: key => { reads++; return storage.get(key) ?? null; },
      setItem: (key, value) => { writes++; storage.set(key, value); },
      removeItem: key => storage.delete(key),
    },
  };
  globalThis.document = {
    referrer: '',
    addEventListener: (name, fn) => listeners.set(name, fn),
    removeEventListener: name => listeners.delete(name),
  };
  const emptyReactState = captureAttribution();
  assert.equal(emptyReactState.expiresAt, '');
  assert.equal(reads, 0); assert.equal(writes, 0);
  assert.equal(enhancedConversionData({email_address:'test@example.invalid'}), null);

  let categories = { analytics: true, advertisement: false };
  window.getCkyConsent = () => ({ isUserActionCompleted: true, categories });
  const stop = observeAttributionConsent();
  const analytical = JSON.parse(storage.get(ATTRIBUTION_STORAGE_KEY));
  assert.equal(analytical.lastTouch.campaign, 'test');
  assert.doesNotMatch(JSON.stringify(analytical), /PRIVATE-ID|gclid=/);
  assert.equal(toLeadAttribution(emptyReactState).campaign, 'test');

  categories = { analytics: true, advertisement: true };
  listeners.get('cookieyes_consent_update')();
  const acceptedReactState = captureAttribution();
  assert.equal(acceptedReactState.lastTouch.gclid, 'PRIVATE-ID');
  assert.equal(enhancedConversionData({ email_address: 'test@example.invalid' }, { granted: true }).email_address, 'test@example.invalid');

  categories = { analytics: true, advertisement: false };
  listeners.get('cookieyes_consent_update')();
  assert.doesNotMatch(storage.get(ATTRIBUTION_STORAGE_KEY), /PRIVATE-ID/);
  assert.equal(toLeadAttribution(acceptedReactState).gclid, '');
  assert.equal(attributionEventData(acceptedReactState).gclid_present, false);

  storage.set('golf_en_casa_signature_attribution_v1', 'obsolete');
  categories = { analytics: false, advertisement: false };
  listeners.get('cookieyes_consent_update')();
  assert.equal(storage.size, 0);
  assert.equal(toLeadAttribution(acceptedReactState).gclid, '');
  assert.equal(toLeadAttribution(acceptedReactState).campaign, '');
  assert.equal(enhancedConversionData({ email_address: 'test@example.invalid' }), null);
  const readsBefore = reads, writesBefore = writes;
  captureAttribution(); readStoredAttribution();
  assert.equal(reads, readsBefore); assert.equal(writes, writesBefore);

  window.getCkyConsent = () => { throw new Error('CMP unavailable'); };
  assert.doesNotThrow(() => captureAttribution());
  assert.equal(captureAttribution().expiresAt, '');
  stop(); assert.equal(listeners.size, 0);
});

test('WhatsApp refreshes the measured assignment across pages and omits it after withdrawal', () => {
  const storage = new Map();
  let analytics = true;
  globalThis.window = {
    location: { href: 'https://aquigolf.es/estudio-simulador-golf', hostname: 'aquigolf.es' },
    getCkyConsent: () => ({ isUserActionCompleted: true, categories: { analytics, advertisement: false } }),
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key),
    },
  };
  globalThis.document = { referrer: '' };
  const options = { phone: '34600111222', message: 'Consulta', pagePath: '/estudio-simulador-golf' };
  const text = href => new URL(href).searchParams.get('text');
  const target = { href: buildWhatsAppUrl(options) };
  assert.doesNotMatch(text(prepareWhatsAppLink({ currentTarget: target }, options).href), /Referencia A\/B:/);

  const assignment = {
    experimentName: AB_EXPERIMENT_NAME,
    variant: 'control',
    assignedAt: Date.now(),
    assignmentId: '123e4567-e89b-42d3-a456-426614174000',
  };
  saveMeasuredAbAssignment(assignment);
  assert.doesNotMatch(text(buildWhatsAppUrl(options)), /Referencia A\/B:/);
  const refreshed = prepareWhatsAppLink({ currentTarget: target }, options);
  assert.equal(target.href, refreshed.href);
  assert.ok(text(target.href).includes('Página: /estudio-simulador-golf'));
  assert.ok(text(target.href).endsWith(`Referencia A/B: ${serializeAbAssignment(assignment)}`));

  analytics = false;
  prepareWhatsAppLink({ currentTarget: target }, options);
  assert.doesNotMatch(text(target.href), /Referencia A\/B:/);
  assert.equal(storage.has(AB_MEASURED_KEY), false);
});

test('WhatsApp preserves the full Meta ad ID across navigation only with advertising consent', () => {
  const id = '120220000000000129';
  const storage = new Map();
  let advertisement = true;
  globalThis.window = {
    location: { href: `https://aquigolf.es/simulador-golf?meta_ad_id=${id}&fbclid=PRIVATE-CLICK`, hostname: 'aquigolf.es' },
    getCkyConsent: () => ({ isUserActionCompleted: true, categories: { analytics: true, advertisement } }),
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key),
    },
  };
  globalThis.document = { referrer: `https://www.facebook.com/?meta_ad_id=${id}&story=123` };
  const options = { phone: '34600111222', message: 'Consulta', pagePath: '/estudio-simulador-golf' };
  const message = () => new URL(prepareWhatsAppLink(null, options).href).searchParams.get('text');
  const formAttribution = () => toLeadAttribution(undefined, {
    conversionPage: `/estudio-simulador-golf?utm_source=meta&meta_ad_id=${id}&utm_content=video%20final#formulario`,
  });

  assert.match(message(), /Ref: META/);
  const form = formAttribution();
  assert.equal(form.conversionPage, '/estudio-simulador-golf?utm_source=meta&utm_content=video%20final#formulario');
  assert.equal(form.landingPage, '/simulador-golf?fbclid=PRIVATE-CLICK');
  assert.equal(form.referrer, 'https://www.facebook.com/?story=123');
  assert.doesNotMatch(JSON.stringify(form), /120220000000000129|meta_ad_id|metaAdId/);
  window.location.href = 'https://aquigolf.es/estudio-simulador-golf';
  assert.ok(message().split('\n').includes(`ID de anuncio Meta: ${id}`));
  assert.doesNotMatch(message(), /PRIVATE-CLICK|meta_ad_id=/);

  advertisement = false;
  assert.doesNotMatch(message(), /ID de anuncio Meta:/);
  assert.doesNotMatch(storage.get(ATTRIBUTION_STORAGE_KEY), /120220000000000129|meta_ad_id=/);
  assert.doesNotMatch(JSON.stringify(formAttribution()), /120220000000000129|meta_ad_id|metaAdId/);

  advertisement = true;
  window.location.href = 'https://aquigolf.es/estudio-simulador-golf?utm_source=meta&utm_medium=paid_social&meta_ad_id=%7B%7Bad.id%7D%7D';
  assert.doesNotMatch(message(), /ID de anuncio Meta:|\{\{ad\.id\}\}/);
});

test('OpenAI: recarga con permiso doble, caducidad y nueva elección; no persistir ni leer antes', async () => {
  const ref = 'OpprefReloadFixture_only_mock_20261223';
  const records = new Map();
  let reads = 0, writes = 0, advertising = false, completed = true;
  const listeners = new Map();
  const storage = {
    getItem: key => { reads++; return records.get(key) ?? null; },
    setItem: (key, value) => { writes++; records.set(key, value); },
    removeItem: key => records.delete(key),
  };
  let moduleSerial = 0;
  async function load(reference, capture = false) {
    globalThis.window = {
      sessionStorage: storage,
      getCkyConsent: () => ({ isUserActionCompleted: completed, categories: { advertisement: advertising } }),
      ...(capture ? { __aquiGolfOpenAIAdsClickReference: reference } : {}),
    };
    globalThis.document = {
      addEventListener: (event, fn) => listeners.set(event, fn),
      removeEventListener: event => listeners.delete(event),
    };
    const m = await import(`../src/lib/openai-ads-click-reference.js?reload=${++moduleSerial}`);
    m.initializeOpenAIAdsClickReference();
    return m;
  }
  let m = await load(ref, true);
  let stop = m.observeOpenAIAdsStorageConsent();
  assert.equal(reads, 0); assert.equal(writes, 0);
  assert.equal(m.getOpenAIAdsMeasurement(false), undefined);
  // Form permission alone permits the memory-only event, not storage.
  m.setOpenAIAdsFormConsent(true);
  assert.equal(m.getOpenAIAdsMeasurement(true).clickReference, ref);
  assert.equal(reads, 0); assert.equal(writes, 0);
  // CookieYes subsequently grants storage while this same checkbox is checked.
  advertising = true;
  listeners.get('cookieyes_consent_update')();
  assert.equal(writes, 1);
  const stored = JSON.parse(records.get(m.OPENAI_ADS_SESSION_KEY));
  assert.equal(stored.clickReference, ref);
  stop();

  // Full reload (fresh module) does not reuse stored permission or read the token
  // until the visitor again ticks the optional checkbox.
  m = await load();
  const before = reads;
  assert.equal(m.hasOpenAIAdsClickReference(), false);
  assert.equal(m.getOpenAIAdsMeasurement(false), undefined);
  stop = m.observeOpenAIAdsStorageConsent();
  assert.equal(reads, before);
  m.setOpenAIAdsFormConsent(true);
  assert.equal(m.getOpenAIAdsMeasurement(true).clickReference, ref);
  assert.equal(JSON.parse(records.get(m.OPENAI_ADS_SESSION_KEY)).expiresAt, stored.expiresAt);
  // Even before the consent event fires, a withdrawn CMP permission cannot
  // forward a previously persisted reference.
  advertising = false;
  assert.equal(m.getOpenAIAdsMeasurement(true).clickReference, undefined);
  listeners.get('cookieyes_consent_update')();
  assert.equal(records.size, 0);
  assert.equal(m.hasOpenAIAdsClickReference(), false);
  assert.equal(m.getOpenAIAdsMeasurement(true).clickReference, undefined);
  stop();

  advertising = true;
  // Expired, wrong version and invalid records cannot be reused.
  for (const invalid of [
    {...stored, expiresAt: Date.now() - 1},
    {...stored, expiresAt: Date.now() + 60 * 60 * 1000},
    {...stored, noticeVersion: '2026-12-06-v1'},
    {...stored, clickReference: 'bad'},
  ]) {
    records.set(m.OPENAI_ADS_SESSION_KEY, JSON.stringify(invalid));
    m = await load();
    m.setOpenAIAdsFormConsent(true);
    assert.equal(m.getOpenAIAdsMeasurement(true).clickReference, undefined);
    assert.equal(records.size, 0);
  }
  // An ambiguous new URL must not fall back to an older stored click.
  records.set(m.OPENAI_ADS_SESSION_KEY, JSON.stringify(stored));
  m = await load(null, true);
  m.setOpenAIAdsFormConsent(true);
  assert.equal(m.getOpenAIAdsMeasurement(true).clickReference, undefined);
  assert.equal(records.size, 0);

  m = await load(ref, true);
  m.setOpenAIAdsFormConsent(true);
  assert.equal(records.size, 1);
  m.setOpenAIAdsFormConsent(false);
  assert.equal(records.size, 0);
  assert.equal(m.getOpenAIAdsMeasurement(false), undefined);
  m = await load(ref, true);
  m.setOpenAIAdsFormConsent(true);
  m.clearOpenAIAdsClickReference();
  assert.equal(records.size, 0);
  assert.equal(m.hasOpenAIAdsClickReference(), false);

  // A browser refusing storage must still allow lead submission.
  m = await load(ref, true);
  Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('blocked'); } });
  assert.doesNotThrow(() => m.setOpenAIAdsFormConsent(true));
  assert.equal(m.getOpenAIAdsMeasurement(true).clickReference, ref);
  assert.doesNotThrow(() => m.clearOpenAIAdsClickReference());
  assert.equal(listeners.size, 0);
});
