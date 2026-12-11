"use client";

import { useEffect, useId, useRef, useState } from "react";
import { COR_BARRA, type CorBarra } from "@/components/ui/Barra.tsx";
import { registrarUmaVez, type Eventos } from "@/lib/metricas.ts";
import { useAnimacoesDesligadas } from "./useAnimacoesDesligadas.ts";
import type { RecorteGenero, RecorteOrigem, RecorteRaca } from "@/server/panorama.ts";

const DURACAO_ANIMACAO = 600;
const FONTE_PESSOAS = "Acervo do projeto (data/pessoas.json)";
const ANO_REFERENCIA = "não informado na base";
const CORES_RACA: readonly CorBarra[] = ["vermelho", "ouro", "branco", "ferrugem"];

interface ItemGrafico {
  rotulo: string;
  valor: number | null;
  percentual?: number;
  cor: CorBarra;
}

interface GraficoProps {
  titulo: string;
  itens: readonly ItemGrafico[];
  denominador: number;
  fonte: string;
  /** Abrir a dica de uma barra registra `grafico-consultado` (US-4.4), como o Hotspot. */
  metrica?: Eventos["grafico-consultado"]["grafico"];
}

function formatarPercentual(valor: number) {
  return `${(Math.round(valor * 10) / 10).toFixed(1).replace(".", ",")}%`;
}

function calcularPercentual(item: ItemGrafico, denominador: number) {
  return (
    item.percentual ??
    (item.valor !== null && denominador > 0 ? (item.valor / denominador) * 100 : null)
  );
}

function Grafico({ titulo, itens, denominador, fonte, metrica }: GraficoProps) {
  const id = useId();
  const alvoRef = useRef<HTMLDivElement>(null);
  const ultimoPonteiroRef = useRef("mouse");
  const [entrouNaTela, setEntrouNaTela] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [tooltipAberto, setTooltipAberto] = useState<string | null>(null);
  const animacoesDesligadas = useAnimacoesDesligadas();
  const progressoVisivel = animacoesDesligadas ? 1 : progresso;
  useEffect(() => {
    if (tooltipAberto && metrica) registrarUmaVez("grafico-consultado", { grafico: metrica });
  }, [tooltipAberto, metrica]);

  useEffect(() => {
    const alvo = alvoRef.current;
    if (!alvo) return;

    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        setEntrouNaTela(true);
        observador.disconnect();
      },
      { threshold: 0.2 },
    );
    observador.observe(alvo);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    if (!entrouNaTela || animacoesDesligadas) return;

    const inicio = performance.now();
    let quadro = 0;
    const atualizar = (agora: number) => {
      const tempo = Math.min(1, (agora - inicio) / DURACAO_ANIMACAO);
      setProgresso(1 - (1 - tempo) ** 3);
      if (tempo < 1) quadro = requestAnimationFrame(atualizar);
    };
    quadro = requestAnimationFrame(atualizar);
    return () => cancelAnimationFrame(quadro);
  }, [entrouNaTela, animacoesDesligadas]);

  return (
    <div ref={alvoRef}>
      <figure
        aria-labelledby={`${id}-titulo`}
        className="flex flex-col gap-8"
      >
        <figcaption
          id={`${id}-titulo`}
          className="sr-only"
        >
          {titulo}
        </figcaption>

        <div className="space-y-3">
          {itens.map((item, indice) => {
            const percentual = calcularPercentual(item, denominador);
            const percentualExibido =
              percentual === null ? null : percentual * progressoVisivel;
            const tooltipId = `${id}-tooltip-${indice}`;
            const tooltipVisivel = tooltipAberto === item.rotulo && percentual !== null;

            return (
              <div key={item.rotulo} className="relative">
                {percentual === null ? (
                  <div className="flex items-center justify-end gap-4 text-[22px] text-papel">
                    <span className="text-right">Sem dados</span>
                    <span aria-hidden="true" className="h-8" />
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label={
                      item.valor === null
                        ? `${item.rotulo}: ${formatarPercentual(percentual)}.`
                        : `${item.rotulo}: ${item.valor} de ${denominador} pessoas (${formatarPercentual(percentual)}). Mostrar ano e fonte.`
                    }
                    aria-describedby={tooltipVisivel ? tooltipId : undefined}
                    aria-expanded={tooltipVisivel}
                    className="flex w-full items-center justify-end gap-4 rounded-sm text-left text-[26px] text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ouro"
                    onMouseEnter={() => setTooltipAberto(item.rotulo)}
                    onMouseLeave={() => setTooltipAberto(null)}
                    onPointerDown={(evento) => {
                      ultimoPonteiroRef.current = evento.pointerType;
                      if (evento.pointerType !== "mouse") setTooltipAberto(item.rotulo);
                    }}
                    onFocus={() => setTooltipAberto(item.rotulo)}
                    onBlur={() => setTooltipAberto(null)}
                    onClick={(evento) => {
                      // Toque e teclado já abrem no pointerdown/focus: um toggle aqui fecharia na hora.
                      if (evento.detail === 0 || ultimoPonteiroRef.current !== "mouse") return;
                      setTooltipAberto((aberto) => (aberto === item.rotulo ? null : item.rotulo));
                    }}
                    onKeyDown={(evento) => {
                      if (evento.key === "Escape") setTooltipAberto(null);
                    }}
                  >
                    <span aria-hidden="true" className="text-right text-[30px] tabular-nums">
                      {formatarPercentual(percentualExibido ?? 0)}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-8 shrink-0 justify-end"
                      style={{ width: `${percentualExibido}%` }}
                    >
                      <span
                        className={`block h-full rounded ${COR_BARRA[item.cor]}`}
                        style={{ width: "100%" }}
                      />
                    </span>
                  </button>
                )}

                {tooltipVisivel && (
                  <span
                    id={tooltipId}
                    role="tooltip"
                    className="absolute right-0 top-full z-50 mt-3 w-[min(100%,480px)] rounded-md border border-ouro/60 bg-fundo p-4 text-[19px] font-normal leading-snug text-white shadow-xl"
                  >
                    {item.valor === null
                      ? formatarPercentual(percentual)
                      : `${item.valor} de ${denominador} pessoas (${formatarPercentual(percentual)})`}
                    <br />
                    Ano de referência: {ANO_REFERENCIA}.
                    <br />
                    Fonte: {fonte}.
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <ul className="flex flex-col items-end gap-2">
          {itens.map((item) => (
            <li
              key={item.rotulo}
              className="flex items-center gap-2 text-[17px] font-semibold text-white"
            >
              {item.rotulo}
              <span
                aria-hidden="true"
                className={`size-3 shrink-0 rounded-sm ${COR_BARRA[item.cor]}`}
              />
            </li>
          ))}
        </ul>

        <div className="sr-only">
          <table>
            <caption>
              {titulo}: valores absolutos e percentuais. Base:{" "}
              {denominador > 0 ? `${denominador} pessoas com o dado informado` : "sem dados no acervo"}.
              Fonte: {fonte}. Ano de referência: {ANO_REFERENCIA}.
            </caption>
            <thead>
              <tr>
                <th scope="col">Categoria</th>
                <th scope="col">Valor absoluto</th>
                <th scope="col">Percentual</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item) => {
                const percentual = calcularPercentual(item, denominador);
                return (
                  <tr key={item.rotulo}>
                    <th scope="row">{item.rotulo}</th>
                    <td>{item.valor === null ? "Não disponível" : item.valor}</td>
                    <td>{percentual === null ? "Não calculado" : formatarPercentual(percentual)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </figure>
    </div>
  );
}

interface Props {
  genero: RecorteGenero | null;
  origem: RecorteOrigem | null;
  raca: RecorteRaca | null;
}

/** Recortes do acervo. Valores ausentes permanecem sem estimativa. */
export function RecorteDemografico({ genero, origem, raca }: Props) {
  const generoItens: ItemGrafico[] = [
    {
      rotulo: "Mulheres no cinema pernambucano",
      valor: genero?.mulheres ?? null,
      cor: "vermelho",
    },
    {
      rotulo: "Homens no cinema pernambucano",
      valor: genero?.homens ?? null,
      cor: "ouro",
    },
  ];
  const origemItens: ItemGrafico[] = [
    {
      rotulo: "Pernambucanos no cinema nacional",
      valor: origem?.pernambucanos ?? null,
      cor: "ouro",
    },
    { rotulo: "Outros", valor: origem?.outros ?? null, cor: "branco" },
  ];
  const racaItens: ItemGrafico[] =
    raca?.itens.map((item, indice) => ({
      rotulo:
        item.categoria === "Negra"
          ? "Pessoas negras no cinema pernambucano"
          : item.categoria === "Branca"
            ? "Pessoas brancas no cinema pernambucano"
            : item.categoria,
      valor: null,
      percentual: item.percentual,
      cor: CORES_RACA[indice % CORES_RACA.length],
    })) ?? [{ rotulo: "Cor/raça sem dados", valor: null, cor: "vermelho" }];

  return (
    <section
      aria-labelledby="titulo-recorte-demografico"
      className="absolute left-[calc(60%-55px)] top-[calc(73%+150px)] z-20 flex h-[calc(5%+160px)] w-175 flex-col justify-between bg-transparent pl-16 font-corpo poster-recorte-1 max-md:hidden"
    >
      <Grafico
        titulo="Gênero"
        metrica="genero"
        itens={generoItens}
        denominador={genero?.totalInformado ?? 0}
        fonte={FONTE_PESSOAS}
      />
      <Grafico
        titulo="Origem"
        itens={origemItens}
        denominador={origem?.totalInformado ?? 0}
        fonte={FONTE_PESSOAS}
      />
      <Grafico
        titulo="Raça e cor"
        metrica="raca"
        itens={racaItens}
        denominador={raca?.totalInformado ?? 0}
        fonte={FONTE_PESSOAS}
      />
    </section>
  );
}
