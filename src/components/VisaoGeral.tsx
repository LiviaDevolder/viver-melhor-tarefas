import { Heading, SimpleGrid, Stack } from "@chakra-ui/react"
import { useAcoes } from "../acoes"
import type { Grupo } from "../tipos"
import { CartaoArea } from "./CartaoArea"
import { CartaoCompras } from "./CartaoCompras"

export const GRUPOS: { id: Grupo; nome: string }[] = [
  { id: "casa", nome: "Casa" },
  { id: "vida", nome: "Vida" },
]

export function VisaoGeral() {
  const { areas } = useAcoes()
  return (
    <Stack gap="8">
      {GRUPOS.map((g) => {
        const lista = areas.filter((a) => a.grupo === g.id)
        if (!lista.length) return null
        return (
          <section key={g.id}>
            <Heading as="h2" size="xl" mb="3">
              {g.nome}
            </Heading>
            <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="3">
              {g.id === "casa" && <CartaoCompras />}
              {lista.map((a) => (
                <CartaoArea key={a.id} area={a} />
              ))}
            </SimpleGrid>
          </section>
        )
      })}
    </Stack>
  )
}
