import { ShieldIcon } from "@/components/ui/icons";

/** Aviso fixo: base sintética, sem dados pessoais (LGPD). */
export function DemoNotice() {
  return (
    <div className="note" role="note">
      <div className="wrap">
        <ShieldIcon />
        <span>
          <strong>Ambiente demonstrativo (MVP).</strong> Base amostral sintética de 2.000 imóveis
          estruturada no padrão de dados públicos do SICAR, <strong>sem nenhum dado pessoal</strong>
          {
            " de proprietários ou possuidores rurais (sem CPF, nome de pessoa física, e-mail ou telefone), em conformidade com a LGPD (Lei nº 13.709/2018)."
          }
        </span>
      </div>
    </div>
  );
}
