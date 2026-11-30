import { Placeholder } from "@/components/ui/Placeholder.tsx";
import { TituloSecao } from "@/components/ui/TituloSecao.tsx";
import { Grafico } from "../Grafico.tsx";
import { RECORTE } from "../conteudo.ts";
import type { ItemGrafico } from "../tipos.ts";

type IdGrafico = (typeof RECORTE.graficos)[number];

const TITULOS_GRAFICO: Record<IdGrafico, string> = {
  genero: "Proporção entre mulheres e homens no cinema pernambucano",
  origem: "Distribuição por origem no cinema pernambucano",
  raca: "Distribuição de cor e raça autodeclarada no cinema pernambucano",
};

interface Props {
  /** Dados de cada gráfico. Os ausentes aparecem como placeholder. */
  graficos?: Partial<Record<IdGrafico, readonly ItemGrafico[]>>;
}

export function RecorteGeneroRacaOrigem({ graficos }: Props) {
  return (
    <section aria-labelledby="recorte-genero-raca" className="py-16">
      <TituloSecao id="recorte-genero-raca" tamanho="medio" className="px-6 py-10">
        {RECORTE.titulo[0]}
        <br />
        {RECORTE.titulo[1]}
      </TituloSecao>

      <div className="mx-auto mt-10 grid max-w-5xl grid-cols-1 items-stretch gap-x-16 gap-y-10 px-6 font-corpo text-sm font-semibold leading-relaxed text-white sm:text-base md:grid-cols-2">
        <div className="flex flex-col justify-between gap-6">
          {RECORTE.paragrafos.map((texto) => (
            <p key={texto} className="whitespace-pre-line">
              {texto}
            </p>
          ))}
        </div>

        <div className="flex h-full flex-col justify-between gap-10 pl-16">
          {RECORTE.graficos.map((grafico) => {
            const itens = graficos?.[grafico];

            return itens ? (
              <Grafico
                key={grafico}
                titulo={TITULOS_GRAFICO[grafico]}
                itens={itens}
              />
            ) : (
              <Placeholder
                key={grafico}
                rotulo={`gráfico: ${grafico}`}
                className="h-32 w-full"
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
