"use client";

import { ScreenHeading } from "@/components/ui/screen-heading";
import { PUBLIC_BASE_URL } from "@/config/site";
import { EndpointCatalog } from "./endpoint-catalog";
import { EsgSimulator } from "./esg-simulator";
import { GranularTester } from "./granular-tester";
import { IntegrationSnippets } from "./integration-snippets";

/** Módulo 5: catálogo da API, simulador ESG, testador de consulta e snippets. */
export function ApiDocsScreen() {
  return (
    <section className="col" aria-labelledby="h5m">
      <ScreenHeading
        number={5}
        route="/api-docs"
        id="h5m"
        title="API pública interoperável e verificação ESG"
        lead={
          <>
            REST aberta no padrão e-PING, respostas em JSON, GeoJSON (RFC 7946) e CSV, com cache
            HTTP na borda (ETag, Cache-Control). Base: <code>{PUBLIC_BASE_URL}</code>
          </>
        }
      />
      <EndpointCatalog />
      <EsgSimulator />
      <GranularTester />
      <IntegrationSnippets />
    </section>
  );
}
