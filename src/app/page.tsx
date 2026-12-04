import { Suspense } from "react";
import { connection } from "next/server";
import { AnimacoesDoPoster } from "@/components/poster/AnimacoesDoPoster.tsx";
import { ControlesDeMovimento } from "@/components/poster/ControlesDeMovimento.tsx";
import { DesignPoster } from "@/components/poster/DesignPoster.tsx";
import { PosterViewport } from "@/components/poster/PosterViewport.tsx";
import { TrilhaDaLinhaDoTempo } from "@/components/poster/TrilhaDaLinhaDoTempo.tsx";
import {
  obterPremiosInternacionais,
  obterPodioPremios,
  obterRecorteGenero,
  obterRecorteOrigem,
  obterRecorteRaca,
} from "@/server/panorama.ts";
import { obterInvestimentos } from "@/server/investimentos.ts";
import { OnboardingProvider } from "@/components/onboarding/OnboardingProvider.tsx";
import { WelcomeTour, BotaoReabrirTour } from "@/components/onboarding/WelcomeTour.tsx";
import { ScrollHint } from "@/components/onboarding/ScrollHint.tsx";
import { Navigator } from "@/components/onboarding/Navigator.tsx";
import { CompletionSummary } from "@/components/onboarding/CompletionSummary.tsx";

/**
 * Home: o frame do Figma Make, com as animações do protótipo (ver globals.css).
 * Os recortes demográficos vêm do banco; ausências são mantidas sem estimativa.
 */
async function PosterComDados() {
  await connection();

  // Banco fora do ar não derruba a Home: os gráficos caem para o placeholder.
  const [genero, origem, raca, premios, podio, investimentos] = await Promise.all([
    obterRecorteGenero().catch(() => null),
    obterRecorteOrigem().catch(() => null),
    obterRecorteRaca().catch(() => null),
    obterPremiosInternacionais().catch(() => null),
    obterPodioPremios().catch(() => null),
    obterInvestimentos().catch((erro: unknown) => {
      console.error("Erro ao carregar investimentos:", erro);
      return null;
    }),
  ]);

  return (
    <PosterViewport>
      <DesignPoster
        genero={genero}
        origem={origem}
        raca={raca}
        premios={premios}
        podio={podio}
        investimentos={investimentos}
      />
      <AnimacoesDoPoster />
    </PosterViewport>
  );
}

export default function HomePage() {
  return (
    <main className="flex-1 bg-fundo">
      <OnboardingProvider>
        <ControlesDeMovimento />
        <Suspense
          fallback={
            <PosterViewport>
              <DesignPoster />
            </PosterViewport>
          }
        >
          <PosterComDados />
        </Suspense>
        <ScrollHint />
        <Navigator />
        <TrilhaDaLinhaDoTempo />
        <CompletionSummary />
        <WelcomeTour />
        <BotaoReabrirTour />
      </OnboardingProvider>
    </main>
  );
}
