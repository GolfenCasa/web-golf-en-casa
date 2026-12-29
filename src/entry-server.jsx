import React from "react";
import { prerender } from "react-dom/static";
import { HelmetProvider } from "react-helmet-async";
import { StaticRouter } from "react-router";
import AppRouter from "./AppRouter.jsx";

export async function renderDocument(url, { staticHeadHtml = "" } = {}) {
  const helmetContext = {};
  const renderErrors = [];
  const language = url.startsWith("/en/") ? "en" : "es";
  const { prelude, postponed } = await prerender(
    <html lang={language}>
      <head dangerouslySetInnerHTML={{ __html: staticHeadHtml }} />
      <body>
        <div id="root">
          <React.StrictMode>
            <HelmetProvider context={helmetContext}>
              <StaticRouter location={url}>
                <AppRouter />
              </StaticRouter>
            </HelmetProvider>
          </React.StrictMode>
        </div>
      </body>
    </html>,
    {
      // These are complete HTML files. Even resolved Suspense boundaries can
      // otherwise be split into hidden chunks that need a script to reveal them.
      progressiveChunkSize: Number.MAX_SAFE_INTEGER,
      onError(error) {
        renderErrors.push(error);
      },
    },
  );

  if (renderErrors.length > 0) {
    throw renderErrors[0];
  }
  if (postponed) {
    throw new Error(`El prerender de ${url} ha dejado contenido pendiente.`);
  }

  return new Response(prelude).text();
}
