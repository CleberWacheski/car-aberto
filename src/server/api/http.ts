// Respostas HTTP da API pública: JSON formatado, erros padronizados, CORS
// aberto e cache com ETag (revalidação com If-None-Match devolve 304).

import { SOURCE_CODE_URL } from "@/config/site";
import { DEMO_BASE_ID } from "@/domain/esg";
import { fnv1a } from "@/domain/format";

/** Bloco de identificação da base, repetido nas respostas. */
export const BASE_INFO = {
  base: DEMO_BASE_ID,
  aviso:
    "Base demonstrativa com 2.000 imóveis sintéticos no padrão de dados públicos do SICAR. Não contém dados reais nem dados pessoais (LGPD).",
  codigo_fonte: SOURCE_CODE_URL,
  licenca: "MIT",
} as const;

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, If-None-Match",
  "Access-Control-Expose-Headers": "ETag, X-Total-Count, X-Bytes-Saved, X-Base",
} as const;

/** Cache de 5 minutos no navegador e na borda, com revalidação em segundo plano. */
export const CACHE_CONTROL = "public, max-age=300, s-maxage=300, stale-while-revalidate=60";

type Headers = Record<string, string>;

export function jsonResponse(body: unknown, status = 200, headers: Headers = {}): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Base": BASE_INFO.base,
      ...CORS_HEADERS,
      ...headers,
    },
  });
}

/** Erro no formato { erro, mensagem, ...detalhes }, nunca guardado em cache. */
export function errorResponse(
  status: number,
  code: string,
  message: string,
  details: Record<string, unknown> = {},
): Response {
  return jsonResponse({ erro: code, mensagem: message, ...details }, status, {
    "Cache-Control": "no-store",
  });
}

/** ETag fraco a partir de um texto que muda quando o conteúdo muda. */
export function weakEtag(source: string): string {
  return `W/"${fnv1a(source)}"`;
}

/** O cliente já tem esta versão (If-None-Match contém o ETag)? */
export function isNotModified(request: Request, etag: string): boolean {
  const header = request.headers.get("if-none-match");
  return (
    !!header &&
    header
      .split(",")
      .map((value) => value.trim())
      .includes(etag)
  );
}

/** JSON com ETag e Cache-Control; devolve 304 sem corpo se o cliente já tem a versão. */
export function cachedJsonResponse(
  request: Request,
  body: unknown,
  etagSource: string,
  headers: Headers = {},
): Response {
  const etag = weakEtag(etagSource);
  if (isNotModified(request, etag)) {
    return new Response(null, {
      status: 304,
      headers: { ETag: etag, "Cache-Control": CACHE_CONTROL, ...CORS_HEADERS },
    });
  }
  return jsonResponse(body, 200, { ETag: etag, "Cache-Control": CACHE_CONTROL, ...headers });
}
