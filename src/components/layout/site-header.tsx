import { LogoIcon } from "@/components/ui/icons";
import { HighContrastToggle } from "./high-contrast-toggle";
import { MainNav } from "./main-nav";

export function SiteHeader() {
  return (
    <header>
      <div className="wrap">
        <div className="top">
          <div className="brand">
            <LogoIcon />
            <div>
              <b>AXIS CAR Aberto</b>
              <small>
                Acesso granular, APIs interoperáveis e inteligência gerencial para o SICAR/CAR
              </small>
            </div>
          </div>
          <div className="pills">
            <span className="pill" style={{ background: "var(--soft)" }}>
              Open-source · MIT / Apache-2.0
            </span>
            <span className="pill">Zero vendor lock-in</span>
            <span className="pill">InovaCAR · Desafio 3</span>
            <HighContrastToggle />
          </div>
        </div>
        <MainNav />
      </div>
    </header>
  );
}
