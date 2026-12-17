// Roteador da API pública /api/v1. Independe do Next.js: recebe um Request
// padrão da Web e devolve um Response (os testes de integração o chamam direto).
import { handleEsgCheck } from "./handlers/esg";
import { handleExport } from "./handlers/export";
import { handleIndex } from "./handlers/index";
import { handleLifecycleStats } from "./handlers/lifecycle";
import { handleQuestion } from "./handlers/nlp";
import { handleGetProperty, handleListProperties } from "./handlers/properties";
import { CORS_HEADERS, errorResponse } from "./http";

export const API_PREFIX = "/api/v1";

interface RouteContext {
  request: Request;
  params: URLSearchParams;
  /** Segmentos variáveis do caminho (ex.: o código CAR). */
  values: string[];
}

interface Route {
  /** Segmentos do caminho depois de /api/v1; ":valor" casa com qualquer segmento. */
  pattern: readonly string[];
  /** Aceita POST além de GET/HEAD. */
  allowPost?: boolean;
  handle: (context: RouteContext) => Response | Promise<Response>;
}

const ROUTES: readonly Route[] = [
  { pattern: [], handle: () => handleIndex() },
  { pattern: ["imoveis"], handle: ({ request, params }) => handleListProperties(request, params) },
  {
    pattern: ["imoveis", ":codigo"],
    handle: ({ request, values }) => handleGetProperty(request, values[0] ?? ""),
  },
  {
    pattern: ["esg", ":codigo"],
    handle: ({ request, values }) => handleEsgCheck(request, values[0] ?? ""),
  },
  {
    pattern: ["estatisticas", "ciclo-vida"],
    handle: ({ request, params }) => handleLifecycleStats(request, params),
  },
  { pattern: ["export"], handle: ({ request, params }) => handleExport(request, params) },
  // Atalhos /export.csv e /export.geojson (o parâmetro format, se vier, prevalece).
  ...(["csv", "geojson"] as const).map(
    (format): Route => ({
      pattern: [`export.${format}`],
      handle: ({ request, params }) => {
        if (!params.get("format")) params.set("format", format);
        return handleExport(request, params);
      },
    }),
  ),
  {
    pattern: ["nlp", "query"],
    allowPost: true,
    handle: ({ request, params }) => handleQuestion(request, params),
  },
];

/** Caminho depois de /api/v1, sem barra final ("/" para a raiz). */
function relativePath(pathname: string): string {
  const path = pathname.startsWith(API_PREFIX) ? pathname.slice(API_PREFIX.length) : pathname;
  return path.replace(/\/+$/, "") || "/";
}

/** Segmentos decodificados do caminho; null se a codificação for inválida. */
function readSegments(path: string): string[] | null {
  try {
    return path.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    return null;
  }
}

function matchRoute(segments: readonly string[]): { route: Route; values: string[] } | null {
  for (const route of ROUTES) {
    if (route.pattern.length !== segments.length) continue;
    const values: string[] = [];
    const matches = route.pattern.every((part, index) => {
      const segment = segments[index] as string;
      if (part.startsWith(":")) {
        values.push(segment);
        return true;
      }
      return part === segment;
    });
    if (matches) return { route, values };
  }
  return null;
}

export async function handleApiRequest(request: Request): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  const url = new URL(request.url);
  const path = relativePath(url.pathname);
  const segments = readSegments(path);
  const isRead = request.method === "GET" || request.method === "HEAD";
  const found = segments ? matchRoute(segments) : null;
  if (found && (isRead || (found.route.allowPost && request.method === "POST"))) {
    return found.route.handle({ request, params: url.searchParams, values: found.values });
  }
  return errorResponse(404, "rota_nao_encontrada", "Veja a lista de rotas em /api/v1", {
    caminho: API_PREFIX + path,
  });
}
