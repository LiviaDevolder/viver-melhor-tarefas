import { createContext, useContext } from "react"
import type { ItemCompra, Lugar } from "./tipos"

export interface AcoesCompras {
  /** O catálogo junto com os itens usados e os criados pela pessoa. */
  itens: ItemCompra[]
  /** Só os não arquivados, na ordem dos Ajustes. */
  lugares: Lugar[]
  porNaLista: (i: ItemCompra) => void
  /** Tira da lista e mostra o aviso com "Desfazer". */
  comprar: (i: ItemCompra) => void
  /** Item novo, já na lista. */
  criar: (nome: string, lugarId: string) => void
  /** Abre o detalhe do item. */
  abrir: (i: ItemCompra) => void
}

export const ContextoCompras = createContext<AcoesCompras | null>(null)
export const useCompras = () => useContext(ContextoCompras)!

/** Os campos que vão para o banco: tudo menos o id. */
export const semId = ({ id: _, ...resto }: ItemCompra): Omit<ItemCompra, "id"> => resto
