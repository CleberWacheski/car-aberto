"use client";

import { useSyncExternalStore } from "react";
import { ContrastIcon } from "@/components/ui/icons";

/** Chave no localStorage (a mesma do protótipo original). */
export const HIGH_CONTRAST_STORAGE_KEY = "axis-hc";
const CLASS_NAME = "hc";

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const isActive = () => document.documentElement.classList.contains(CLASS_NAME);

function toggle() {
  const active = document.documentElement.classList.toggle(CLASS_NAME);
  try {
    localStorage.setItem(HIGH_CONTRAST_STORAGE_KEY, active ? "1" : "0");
  } catch {
    // Armazenamento indisponível (modo privado): vale só para esta visita.
  }
  for (const listener of listeners) listener();
}

/**
 * Botão "Alto contraste". A classe "hc" no <html> troca as cores (ver
 * globals.css); o script em layout.tsx a aplica antes da primeira pintura.
 */
export function HighContrastToggle() {
  const active = useSyncExternalStore(subscribe, isActive, () => false);
  return (
    <button
      type="button"
      aria-pressed={active}
      style={{ display: "flex", alignItems: "center", gap: 8 }}
      onClick={toggle}
    >
      <ContrastIcon /> Alto contraste
    </button>
  );
}

/** Script inline: aplica o alto contraste salvo antes de o React carregar. */
export const HIGH_CONTRAST_BOOT_SCRIPT = `try{if(localStorage.getItem("${HIGH_CONTRAST_STORAGE_KEY}")==="1")document.documentElement.classList.add("${CLASS_NAME}")}catch(e){}`;
