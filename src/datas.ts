import type { Data } from "./tipos"

const dois = (n: number) => String(n).padStart(2, "0")

export const paraData = (d: Date): Data => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`

// As contas usam UTC só por dentro, para o horário de verão não criar dias de 23 ou 25 horas.
const emDias = (data: Data) => Date.parse(`${data}T00:00:00Z`) / 86_400_000

/** Quantos dias de `a` até `b` (negativo se `b` vier antes). */
export const diasEntre = (a: Data, b: Data) => emDias(b) - emDias(a)

export const somarDias = (data: Data, n: number): Data => new Date((emDias(data) + n) * 86_400_000).toISOString().slice(0, 10)

/** Dia X do mês de `data`, deslocado em meses. Dia 31 vira o último dia em meses curtos. */
export function diaDoMes(data: Data, dia: number, deslocar = 0): Data {
  const [ano, mes] = data.split("-").map(Number)
  const ultimo = new Date(Date.UTC(ano, mes + deslocar, 0)).getUTCDate()
  return new Date(Date.UTC(ano, mes - 1 + deslocar, Math.min(dia, ultimo))).toISOString().slice(0, 10)
}

/** "12/11", com o ano só quando é outro. */
export function curta(data: Data, hoje: Data) {
  const [a, m, d] = data.split("-")
  return a === hoje.slice(0, 4) ? `${d}/${m}` : `${d}/${m}/${a}`
}

/** "terça-feira, 24 de novembro" */
export function porExtenso(data: Data) {
  const [a, m, d] = data.split("-").map(Number)
  return new Date(a, m - 1, d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })
}

export function haQuanto(data: Data, hoje: Data) {
  const n = diasEntre(data, hoje)
  if (n <= 0) return "hoje"
  return n === 1 ? "ontem" : `há ${n} dias`
}

export function daquiA(data: Data, hoje: Data) {
  const n = diasEntre(hoje, data)
  if (n <= 0) return "hoje"
  return n === 1 ? "amanhã" : `em ${n} dias`
}
