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

/** O id de um nível de energia (ver `Parametros`). */
export type Energia = string
/** Minutos. O maior tempo dos `Parametros` quer dizer "ou mais". */
export type Tempo = number

export interface NivelEnergia {
  id: string
  nome: string
}

/** As opções de energia e tempo, que cada pessoa pode mudar. */
export interface Parametros {
  /** Da menor para a maior. */
  energias: NivelEnergia[]
  /** Em ordem crescente. */
  tempos: Tempo[]
  /** Como conta a tarefa sem energia. `null`: fica de fora das sugestões. */
  energiaPadrao: Energia | null
  /** Como conta a tarefa sem tempo. `null`: fica de fora das sugestões. */
  tempoPadrao: Tempo | null
}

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
}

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

/** Os ids baixa, media e alta são os que as tarefas já gravavam antes da personalização. */
export const PARAMETROS_INICIAIS: Parametros = {
  energias: [
    { id: "baixa", nome: "Baixa" },
    { id: "media", nome: "Média" },
    { id: "alta", nome: "Alta" },
  ],
  tempos: [5, 15, 30, 60],
  energiaPadrao: "media",
  tempoPadrao: 15,
}
