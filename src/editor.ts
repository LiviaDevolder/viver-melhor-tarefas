import { useEffect, useState } from "react"
import type { Rascunho } from "./components/EditorTarefa"

const noEditor = () => Boolean(history.state?.editor)

/** A tarefa aberta ocupa um passo do histórico: o "voltar" do celular fecha a janela e fica na mesma tela. */
export function useEditor() {
  const [editando, setEditando] = useState<Rascunho>()

  useEffect(() => {
    // Recarregou com a janela aberta: ela não reabre.
    if (noEditor()) history.replaceState(null, "")
    const ver = () => !noEditor() && setEditando(undefined)
    addEventListener("popstate", ver)
    return () => removeEventListener("popstate", ver)
  }, [])

  return {
    editando,
    abrirEditor: (r: Rascunho) => {
      if (!noEditor()) history.pushState({ editor: true }, "")
      setEditando(r)
    },
    fecharEditor: () => {
      setEditando(undefined)
      if (noEditor()) history.back()
    },
  }
}
