import { useRegisterSW } from "virtual:pwa-register/react"

const HORA = 60 * 60 * 1000

/**
 * Procura versão nova do app ao voltar para a frente e a cada hora.
 * O app instalado quase nunca abre do zero (volta do segundo plano), então só registrar não basta.
 * Quando a nova está pronta, `nova` fica verdadeiro; `atualizar` troca de versão e recarrega.
 */
export function useVersaoNova() {
  const {
    needRefresh: [nova, setNova],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registro) {
      if (!registro) return
      const procurar = () => {
        if (navigator.onLine && !registro.installing) registro.update().catch(() => {})
      }
      setInterval(procurar, HORA)
      document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && procurar())
    },
  })
  return { nova, atualizar: () => updateServiceWorker(true), dispensar: () => setNova(false) }
}
