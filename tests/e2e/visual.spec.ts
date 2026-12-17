import { expect, type Locator, type Page, test } from "@playwright/test";
import { routeFor } from "./support/target";

/**
 * Regressão visual contra o baseline do protótipo original.
 *
 * Cada cenário abre uma tela, executa a interação e compara a página inteira
 * com a captura gravada do site original (tests/fixtures/baseline/screens).
 * Para regravar o baseline a partir do site no ar:
 *   TARGET=live pnpm exec playwright test visual --update-snapshots
 */

// Relógio fixo: o arquivo exportado e a verificação ESG mostram a data atual.
const FIXED_NOW = new Date("2026-12-09T12:00:00.000Z");

const SUGGESTIONS = [
  "Imóveis analisados nos últimos 30 dias no Pará com área a recompor acima de 10 hectares",
  "Pequenas propriedades de até 4 módulos fiscais pendentes de retificação na Bahia",
  "Imóveis ativos prontos para crédito verde no Paraná sem sobreposição",
  "Cadastros com alerta de sobreposição em Unidade de Conservação no Mato Grosso",
];

interface Scenario {
  name: string;
  path: string;
  /** Também roda no celular (390×844). As telas-base rodam sempre. */
  mobile?: boolean;
  act?: (page: Page) => Promise<void>;
  /** Valores que mudam a cada execução (latência medida no navegador). */
  mask?: (page: Page) => Locator[];
}

const firstRow = (page: Page) =>
  page.getByRole("button", { name: /^Abrir dossiê do imóvel/ }).first();

const latencyMask = (page: Page) => [
  page.locator(".tile").filter({ hasText: "Latência medida" }).locator("b"),
  page.locator(".hdrs span").nth(5),
];

const catalogButton = (page: Page, index: number) =>
  page.locator('section[aria-labelledby="h-cat"] button').nth(index);

const clusterCard = (page: Page, index: number) =>
  page.locator("article.cc").nth(index);

const scenarios: Scenario[] = [
  // ---------- Módulo 1: Explorador ----------
  { name: "explorador", path: "/", mobile: true },
  {
    name: "explorador-filtro-uf-30d",
    path: "/",
    mobile: true,
    act: async (page) => {
      await page.getByLabel("UF (Estado)", { exact: true }).selectOption("PA");
      await page.getByLabel("Analisados nos últimos 30 dias", { exact: true }).check();
    },
  },
  {
    name: "explorador-dossie",
    path: "/",
    mobile: true,
    act: async (page) => {
      await page.getByLabel("UF (Estado)", { exact: true }).selectOption("PA");
      await page.getByLabel("Analisados nos últimos 30 dias", { exact: true }).check();
      await firstRow(page).click();
    },
  },
  {
    name: "explorador-busca-municipio",
    path: "/",
    act: async (page) => {
      await page.getByLabel("Código CAR ou município", { exact: true }).fill("Sorriso");
    },
  },
  {
    name: "explorador-filtros-combinados",
    path: "/",
    act: async (page) => {
      await page.getByLabel("UF (Estado)", { exact: true }).selectOption("MT");
      await page.getByLabel("Município", { exact: true }).selectOption("Sinop");
      await page.getByLabel("Status cadastral", { exact: true }).selectOption("PE");
      await page.getByLabel("Apenas com área a recompor (> 0 ha)", { exact: true }).check();
    },
  },
  {
    name: "explorador-vazio",
    path: "/",
    act: async (page) => {
      await page.getByLabel("Código CAR ou município", { exact: true }).fill("zzzz");
    },
  },
  {
    name: "explorador-pagina-2",
    path: "/",
    act: async (page) => {
      await page.getByRole("button", { name: "Próxima →" }).click();
    },
  },
  {
    name: "explorador-exportar-csv",
    path: "/",
    act: async (page) => {
      const download = page.waitForEvent("download");
      await page
        .getByRole("button", { name: "Baixar CSV (recorte atual)" })
        .click();
      await download;
      await expect(page.locator(".toast")).toBeVisible();
    },
  },
  {
    name: "explorador-alto-contraste",
    path: "/",
    mobile: true,
    act: async (page) => {
      await page.getByRole("button", { name: "Alto contraste" }).click();
    },
  },

  // ---------- Módulo 2: Assistente ----------
  { name: "assistente", path: "/assistente", mobile: true },
  ...SUGGESTIONS.map(
    (text, index): Scenario => ({
      name: `assistente-sugestao-${index + 1}`,
      path: "/assistente",
      mobile: index === 0,
      act: async (page) => {
        await page.getByRole("button", { name: text }).click();
      },
    }),
  ),
  {
    name: "assistente-pergunta-livre",
    path: "/assistente",
    act: async (page) => {
      await page
        .getByLabel("Sua pergunta", { exact: true })
        .fill("imóveis suspensos no Cerrado com área a recompor");
      await page.getByRole("button", { name: "Consultar" }).click();
    },
  },
  {
    name: "assistente-sem-termos",
    path: "/assistente",
    act: async (page) => {
      await page.getByLabel("Sua pergunta", { exact: true }).fill("olá, tudo bem?");
      await page.getByRole("button", { name: "Consultar" }).click();
    },
  },
  {
    name: "assistente-remover-filtro",
    path: "/assistente",
    act: async (page) => {
      await page.getByRole("button", { name: SUGGESTIONS[0] }).click();
      await page
        .getByRole("button", { name: /^Remover filtro UF = PA/ })
        .click();
    },
  },
  {
    name: "assistente-abrir-no-mapa",
    path: "/assistente",
    mobile: true,
    act: async (page) => {
      await page.getByRole("button", { name: SUGGESTIONS[0] }).click();
      await page
        .getByRole("button", { name: "Abrir este recorte no Mapa" })
        .click();
      await expect(page.locator("#h1")).toBeVisible();
    },
  },

  // ---------- Módulo 3: Clusters ----------
  { name: "clusters", path: "/clusters", mobile: true },
  ...[0, 2, 3].map(
    (index): Scenario => ({
      name: `clusters-ver-imoveis-${index + 1}`,
      path: "/clusters",
      act: async (page) => {
        await clusterCard(page, index)
          .getByRole("button", { name: "Ver imóveis" })
          .click();
      },
    }),
  ),
  {
    name: "clusters-filtro-bioma-uf",
    path: "/clusters",
    act: async (page) => {
      await page.getByLabel("Bioma", { exact: true }).selectOption("Cerrado");
      await page.getByLabel("UF", { exact: true }).selectOption("MT");
    },
  },
  {
    name: "clusters-abrir-no-mapa",
    path: "/clusters",
    act: async (page) => {
      await clusterCard(page, 2)
        .getByRole("button", { name: "Abrir no mapa" })
        .click();
      await expect(page.locator("#h1")).toBeVisible();
    },
  },
  {
    name: "clusters-dossie-e-api-esg",
    path: "/clusters",
    act: async (page) => {
      await firstRow(page).click();
      await page.getByRole("button", { name: "Testar na API ESG" }).click();
      await expect(page.locator(".verd").first()).toBeVisible();
    },
    mask: latencyMask,
  },

  // ---------- Módulo 4: Gestão SICAR ----------
  { name: "gestao", path: "/gestao-sicar", mobile: true },
  {
    name: "gestao-etapa-retificacao",
    path: "/gestao-sicar",
    mobile: true,
    act: async (page) => {
      await page.getByRole("button", { name: /^Etapa 3,/ }).click();
    },
  },
  {
    name: "gestao-filtros",
    path: "/gestao-sicar",
    act: async (page) => {
      await page.getByLabel("Abrangência", { exact: true }).selectOption("BA");
      await page.getByLabel("Módulos fiscais", { exact: true }).selectOption("P");
    },
  },
  {
    name: "gestao-abrir-etapa-no-explorador",
    path: "/gestao-sicar",
    act: async (page) => {
      await page.getByRole("button", { name: /^Etapa 4,/ }).click();
      await page
        .getByRole("button", { name: "Abrir esta etapa no Explorador" })
        .click();
      await expect(page.locator("#h1")).toBeVisible();
    },
  },

  // ---------- Módulo 5: API & Crédito Verde ----------
  { name: "api", path: "/api-docs", mobile: true },
  ...[1, 2, 3, 4, 5].map(
    (index): Scenario => ({
      name: `api-endpoint-${index + 1}`,
      path: "/api-docs",
      act: async (page) => {
        await catalogButton(page, index).click();
      },
    }),
  ),
  {
    name: "api-esg-elegivel",
    path: "/api-docs",
    mobile: true,
    act: async (page) => {
      await page.getByRole("button", { name: /^Exemplo elegível/ }).click();
    },
    mask: latencyMask,
  },
  {
    name: "api-esg-sobreposicao",
    path: "/api-docs",
    act: async (page) => {
      await page
        .getByRole("button", { name: /^Exemplo com sobreposição/ })
        .click();
    },
    mask: latencyMask,
  },
  {
    name: "api-esg-codigo-invalido",
    path: "/api-docs",
    act: async (page) => {
      await page.getByLabel("Código CAR", { exact: true }).fill("pr-0000000-invalido");
      await page.getByRole("button", { name: "Testar Consulta ESG" }).click();
    },
    mask: latencyMask,
  },
  {
    name: "api-esg-cache-hit",
    path: "/api-docs",
    act: async (page) => {
      const button = page.getByRole("button", { name: /^Exemplo elegível/ });
      await button.click();
      await button.click();
    },
    mask: latencyMask,
  },
  ...(["Python", "R", "QGIS"] as const).map(
    (language): Scenario => ({
      name: `api-snippet-${language.toLowerCase()}`,
      path: "/api-docs",
      act: async (page) => {
        await page
          .getByRole("group", { name: "Linguagem" })
          .getByRole("button", { name: language, exact: true })
          .click();
      },
    }),
  ),
  {
    name: "api-consulta-granular",
    path: "/api-docs",
    act: async (page) => {
      await page.getByRole("button", { name: "Executar consulta" }).click();
    },
    mask: latencyMask,
  },

  // ---------- Módulo 6: Conhecimento ----------
  { name: "conhecimento", path: "/conhecimento", mobile: true },
  {
    name: "conhecimento-busca",
    path: "/conhecimento",
    mobile: true,
    act: async (page) => {
      await page
        .getByLabel("Buscar por nome técnico, termo em português ou categoria", { exact: true })
        .fill("recomposicao");
    },
  },
  ...(["Fiscal / Monitoramento", "Crédito Rural / ESG"] as const).map(
    (profile, index): Scenario => ({
      name: `conhecimento-guia-${index + 2}`,
      path: "/conhecimento",
      act: async (page) => {
        await page
          .getByRole("group", { name: "Perfil" })
          .getByRole("button", { name: profile })
          .click();
      },
    }),
  ),
  {
    name: "conhecimento-faq-aberta",
    path: "/conhecimento",
    act: async (page) => {
      await page.locator("summary").first().click();
    },
  },
];

test.describe("regressão visual contra o protótipo original", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(FIXED_NOW);
  });

  for (const scenario of scenarios) {
    test(scenario.name, async ({ page }, testInfo) => {
      test.skip(
        testInfo.project.name === "mobile" && !scenario.mobile,
        "cenário só no desktop",
      );
      await page.goto(routeFor(scenario.path));
      await expect(page.locator("main#conteudo h1")).toBeVisible();
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await scenario.act?.(page);
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await expect(page).toHaveScreenshot(`${scenario.name}.webp`, {
        fullPage: true,
        mask: scenario.mask?.(page),
      });
    });
  }
});
