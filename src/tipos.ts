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
