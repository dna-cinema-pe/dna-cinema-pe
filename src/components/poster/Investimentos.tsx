"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { InvestimentoPorAno, Investimentos as DadosInvestimentos } from "@/server/investimentos.ts";

/** Orientação pedida na US-2.6; também é o `aria-describedby` de cada ano. */
const DICA = "Toque em um ano para ver detalhes";

const TIPOS = [
  { valor: "anunciado", rotulo: "Anunciado" },
  { valor: "pago", rotulo: "Pago" },
] as const;

type Tipo = (typeof TIPOS)[number]["valor"];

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

const CELULA = "border-b border-white/15 py-1.5 pr-2 align-top text-left";

/** Até esta largura (em % da maior), o balão do celular cabe à direita do fim da barra. */
const BALAO_A_DIREITA_ATE = 50;

/** Valor, projetos e fonte de um ano: o mesmo conteúdo no painel (desktop) e no balão (celular). */
function DetalhesDoAno({ item }: { item: InvestimentoPorAno }) {
  return (
    <>
      <p className="text-[18px] font-semibold leading-snug">
        {item.ano} — {formatarReais(item.valorRegistradoBrl)}
      </p>
      <p className="mt-1 text-[16px] leading-snug text-papel">
        {contarProjetos(item.projetos)} com aporte registrado
      </p>
      <p className="mt-1 text-[15px] leading-snug text-papel">
        <span className="font-semibold text-white">Fonte:</span> {item.fontes.join("; ")}
      </p>
    </>
  );
}

/**
 * Financiamento no audiovisual pernambucano (US-2.6), no lugar dos placeholders "GRAFICOS".
 *
 * Só existe série de valores registrados por filme no edital: a base não tem valor pago, então
 * "Pago" declara a lacuna em vez de repetir (ou inventar) números. O tooltip e a tabela trazem o
 * valor em reais, o número de projetos e a fonte de cada ano.
 *
 * Do tablet para cima, os detalhes do ano escolhido ficam num painel abaixo da lista. No celular
 * (abaixo de 768 px), onde a lista é longa e o painel ficaria longe, eles aparecem num balão ao
 * lado do fim da barra tocada; tocar de novo no ano, tocar fora ou Esc fecham. O painel continua
 * no DOM (só visualmente oculto no celular) para os leitores de tela.
 */
export function Investimentos({ dados }: { dados?: DadosInvestimentos | null }) {
  const [tipo, setTipo] = useState<Tipo>("anunciado");
  const [ativo, setAtivo] = useState<number | null>(null);
  const raiz = useRef<HTMLElement>(null);
  /** O último ponteiro que apertou um ano foi toque/caneta (não mouse). */
  const porToque = useRef(false);
  const id = useId();
  const idDica = `${id}-dica`;
  const idGrafico = `${id}-grafico`;

  const anunciado = tipo === "anunciado";
  const anos = dados?.porAno ?? [];
  const selecionado: InvestimentoPorAno | null = anos.find((item) => item.ano === ativo) ?? null;
  const maior = Math.max(...anos.map((item) => item.valorRegistradoBrl), 1);
  const rotuloTipo = anunciado ? "anunciado" : "pago";

  // No toque, tocar fora do gráfico fecha o balão (o iOS nem sempre tira o foco ao tocar fora).
  useEffect(() => {
    if (ativo === null) return;
    const aoTocarFora = (evento: PointerEvent) => {
      if (evento.pointerType === "mouse") return;
      if (raiz.current && !raiz.current.contains(evento.target as Node)) setAtivo(null);
    };
    document.addEventListener("pointerdown", aoTocarFora);
    return () => document.removeEventListener("pointerdown", aoTocarFora);
  }, [ativo]);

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
      ref={raiz}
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
        role="group"
        aria-label="Tipo de valor"
        className="mt-5 flex overflow-hidden rounded-full border border-ouro/50"
      >
        {TIPOS.map(({ valor, rotulo }) => (
          <button
            key={valor}
            type="button"
            aria-pressed={tipo === valor}
            aria-controls={idGrafico}
            onClick={() => setTipo(valor)}
            className={`hotspot min-h-11 flex-1 px-3 py-2 text-[19px] font-semibold transition-colors ${
              tipo === valor ? "bg-ouro text-fundo" : "text-ouro hover:bg-ouro/15"
            }`}
          >
            {rotulo}
          </button>
        ))}
      </div>

      <p className="mt-4 min-h-[66px] text-[15px] leading-[1.35] text-papel">
        {anunciado
          ? "Anunciado: valor destinado a cada filme no edital, como está registrado na base. Não indica a data nem o ritmo do desembolso."
          : "Pago: quanto foi de fato desembolsado por ano. A base do projeto não tem esse registro — só o valor destinado a cada filme."}
      </p>

      <div
        id={idGrafico}
        role="group"
        aria-label={`Financiamento ${rotuloTipo} por ano`}
        className="mt-5"
      >
        {anunciado ? (
          <ul className="flex flex-col gap-[22px]">
            {anos.map((item) => {
              const largura = Math.max(Math.round((item.valorRegistradoBrl / maior) * 100), 2);
              const aDireita = largura <= BALAO_A_DIREITA_ATE;
              return (
                <li key={item.ano} className="relative">
                  <button
                    type="button"
                    aria-pressed={ativo === item.ano}
                    aria-describedby={idDica}
                    onPointerDown={(evento) => {
                      porToque.current = evento.pointerType !== "mouse";
                    }}
                    onPointerEnter={(evento) => {
                      if (evento.pointerType === "mouse") setAtivo(item.ano);
                    }}
                    onFocus={() => {
                      // Foco vindo de toque é tratado no clique (abre/fecha); aqui só o do teclado.
                      if (!porToque.current) setAtivo(item.ano);
                    }}
                    onClick={() => {
                      if (!porToque.current) {
                        setAtivo(item.ano);
                        return;
                      }
                      setAtivo((atual) => (atual === item.ano ? null : item.ano));
                    }}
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
                      <span className="block h-full bg-ouro" style={{ width: `${largura}%` }} />
                    </span>
                  </button>
                  {/* Balão do celular, centrado na altura da barra e ao lado do fim dela. */}
                  {selecionado?.ano === item.ano && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-[7px] z-30 hidden w-max translate-y-1/2 rounded-xl border border-ouro/60 bg-fundo px-4 py-3 text-left shadow-[0_8px_24px_rgba(0,0,0,0.6)] max-md:block"
                      style={
                        // Largura máxima: o espaço do lado em que abre, para não passar da borda.
                        aDireita
                          ? { left: `calc(${largura}% + 14px)`, maxWidth: `calc(${100 - largura}% - 14px)` }
                          : { right: `calc(${100 - largura}% + 14px)`, maxWidth: `calc(${largura}% - 14px)` }
                      }
                    >
                      <span
                        className={`absolute top-1/2 size-3 -translate-y-1/2 rotate-45 border-ouro/60 bg-fundo ${
                          aDireita ? "-left-1.5 border-b border-l" : "-right-1.5 border-r border-t"
                        }`}
                      />
                      <DetalhesDoAno item={selecionado} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          // Sem campo de valor pago na base: em vez de uma lista de "sem registro", a lacuna
          // vira uma frase só, e a comparação ano a ano fica na tabela.
          <div className="border-t-2 border-ouro/70 pt-4">
            <p className="text-[20px] font-semibold leading-snug">
              A base não registra valores pagos.
            </p>
            <p className="mt-2 text-[16px] leading-snug text-papel">
              O que existe é o valor destinado a cada filme no edital. Não há valor pago nem data
              de desembolso, então não há série por ano para desenhar.
            </p>
            <p className="mt-2 text-[16px] leading-snug text-papel">
              Registrado na base:{" "}
              <span className="font-semibold text-ouro">
                {formatarReais(dados.totalRegistradoBrl)}
              </span>{" "}
              em {dados.totalAportes} aportes ({dados.totalEditais} editais), de {anos[0].ano} a{" "}
              {anos[anos.length - 1].ano}. Veja a comparação na tabela abaixo.
            </p>
          </div>
        )}
      </div>

      {anunciado && (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="mt-6 min-h-[150px] border-t-2 border-ouro/70 pt-3 max-md:sr-only"
        >
          {selecionado ? (
            <DetalhesDoAno item={selecionado} />
          ) : (
            <p className="text-[16px] leading-snug text-papel">
              Passe o mouse, toque ou navegue pelo teclado para escolher um ano e ver o valor, os
              projetos e a fonte.
            </p>
          )}
        </div>
      )}

      {anunciado && (
        <p id={idDica} className="mt-3 text-[15px] italic leading-snug text-papel">
          {DICA}
        </p>
      )}

      {anunciado && (
        <p className="mt-4 text-[16px] leading-snug">
          Total registrado:{" "}
          <span className="font-semibold text-ouro">
            {formatarReais(dados.totalRegistradoBrl)}
          </span>{" "}
          em {dados.totalAportes} aportes ({dados.totalEditais} editais).
        </p>
      )}

      <details className="mt-4">
        <summary className="hotspot inline-block cursor-pointer text-[15px] font-semibold text-ouro underline decoration-ouro/60 underline-offset-4">
          Ver dados em tabela
        </summary>
        <div
          role="region"
          aria-label="Tabela de financiamento por ano"
          tabIndex={0}
          className="mt-3 max-h-[300px] overflow-y-auto"
        >
          <table className="w-full border-collapse text-[13px]">
            <caption className="sr-only">
              Financiamento por ano do edital: valor anunciado, valor pago, número de projetos e
              fonte.
            </caption>
            <thead>
              <tr className="text-papel">
                <th scope="col" className={CELULA}>
                  Ano
                </th>
                <th scope="col" className={CELULA}>
                  Anunciado
                </th>
                <th scope="col" className={CELULA}>
                  Pago
                </th>
                <th scope="col" className={CELULA}>
                  Projetos
                </th>
                <th scope="col" className={CELULA}>
                  Fonte
                </th>
              </tr>
            </thead>
            <tbody>
              {anos.map((item) => (
                <tr key={item.ano}>
                  <th scope="row" className={`${CELULA} font-semibold tabular-nums`}>
                    {item.ano}
                  </th>
                  <td className={`${CELULA} tabular-nums`}>
                    {formatarReais(item.valorRegistradoBrl)}
                  </td>
                  <td className={`${CELULA} tabular-nums`}>Não registrado</td>
                  <td className={`${CELULA} tabular-nums`}>{item.projetos}</td>
                  <td className={CELULA}>{item.fontes.join("; ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <p className="mt-4 text-[14px] leading-snug text-papel">
        Fonte: editais e aportes por filme da base do projeto. O ano é o do edital, não a data do
        pagamento.
      </p>
    </figure>
  );
}
