import { Box } from "@chakra-ui/react"
import { letraDe } from "../compras"
import { ICONES, LETRA } from "../icones"

/**
 * O desenho do item, na cor do texto em volta. Sem desenho (ou com uma chave que não existe mais),
 * a primeira letra do nome num círculo de traço fino, para combinar com os ícones.
 * Sem `rotulo`, fica escondido do leitor de tela (o nome já está do lado).
 */
export function IconeItem({ chave, nome, tamanho, rotulo }: { chave: string; nome: string; tamanho: number; rotulo?: string }) {
  const acessivel = rotulo ? { role: "img", "aria-label": rotulo } : { "aria-hidden": true }
  const desenho = chave !== LETRA ? ICONES[chave] : undefined
  if (desenho) {
    const { Icone } = desenho
    return <Icone {...acessivel} size={tamanho} strokeWidth={1.6} style={{ flexShrink: 0 }} />
  }
  // O traço dos ícones ocupa uns 85% da caixa de 24; o círculo segue a mesma medida.
  const lado = Math.round(tamanho * 0.85)
  return (
    <Box
      {...acessivel}
      boxSize={`${lado}px`}
      m={`${(tamanho - lado) / 2}px`}
      flexShrink="0"
      rounded="full"
      borderWidth="1.6px"
      borderColor="currentColor"
      display="flex"
      alignItems="center"
      justifyContent="center"
      fontSize={`${Math.round(lado * 0.55)}px`}
      fontWeight="semibold"
      lineHeight="1"
    >
      {letraDe(nome)}
    </Box>
  )
}
