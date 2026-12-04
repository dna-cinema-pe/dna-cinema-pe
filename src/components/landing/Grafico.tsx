import { Barra, COR_BARRA } from "@/components/ui/Barra.tsx";
import type { ItemGrafico } from "./tipos.ts";

interface Props {
  /** Descrição do gráfico para leitores de tela (não é exibida). */
  titulo: string;
  itens: readonly ItemGrafico[];
  /** Valor que corresponde a 100% da barra. */
  maximo?: number;
  className?: string;
}

/** Barras de proporção com legenda agrupada abaixo. */
export function Grafico({ titulo, itens, maximo = 100, className = "" }: Props) {
  const percentuais = itens.map((item) =>
    item.valor === null || maximo <= 0
      ? null
      : Math.min(100, Math.max(0, (item.valor / maximo) * 100)),
  );

  return (
    <figure className={`flex flex-col gap-8 ${className}`}>
      <figcaption className="sr-only">{titulo}</figcaption>

      <div className="flex flex-col gap-3">
        {itens.map((item, indice) => (
          <Barra
            key={item.rotulo}
            rotulo={item.rotulo}
            cor={item.cor}
            valorTexto={item.valorTexto}
            percentual={percentuais[indice]}
          />
        ))}
      </div>

      <ul className="flex flex-col items-end gap-2">
        {itens.map((item) => (
          <li
            key={item.rotulo}
            className="flex items-center gap-2 font-corpo text-xs font-semibold text-white sm:text-sm"
          >
            {item.rotulo}
            <span
              aria-hidden="true"
              className={`size-3 rounded-sm ${COR_BARRA[item.cor]}`}
            />
          </li>
        ))}
      </ul>
    </figure>
  );
}
