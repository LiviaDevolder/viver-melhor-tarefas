import { Box, Heading, HStack, LinkBox, LinkOverlay, Text } from "@chakra-ui/react"
import { Cartao } from "viver-melhor-ui"
import { useCompras } from "../acoesCompras"
import { naLista, textoContagemCompras } from "../compras"
import { IconeItem } from "./IconeItem"

const MOSTRAR = 4

/** A porta de entrada da lista de compras, na visão geral. */
export function CartaoCompras() {
  const { itens } = useCompras()
  const lista = naLista(itens)
  const resto = lista.length - MOSTRAR

  return (
    <Cartao
      asChild
      minW="0"
      bg={lista.length ? "marinho.subtle" : "transparent"}
      borderColor={lista.length ? "marinho.border" : undefined}
      _hover={{ borderColor: "border.controle" }}
    >
      <LinkBox>
        <HStack justify="space-between" align="baseline" gap="2">
          <Heading as="h3" size="md" color="marinho.fg">
            <LinkOverlay href="#/compras">Compras</LinkOverlay>
          </Heading>
          <Text textStyle="sm" color="fg.muted" flexShrink="0">
            {textoContagemCompras(lista.length)}
          </Text>
        </HStack>
        {lista.length > 0 && (
          <HStack mt="2" gap="1.5">
            {lista.slice(0, MOSTRAR).map((i) => (
              <Box
                key={i.id}
                boxSize="10"
                rounded="md"
                bg="marinho.solid"
                color="marinho.contrast"
                display="flex"
                alignItems="center"
                justifyContent="center"
                flexShrink="0"
              >
                <IconeItem chave={i.icone} nome={i.nome} tamanho={20} rotulo={i.nome} />
              </Box>
            ))}
            {resto > 0 && (
              <Text textStyle="sm" color="fg.muted" ps="1">
                e mais {resto}
              </Text>
            )}
          </HStack>
        )}
      </LinkBox>
    </Cartao>
  )
}
