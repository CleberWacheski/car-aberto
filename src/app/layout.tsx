import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { PropertyDossier } from "@/components/dossier/property-dossier";
import { DemoNotice } from "@/components/layout/demo-notice";
import { HIGH_CONTRAST_BOOT_SCRIPT } from "@/components/layout/high-contrast-toggle";
import { LegacyHashRedirect } from "@/components/layout/legacy-hash-redirect";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ToastRegion } from "@/components/layout/toast-region";
import { AppStateProvider } from "@/components/providers/app-state";
import "@/styles/globals.css";

// As famílias de reserva ficam no CSS (iguais às do protótipo original), por
// isso o next/font não gera a fonte de reserva ajustada.
const plexSans = IBM_Plex_Sans({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
  variable: "--font-plex-sans",
});

const plexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: false,
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  title: "AXIS CAR Aberto — Protótipo de demonstração · InovaCAR Desafio 3",
  description:
    "Plataforma open-source de acesso granular, APIs interoperáveis e inteligência gerencial para o SICAR/CAR. Protótipo demonstrativo com base sintética, sem dados pessoais (LGPD).",
};

export const viewport: Viewport = {
  themeColor: "#0B6B4F",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${plexSans.variable} ${plexMono.variable}`}
      // O script abaixo pode acrescentar a classe "hc" antes da hidratação.
      suppressHydrationWarning
    >
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: script fixo, sem dados externos, que evita o "piscar" do alto contraste.
          dangerouslySetInnerHTML={{ __html: HIGH_CONTRAST_BOOT_SCRIPT }}
        />
      </head>
      <body>
        <a className="skip" href="#conteudo">
          Pular para o conteúdo
        </a>
        <AppStateProvider>
          <LegacyHashRedirect />
          <SiteHeader />
          <DemoNotice />
          <main id="conteudo" className="wrap" tabIndex={-1}>
            <ToastRegion />
            <div className="lay">
              <div className="cnt">{children}</div>
              <PropertyDossier />
            </div>
          </main>
          <SiteFooter />
        </AppStateProvider>
        <noscript>
          <p style={{ padding: 24 }}>Este protótipo precisa de JavaScript habilitado.</p>
        </noscript>
      </body>
    </html>
  );
}
