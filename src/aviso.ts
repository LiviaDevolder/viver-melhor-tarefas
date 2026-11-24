export interface Aviso {
  texto: string
  desfazer?: () => void
}

/** Quanto tempo o aviso fica na tela (ms): o de ler o texto, e mais um pouco se dá para desfazer. */
export function duracaoAviso({ texto, desfazer }: Aviso) {
  const leitura = 3000 + texto.length * 80
  return Math.min(15_000, Math.max(5000, leitura + (desfazer ? 3000 : 0)))
}
