import { type Energia, type NivelEnergia, PARAMETROS_INICIAIS, type Parametros, type Tarefa, type Tempo } from "./tipos"

export const LIMITES = { energias: [2, 5], tempos: [2, 6] } as const
const MINUTOS_MAX = 600

/** Lê o que veio do banco; campos que faltam ou estragados voltam ao padrão. */
export function lerParametros(dados: Partial<Parametros> | undefined): Parametros {
  const p = { ...PARAMETROS_INICIAIS, ...dados }
  if (!Array.isArray(p.energias) || p.energias.length < 2) p.energias = PARAMETROS_INICIAIS.energias
  if (!Array.isArray(p.tempos) || p.tempos.length < 2) p.tempos = PARAMETROS_INICIAIS.tempos
  // Um padrão que não existe mais (mudado em outro aparelho) vira "deixar de fora" só se era isso; senão, o mais perto.
  if (p.energiaPadrao !== null && !p.energias.some((e) => e.id === p.energiaPadrao)) p.energiaPadrao = p.energias[Math.floor((p.energias.length - 1) / 2)].id
  if (p.tempoPadrao !== null && !p.tempos.includes(p.tempoPadrao)) p.tempoPadrao = tempoAcima(p.tempos, p.tempoPadrao)
  return p
}

export const maiorTempo = (p: Parametros) => p.tempos[p.tempos.length - 1]

export const textoTempo = (p: Parametros, min: Tempo) => (min === maiorTempo(p) ? `${min} min ou mais` : `${min} min`)

export const nomeEnergia = (p: Parametros, id: Energia) => p.energias.find((e) => e.id === id)?.nome ?? ""

export const opcoesEnergia = (p: Parametros) => p.energias.map((e) => ({ valor: e.id, rotulo: e.nome }))
export const opcoesTempo = (p: Parametros) => p.tempos.map((t) => ({ valor: t, rotulo: textoTempo(p, t) }))

/** Linha curta para os Ajustes: "Baixa, Média, Alta · 5, 15, 30, 60 min". */
export const resumo = (p: Parametros) => `${p.energias.map((e) => e.nome).join(", ")} · ${p.tempos.join(", ")} min`

/** O primeiro tempo da lista que é maior ou igual; se nenhum, o maior. */
const tempoAcima = (tempos: Tempo[], min: Tempo) => tempos.find((t) => t >= min) ?? tempos[tempos.length - 1]

/** Posição da energia (0 = a menor). -1 se a tarefa não tem, ou tem uma que não existe mais. */
export const nivel = (p: Parametros, id: Energia | null) => (id === null ? -1 : p.energias.findIndex((e) => e.id === id))

// Mudanças. Cada uma devolve os parâmetros novos e, quando tira uma opção, para onde vão as tarefas.

export type Troca = { energia?: Record<Energia, Energia>; tempo?: Record<Tempo, Tempo> }
export type Mudanca = { parametros: Parametros; troca?: Troca }

export function erroEnergia(p: Parametros, nome: string, exceto?: Energia): string | undefined {
  if (p.energias.some((e) => e.id !== exceto && e.nome.toLocaleLowerCase() === nome.trim().toLocaleLowerCase())) return `Já tem ${nome.trim()}.`
}

export function adicionarEnergia(p: Parametros, nome: string, id: string): Parametros {
  return { ...p, energias: [...p.energias, { id, nome: nome.trim() }] }
}

export function renomearEnergia(p: Parametros, id: Energia, nome: string): Parametros {
  return { ...p, energias: p.energias.map((e) => (e.id === id ? { ...e, nome: nome.trim() } : e)) }
}

export function moverEnergia(p: Parametros, i: number, para: number): Parametros {
  const energias = [...p.energias]
  ;[energias[i], energias[para]] = [energias[para], energias[i]]
  return { ...p, energias }
}

/** As tarefas vão para o nível de cima, para não aparecerem quando a energia está baixa; se era o maior, para o de baixo. */
export function destinoEnergia(p: Parametros, id: Energia): NivelEnergia {
  const i = nivel(p, id)
  return p.energias[i + 1] ?? p.energias[i - 1]
}

export function tirarEnergia(p: Parametros, id: Energia): Mudanca {
  const destino = destinoEnergia(p, id).id
  return {
    parametros: {
      ...p,
      energias: p.energias.filter((e) => e.id !== id),
      energiaPadrao: p.energiaPadrao === id ? destino : p.energiaPadrao,
    },
    troca: { energia: { [id]: destino } },
  }
}

/** Minutos digitados: um número inteiro, de 1 a 600. */
export function lerMinutos(texto: string): number | undefined {
  const n = Number(texto)
  if (Number.isInteger(n) && n >= 1 && n <= MINUTOS_MAX) return n
}

export function erroTempo(p: Parametros, texto: string): string | undefined {
  const n = lerMinutos(texto)
  if (n === undefined) return `Use um número inteiro de minutos, de 1 a ${MINUTOS_MAX}.`
  if (p.tempos.includes(n)) return `Já tem ${n} min.`
}

export function adicionarTempo(p: Parametros, min: Tempo): Parametros {
  return { ...p, tempos: [...p.tempos, min].sort((a, b) => a - b) }
}

/** As tarefas vão para o tempo de cima, para não aparecerem quando o tempo é curto; se era o maior, para o novo maior. */
export function destinoTempo(p: Parametros, min: Tempo): Tempo {
  const resto = p.tempos.filter((t) => t !== min)
  return tempoAcima(resto, min)
}

export function tirarTempo(p: Parametros, min: Tempo): Mudanca {
  const destino = destinoTempo(p, min)
  return {
    parametros: { ...p, tempos: p.tempos.filter((t) => t !== min), tempoPadrao: p.tempoPadrao === min ? destino : p.tempoPadrao },
    troca: { tempo: { [min]: destino } },
  }
}

/** Volta às opções de fábrica. Níveis criados vão para o de mesma altura; tempos, para o de cima. */
export function voltarAoPadrao(p: Parametros): Mudanca {
  const novo = PARAMETROS_INICIAIS
  const energia: Record<Energia, Energia> = {}
  p.energias.forEach((e, i) => {
    const alvo = novo.energias[Math.round((i * (novo.energias.length - 1)) / (p.energias.length - 1))].id
    if (alvo !== e.id) energia[e.id] = alvo
  })
  const tempo: Record<Tempo, Tempo> = {}
  for (const t of p.tempos) if (!novo.tempos.includes(t)) tempo[t] = tempoAcima(novo.tempos, t)
  return { parametros: novo, troca: { energia, tempo } }
}

/** Os campos que mudam em cada tarefa afetada por uma troca. */
export function trocarNasTarefas(tarefas: Tarefa[], troca: Troca = {}) {
  return tarefas.flatMap((t) => {
    const campos: Partial<Pick<Tarefa, "energia" | "tempo">> = {}
    if (t.energia !== null && troca.energia?.[t.energia]) campos.energia = troca.energia[t.energia]
    if (t.tempo !== null && troca.tempo?.[t.tempo] !== undefined) campos.tempo = troca.tempo[t.tempo]
    return Object.keys(campos).length ? [{ tarefa: t, campos }] : []
  })
}
