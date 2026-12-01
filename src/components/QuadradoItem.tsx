import { Box, chakra, SimpleGrid, Text } from "@chakra-ui/react"
import { useRef } from "react"
import { IconeItem } from "./IconeItem"
import type { ItemCompra } from "../tipos"

const ESPERA_TOQUE_LONGO = 500

/**
 * Toque = a ação principal; toque longo (ou botão direito) = abrir o detalhe.
 * Depois de um toque longo, o clique que vem junto é ignorado.
 */
function useToqueLongo(longo: () => void) {
  const timer = useRef<number>(undefined)
  const disparou = useRef(false)
  const inicio = useRef({ x: 0, y: 0 })
  const parar = () => clearTimeout(timer.current)
  const disparar = () => {
    if (disparou.current) return
    disparou.current = true
    longo()
  }
  return {
    onPointerDown: (e: React.PointerEvent) => {
      disparou.current = false
      inicio.current = { x: e.clientX, y: e.clientY }
      parar()
      if (e.button === 0) timer.current = window.setTimeout(disparar, ESPERA_TOQUE_LONGO)
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (Math.hypot(e.clientX - inicio.current.x, e.clientY - inicio.current.y) > 10) parar()
    },
    onPointerUp: parar,
    onPointerLeave: parar,
    onPointerCancel: parar,
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault()
      parar()
      disparar()
    },
    onClickCapture: (e: React.MouseEvent) => {
      if (!disparou.current) return
      e.preventDefault()
      e.stopPropagation()
      disparou.current = false
    },
  }
}

interface Props {
  item: ItemCompra
  /** Os da lista são maiores e mostram o detalhe. */
  grande?: boolean
  /** Com o modo de edição ligado, o toque abre o detalhe. */
  editando?: boolean
  onToque: () => void
  onDetalhe: () => void
}

export function QuadradoItem({ item, grande, editando, onToque, onDetalhe }: Props) {
  const longo = useToqueLongo(onDetalhe)
  const na = item.naLista
  const rotulo = editando
    ? `Editar ${item.nome}`
    : na
      ? `Comprei ${item.nome}${item.detalhe ? ` (${item.detalhe})` : ""}`
      : `Pôr ${item.nome} na lista`

  return (
    <chakra.button
      type="button"
      aria-label={rotulo}
      onClick={editando ? onDetalhe : onToque}
      {...longo}
      h={grande ? "104px" : "88px"}
      minW="0"
      p="2"
      rounded="xl"
      cursor="pointer"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      gap="1.5"
      textAlign="center"
      userSelect="none"
      css={{ WebkitTouchCallout: "none", WebkitTapHighlightColor: "transparent" }}
      bg={na ? "marinho.solid" : "bg.panel"}
      color={na ? "marinho.contrast" : "fg"}
      borderWidth={na ? "0" : "1px"}
      borderStyle={editando ? "dashed" : "solid"}
      outline={editando && na ? "2px dashed" : undefined}
      outlineColor="marinho.border"
      outlineOffset="2px"
      _hover={na ? { opacity: 0.92 } : { borderColor: "border.controle" }}
      _focusVisible={{ outline: "2px solid", outlineColor: "marinho.focusRing", outlineOffset: "2px" }}
    >
      <Box color={na ? "marinho.contrast" : "marinho.fg"} display="flex">
        <IconeItem chave={item.icone} nome={item.nome} tamanho={grande ? 32 : 28} />
      </Box>
      <Text textStyle="sm" fontWeight={na ? "semibold" : "normal"} lineHeight="1.2" lineClamp={2} overflowWrap="anywhere">
        {item.nome}
      </Text>
      {grande && item.detalhe && (
        <Text textStyle="xs" lineHeight="1.2" opacity={0.85} lineClamp={1}>
          {item.detalhe}
        </Text>
      )}
    </chakra.button>
  )
}

export function GradeItens({ children }: { children: React.ReactNode }) {
  return (
    <SimpleGrid columns={{ base: 3, sm: 4, md: 6 }} gap="2">
      {children}
    </SimpleGrid>
  )
}
