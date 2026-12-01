import { Box, Button, Heading, HStack, Stack, Text } from "@chakra-ui/react"
import { useCompras } from "../acoesCompras"
import { SECOES } from "../compras"
import { GradeItens, QuadradoItem } from "./QuadradoItem"

export function CatalogoCompras() {
  const { itens, porNaLista, comprar, abrir } = useCompras()
  const secoes = SECOES.map((s) => ({
    ...s,
    itens: itens.filter((i) => i.secao === s.id).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")),
  })).filter((s) => s.itens.length > 0)

  return (
    <Stack gap="5" maxW="3xl">
      <Box>
        <Button asChild size="sm" variant="ghost" ms="-3">
          <a href="#/compras">← Compras</a>
        </Button>
        <HStack justify="space-between" align="baseline">
          <Heading as="h2" size="xl">
            Catálogo
          </Heading>
          <Text textStyle="sm" color="fg.muted">
            escuro = já na lista
          </Text>
        </HStack>
      </Box>

      {/* Botões e não links: o endereço (#/...) é a tela, não um ponto da página. */}
      <HStack as="nav" aria-label="Seções" wrap="wrap" gap="1.5">
        {secoes.map((s) => (
          <Button
            key={s.id}
            size="sm"
            rounded="full"
            variant="outline"
            onClick={() => document.getElementById(`secao-${s.id}`)?.scrollIntoView({ block: "start" })}
          >
            {s.nome}
          </Button>
        ))}
      </HStack>

      {secoes.map((s) => (
        <section key={s.id} id={`secao-${s.id}`} style={{ scrollMarginTop: "1rem" }}>
          <Heading as="h3" size="md" mb="2">
            {s.nome}
          </Heading>
          <GradeItens>
            {s.itens.map((i) => (
              <QuadradoItem key={i.id} item={i} onToque={() => (i.naLista ? comprar(i) : porNaLista(i))} onDetalhe={() => abrir(i)} />
            ))}
          </GradeItens>
        </section>
      ))}
      <Text textStyle="sm" color="fg.muted">
        Segure um item para mudar o lugar, a seção ou o ícone.
      </Text>
    </Stack>
  )
}
