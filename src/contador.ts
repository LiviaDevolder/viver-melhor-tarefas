import { useEffect, useState } from "react"

// O contador no ícone usa a Badging API. Ela funciona no app instalado: no computador (Chrome, Edge, Safari)
// e no iPhone a partir do iOS 16.4, onde precisa da permissão de notificações. O Chrome do Android não tem.

const CHAVE = "tarefas:contador-no-icone"

export const temContador = () => typeof navigator !== "undefined" && "setAppBadge" in navigator

/** No iPhone e no iPad o número só aparece com a permissão de notificações. */
export const ehIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)

export const instalado = () => matchMedia("(display-mode: standalone)").matches

export type Permissao = NotificationPermission | "sem-suporte"
export const lerPermissao = (): Permissao => ("Notification" in window ? Notification.permission : "sem-suporte")

/** Ligado por padrão. Vale só neste aparelho, como o tema. */
function lerLigado() {
  try {
    return localStorage.getItem(CHAVE) !== "nao"
  } catch {
    return true
  }
}

const ouvintes = new Set<(v: boolean) => void>()

export function useContadorLigado() {
  const [ligado, setLigado] = useState(lerLigado)
  useEffect(() => {
    ouvintes.add(setLigado)
    return () => void ouvintes.delete(setLigado)
  }, [])
  const mudar = (v: boolean) => {
    try {
      localStorage.setItem(CHAVE, v ? "sim" : "nao")
    } catch {}
    ouvintes.forEach((f) => f(v))
  }
  return [ligado, mudar] as const
}

/** Põe `n` no ícone, ou limpa com zero, desligado ou ao sair. Falhas são ignoradas: é só um enfeite. */
export function useContadorNoIcone(n: number) {
  const [ligado] = useContadorLigado()
  useEffect(() => {
    if (!temContador()) return
    const p = ligado && n > 0 ? navigator.setAppBadge(n) : navigator.clearAppBadge()
    p.catch(() => {})
  }, [n, ligado])
  useEffect(() => () => void (temContador() && navigator.clearAppBadge().catch(() => {})), [])
}
