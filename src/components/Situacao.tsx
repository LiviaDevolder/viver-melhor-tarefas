import { Etiqueta } from "viver-melhor-ui"
import { textoSituacao } from "../tarefas"

/** Quantas tarefas a área tem para fazer agora. */
export function Situacao({ fazer, total }: { fazer: number; total: number }) {
  const texto = textoSituacao(fazer, total)
  return <Etiqueta tom={fazer ? "acao" : total ? "feito" : "cinza"}>{texto}</Etiqueta>
}
