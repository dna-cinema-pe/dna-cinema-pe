import conteudo from "../content.json";
import {
  DegrausDoPodio,
  type DegrauDoPodio,
} from "../DegrausDoPodio.tsx";
import type { PodioPremios } from "@/server/panorama.ts";

const { dica, degraus: degrausBase } = conteudo.podio as {
  dica: string;
  degraus: DegrauDoPodio[];
};

/**
 * Rótulo sob cada degrau, na mesma ordem de `degraus` (1º, 2º e 3º). No celular (US-4.1) fica com
 * 10 px reais, centralizado na largura do degrau e quebrando linha; o PosterViewport mede os três
 * (`data-podio-rotulo`) para descer a fileira de filmes abaixo deles.
 */
const ROTULO_CELULAR =
  "max-md:whitespace-normal max-md:text-center max-md:text-[length:calc(10px*var(--inv,1))]";
const ROTULOS = [
  { nodeId: "163:262", className: `[word-break:break-word] absolute font-corpo font-semibold leading-[0] left-[calc(40%+81px)] not-italic text-[24px] text-white top-[calc(69%+133.72px)] whitespace-nowrap max-md:left-[807px] max-md:w-[352px] ${ROTULO_CELULAR} xl:left-[882.3px] xl:top-[17617.9px]` },
  { nodeId: "163:263", className: `[word-break:break-word] absolute font-corpo font-semibold leading-[0] left-[337px] not-italic text-[24px] text-white top-[calc(69%+123.72px)] w-[265px] max-md:left-[293px] max-md:w-[358px] ${ROTULO_CELULAR} xl:left-[523.9px] xl:top-[17610.9px]` },
  { nodeId: "163:268", className: `[word-break:break-word] absolute font-corpo font-semibold leading-[0] left-[calc(60%+199px)] not-italic text-[24px] text-white top-[calc(69%+113.72px)] whitespace-nowrap max-md:left-[1351px] max-md:w-[281px] ${ROTULO_CELULAR} xl:left-[1233.7px] xl:top-[17603.9px]` },
] as const;

/**
 * Pódio de prêmios (US-2.8): três degraus por nível de reconhecimento. Passar o mouse, tocar ou
 * focar um degrau mostra a fileira de filmes daquele nível (DegrausDoPodio).
 *
 * Desktop (US-4.1): a partir de 1280 px, o pódio fica com 70% do tamanho do Figma em relação ao
 * topo central dele (x = 960, y = 17018; classes `xl:`), para a fileira de filmes aparecer na
 * mesma tela ao passar o mouse num degrau. As áreas de hover acompanham (DegrausDoPodio).
 *
 * Responsivo (US-4.1): `poster-nivel-reconhecimento` na seção define `--deslocar` para todos os
 * elementos do pódio (a variável é herdada através do `contents`): eles descem com o pôster até o
 * espaço do Reconhecimento Internacional, mas não o espaço aberto depois da fileira de filmes
 * (`--espaco-podio`), que fica abaixo deles.
 */
export function Podio({ colocacoes }: { colocacoes?: PodioPremios | null }) {
  const degraus = degrausBase.map((degrau) => ({
    ...degrau,
    filmes:
      colocacoes?.find((colocacao) => colocacao.posicao === degrau.posicao)?.filmes ??
      degrau.filmes,
  }));

  return (
    <section aria-label="Pódio de prêmios" className="contents poster-nivel-reconhecimento">
      {/*
        Dica fixa no lugar da nota "*ao passar o mouse os filmes se mostram em fileira" do Figma.
        Tamanho do Figma (24 px do frame), exceto no celular, onde fica com 7 px reais e sobe
        24 px reais para se afastar do pódio. No desktop acompanha o pódio reduzido e fica um
        pouco mais acima (y = 16990), longe do pôster do 3º lugar.
      */}
      <p
        className="[word-break:break-word] absolute font-corpo font-semibold leading-[normal] left-[calc(60%+78px)] text-[24px] max-md:text-[length:calc(7px*var(--inv,1))] text-ouro top-[calc(66%+119.08px)] max-md:top-[calc(66%+119.08px-24px*var(--inv,1))] w-[423px] xl:left-[1149px] xl:top-[16990px]"
        data-node-id="200:17"
      >
        {dica}
      </p>

      {/* Degraus, números e pôsteres do Figma: só visuais, a interação fica nos botões. */}
      <div aria-hidden="true" className="contents pointer-events-none">
        <div
          className="absolute bg-[#d9d9d9] h-[167px] left-[299px] top-[calc(68%+170.84px)] w-[352px] xl:left-[497.3px] xl:top-[17463.9px] xl:w-[246.4px] xl:h-[116.9px]"
          data-node-id="163:254"
        />
        <div
          className="absolute bg-[#d9d9d9] h-[317px] left-[calc(40%+39px)] top-[calc(68%+18.84px)] w-[352px] xl:left-[852.9px] xl:top-[17357.5px] xl:w-[246.4px] xl:h-[221.9px]"
          data-node-id="196:13"
        />
        <p
          className="[word-break:break-word] absolute font-corpo font-semibold leading-[normal] left-[calc(40%+172px)] not-italic text-[120px] text-black top-[calc(68%+87.84px)] whitespace-nowrap xl:left-[946.0px] xl:top-[17405.8px] xl:text-[84px]"
          data-node-id="196:15"
        >
          1º
        </p>
        <p
          className="[word-break:break-word] absolute font-corpo font-semibold leading-[normal] left-[calc(20%+42px)] not-italic text-[120px] text-black top-[calc(68%+155.84px)] whitespace-nowrap xl:left-[586.2px] xl:top-[17453.4px] xl:text-[84px]"
          data-node-id="196:16"
        >
          2º
        </p>
        <div
          className="absolute bg-[#d9d9d9] h-[110px] left-[calc(60%+199px)] top-[calc(68%+227.84px)] w-[281px] xl:left-[1233.7px] xl:top-[17503.8px] xl:w-[196.7px] xl:h-[77.0px]"
          data-node-id="163:255"
        />
        <p
          className="[word-break:break-word] absolute font-corpo font-semibold leading-[normal] left-[calc(60%+282px)] not-italic text-[120px] text-black top-[calc(68%+190.84px)] whitespace-nowrap xl:left-[1291.8px] xl:top-[17477.9px] xl:text-[84px]"
          data-node-id="196:17"
        >
          3º
        </p>
      </div>

      {degraus.map((degrau, i) => (
        <div
          key={ROTULOS[i].nodeId}
          className={ROTULOS[i].className}
          data-node-id={ROTULOS[i].nodeId}
          data-podio-rotulo
        >
          <p className="leading-[normal] mb-0">{degrau.posicao}º lugar</p>
          <p className="leading-[normal]">{degrau.rotulo}</p>
        </div>
      ))}

      <DegrausDoPodio degraus={degraus} />
    </section>
  );
}
