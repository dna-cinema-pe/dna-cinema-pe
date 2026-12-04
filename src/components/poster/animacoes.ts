/** Classes e seletores das animações do poster (definidas em globals.css). */
const CLASSE_POSTER = "falling-poster";
const CLASSE_POSTER_CAIDO = "falling-poster--fallen";
const CLASSE_POSTER_POUSADO = "falling-poster--pousado";
const CLASSE_BOTAO_REPOR = "falling-poster__repor";
const CLASSE_CORTINAS = "super8-cortinas";
const CLASSE_CORTINAS_ABERTAS = "super8-cortinas--abertas";
const CLASSE_TITULO_SUPER8 = "super8-titulo";
const CLASSE_TITULO_SUPER8_OCULTO = "super8-titulo--oculto";
const CLASSE_HOLOFOTE = "super8-holofote";
const CLASSE_HOLOFOTE_APAGADO = "super8-holofote--apagado";

/** Quanto tempo o holofote varre as cortinas fechadas antes de elas abrirem. */
export const VARREDURA_ANTES_DE_ABRIR_MS = 3000;
const CLASSE_ARCO = "arco-frevo";
const CLASSE_ANCORA = "ancora-queda";
const CLASSE_ANCORA_CAIU = "ancora-queda--caiu";
const CLASSE_ANCORA_POUSOU = "ancora-queda--pousou";
const CLASSE_BOTAO_ANCORA = "ancora-queda__repetir";
const CLASSE_MOEDA = "moeda-queda";
const CLASSE_MOEDA_CAIU = "moeda-queda--caiu";
const CLASSE_BOTAO_MOEDAS = "moedas-repetir";
const CLASSE_BOTAO_MOEDAS_VISIVEL = "moedas-repetir--visivel";
const CLASSE_AVIAO = "plane-flight";
const CLASSE_AVIAO_ATIVO = "plane-flight--active";

/** Elementos com animação em loop; pausam fora da tela. */
export const SELETOR_LOOPS =
  ".cloud-float, .red-cloud-loop, .gold-cloud-loop, .sun-spin, .cross-sway, .bird-flap, .wind-sway, .super8-holofote, .caranguejo, .fogo-artificio, .estrela-brilho";

export function obterPoster(): HTMLElement | null {
  return document.querySelector<HTMLElement>(`.${CLASSE_POSTER}`);
}

export function obterBotaoReporPoster(): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>(`.${CLASSE_BOTAO_REPOR}`);
}

export function obterArco(): HTMLElement | null {
  return document.querySelector<HTMLElement>(`.${CLASSE_ARCO}`);
}

/**
 * Abre o arco de guarda-chuva de frevo conforme a rolagem: fechado quando o topo dele entra pela
 * base da janela, aberto por inteiro quando o topo chega a 35% da altura. Volta a fechar se a
 * pessoa rolar para cima. O ângulo vai para `--abertura-arco`, usado pela máscara em globals.css.
 */
export function atualizarArco(arco: HTMLElement) {
  const inicio = window.innerHeight;
  const fim = window.innerHeight * 0.35;
  const progresso = (inicio - arco.getBoundingClientRect().top) / (inicio - fim);
  const angulo = Math.min(1, Math.max(0, progresso)) * 95;
  arco.style.setProperty("--abertura-arco", `${angulo.toFixed(1)}deg`);
}

export function obterAviao(): HTMLElement | null {
  return document.querySelector<HTMLElement>(`.${CLASSE_AVIAO}`);
}

export function derrubarPoster() {
  obterPoster()?.classList.add(CLASSE_POSTER_CAIDO);
}

/** Fim da queda: revela "↺ Pendurar de novo". Chamado no `animationend` do corpo do pôster. */
export function pousarPoster() {
  const poster = obterPoster();
  if (poster?.classList.contains(CLASSE_POSTER_CAIDO)) poster.classList.add(CLASSE_POSTER_POUSADO);
}

/** Volta o pôster ao pendurado, para a pessoa poder derrubá-lo de novo. */
export function reporPoster() {
  obterPoster()?.classList.remove(CLASSE_POSTER_CAIDO, CLASSE_POSTER_POUSADO);
}

export function obterCortinas(): HTMLElement | null {
  return document.querySelector<HTMLElement>(`.${CLASSE_CORTINAS}`);
}

/**
 * Fim da cena do Super-8: título e holofote somem juntos e as cortinas abrem, revelando a foto.
 * As três classes entram ao mesmo tempo; a espera das cortinas (`--sumir-titulo`) está em globals.css.
 */
export function abrirCortinas() {
  document.querySelector(`.${CLASSE_TITULO_SUPER8}`)?.classList.add(CLASSE_TITULO_SUPER8_OCULTO);
  document.querySelector(`.${CLASSE_HOLOFOTE}`)?.classList.add(CLASSE_HOLOFOTE_APAGADO);
  obterCortinas()?.classList.add(CLASSE_CORTINAS_ABERTAS);
}

export function obterAncora(): HTMLElement | null {
  return document.querySelector<HTMLElement>(`.${CLASSE_ANCORA}`);
}

/** Âncora da Consolidação: afunda, bate no fundo do mar e quica. */
export function soltarAncora() {
  obterAncora()?.classList.add(CLASSE_ANCORA_CAIU);
}

export function obterBotaoRepetirAncora(): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>(`.${CLASSE_BOTAO_ANCORA}`);
}

/** Fim da queda: revela "↺ Soltar de novo". Chamado no `animationend` da âncora. */
export function pousarAncora() {
  const ancora = obterAncora();
  if (ancora?.classList.contains(CLASSE_ANCORA_CAIU)) ancora.classList.add(CLASSE_ANCORA_POUSOU);
}

/** Repete a queda do início: tira as classes, força o reflow e solta de novo. */
export function repetirQuedaAncora() {
  const ancora = obterAncora();
  if (!ancora) return;
  ancora.classList.remove(CLASSE_ANCORA_CAIU, CLASSE_ANCORA_POUSOU);
  void ancora.offsetWidth;
  ancora.classList.add(CLASSE_ANCORA_CAIU);
}

export function obterMoedas(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(`.${CLASSE_MOEDA}`)];
}

/** Moedas do Financiamento: caem juntas, uma depois da outra (atraso de cada uma no CSS). */
export function derrubarMoedas() {
  for (const moeda of obterMoedas()) moeda.classList.add(CLASSE_MOEDA_CAIU);
}

export function obterBotaoRepetirMoedas(): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>(`.${CLASSE_BOTAO_MOEDAS}`);
}

/** Mostra ou esconde "↺ Derrubar de novo" (só aparece com as cinco moedas pousadas). */
export function mostrarBotaoMoedas(visivel: boolean) {
  obterBotaoRepetirMoedas()?.classList.toggle(CLASSE_BOTAO_MOEDAS_VISIVEL, visivel);
}

/** Repete a queda do início: tira a classe de todas, força o reflow e derruba de novo. */
export function repetirQuedaMoedas() {
  const moedas = obterMoedas();
  for (const moeda of moedas) moeda.classList.remove(CLASSE_MOEDA_CAIU);
  void moedas[0]?.offsetWidth;
  derrubarMoedas();
}

export function iniciarVoo() {
  obterAviao()?.classList.add(CLASSE_AVIAO_ATIVO);
}

/** Reinicia o voo do início: tira a classe, força o reflow e recoloca. */
export function repetirVoo() {
  const aviao = obterAviao();
  if (!aviao) return;
  aviao.classList.remove(CLASSE_AVIAO_ATIVO);
  void aviao.offsetWidth;
  aviao.classList.add(CLASSE_AVIAO_ATIVO);
}
