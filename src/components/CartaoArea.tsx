import { Box, Heading, HStack, LinkBox, LinkOverlay, Text } from "@chakra-ui/react"
import { Cartao } from "viver-melhor-ui"
import { useAcoes } from "../acoes"
import { paraFazer, textoContagem } from "../tarefas"
import type { Area } from "../tipos"

const MOSTRAR = 3

export function CartaoArea({ area }: { area: Area }) {
  const { tarefas, hoje } = useAcoes()
  const daArea = tarefas.filter((t) => t.areaId === area.id)
  const lista = paraFazer(daArea, hoje)
  const resto = lista.length - MOSTRAR
  const situacao = lista.length ? textoContagem(lista.length) : daArea.length ? "em dia" : "sem tarefas"

  return (
    <Cartao asChild minW="0" bg={lista.length ? "bg.panel" : "transparent"} _hover={{ borderColor: "border.controle" }}>
      <LinkBox>
      <HStack justify="space-between" align="baseline" gap="2">
        <Heading as="h3" size="md" minW="0" overflowWrap="anywhere">
          <LinkOverlay href={`#/area/${area.id}`}>{area.nome}</LinkOverlay>
        </Heading>
        <Text textStyle="sm" color="fg.muted" flexShrink="0">
          {situacao}
        </Text>
      </HStack>
      {lista.length > 0 && (
        <Box as="ul" mt="2" ps="4" listStyleType="disc">
          {lista.slice(0, MOSTRAR).map((t) => (
            <li key={t.id}>
              <Text lineClamp={1}>{t.nome}</Text>
            </li>
          ))}
        </Box>
      )}
      {resto > 0 && (
        <Text mt="1" textStyle="sm" color="fg.muted">
          e mais {resto}
        </Text>
      )}
      </LinkBox>
    </Cartao>
  )
}
