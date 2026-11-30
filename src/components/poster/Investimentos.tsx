"use client";

import { useId, useState } from "react";
import type { InvestimentoPorAno, Investimentos as DadosInvestimentos } from "@/server/investimentos.ts";

/** Orientação pedida na US-2.6; também é o `aria-describedby` de cada ano. */
const DICA = "Toque em um ano para ver detalhes";

/**
 * Reais sem centavos, no formato do pôster (R$ 12.950.000). Formata na mão para o HTML do
 * servidor e o do cliente saírem iguais, sem depender do ICU do runtime.
 */
function formatarReais(valor: number): string {
  return `R$ ${String(Math.round(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

function contarProjetos(total: number): string {
  return total === 1 ? "1 projeto" : `${total} projetos`;
}

/**
 * Financiamento no audiovisual pernambucano (US-2.6), no lugar dos placeholders "GRAFICOS".
 */
export function Investimentos({ dados }: { dados?: DadosInvestimentos | null }) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const id = useId();
  const idDica = `${id}-dica`;
  const idGrafico = `${id}-grafico`;

  const anos = dados?.porAno ?? [];
  const selecionado: InvestimentoPorAno | null = anos.find((item) => item.ano === ativo) ?? null;
  const maior = Math.max(...anos.map((item) => item.valorRegistradoBrl), 1);

  if (!dados || anos.length === 0) {
    return (
      <figure className="font-corpo text-white">
        <figcaption className="font-titulo text-[38px] uppercase leading-[1.05] text-ouro">
          Financiamento
        </figcaption>
        <p className="mt-4 text-[16px] leading-snug text-papel">
          Os aportes por ano não carregaram. O gráfico de financiamento volta a aparecer quando a
          base responder.
        </p>
      </figure>
    );
  }

  return (
    <figure
      className="font-corpo text-white"
      onKeyDown={(evento) => {
        if (evento.key === "Escape") setAtivo(null);
      }}
    >
      <figcaption className="font-titulo text-[38px] uppercase leading-[1.05] text-ouro">
        Financiamento
      </figcaption>
      <p className="mt-1 text-[19px] font-medium leading-snug">
        no audiovisual pernambucano, por ano do edital
      </p>

      <div
        id={idGrafico}
        role="group"
        aria-label="Financiamento por ano"
        className="mt-5"
      >
        <ul className="flex flex-col gap-[22px]">
          {anos.map((item) => (
            <li key={item.ano}>
              <button
                type="button"
                aria-pressed={ativo === item.ano}
                aria-describedby={idDica}
                onPointerEnter={(evento) => {
                  if (evento.pointerType === "mouse") setAtivo(item.ano);
                }}
                onFocus={() => setAtivo(item.ano)}
                onClick={() => setAtivo(item.ano)}
                className="hotspot block w-full text-left"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-titulo text-[26px] leading-none tabular-nums">
                    {item.ano}
                  </span>
                  <span className="text-[19px] font-semibold tabular-nums text-ouro">
                    {formatarReais(item.valorRegistradoBrl)}
                  </span>
                </span>
                <span aria-hidden="true" className="mt-1.5 flex h-[14px] w-full">
                  <span
                    className="block h-full bg-ouro"
                    style={{
                      width: `${Math.max(Math.round((item.valorRegistradoBrl / maior) * 100), 2)}%`,
                    }}
                  />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="mt-6 min-h-[150px] border-t-2 border-ouro/70 pt-3"
      >
        {selecionado ? (
          <>
            <p className="text-[18px] font-semibold leading-snug">
              {selecionado.ano} — {formatarReais(selecionado.valorRegistradoBrl)}
            </p>
            <p className="mt-1 text-[16px] leading-snug text-papel">
              {contarProjetos(selecionado.projetos)} com aporte registrado
            </p>
            <p className="mt-1 text-[15px] leading-snug text-papel">
              <span className="font-semibold text-white">Fonte:</span>{" "}
              {selecionado.fontes.join("; ")}
            </p>
          </>
        ) : (
          <p className="text-[16px] leading-snug text-papel">
            Passe o mouse, toque ou navegue pelo teclado para escolher um ano e ver o valor, os
            projetos e a fonte.
          </p>
        )}
      </div>

      <p id={idDica} className="mt-3 text-[15px] italic leading-snug text-papel">
        {DICA}
      </p>

      <p className="mt-4 text-[16px] leading-snug">
        Total registrado:{" "}
        <span className="font-semibold text-ouro">
          {formatarReais(dados.totalRegistradoBrl)}
        </span>{" "}
        em {dados.totalAportes} aportes ({dados.totalEditais} editais).
      </p>
    </figure>
  );
}
