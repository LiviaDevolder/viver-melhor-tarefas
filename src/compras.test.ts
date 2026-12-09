import { describe, expect, it } from "vitest"
import { buscar, CATALOGO, existe, juntar, letraDe, lugarDe, naLista, porLugar, recentes, sugerirIcone } from "./compras"
import { ICONES, LETRA } from "./icones"
import { type ItemCompra, LUGARES_INICIAIS } from "./tipos"

const item = (i: Partial<ItemCompra>): ItemCompra => ({
  id: i.nome ?? "x",
  nome: "x",
  icone: "sacola",
  secao: "outros",
  lugarId: "mercado",
  detalhe: "",
  naLista: false,
  mexidoEm: 0,
  ...i,
})

describe("catálogo", () => {
  it("ids únicos e ícones que existem", () => {
    expect(new Set(CATALOGO.map((c) => c.id)).size).toBe(CATALOGO.length)
    expect(CATALOGO.filter((c) => !ICONES[c.icone] && c.icone !== LETRA)).toEqual([])
  })
  it("farmácia, pet e casa começam no próprio lugar", () => {
    const de = (id: string) => CATALOGO.find((c) => c.id === id)!.lugarId
    expect([de("leite"), de("dipirona"), de("racao"), de("lampada")]).toEqual(["mercado", "farmacia", "pet", "casa"])
  })
})

describe("juntar", () => {
  it("o que foi salvo vale por cima do catálogo, e itens próprios entram", () => {
    const todos = juntar([item({ id: "leite", nome: "Leite", secao: "laticinios", naLista: true, detalhe: "2 caixas" }), item({ id: "meu-1", nome: "Kombucha" })])
    expect(todos.find((i) => i.id === "leite")).toMatchObject({ naLista: true, detalhe: "2 caixas" })
    expect(todos.find((i) => i.id === "ovos")).toMatchObject({ naLista: false, icone: "ovo" })
    expect(todos.find((i) => i.id === "meu-1")?.nome).toBe("Kombucha")
    expect(todos.length).toBe(CATALOGO.length + 1)
  })
})

describe("lista", () => {
  const ativos = LUGARES_INICIAIS
  it("item de lugar arquivado aparece no primeiro lugar", () => {
    expect(lugarDe(item({ lugarId: "pet" }), ativos)).toBe("pet")
    expect(lugarDe(item({ lugarId: "feira" }), ativos)).toBe("mercado")
  })
  it("agrupa na ordem dos lugares e esconde lugar vazio", () => {
    const itens = [item({ nome: "Ração", lugarId: "pet" }), item({ nome: "Leite" }), item({ nome: "Lâmpada", lugarId: "casa" })]
    expect(porLugar(itens, ativos).map((g) => g.lugar.id)).toEqual(["mercado", "pet", "casa"])
  })
  it("ordena pela seção do mercado e depois pelo nome", () => {
    const itens = [
      item({ nome: "Sabão", secao: "limpeza", naLista: true }),
      item({ nome: "Tomate", secao: "hortifruti", naLista: true }),
      item({ nome: "Banana", secao: "hortifruti", naLista: true }),
      item({ nome: "Fora", naLista: false }),
    ]
    expect(naLista(itens).map((i) => i.nome)).toEqual(["Banana", "Tomate", "Sabão"])
  })
  it("recentes: só o que já saiu da lista, do mais novo para o mais velho", () => {
    const itens = [item({ nome: "a", mexidoEm: 1 }), item({ nome: "b", mexidoEm: 3 }), item({ nome: "c", mexidoEm: 0 }), item({ nome: "d", mexidoEm: 5, naLista: true })]
    expect(recentes(itens).map((i) => i.nome)).toEqual(["b", "a"])
  })
})

describe("busca", () => {
  const itens = [item({ nome: "Queijo" }), item({ nome: "Requeijão" }), item({ nome: "Queijo ralado" }), item({ nome: "Pão de queijo" }), item({ nome: "Água" })]
  it("começo do nome, depois outra palavra, depois meio da palavra; ignora acento", () => {
    expect(buscar(itens, "quei").map((i) => i.nome)).toEqual(["Queijo", "Queijo ralado", "Pão de queijo", "Requeijão"])
    expect(buscar(itens, "agua").map((i) => i.nome)).toEqual(["Água"])
    expect(buscar(itens, "  ")).toEqual([])
  })
  it("existe compara sem acento nem maiúscula", () => {
    expect(existe(itens, "agua")).toBe(true)
    expect(existe(itens, "quei")).toBe(false)
  })
})

describe("ícone de item novo", () => {
  it("pega o ícone do item do catálogo que aparece no nome", () => {
    expect(sugerirIcone("Leite de aveia")).toBe("leite")
    expect(sugerirIcone("pão de queijo")).toBe("pao")
    expect(sugerirIcone("Molho de tomate")).toBe("lata")
  })
  it("pela palavra que vem primeiro, com plural e sem acento", () => {
    expect(sugerirIcone("Suco de laranja")).toBe("refri")
    expect(sugerirIcone("Morangos")).toBe("cereja")
    expect(sugerirIcone("BOLACHA recheada")).toBe("biscoito")
    expect(sugerirIcone("guaraná zero")).toBe("refri")
    expect(sugerirIcone("Papel higiênico")).toBe("privada")
  })
  it("palavra curta não bate no meio de outra", () => {
    expect(sugerirIcone("Salsicha")).toBe("presunto")
    expect(sugerirIcone("Chantilly")).toBe(LETRA)
  })
  it("sem desenho: a letra", () => {
    expect(sugerirIcone("Kombucha")).toBe(LETRA)
    expect(sugerirIcone("Batata")).toBe(LETRA)
    expect(sugerirIcone("")).toBe(LETRA)
  })
  it("a letra é a primeira do nome, maiúscula e sem acento", () => {
    expect(letraDe("batata")).toBe("B")
    expect(letraDe("Água tônica")).toBe("A")
    expect(letraDe(" 7up")).toBe("7")
    expect(letraDe("!!")).toBe("?")
  })
})
