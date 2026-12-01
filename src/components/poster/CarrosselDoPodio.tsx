"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import type { FilmeDoPodio } from "./DegrausDoPodio.tsx";
import { useAnimacoesDesligadas } from "./useAnimacoesDesligadas.ts";

/** Tempo que cada filme fica em destaque, e duração do deslize até o próximo. */
const INTERVALO_MS = 3000;
const DESLIZE_MS = 1200;
/** Cartões desenhados de cada lado do destaque (os das pontas ficam sob o esmaecido da máscara). */
const ALCANCE = 4;
const PLACEHOLDERS = 4;

/**
 * Carrossel do degrau do pódio ativo (mouseover, foco ou toque; DegrausDoPodio mostra um de cada vez): os filmes daquele nível passam devagar numa faixa pequena sobre
 * o degrau. O filme que chega ao centro cresce e sobe, encaixando-se acima da faixa por alguns
 * segundos; depois volta ao tamanho normal, segue o carrossel e o próximo toma o lugar dele.
 *
 * `t` só aumenta; o cartão da posição `o` é o filme `(t + o) mod n`, com chave `t + o`, então ao
 * avançar cada cartão desliza uma posição (transição de transform) e o laço não dá salto.
 * Tamanhos usam `--u` (1 no frame cheio, 0,7 no desktop, como o resto do pódio).
 *
 * Decorativo (`aria-hidden`): os mesmos filmes aparecem na fileira acessível de DegrausDoPodio.
 * Com animações desligadas (US-3.3) não avança: fica o primeiro filme em destaque.
 */
export function CarrosselDoPodio({
  filmes,
  className,
}: {
  filmes: FilmeDoPodio[];
  className: string;
}) {
  const lista: Array<FilmeDoPodio | null> =
    filmes.length > 0 ? filmes : Array.from({ length: PLACEHOLDERS }, () => null);
  const total = lista.length;
  const desligadas = useAnimacoesDesligadas();
  const [t, setT] = useState(0);

  useEffect(() => {
    if (desligadas || total < 2) return;
    const id = window.setInterval(() => setT((atual) => atual + 1), INTERVALO_MS);
    return () => window.clearInterval(id);
  }, [desligadas, total]);

  const posicoes = Array.from({ length: ALCANCE * 2 + 1 }, (_, i) => i - ALCANCE);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute overflow-hidden [--u:1] xl:[--u:0.7] [mask-image:linear-gradient(to_right,transparent,#000_18%,#000_82%,transparent)] ${className}`}
    >
      {posicoes.map((o) => {
        const indice = (((t + o) % total) + total) % total;
        const filme = lista[indice];
        const destaque = o === 0;
        return (
          <div
            key={t + o}
            className="absolute bottom-[calc(16px*var(--u))] left-1/2 h-[calc(135px*var(--u))] w-[calc(90px*var(--u))] origin-bottom bg-[#8c8888] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] will-change-transform"
            style={{
              // Centraliza o cartão (-50%), afasta por posição e, no destaque, sobe e cresce.
              transform: `translate3d(calc(-50% + ${o} * 110px * var(--u)), ${
                destaque ? "calc(-60px * var(--u))" : "0px"
              }, 0) scale(${destaque ? 1.9 : 1})`,
              transition: `transform ${DESLIZE_MS}ms ease-in-out`,
              zIndex: destaque ? 1 : 0,
            }}
          >
            {filme?.poster && (
              <img
                src={filme.poster}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-full object-cover"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
