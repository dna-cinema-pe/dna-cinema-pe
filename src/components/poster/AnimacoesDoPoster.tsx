"use client";

import { useEffect } from "react";
import {
  abrirCortinas,
  atualizarArco,
  derrubarMoedas,
  derrubarPoster,
  iniciarVoo,
  obterAncora,
  obterBotaoRepetirAncora,
  obterBotaoRepetirMoedas,
  obterArco,
  obterAviao,
  obterBotaoReporPoster,
  obterCortinas,
  obterMoedas,
  obterPoster,
  pousarAncora,
  pousarPoster,
  mostrarBotaoMoedas,
  repetirQuedaAncora,
  repetirQuedaMoedas,
  reporPoster,
  SELETOR_LOOPS,
  soltarAncora,
  VARREDURA_ANTES_DE_ABRIR_MS,
} from "./animacoes.ts";

/**
 * Liga os gatilhos das animações do poster, que é renderizado no servidor:
 * - o avião voa uma vez quando 30% dele aparece na tela;
 * - o arco de guarda-chuva de frevo do Ciclo do Recife abre e fecha acompanhando a rolagem;
 * - o holofote do Super-8 varre as cortinas fechadas, com o título ao centro; quando o palco chega
 *   à faixa central da tela, ele varre por mais alguns segundos, título e holofote somem juntos e as
 *   cortinas abrem uma vez, revelando a foto;
 * - o pôster cai ao receber o ponteiro, mouse ou toque (ou Enter/Espaço no foco), fica caído e,
 *   ao pousar, mostra "↺ Pendurar de novo", que o repõe;
 * - a âncora da Consolidação e as moedas do Financiamento caem uma vez, quando chegam na tela; ao
 *   assentar, a âncora mostra "↺ Soltar de novo" e, com as cinco moedas pousadas, aparece
 *   "↺ Derrubar de novo"; os dois repetem a queda;
 * - os loops (nuvens, cruz, pássaro, bandeirinhas, caranguejos, fogos, estrelas da Consolidação)
 *   pausam quando saem da tela.
 * Não renderiza nada.
 */
export function AnimacoesDoPoster() {
  useEffect(() => {
    const limpezas: Array<() => void> = [];

    const aviao = obterAviao();
    if (aviao) {
      const observador = new IntersectionObserver(
        ([entrada]) => {
          if (entrada.isIntersecting) {
            iniciarVoo();
            observador.disconnect();
          }
        },
        { threshold: 0.3 },
      );
      observador.observe(aviao);
      limpezas.push(() => observador.disconnect());
    }

    const arco = obterArco();
    if (arco) {
      // Um cálculo por quadro, no máximo, mesmo com muitos eventos de rolagem.
      let quadro = 0;
      const agendar = () => {
        if (quadro) return;
        quadro = requestAnimationFrame(() => {
          quadro = 0;
          atualizarArco(arco);
        });
      };
      atualizarArco(arco);
      window.addEventListener("scroll", agendar, { passive: true });
      window.addEventListener("resize", agendar);
      limpezas.push(() => {
        cancelAnimationFrame(quadro);
        window.removeEventListener("scroll", agendar);
        window.removeEventListener("resize", agendar);
      });
    }

    // Âncora e moedas: caem uma vez, quando 40% de uma delas aparece na tela.
    const quedas: Array<[HTMLElement[], () => void]> = [
      [[obterAncora()].filter((el): el is HTMLElement => el !== null), soltarAncora],
      [obterMoedas(), derrubarMoedas],
    ];
    for (const [alvos, cair] of quedas) {
      if (alvos.length === 0) continue;
      const observador = new IntersectionObserver(
        (entradas) => {
          if (!entradas.some((entrada) => entrada.isIntersecting)) return;
          cair();
          observador.disconnect();
        },
        { threshold: 0.4 },
      );
      for (const alvo of alvos) observador.observe(alvo);
      limpezas.push(() => observador.disconnect());
    }

    const ancora = obterAncora();
    const botaoAncora = obterBotaoRepetirAncora();
    if (ancora && botaoAncora) {
      // O botão some durante a queda; quando a âncora assenta de novo, o foco volta para ele.
      let devolverFoco = false;
      const aoPousar = () => {
        pousarAncora();
        if (devolverFoco) botaoAncora.focus({ preventScroll: true });
        devolverFoco = false;
      };
      const aoRepetir = () => {
        devolverFoco = true;
        repetirQuedaAncora();
      };
      ancora.addEventListener("animationend", aoPousar);
      botaoAncora.addEventListener("click", aoRepetir);
      limpezas.push(() => {
        ancora.removeEventListener("animationend", aoPousar);
        botaoAncora.removeEventListener("click", aoRepetir);
      });
    }

    const moedas = obterMoedas();
    const botaoMoedas = obterBotaoRepetirMoedas();
    if (moedas.length > 0 && botaoMoedas) {
      // Cada moeda tem um atraso diferente: o botão só aparece quando a última pousa. Ele some
      // durante a nova queda e, ao voltar, recebe o foco de novo se foi usado.
      let pousadas = 0;
      let devolverFoco = false;
      const aoPousar = () => {
        pousadas += 1;
        if (pousadas < moedas.length) return;
        mostrarBotaoMoedas(true);
        if (devolverFoco) botaoMoedas.focus({ preventScroll: true });
        devolverFoco = false;
      };
      const aoRepetir = () => {
        pousadas = 0;
        devolverFoco = true;
        mostrarBotaoMoedas(false);
        repetirQuedaMoedas();
      };
      for (const moeda of moedas) moeda.addEventListener("animationend", aoPousar);
      botaoMoedas.addEventListener("click", aoRepetir);
      limpezas.push(() => {
        for (const moeda of moedas) moeda.removeEventListener("animationend", aoPousar);
        botaoMoedas.removeEventListener("click", aoRepetir);
      });
    }

    const cortinas = obterCortinas();
    if (cortinas) {
      const observador = new IntersectionObserver(
        ([entrada]) => {
          if (entrada.isIntersecting) {
            const espera = window.setTimeout(abrirCortinas, VARREDURA_ANTES_DE_ABRIR_MS);
            limpezas.push(() => window.clearTimeout(espera));
            observador.disconnect();
          }
        },
        // Faixa central da janela, e não uma fração do palco: o palco (959 px na escala cheia)
        // pode ser mais alto que a tela, e aí nunca ficaria 60% visível.
        { rootMargin: "-35% 0px -35% 0px" },
      );
      observador.observe(cortinas);
      limpezas.push(() => observador.disconnect());
    }

    const poster = obterPoster();
    if (poster) {
      const aoTeclar = (evento: KeyboardEvent) => {
        if (evento.key !== "Enter" && evento.key !== " ") return;
        evento.preventDefault();
        derrubarPoster();
      };
      // `click` cobre navegadores de toque que não disparam `pointerenter` no toque.
      poster.addEventListener("pointerenter", derrubarPoster);
      poster.addEventListener("click", derrubarPoster);
      poster.addEventListener("keydown", aoTeclar);
      poster.addEventListener("animationend", pousarPoster);
      limpezas.push(() => {
        poster.removeEventListener("pointerenter", derrubarPoster);
        poster.removeEventListener("click", derrubarPoster);
        poster.removeEventListener("keydown", aoTeclar);
        poster.removeEventListener("animationend", pousarPoster);
      });

      const botaoRepor = obterBotaoReporPoster();
      if (botaoRepor) {
        // O botão some ao repor; o foco volta para o pôster em vez de cair no <body>.
        const aoRepor = () => {
          reporPoster();
          poster.focus({ preventScroll: true });
        };
        botaoRepor.addEventListener("click", aoRepor);
        limpezas.push(() => botaoRepor.removeEventListener("click", aoRepor));
      }
    }

    // Os loops se movem horizontalmente (a nuvem vermelha anda 2400 px), então observar o próprio
    // elemento o pausaria ao sair de cena e ele nunca voltaria. Cada loop é observado por um
    // marcador parado, com a mesma caixa, que fica ao lado dele.
    const marcadores = new Map<Element, HTMLElement>();
    const observadorLoops = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          marcadores
            .get(entrada.target)
            ?.classList.toggle("loop-pausado", !entrada.isIntersecting);
        }
      },
      { rootMargin: "200px 0px" },
    );
    for (const loop of document.querySelectorAll<HTMLElement>(SELETOR_LOOPS)) {
      const marcador = document.createElement("div");
      marcador.setAttribute("aria-hidden", "true");
      marcador.style.visibility = "hidden";
      marcador.style.pointerEvents = "none";
      marcador.className = loop.className
        .split(/\s+/)
        .filter((classe) => !/^(cloud-float|red-cloud-loop|gold-cloud-loop|cross-sway|bird-flap|wind-sway|super8-holofote|caranguejo|fogo-artificio|estrela-brilho)/.test(classe))
        .filter((classe) => classe !== "block")
        .join(" ");
      loop.parentElement?.insertBefore(marcador, loop);
      marcadores.set(marcador, loop);
      observadorLoops.observe(marcador);
    }
    limpezas.push(() => {
      observadorLoops.disconnect();
      for (const marcador of marcadores.keys()) marcador.remove();
    });

    return () => limpezas.forEach((limpar) => limpar());
  }, []);

  return null;
}
