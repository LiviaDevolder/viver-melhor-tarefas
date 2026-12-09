import { Box, HStack, Text } from "@chakra-ui/react"
import { Cartao, Etiqueta, Linha, Meio } from "viver-melhor-ui"
import { useCompras } from "../acoesCompras"
import { naLista, textoContagemCompras } from "../compras"
import { IconeItem } from "./IconeItem"

const MOSTRAR = 4

function useCompra() {
  const lista = naLista(useCompras().itens)
  return {
    lista,
    situacao: <Etiqueta tom={lista.length ? "acao" : "cinza"}>{textoContagemCompras(lista.length)}</Etiqueta>,
  }
}

/** A entrada da lista de compras na visão geral do celular, junto das áreas de Casa. */
export function LinhaCompras() {
  const { lista, situacao } = useCompra()
  const nomes = lista.slice(0, 2).map((i) => i.nome)
  const resto = lista.length - nomes.length
  return (
    <Linha href="#/compras">
      <Meio>
        <Text fontWeight="bold">Compras</Text>
        {nomes.length > 0 && (
          <Text textStyle="sm" color="fg.muted">
            {nomes.join(", ")}
            {resto > 0 && ` e mais ${resto}`}
          </Text>
        )}
      </Meio>
      {situacao}
    </Linha>
  )
}

/** A mesma entrada no computador, como cartão, com os primeiros itens. */
export function CartaoCompras() {
  const { lista, situacao } = useCompra()
  const resto = lista.length - MOSTRAR
  return (
    <Cartao asChild minW="0" minH="32" display="flex" flexDirection="column" alignItems="start" gap="3" _hover={{ borderColor: "border.controle" }}>
      <a href="#/compras">
        <Text fontSize="1.125rem" fontWeight="bold">
          Compras
        </Text>
        {lista.length > 0 && (
          <HStack gap="1.5" wrap="wrap">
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
        <Text as="span" mt="auto">
          {situacao}
        </Text>
      </a>
    </Cartao>
  )
}
