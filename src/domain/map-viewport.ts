// Enquadramento do mapa do Explorador: visão nacional ou zoom automático no
// recorte, sempre na proporção 4:3 do quadro.
import type { Property } from "./property";

export interface MapViewport {
  x: number;
  y: number;
  width: number;
  height: number;
  /** true quando o mapa está ampliado num recorte (nem vazio, nem a base toda). */
  zoomed: boolean;
}

/** Visão nacional: o contorno do Brasil inteiro. */
const NATIONAL_VIEW = { x0: 10, x1: 415, y0: 6, y1: 400 };
const ASPECT_RATIO = 4 / 3;

export function computeViewport(properties: readonly Property[], totalCount: number): MapViewport {
  let { x0, x1, y0, y1 } = NATIONAL_VIEW;
  const zoomed = properties.length > 0 && properties.length < totalCount;
  if (zoomed) {
    x0 = y0 = 1e9;
    x1 = y1 = -1e9;
    for (const property of properties) {
      x0 = Math.min(x0, property.mapX);
      x1 = Math.max(x1, property.mapX);
      y0 = Math.min(y0, property.mapY);
      y1 = Math.max(y1, property.mapY);
    }
    // Margem de 8% (mínimo de 8 unidades) em volta do recorte.
    const paddingX = Math.max(8, (x1 - x0) * 0.08);
    const paddingY = Math.max(8, (y1 - y0) * 0.08);
    x0 -= paddingX;
    x1 += paddingX;
    y0 -= paddingY;
    y1 += paddingY;
  }
  let width = x1 - x0;
  let height = y1 - y0;
  if (width / height < ASPECT_RATIO) {
    const newWidth = (height * 4) / 3;
    x0 -= (newWidth - width) / 2;
    width = newWidth;
  } else {
    const newHeight = width * 0.75;
    y0 -= (newHeight - height) / 2;
    height = newHeight;
  }
  return { x: x0, y: y0, width, height, zoomed };
}

/** Posição de um ponto do mapa em percentuais do quadro ("12.34%"). */
export function toFramePosition(
  viewport: MapViewport,
  x: number,
  y: number,
): { left: string; top: string } {
  return {
    left: `${(((x - viewport.x) / viewport.width) * 100).toFixed(2)}%`,
    top: `${(((y - viewport.y) / viewport.height) * 100).toFixed(2)}%`,
  };
}

/** O ponto está dentro do quadro visível? */
export function isInsideViewport(viewport: MapViewport, x: number, y: number): boolean {
  return (
    x > viewport.x &&
    x < viewport.x + viewport.width &&
    y > viewport.y &&
    y < viewport.y + viewport.height
  );
}
