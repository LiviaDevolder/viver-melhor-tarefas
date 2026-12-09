export type Grupo = "casa" | "vida"

export interface Area {
  id: string
  nome: string
  grupo: Grupo
  arquivada?: boolean
}

export interface Passo {
  id: string
  texto: string
  feito: boolean
}

/** Datas sempre em AAAA-MM-DD, no fuso local. */
export type Data = string

export type Repeticao =
  | { tipo: "uma-vez"; data?: Data }
  | { tipo: "ritmo"; aCadaDias: number }
  | { tipo: "mensal"; dia: number }

export type Energia = "baixa" | "media" | "alta"
/** Minutos; 60 quer dizer "60 ou mais". */
export type Tempo = 5 | 15 | 30 | 60

export interface Tarefa {
  id: string
  nome: string
  areaId: string
  repeticao: Repeticao
  passos: Passo[]
  energia: Energia | null
  tempo: Tempo | null
  nota: string
  /** Em tarefas de uma vez só, ter uma data aqui quer dizer que está concluída. */
  ultimaVez: Data | null
  criadaEm: Data
  /** Aparece em destaque no topo de "O que fazer". Tarefas antigas não têm o campo. */
  fixada?: boolean
}

/** Onde se compra: os filtros da lista de compras. Configurável nos Ajustes. */
export interface Lugar {
  id: string
  nome: string
  arquivado?: boolean
}

export type Secao =
  | "hortifruti"
  | "padaria"
  | "laticinios"
  | "carnes"
  | "despensa"
  | "congelados"
  | "bebidas"
  | "limpeza"
  | "higiene"
  | "farmacia"
  | "pet"
  | "casa"
  | "outros"

/**
 * Um item já usado alguma vez: na lista ou nos recentes. Os itens do catálogo
 * que nunca foram usados não ficam salvos. Itens do catálogo usam o id do
 * catálogo como id do documento.
 */
export interface ItemCompra {
  id: string
  nome: string
  /** Chave de ICONES. */
  icone: string
  secao: Secao
  lugarId: string
  /** "2 caixas", "desnatado". Some quando compra. */
  detalhe: string
  naLista: boolean
  /** Quando entrou ou saiu da lista (ms), para ordenar os recentes. 0 = nunca usado. */
  mexidoEm: number
}

export const LUGARES_INICIAIS: Lugar[] = [
  { id: "mercado", nome: "Mercado" },
  { id: "farmacia", nome: "Farmácia" },
  { id: "pet", nome: "Pet shop" },
  { id: "casa", nome: "Casa e construção" },
]

/** Quantas tarefas podem ficar fixadas ao mesmo tempo; `null` é sem limite. */
export type LimiteFixadas = number | null
export const LIMITE_FIXADAS_PADRAO = 3

export const AREAS_INICIAIS: Area[] = [
  { id: "cozinha", nome: "Cozinha", grupo: "casa" },
  { id: "lavanderia", nome: "Lavanderia", grupo: "casa" },
  { id: "quarto", nome: "Quarto", grupo: "casa" },
  { id: "banheiro", nome: "Banheiro", grupo: "casa" },
  { id: "sala", nome: "Sala", grupo: "casa" },
  { id: "escritorio", nome: "Escritório", grupo: "casa" },
  { id: "pets", nome: "Pets", grupo: "casa" },
  { id: "saude", nome: "Saúde e autocuidado", grupo: "vida" },
  { id: "trabalho", nome: "Trabalho e freelas", grupo: "vida" },
  { id: "estudos", nome: "Estudos", grupo: "vida" },
  { id: "dinheiro", nome: "Dinheiro e burocracia", grupo: "vida" },
]
