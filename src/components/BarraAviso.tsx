import { Faixa } from "viver-melhor-ui"
import { type Aviso, duracaoAviso } from "../aviso"

export function BarraAviso({ aviso, onFechar }: { aviso: Aviso; onFechar: () => void }) {
  return <Faixa texto={aviso.texto} onDesfazer={aviso.desfazer} onFechar={onFechar} duracao={duracaoAviso(aviso)} />
}
