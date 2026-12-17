// Todas as rotas /api/v1/* passam pelo roteador da API pública.
import { handleApiRequest } from "@/server/api/router";

export const GET = handleApiRequest;
export const HEAD = handleApiRequest;
export const POST = handleApiRequest;
export const PUT = handleApiRequest;
export const PATCH = handleApiRequest;
export const DELETE = handleApiRequest;
export const OPTIONS = handleApiRequest;
