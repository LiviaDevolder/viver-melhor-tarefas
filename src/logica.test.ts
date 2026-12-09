import { describe, expect, it } from "vitest"
import { duracaoAviso } from "./aviso"
import { diaDoMes, paraData, porExtenso } from "./datas"
import { motivo, sugerir } from "./sugestao"
import { antes, cabeMaisUma, moverPasso, concluir, contarNoIcone, estado, fixadas, lerLimite, reabrir, textoSituacao, textoTempo } from "./tarefas"
import type { Tarefa } from "./tipos"

const HOJE = "2026-11-23"
const tarefa = (t: Partial<Tarefa>): Tarefa => ({
  id: t.nome ?? "x",
  nome: "x",
  areaId: "cozinha",
  repeticao: { tipo: "uma-vez" },
  passos: [],
  energia: null,
  tempo: null,
  nota: "",
  ultimaVez: null,
  criadaEm: "2026-01-01",
  ...t,
})
const ritmo = (aCadaDias: number, t: Partial<Tarefa> = {}) => tarefa({ repeticao: { tipo: "ritmo", aCadaDias }, ...t })
const mensal = (dia: number, t: Partial<Tarefa> = {}) => tarefa({ repeticao: { tipo: "mensal", dia }, ...t })

describe("datas", () => {
  it("usa o dia local, mesmo à noite", () => expect(paraData(new Date(2026, 10, 23, 23, 50))).toBe(HOJE))
  it("dia 31 vira o último dia em meses curtos", () => {
    expect(diaDoMes("2027-02-10", 31)).toBe("2027-02-28")
    expect(diaDoMes("2028-02-10", 31)).toBe("2028-02-29")
    expect(diaDoMes("2026-12-31", 31, 2)).toBe("2027-02-28")
  })
})

describe("estado", () => {
  it("ritmo: volta exatamente no dia", () => {
    expect(estado(ritmo(14, { ultimaVez: "2026-11-10" }), HOJE)).toBe("em-dia")
    expect(estado(ritmo(14, { ultimaVez: "2026-11-09" }), HOJE)).toBe("fazer")
  })
  it("ritmo nunca feito está para fazer", () => expect(estado(ritmo(14), HOJE)).toBe("fazer"))
  it("mensal abre 5 dias antes", () => {
    const t = mensal(28, { ultimaVez: "2026-10-28" })
    expect(estado(t, "2026-11-22")).toBe("em-dia")
    expect(estado(t, "2026-11-23")).toBe("fazer")
  })
  it("mensal continua para fazer depois da data, sem tom de cobrança", () => {
    const t = mensal(10, { ultimaVez: "2026-10-10" })
    expect(estado(t, HOJE)).toBe("fazer")
    expect(textoTempo(t, HOJE)).toBe("a data era 10/11")
  })
  it("mensal na virada do ano", () => {
    expect(estado(mensal(2, { ultimaVez: "2026-12-02" }), "2026-12-30")).toBe("fazer")
    const paga = mensal(2, { ultimaVez: "2026-12-30" })
    expect(estado(paga, "2027-01-02")).toBe("em-dia")
    expect(textoTempo(paga, "2026-12-30")).toContain("próxima em 02/02/2027")
    expect(estado(paga, "2027-01-28")).toBe("fazer")
  })
  it("mensal dia 31 em fevereiro", () => expect(estado(mensal(31, { ultimaVez: "2027-01-31" }), "2027-02-23")).toBe("fazer"))
  it("mensal criada depois do vencimento espera o próximo mês", () => {
    const t = mensal(10, { criadaEm: "2026-11-20" })
    expect(estado(t, HOJE)).toBe("em-dia")
    expect(estado(t, "2026-12-05")).toBe("fazer")
  })
})

describe("concluir", () => {
  const passos = [{ id: "1", texto: "a", feito: true }, { id: "2", texto: "b", feito: false }]
  it("zera os passos das repetidas", () => expect(concluir(ritmo(7, { passos }), HOJE).passos.every((p) => !p.feito)).toBe(true))
  it("desfazer volta a data e os passos", () => {
    const t = ritmo(7, { passos, ultimaVez: "2026-11-01" })
    expect({ ...t, ...concluir(t, HOJE), ...antes(t) }).toEqual({ ...t, fixada: false })
  })
  it("reabrir devolve a tarefa de uma vez só", () => {
    const t = tarefa({ passos })
    const feita = { ...t, ...concluir(t, HOJE) }
    expect(estado(feita, HOJE)).toBe("concluida")
    expect(estado({ ...feita, ...reabrir(feita) }, HOJE)).toBe("fazer")
  })
})

describe("sugestão", () => {
  const tudo = { energia: "alta", tempo: 60 } as const
  it("ordena: data próxima, ritmo mais vencido, mais antiga", () => {
    const lista = [
      tarefa({ nome: "nova", criadaEm: "2026-11-01" }),
      tarefa({ nome: "antiga" }),
      ritmo(14, { nome: "pouco", ultimaVez: "2026-11-09" }),
      ritmo(7, { nome: "muito", ultimaVez: "2026-11-02" }),
      tarefa({ nome: "data", repeticao: { tipo: "uma-vez", data: "2026-11-26" } }),
      tarefa({ nome: "passada", repeticao: { tipo: "uma-vez", data: "2026-11-12" } }),
    ]
    expect(sugerir(lista, tudo, HOJE).map((t) => t.nome)).toEqual(["passada", "data", "muito", "pouco", "antiga", "nova"])
  })
  it("sem preenchimento vale energia média e 15 minutos", () => {
    expect(sugerir([tarefa({})], { energia: "baixa", tempo: 60 }, HOJE)).toEqual([])
    expect(sugerir([tarefa({})], { energia: "media", tempo: 5 }, HOJE)).toEqual([])
    expect(sugerir([tarefa({})], { energia: "media", tempo: 15 }, HOJE)).toHaveLength(1)
  })
  it("com passo em aberto cabe em qualquer tempo", () => {
    const t = tarefa({ tempo: 60, passos: [{ id: "1", texto: "a", feito: false }] })
    expect(sugerir([t], { energia: "media", tempo: 5 }, HOJE)).toHaveLength(1)
  })
  it("explica o motivo", () => {
    expect(motivo(tarefa({ criadaEm: HOJE }), HOJE)).toBe("Está na lista desde hoje.")
    expect(motivo(tarefa({ criadaEm: "2026-11-20" }), HOJE)).toBe("Está na lista há 3 dias.")
    expect(motivo(ritmo(7, { ultimaVez: "2026-11-02" }), HOJE)).toBe("O ritmo é a cada 7 dias, e foi feita há 21 dias.")
  })
})

describe("aviso", () => {
  it("texto maior fica mais tempo, dentro dos limites", () => {
    const d = (n: number, desfazer?: () => void) => duracaoAviso({ texto: "a".repeat(n), desfazer })
    expect(d(1)).toBe(5000)
    expect(d(60)).toBeGreaterThan(d(40))
    expect(d(40, () => {})).toBe(d(40) + 3000)
    expect(d(1000)).toBe(15_000)
  })
})

it("textos da tela inicial", () => {
  expect(porExtenso("2026-11-24")).toBe("terça-feira, 24 de novembro")
  expect(textoSituacao(3, 5)).toBe("3 para fazer")
  expect(textoSituacao(0, 5)).toBe("em dia")
  expect(textoSituacao(0, 0)).toBe("sem tarefas")
})

describe("fixadas", () => {
  it("concluir solta a tarefa e desfazer fixa de novo", () => {
    const t = tarefa({ fixada: true })
    const feita = { ...t, ...concluir(t, HOJE) }
    expect(feita.fixada).toBe(false)
    expect({ ...feita, ...antes(t) }).toEqual(t)
  })
  it("desfazer em tarefa antiga, sem o campo, deixa solta", () => expect(antes(tarefa({})).fixada).toBe(false))
  it("lista só as fixadas, da mais urgente para a menos", () => {
    const lista = [
      tarefa({ nome: "solta" }),
      tarefa({ nome: "longe", fixada: true, repeticao: { tipo: "uma-vez", data: "2027-01-10" } }),
      tarefa({ nome: "atrasada", fixada: true, repeticao: { tipo: "uma-vez", data: "2026-11-20" } }),
    ]
    expect(fixadas(lista, HOJE).map((t) => t.nome)).toEqual(["atrasada", "longe"])
  })
  it("cabe mais uma só abaixo do limite; sem limite sempre cabe", () => {
    expect(cabeMaisUma(2, 3)).toBe(true)
    expect(cabeMaisUma(3, 3)).toBe(false)
    expect(cabeMaisUma(5, 3)).toBe(false)
    expect(cabeMaisUma(40, null)).toBe(true)
  })
  it("o limite é um inteiro a partir de 1", () => {
    expect(lerLimite("4")).toBe(4)
    expect(lerLimite(" 12 ")).toBe(12)
    expect(lerLimite("0")).toBeUndefined()
    expect(lerLimite("")).toBeUndefined()
    expect(lerLimite("2.5")).toBeUndefined()
    expect(lerLimite("-1")).toBeUndefined()
  })
})

describe("contador no ícone", () => {
  it("conta só as fixadas que estão para fazer", () => {
    const lista = [
      tarefa({ nome: "fixada", fixada: true }),
      tarefa({ nome: "solta" }),
      tarefa({ nome: "fixada e feita", fixada: true, ultimaVez: "2026-11-20" }),
      ritmo(7, { nome: "fixada em dia", fixada: true, ultimaVez: "2026-11-22" }),
    ]
    expect(contarNoIcone(lista, HOJE)).toBe(1)
  })
})

describe("moverPasso", () => {
  const passos = ["a", "b", "c"].map((id) => ({ id, texto: id, feito: false }))
  const ids = (l: typeof passos) => l.map((p) => p.id).join("")
  it("sobe e desce um passo", () => {
    expect(ids(moverPasso(passos, 1, 0))).toBe("bac")
    expect(ids(moverPasso(passos, 1, 2))).toBe("acb")
  })
  it("não sai dos limites nem muda a lista original", () => {
    expect(moverPasso(passos, 0, -1)).toBe(passos)
    expect(moverPasso(passos, 2, 3)).toBe(passos)
    expect(ids(passos)).toBe("abc")
  })
})
