import { createContext, useContext } from "react"
import type { Area, Data, LimiteFixadas, Parametros, Passo, Tarefa } from "./tipos"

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
  limiteFixadas: LimiteFixadas
  /** Fixa ou solta. Se já chegou no limite, avisa em vez de fixar. */
  alternarFixada: (t: Tarefa) => void
}

export const ContextoAcoes = createContext<Acoes | null>(null)
export const useAcoes = () => useContext(ContextoAcoes)!
