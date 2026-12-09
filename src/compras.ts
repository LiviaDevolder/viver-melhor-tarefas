import { ICONES, LETRA } from "./icones"
import type { ItemCompra, Lugar, Secao } from "./tipos"

export const SECOES: { id: Secao; nome: string }[] = [
  { id: "hortifruti", nome: "Hortifrúti" },
  { id: "padaria", nome: "Padaria" },
  { id: "laticinios", nome: "Laticínios e ovos" },
  { id: "carnes", nome: "Carnes" },
  { id: "despensa", nome: "Despensa" },
  { id: "congelados", nome: "Congelados" },
  { id: "bebidas", nome: "Bebidas" },
  { id: "limpeza", nome: "Limpeza" },
  { id: "higiene", nome: "Higiene" },
  { id: "farmacia", nome: "Farmácia" },
  { id: "pet", nome: "Pet" },
  { id: "casa", nome: "Casa e construção" },
  { id: "outros", nome: "Outros" },
]

/** Lugar em que um item do catálogo começa. Se o lugar foi arquivado, vale o primeiro da lista. */
const LUGAR_DA_SECAO: Partial<Record<Secao, string>> = { farmacia: "farmacia", pet: "pet", casa: "casa" }
export const lugarPadrao = (secao: Secao) => LUGAR_DA_SECAO[secao] ?? "mercado"

type DoCatalogo = [id: string, nome: string, icone: string]
const porSecao: Record<Exclude<Secao, "outros">, DoCatalogo[]> = {
  hortifruti: [
    ["banana", "Banana", "banana"],
    ["maca", "Maçã", "maca"],
    ["laranja", "Laranja", "citrico"],
    ["limao", "Limão", "citrico"],
    ["uva", "Uva", "uva"],
    ["tomate", "Tomate", "cereja"],
    ["alface", "Alface", "folha"],
    ["cenoura", "Cenoura", "cenoura"],
    ["batata", "Batata", LETRA],
    ["cebola", "Cebola", "broto"],
    ["alho", "Alho", "broto"],
  ],
  padaria: [
    ["pao", "Pão", "pao"],
    ["pao-forma", "Pão de forma", "sanduiche"],
    ["bolo", "Bolo", "bolo"],
    ["biscoito", "Biscoito", "biscoito"],
  ],
  laticinios: [
    ["leite", "Leite", "leite"],
    ["ovos", "Ovos", "ovo"],
    ["queijo", "Queijo", "pote"],
    ["iogurte", "Iogurte", "pote"],
    ["manteiga", "Manteiga", "caixa"],
    ["requeijao", "Requeijão", "pote"],
  ],
  carnes: [
    ["carne", "Carne", "carne"],
    ["frango", "Frango", "frango"],
    ["peixe", "Peixe", "peixe"],
    ["presunto", "Presunto", "presunto"],
  ],
  despensa: [
    ["arroz", "Arroz", "graos"],
    ["feijao", "Feijão", "feijao"],
    ["macarrao", "Macarrão", "graos"],
    ["cafe", "Café", "cafe"],
    ["acucar", "Açúcar", "caixa"],
    ["sal", "Sal", "caixa"],
    ["farinha", "Farinha", "graos"],
    ["oleo", "Óleo", "gota"],
    ["azeite", "Azeite", "gota"],
    ["molho-tomate", "Molho de tomate", "lata"],
    ["aveia", "Aveia", "graos"],
    ["castanhas", "Castanhas", "castanha"],
  ],
  congelados: [
    ["sorvete", "Sorvete", "sorvete"],
    ["pizza", "Pizza", "pizza"],
    ["gelo", "Gelo", "gelo"],
  ],
  bebidas: [
    ["agua", "Água", "agua"],
    ["suco", "Suco", "refri"],
    ["refrigerante", "Refrigerante", "refri"],
    ["cerveja", "Cerveja", "cerveja"],
    ["vinho", "Vinho", "vinho"],
  ],
  limpeza: [
    ["detergente", "Detergente", "gota"],
    ["sabao-po", "Sabão em pó", "roupa"],
    ["amaciante", "Amaciante", "roupa"],
    ["desinfetante", "Desinfetante", "spray"],
    ["agua-sanitaria", "Água sanitária", "gota"],
    ["multiuso", "Multiuso", "spray"],
    ["esponja", "Esponja", "brilho"],
    ["saco-lixo", "Saco de lixo", "lixo"],
    ["papel-toalha", "Papel toalha", "caixa"],
  ],
  higiene: [
    ["papel-higienico", "Papel higiênico", "privada"],
    ["sabonete", "Sabonete", "bolhas"],
    ["shampoo", "Shampoo", "chuveiro"],
    ["condicionador", "Condicionador", "chuveiro"],
    ["pasta-dente", "Pasta de dente", "escova"],
    ["fio-dental", "Fio dental", "escova"],
    ["desodorante", "Desodorante", "spray"],
  ],
  farmacia: [
    ["dipirona", "Dipirona", "remedio"],
    ["vitamina", "Vitamina", "comprimidos"],
    ["curativo", "Curativo", "curativo"],
    ["protetor-solar", "Protetor solar", "sol"],
    ["colirio", "Colírio", "gotas"],
    ["termometro", "Termômetro", "termometro"],
  ],
  pet: [
    ["racao", "Ração", "pata"],
    ["areia", "Areia", "caixa"],
    ["petisco", "Petisco", "osso"],
  ],
  casa: [
    ["lampada", "Lâmpada", "lampada"],
    ["pilha", "Pilha", "pilha"],
    ["extensao", "Extensão", "tomada"],
    ["parafusos", "Parafusos", "chave"],
    ["tinta", "Tinta", "pincel"],
    ["gas", "Gás", "fogo"],
  ],
}

/** O catálogo como itens nunca usados. */
export const CATALOGO: ItemCompra[] = Object.entries(porSecao).flatMap(([secao, itens]) =>
  itens.map(([id, nome, icone]) => ({
    id,
    nome,
    icone,
    secao: secao as Secao,
    lugarId: lugarPadrao(secao as Secao),
    detalhe: "",
    naLista: false,
    mexidoEm: 0,
  })),
)

/** O catálogo com o que a pessoa já mudou por cima, mais os itens criados por ela. */
export function juntar(salvos: ItemCompra[]): ItemCompra[] {
  const porId = new Map(salvos.map((i) => [i.id, i]))
  const doCatalogo = CATALOGO.map((c) => ({ ...c, ...porId.get(c.id) }))
  const ids = new Set(CATALOGO.map((c) => c.id))
  return [...doCatalogo, ...salvos.filter((i) => !ids.has(i.id))]
}

/** Item de lugar arquivado ou apagado aparece no primeiro lugar ativo. */
export function lugarDe(item: ItemCompra, ativos: Lugar[]): string {
  return ativos.some((l) => l.id === item.lugarId) ? item.lugarId : (ativos[0]?.id ?? item.lugarId)
}

const ordemSecao = new Map(SECOES.map((s, i) => [s.id, i]))
/** Na ordem das seções do mercado, para andar menos; dentro da seção, por nome. */
export const porCorredor = (a: ItemCompra, b: ItemCompra) =>
  ordemSecao.get(a.secao)! - ordemSecao.get(b.secao)! || a.nome.localeCompare(b.nome, "pt-BR")

export const naLista = (itens: ItemCompra[]) => itens.filter((i) => i.naLista).sort(porCorredor)

export const recentes = (itens: ItemCompra[], max = 12) =>
  itens
    .filter((i) => !i.naLista && i.mexidoEm > 0)
    .sort((a, b) => b.mexidoEm - a.mexidoEm)
    .slice(0, max)

export interface Grupo {
  lugar: Lugar
  itens: ItemCompra[]
}

/** Os itens da lista agrupados por lugar, na ordem dos lugares; sem os lugares vazios. */
export function porLugar(itens: ItemCompra[], ativos: Lugar[]): Grupo[] {
  return ativos
    .map((lugar) => ({ lugar, itens: itens.filter((i) => lugarDe(i, ativos) === lugar.id) }))
    .filter((g) => g.itens.length > 0)
}

export const normalizar = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()

/** Primeiro o que começa com o texto, depois outra palavra que começa com ele, por fim o texto no meio de uma palavra. */
export function buscar(itens: ItemCompra[], texto: string, max = 9): ItemCompra[] {
  const t = normalizar(texto)
  if (!t) return []
  const nivel = (i: ItemCompra) => {
    const n = normalizar(i.nome)
    if (n.startsWith(t)) return 0
    if (n.split(/\s+/).some((p) => p.startsWith(t))) return 1
    return n.includes(t) ? 2 : -1
  }
  return itens
    .map((i) => ({ i, n: nivel(i) }))
    .filter((x) => x.n >= 0)
    .sort((a, b) => a.n - b.n || a.i.nome.localeCompare(b.i.nome, "pt-BR"))
    .slice(0, max)
    .map((x) => x.i)
}

/** Já existe um item com exatamente esse nome (sem contar acento e maiúscula)? */
export const existe = (itens: ItemCompra[], nome: string) => itens.some((i) => normalizar(i.nome) === normalizar(nome))

export const textoContagemCompras = (n: number) => (n === 0 ? "lista vazia" : `${n} para comprar`)

/** A letra que aparece no lugar do desenho: a primeira letra ou número do nome, sem acento. */
export function letraDe(nome: string) {
  return normalizar(nome).match(/[a-z0-9]/)?.[0]?.toUpperCase() ?? "?"
}

/** A palavra do nome bate com a chave? Aceita plural; chaves longas aceitam também o começo ("biscoitos", "bolachinha"). */
const bate = (palavra: string, chave: string) =>
  palavra === chave || palavra === `${chave}s` || palavra === `${chave}es` || (chave.length >= 5 && palavra.startsWith(chave))

/** Onde (posição da palavra) a chave, de uma ou mais palavras, aparece no nome; -1 se não aparece. */
function posicao(palavras: string[], chave: string) {
  const partes = chave.split(" ")
  for (let i = 0; i + partes.length <= palavras.length; i++)
    if (partes.every((p, j) => (j === partes.length - 1 ? bate(palavras[i + j], p) : palavras[i + j] === p))) return i
  return -1
}

const candidatos: { chave: string; icone: string }[] = [
  ...CATALOGO.filter((c) => c.icone !== LETRA).map((c) => ({ chave: normalizar(c.nome), icone: c.icone })),
  ...Object.entries(ICONES).flatMap(([icone, { palavras }]) => palavras.map((chave) => ({ chave, icone }))),
]

/**
 * O ícone para um item novo: o do item do catálogo ou da palavra que aparece primeiro no nome
 * ("Suco de laranja" é suco; "Pão de queijo" é pão). Se nada bate, a primeira letra.
 */
export function sugerirIcone(nome: string): string {
  const palavras = normalizar(nome).split(/[^a-z0-9]+/).filter(Boolean)
  let melhor: { pos: number; tamanho: number; icone: string } | undefined
  for (const c of candidatos) {
    const pos = posicao(palavras, c.chave)
    if (pos < 0) continue
    const tamanho = c.chave.length
    if (!melhor || pos < melhor.pos || (pos === melhor.pos && tamanho > melhor.tamanho)) melhor = { pos, tamanho, icone: c.icone }
  }
  return melhor?.icone ?? LETRA
}
