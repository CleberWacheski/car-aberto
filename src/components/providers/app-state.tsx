"use client";

// Estado da aplicação, compartilhado entre as 6 telas. Fica no layout raiz,
// então filtros, seleções e resultados sobrevivem à troca de tela, como no
// protótipo original (que trocava de tela pelo # da URL).
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { SnippetLanguage } from "@/content/api-catalog";
import type { GuideKey } from "@/content/knowledge";
import {
  type EsgSimulation,
  type GranularParams,
  type GranularSimulation,
  simulateEsgCheck,
} from "@/domain/api-simulations";
import { dataset } from "@/domain/dataset";
import { buildDownloadFile, type DownloadFormat } from "@/domain/download-file";
import type { RecognizedTerms } from "@/domain/filter-chips";
import { emptyFilters, type PropertyFilters } from "@/domain/filters";
import { formatBytes, formatNumber } from "@/domain/format";
import type { Property } from "@/domain/property";
import type { Biome, ClusterKey, SizeClass, Stage, StateCode } from "@/domain/reference-data";
import { copyText, saveFile } from "@/lib/browser";
import { moduleForPath, ROUTE_PATHS } from "@/lib/routes";

/** O que foi copiado por último ("erro" quando o navegador bloqueou). */
export type CopyTarget = "aurl" | "snip" | "erro";

export interface AppState {
  /** Código CAR do imóvel aberto no dossiê (vazio = nenhum). */
  selectedCode: string;
  toast: string;
  copied: CopyTarget | "";
  explorer: { filters: PropertyFilters; page: number };
  assistant: {
    question: string;
    filters: PropertyFilters | null;
    recognized: RecognizedTerms;
  };
  clusters: { biome: Biome | ""; uf: StateCode | ""; selected: ClusterKey };
  management: {
    uf: StateCode | "";
    biome: Biome | "";
    sizeClass: SizeClass | "";
    stage: Stage | "";
  };
  apiDocs: {
    endpointIndex: number;
    esgInput: string;
    esgResult: EsgSimulation | null;
    /** Códigos já consultados (simulam o cache de borda). */
    checkedCodes: ReadonlySet<string>;
    granular: GranularParams;
    granularResult: GranularSimulation | null;
    snippetLanguage: SnippetLanguage;
  };
  knowledge: { dictionaryQuery: string; guide: GuideKey };
}

const INITIAL_STATE: AppState = {
  selectedCode: "",
  toast: "",
  copied: "",
  explorer: { filters: emptyFilters(), page: 0 },
  assistant: { question: "", filters: null, recognized: {} },
  clusters: { biome: "", uf: "", selected: "PASSIVO_RECOMPOSICAO_PRIORITARIO" },
  management: { uf: "", biome: "", sizeClass: "", stage: "" },
  apiDocs: {
    endpointIndex: 0,
    esgInput: "",
    esgResult: null,
    checkedCodes: new Set(),
    granular: {
      uf: "PA",
      status: "",
      maxFiscalModules: "",
      restorationMin: "",
      limit: "5",
      analyzedLast30Days: true,
    },
    granularResult: null,
    snippetLanguage: "curl",
  },
  knowledge: { dictionaryQuery: "", guide: "pesq" },
};

type Slice = Exclude<keyof AppState, "selectedCode" | "toast" | "copied">;

export interface AppActions {
  /** Atualiza parte do estado de uma tela. */
  update: <K extends Slice>(slice: K, patch: Partial<AppState[K]>) => void;
  selectProperty: (code: string) => void;
  closeDossier: () => void;
  dismissToast: () => void;
  setCopied: (target: CopyTarget | "") => void;
  /** Abre o recorte no Explorador (vai para a tela, se preciso). */
  openInExplorer: (filters: Partial<PropertyFilters>) => void;
  exportProperties: (properties: readonly Property[], format: DownloadFormat, tag: string) => void;
  copy: (text: string, target: Exclude<CopyTarget, "erro">) => void;
  runEsgCheck: (code: string) => void;
  /** Leva o imóvel do dossiê para o simulador ESG da tela da API. */
  testSelectedInApi: () => void;
}

const StateContext = createContext<AppState | null>(null);
const ActionsContext = createContext<AppActions | null>(null);

const scrollToTop = () => window.scrollTo({ top: 0 });

/** Roda a verificação ESG simulada e guarda o resultado no estado da tela da API. */
function withEsgCheck(current: AppState, code: string): AppState {
  const result = simulateEsgCheck(code, current.apiDocs.checkedCodes, () => performance.now());
  return {
    ...current,
    apiDocs: {
      ...current.apiDocs,
      esgInput: result.code,
      esgResult: result,
      checkedCodes: new Set([...current.apiDocs.checkedCodes, result.code]),
    },
  };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const router = useRouter();
  const pathname = usePathname();

  // Ao trocar de tela: fecha o dossiê, limpa o "Copiado" e volta ao topo.
  const currentModule = moduleForPath(pathname);
  const previousModule = useRef(currentModule);
  useEffect(() => {
    if (previousModule.current === currentModule) return;
    previousModule.current = currentModule;
    setState((current) => ({ ...current, selectedCode: "", copied: "" }));
    scrollToTop();
  }, [currentModule]);

  const actions = useMemo<AppActions>(() => {
    const update: AppActions["update"] = (slice, patch) =>
      setState((current) => ({ ...current, [slice]: { ...current[slice], ...patch } }));

    const runEsgCheck = (code: string) => setState((current) => withEsgCheck(current, code));

    return {
      update,
      selectProperty: (code) => setState((current) => ({ ...current, selectedCode: code })),
      closeDossier: () => setState((current) => ({ ...current, selectedCode: "" })),
      dismissToast: () => setState((current) => ({ ...current, toast: "" })),
      setCopied: (target) => setState((current) => ({ ...current, copied: target })),
      openInExplorer: (filters) => {
        setState((current) => ({
          ...current,
          explorer: { filters: { ...emptyFilters(), ...filters }, page: 0 },
        }));
        if (moduleForPath(window.location.pathname) !== "explorer") {
          router.push(ROUTE_PATHS.explorer);
        }
        scrollToTop();
      },
      exportProperties: (properties, format, tag) => {
        if (!properties.length) {
          setState((current) => ({ ...current, toast: "Recorte vazio: nada para exportar." }));
          return;
        }
        const file = buildDownloadFile(properties, format, tag, new Date());
        const size = saveFile(file.name, file.content, file.mimeType);
        const toast =
          size === null
            ? `O navegador bloqueou o download (${file.name}).`
            : `Arquivo ${file.name} gerado: ${formatNumber(properties.length)} imóvel(is), ${formatBytes(size)}.`;
        setState((current) => ({ ...current, toast }));
      },
      copy: (text, target) => {
        copyText(text).then((ok) =>
          setState((current) => ({ ...current, copied: ok ? target : "erro" })),
        );
      },
      runEsgCheck,
      testSelectedInApi: () => {
        setState((current) => withEsgCheck({ ...current, selectedCode: "" }, current.selectedCode));
        if (moduleForPath(window.location.pathname) !== "api") router.push(ROUTE_PATHS.api);
        scrollToTop();
      },
    };
  }, [router]);

  return (
    <StateContext.Provider value={state}>
      <ActionsContext.Provider value={actions}>{children}</ActionsContext.Provider>
    </StateContext.Provider>
  );
}

export function useAppState(): AppState {
  const state = useContext(StateContext);
  if (!state) throw new Error("useAppState precisa estar dentro de <AppStateProvider>");
  return state;
}

export function useAppActions(): AppActions {
  const actions = useContext(ActionsContext);
  if (!actions) throw new Error("useAppActions precisa estar dentro de <AppStateProvider>");
  return actions;
}

/** O imóvel aberto no dossiê, se houver. */
export function useSelectedProperty(): Property | undefined {
  const { selectedCode } = useAppState();
  return selectedCode ? dataset.byCode.get(selectedCode) : undefined;
}
