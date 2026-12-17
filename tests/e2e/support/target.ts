// Alvo dos testes de ponta a ponta.
// - TARGET=live: o protótipo original no ar (baseline).
// - TARGET=original: o mesmo index.html original servido localmente
//   (`git show 5a0bd58:index.html`), usado quando o firewall da Vercel
//   desafia o navegador automatizado. É byte a byte o arquivo publicado.
// - padrão: o app Next.js local, iniciado pelo próprio Playwright.

export const LIVE_URL = "https://car-aberto.goaxis.com.br";
export const ORIGINAL_URL =
  process.env.ORIGINAL_URL ?? "http://127.0.0.1:3299";
export const LOCAL_PORT = Number(process.env.E2E_PORT ?? 3210);
export const LOCAL_URL = `http://127.0.0.1:${LOCAL_PORT}`;

const target = process.env.TARGET ?? "local";

/** O alvo é o protótipo original (no ar ou servido localmente). */
export const isOriginalTarget = target === "live" || target === "original";

export const baseUrl =
  target === "live" ? LIVE_URL : target === "original" ? ORIGINAL_URL : LOCAL_URL;

/**
 * O protótipo original usava rotas com hash (`/#/assistente`); o app novo usa
 * rotas reais (`/assistente`). Os cenários escrevem a rota nova e esta função
 * traduz para o alvo em uso.
 */
export function routeFor(path: string): string {
  return isOriginalTarget ? `/#${path}` : path;
}
