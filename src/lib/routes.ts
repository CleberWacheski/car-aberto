// As 6 telas (módulos) e seus caminhos. O protótipo original usava "#/caminho".

export const MODULES = [
  { id: "explorer", label: "Explorador & Mapa", path: "/" },
  { id: "assistente", label: "Assistente", path: "/assistente" },
  { id: "clusters", label: "Clusters", path: "/clusters" },
  { id: "gestao", label: "Gestão SICAR", path: "/gestao-sicar" },
  { id: "api", label: "API & Crédito Verde", path: "/api-docs" },
  { id: "conhecimento", label: "Conhecimento", path: "/conhecimento" },
] as const;

export type ModuleId = (typeof MODULES)[number]["id"];

export const ROUTE_PATHS = Object.fromEntries(
  MODULES.map((module) => [module.id, module.path]),
) as Record<ModuleId, string>;

/** Módulo de um caminho (ignora a barra final); caminhos desconhecidos caem no Explorador. */
export function moduleForPath(pathname: string): ModuleId {
  const path = pathname.replace(/\/+$/, "") || "/";
  return MODULES.find((module) => module.path === path)?.id ?? "explorer";
}
