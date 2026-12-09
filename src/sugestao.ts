import { curta, diasEntre, haQuanto } from "./datas"
import { maiorTempo, nivel } from "./parametros"
import { dataDe, dataPerto, paraFazer, proximoPasso, textoRitmo, textoTempo } from "./tarefas"
import type { Data, Energia, Parametros, Tarefa, Tempo } from "./tipos"

export interface Filtro {
  energia: Energia
  tempo: Tempo
}

/** A energia e o tempo que a tarefa conta na sugestão. `null`: está de fora. */
function valores(t: Tarefa, p: Parametros) {
  const propria = nivel(p, t.energia)
  const energia = propria >= 0 ? propria : p.energiaPadrao === null ? null : nivel(p, p.energiaPadrao)
  const tempo = t.tempo ?? p.tempoPadrao
  return { energia, tempo }
}

/** O que falta preencher numa tarefa que ficou de fora das sugestões. */
export function falta(t: Tarefa, p: Parametros): "energia" | "tempo" | "energia e tempo" | undefined {
  const { energia, tempo } = valores(t, p)
  if (energia === null && tempo === null) return "energia e tempo"
  if (energia === null) return "energia"
  if (tempo === null) return "tempo"
}

function cabe(t: Tarefa, f: Filtro, p: Parametros) {
  const { energia, tempo } = valores(t, p)
  if (energia === null || tempo === null || energia > nivel(p, f.energia)) return false
  // Com passos em aberto, sugere só o próximo: cabe em qualquer tempo. O maior tempo quer dizer "ou mais".
  return proximoPasso(t) !== undefined || f.tempo >= maiorTempo(p) || tempo <= f.tempo
}

export const sugerir = (tarefas: Tarefa[], f: Filtro, p: Parametros, hoje: Data) => paraFazer(tarefas, hoje).filter((t) => cabe(t, f, p))

/** Tarefas para fazer que não aparecem em nenhuma sugestão, porque falta energia ou tempo e a pessoa escolheu deixar de fora. */
export const deFora = (tarefas: Tarefa[], p: Parametros, hoje: Data) => paraFazer(tarefas, hoje).filter((t) => falta(t, p))

/** Por que esta tarefa foi sugerida. */
export function motivo(t: Tarefa, hoje: Data): string {
  const data = dataDe(t, hoje)
  if (data && dataPerto(t, hoje)) {
    const n = diasEntre(hoje, data)
    if (n < 0) return `A data era ${curta(data, hoje)}.`
    if (n === 0) return "É para hoje."
    return n === 1 ? "É para amanhã." : `É para ${curta(data, hoje)}, em ${n} dias.`
  }
  if (t.repeticao.tipo === "ritmo") {
    const ritmo = textoRitmo(t.repeticao.aCadaDias)
    return t.ultimaVez ? `O ritmo é ${ritmo}, e foi feita ${haQuanto(t.ultimaVez, hoje)}.` : `O ritmo é ${ritmo}, e ainda não tem registro.`
  }
  if (data) return `Tem data: ${textoTempo(t, hoje)}.`
  const n = diasEntre(t.criadaEm, hoje)
  return n <= 1 ? `Está na lista desde ${haQuanto(t.criadaEm, hoje)}.` : `Está na lista há ${n} dias.`
}
