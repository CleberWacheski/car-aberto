import { defineConfig } from "@playwright/test";
import { baseUrl, isOriginalTarget, LOCAL_PORT, LOCAL_URL } from "./tests/e2e/support/target";

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  workers: isCI ? 2 : 4,
  retries: isCI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  // As capturas do protótipo original ficam versionadas como baseline: o app
  // novo precisa ficar visualmente igual a elas.
  snapshotPathTemplate: "tests/fixtures/baseline/screens/{projectName}/{arg}{ext}",
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      // Tolerância mínima: diferenças de suavização de fonte entre execuções.
      // VISUAL_STRICT=1 exige igualdade exata (usado para medir as diferenças).
      maxDiffPixelRatio: process.env.VISUAL_STRICT ? 0 : 0.002,
    },
  },
  use: {
    baseURL: baseUrl,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    colorScheme: "light",
    acceptDownloads: true,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { browserName: "chromium", viewport: { width: 1440, height: 900 } },
    },
    {
      name: "mobile",
      use: { browserName: "chromium", viewport: { width: 390, height: 844 } },
    },
  ],
  webServer: isOriginalTarget
    ? undefined
    : {
        command: `pnpm build && pnpm start -p ${LOCAL_PORT} -H 127.0.0.1`,
        url: LOCAL_URL,
        reuseExistingServer: !isCI,
        timeout: 240_000,
      },
});
