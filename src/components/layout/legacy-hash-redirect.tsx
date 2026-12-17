"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { MODULES } from "@/lib/routes";

/**
 * Compatibilidade com os links antigos do protótipo (/#/assistente etc.):
 * leva para a rota real (/assistente). Links já divulgados continuam valendo.
 */
export function LegacyHashRedirect() {
  const router = useRouter();
  useEffect(() => {
    const redirect = () => {
      const target = window.location.hash.slice(1);
      if (!target.startsWith("/")) return;
      const module = MODULES.find((candidate) => candidate.path === target);
      router.replace(module?.path ?? "/");
    };
    redirect();
    window.addEventListener("hashchange", redirect);
    return () => window.removeEventListener("hashchange", redirect);
  }, [router]);
  return null;
}
