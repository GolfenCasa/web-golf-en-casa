import React from "react";
import { hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";
import AppRouter from "./AppRouter.jsx";
import { observeAttributionConsent } from "./lib/attribution.js";
import { initializeOpenAIAdsClickReference, observeOpenAIAdsStorageConsent } from "./lib/openai-ads-click-reference.js";

initializeOpenAIAdsClickReference();
const stopObservingConsent = observeAttributionConsent();
const stopObservingOpenAIAdsConsent = observeOpenAIAdsStorageConsent();
if (import.meta.hot) import.meta.hot.dispose(() => {
  stopObservingConsent();
  stopObservingOpenAIAdsConsent();
});

hydrateRoot(
  document.getElementById("root"),
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>,
  {
    onRecoverableError(error) {
      window.__GOLF_EN_CASA_HYDRATION_ERRORS__ = [
        ...(window.__GOLF_EN_CASA_HYDRATION_ERRORS__ || []),
        error instanceof Error ? error.message : String(error),
      ].slice(-20);

      if (import.meta.env.DEV) {
        console.error("Hydration warning:", error);
      }
    },
  },
);
