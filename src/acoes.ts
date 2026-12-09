import { createContext, useContext } from "react"
import type { Area, Data, Parametros, Passo, Tarefa } from "./tipos"

export interface Acoes {
  hoje: Data
  tarefas: Tarefa[]
  /** Só as não arquivadas. */
  areas: Area[]
  parametros: Parametros
  nova: (areaId?: string) => void
  editar: (t: Tarefa) => void
  concluir: (t: Tarefa) => void
  reabrir: (t: Tarefa) => void
  fazerPasso: (t: Tarefa, p: Passo) => void
}

export const ContextoAcoes = createContext<Acoes | null>(null)
export const useAcoes = () => useContext(ContextoAcoes)!
