import { chakra, type HTMLChakraProps } from "@chakra-ui/react"

/**
 * O alfinete das tarefas fixadas, no mesmo traço dos ícones do viver-melhor-ui (que ainda não tem um).
 * `cheio` é o estado fixado.
 */
export function Alfinete({ cheio = false, tamanho = "1.25rem", ...resto }: HTMLChakraProps<"svg"> & { cheio?: boolean; tamanho?: string }) {
  return (
    <chakra.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      display="block"
      flexShrink={0}
      css={{ "&&": { w: tamanho, h: tamanho } }}
      {...resto}
    >
      <path d="M15 4.5l-4 4-4 1.5-1.5 1.5 7 7 1.5-1.5 1.5-4 4-4z" fill={cheio ? "currentColor" : "none"} />
      <path d="M9 15l-4.5 4.5M14.5 4l5.5 5.5" />
    </chakra.svg>
  )
}
