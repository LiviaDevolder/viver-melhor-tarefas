import { curta, daquiA, diaDoMes, diasEntre, haQuanto, somarDias } from "./datas"
import type { Data, LimiteFixadas, Passo, Tarefa } from "./tipos"

export type Estado = "fazer" | "em-dia" | "concluida"

/** Uma conta mensal aparece alguns dias antes do vencimento. */
export const ANTECEDENCIA_MENSAL = 5

const DIAS_PERTO = 3

/** O ciclo aberto agora: o último vencimento cuja janela (5 dias antes) já começou. */
function cicloMensal(dia: number, hoje: Data) {
  const datas = [1, 0, -1].map((m) => diaDoMes(hoje, dia, m))
  const atual = datas.findIndex((d) => somarDias(d, -ANTECEDENCIA_MENSAL) <= hoje)
  const vence = datas[atual]
  return {
    vence,
    abre: somarDias(vence, -ANTECEDENCIA_MENSAL),
    proximo: atual === 0 ? diaDoMes(hoje, dia, 2) : datas[atual - 1],
  }
}

function mensalFeita(t: Tarefa, dia: number, hoje: Data) {
  const ciclo = cicloMensal(dia, hoje)
  // Criada depois do vencimento e nunca feita: começa a valer no próximo mês.
  return t.ultimaVez ? t.ultimaVez >= ciclo.abre : ciclo.vence < t.criadaEm
}

export function estado(t: Tarefa, hoje: Data): Estado {
  const r = t.repeticao
  if (r.tipo === "uma-vez") return t.ultimaVez ? "concluida" : "fazer"
  if (r.tipo === "ritmo") return !t.ultimaVez || diasEntre(t.ultimaVez, hoje) >= r.aCadaDias ? "fazer" : "em-dia"
  return mensalFeita(t, r.dia, hoje) ? "em-dia" : "fazer"
}

/** Só o que tem data de verdade; ritmo não tem. */
export function dataDe(t: Tarefa, hoje: Data): Data | undefined {
  const r = t.repeticao
  if (r.tipo === "uma-vez") return r.data
  if (r.tipo === "mensal") return cicloMensal(r.dia, hoje).vence
}

const textoData = (data: Data, hoje: Data) =>
  data < hoje ? `a data era ${curta(data, hoje)}` : `${curta(data, hoje)} · ${daquiA(data, hoje)}`

export const textoRitmo = (n: number) => (n === 1 ? "todo dia" : `a cada ${n} dias`)

/** A linha de tempo que aparece embaixo do nome. */
export function textoTempo(t: Tarefa, hoje: Data): string {
  const r = t.repeticao
  const e = estado(t, hoje)
  if (e === "concluida") return `feita ${haQuanto(t.ultimaVez!, hoje)}`
  if (r.tipo === "uma-vez") return r.data ? textoData(r.data, hoje) : ""
  if (r.tipo === "ritmo") {
    const base = textoRitmo(r.aCadaDias)
    if (!t.ultimaVez) return base
    const feita = `${base} · feita ${haQuanto(t.ultimaVez, hoje)}`
    return e === "em-dia" ? `${feita} · volta ${daquiA(somarDias(t.ultimaVez, r.aCadaDias), hoje)}` : feita
  }
  const ciclo = cicloMensal(r.dia, hoje)
  return e === "fazer" ? textoData(ciclo.vence, hoje) : `todo mês no dia ${r.dia} · próxima em ${curta(ciclo.proximo, hoje)}`
}

export const proximoPasso = (t: Tarefa): Passo | undefined => t.passos.find((p) => !p.feito)

/** Campos que mudam ao concluir. Nas repetidas, os passos voltam zerados. Feita, ela sai das fixadas. */
export function concluir(t: Tarefa, hoje: Data): Pick<Tarefa, "ultimaVez" | "passos" | "fixada"> {
  const repete = t.repeticao.tipo !== "uma-vez"
  return { ultimaVez: hoje, passos: t.passos.map((p) => ({ ...p, feito: !repete })), fixada: false }
}

/** Os campos de antes da conclusão, para desfazer. */
export const antes = (t: Tarefa): Pick<Tarefa, "ultimaVez" | "passos" | "fixada"> => ({
  ultimaVez: t.ultimaVez,
  passos: t.passos,
  fixada: t.fixada ?? false,
})

/** Troca um passo de lugar com o vizinho. Fora dos limites, devolve a mesma lista. */
export function moverPasso(passos: Passo[], de: number, para: number): Passo[] {
  if (para < 0 || para >= passos.length || de === para) return passos
  const nova = [...passos]
  ;[nova[de], nova[para]] = [nova[para], nova[de]]
  return nova
}

/** Volta uma tarefa concluída para a lista, com os passos zerados. */
export const reabrir = (t: Tarefa): Pick<Tarefa, "ultimaVez" | "passos"> => ({
  ultimaVez: null,
  passos: t.passos.map((p) => ({ ...p, feito: false })),
})

export const dataPerto = (t: Tarefa, hoje: Data) => {
  const data = dataDe(t, hoje)
  return data !== undefined && diasEntre(hoje, data) <= DIAS_PERTO
}

/** Quantas vezes o intervalo já passou (1 = chegou a hora). */
export function voltas(t: Tarefa, hoje: Data) {
  if (t.repeticao.tipo !== "ritmo") return 0
  const n = t.repeticao.aCadaDias
  return t.ultimaVez ? diasEntre(t.ultimaVez, hoje) / n : 1 + diasEntre(t.criadaEm, hoje) / n
}

/** Data próxima ou passada, depois ritmo mais vencido, depois a mais antiga. */
export function compararPrioridade(hoje: Data) {
  return (a: Tarefa, b: Tarefa) => {
    const pa = dataPerto(a, hoje)
    const pb = dataPerto(b, hoje)
    if (pa !== pb) return pa ? -1 : 1
    if (pa) return dataDe(a, hoje)!.localeCompare(dataDe(b, hoje)!) || a.nome.localeCompare(b.nome)
    return voltas(b, hoje) - voltas(a, hoje) || a.criadaEm.localeCompare(b.criadaEm) || a.nome.localeCompare(b.nome)
  }
}

export const paraFazer = (tarefas: Tarefa[], hoje: Data) =>
  tarefas.filter((t) => estado(t, hoje) === "fazer").sort(compararPrioridade(hoje))

export const textoContagem = (n: number) => `${n} para fazer`

export const textoSituacao = (fazer: number, total: number) =>
  fazer ? textoContagem(fazer) : total ? "em dia" : "sem tarefas"

/** As fixadas, da mais urgente para a menos. */
export const fixadas = (tarefas: Tarefa[], hoje: Data) => tarefas.filter((t) => t.fixada).sort(compararPrioridade(hoje))

/** Baixar o limite não solta ninguém: só impede de fixar mais até caber. */
export const cabeMaisUma = (quantas: number, limite: LimiteFixadas) => limite === null || quantas < limite

/** Só números inteiros a partir de 1. */
export function lerLimite(texto: string): number | undefined {
  const t = texto.trim()
  return /^\d+$/.test(t) && Number(t) >= 1 ? Number(t) : undefined
}

/** O número no ícone do app: as fixadas que ainda estão para fazer. */
export const contarNoIcone = (tarefas: Tarefa[], hoje: Data) => tarefas.filter((t) => t.fixada && estado(t, hoje) === "fazer").length
