import { curta, diasEntre, haQuanto } from "./datas"
import { dataDe, dataPerto, paraFazer, proximoPasso, textoRitmo, textoTempo } from "./tarefas"
import type { Data, Energia, Tarefa, Tempo } from "./tipos"

export interface Filtro {
  energia: Energia
  tempo: Tempo
}

const NIVEL: Record<Energia, number> = { baixa: 1, media: 2, alta: 3 }

function cabe(t: Tarefa, f: Filtro) {
  if (NIVEL[t.energia ?? "media"] > NIVEL[f.energia]) return false
  // Com passos em aberto, sugere só o próximo: cabe em qualquer tempo.
  return proximoPasso(t) !== undefined || (t.tempo ?? 15) <= f.tempo
}

export const sugerir = (tarefas: Tarefa[], f: Filtro, hoje: Data) => paraFazer(tarefas, hoje).filter((t) => cabe(t, f))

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
