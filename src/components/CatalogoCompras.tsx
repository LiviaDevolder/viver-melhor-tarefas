import { Button, HStack, Text } from "@chakra-ui/react"
import { Secao, Tela } from "viver-melhor-ui"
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
    <Tela titulo="Catálogo" detalhe="Escuro = já está na lista. Segure um item para mudar o lugar, a seção ou o ícone." voltar={{ href: "#/compras", rotulo: "Compras" }} maxW="48rem">
      {/* Botões e não links: o endereço (#/...) é a tela, não um ponto da página. */}
      <HStack as="nav" aria-label="Seções" wrap="wrap" gap="2">
        {secoes.map((s) => (
          <Button
            key={s.id}
            size="sm"
            minH="11"
            rounded="full"
            variant="outline"
            bg="bg.panel"
            onClick={() => document.getElementById(`secao-${s.id}`)?.scrollIntoView({ block: "start" })}
          >
            {s.nome}
          </Button>
        ))}
      </HStack>

      {secoes.map((s) => (
        <Secao key={s.id} id={`secao-${s.id}`} titulo={s.nome} scrollMarginTop="4">
          <GradeItens>
            {s.itens.map((i) => (
              <QuadradoItem key={i.id} item={i} onToque={() => (i.naLista ? comprar(i) : porNaLista(i))} onDetalhe={() => abrir(i)} />
            ))}
          </GradeItens>
        </Secao>
      ))}
      <Text textStyle="sm" color="fg.muted">
        Não achou? Digite o nome na busca da lista de compras para criar.
      </Text>
    </Tela>
  )
}
