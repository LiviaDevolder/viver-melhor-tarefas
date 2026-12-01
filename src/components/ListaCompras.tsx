import { Box, Button, HStack, Input, InputGroup, Stack, Text } from "@chakra-ui/react"
import { useState } from "react"
import { BotaoEscolha, Cartao, Icone, Secao, Tela } from "viver-melhor-ui"
import { useCompras } from "../acoesCompras"
import { buscar, existe, lugarDe, naLista, porLugar, recentes, sugerirIcone, textoContagemCompras } from "../compras"
import type { ItemCompra } from "../tipos"
import { IconeItem } from "./IconeItem"
import { GradeItens, QuadradoItem } from "./QuadradoItem"

const TUDO = "tudo"

export function ListaCompras() {
  const { itens, lugares, porNaLista, comprar, criar, abrir } = useCompras()
  const [busca, setBusca] = useState("")
  const [escolhido, setFiltro] = useState(TUDO)
  const [editando, setEditando] = useState(false)

  const lista = naLista(itens)
  // Um lugar arquivado enquanto filtrado volta para "Tudo".
  const lugarFiltro = lugares.find((l) => l.id === escolhido)
  const filtro = lugarFiltro ? escolhido : TUDO
  const doFiltro = (i: ItemCompra) => filtro === TUDO || lugarDe(i, lugares) === filtro

  const grupos = porLugar(lista.filter(doFiltro), lugares)
  const ultimos = recentes(itens.filter(doFiltro))
  const resultados = buscar(itens, busca)
  const podeCriar = busca.trim() !== "" && !existe(itens, busca)
  const lugarNovo = lugarFiltro?.id ?? lugares[0].id

  function enviar(e: React.FormEvent) {
    e.preventDefault()
    const primeiro = resultados[0]
    if (primeiro && !primeiro.naLista) porNaLista(primeiro)
    else if (podeCriar) criar(busca.trim(), lugarNovo)
    setBusca("")
  }

  const quadrado = (i: ItemCompra, grande = false) => (
    <QuadradoItem
      key={i.id}
      item={i}
      grande={grande}
      editando={editando}
      onToque={() => (i.naLista ? comprar(i) : porNaLista(i))}
      onDetalhe={() => abrir(i)}
    />
  )

  return (
    <Tela titulo="Compras" detalhe={textoContagemCompras(lista.length)} maxW="48rem">
      <form onSubmit={enviar}>
        <InputGroup startElement={<Icone nome="buscar" tamanho="1.25rem" />}>
          <Input
            size="lg"
            bg="bg.panel"
            aria-label="Adicionar ou buscar item"
            placeholder="Adicionar ou buscar item"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setBusca("")}
            autoComplete="off"
            enterKeyHint="done"
          />
        </InputGroup>
      </form>

      {busca.trim() ? (
        <>
          {resultados.length > 0 && (
            <Secao titulo="No catálogo" ajuda="Toque para pôr ou tirar da lista. Enter põe o primeiro.">
              <GradeItens>{resultados.map((i) => quadrado(i))}</GradeItens>
            </Secao>
          )}
          {podeCriar && (
            <Button
              variant="outline"
              borderStyle="dashed"
              bg="bg.panel"
              justifyContent="start"
              h="auto"
              py="3"
              gap="3"
              whiteSpace="normal"
              textAlign="start"
              onClick={() => {
                criar(busca.trim(), lugarNovo)
                setBusca("")
              }}
            >
              {/* A prévia do ícone que o item vai ganhar. */}
              <Box
                boxSize="11"
                rounded="lg"
                flexShrink="0"
                display="flex"
                alignItems="center"
                justifyContent="center"
                bg="marinho.subtle"
                color="marinho.fg"
              >
                <IconeItem chave={sugerirIcone(busca)} nome={busca.trim()} tamanho={24} />
              </Box>
              Criar “{busca.trim()}” como item novo
            </Button>
          )}
        </>
      ) : (
        <>
          <HStack as="nav" aria-label="Onde comprar" wrap="wrap" gap="2">
            {[{ id: TUDO, nome: "Tudo" }, ...lugares].map((l) => {
              const n = lista.filter((i) => l.id === TUDO || lugarDe(i, lugares) === l.id).length
              if (l.id !== TUDO && n === 0 && filtro !== l.id) return null
              return (
                <BotaoEscolha key={l.id} marcado={filtro === l.id} minH="11" rounded="full" onClick={() => setFiltro(l.id)}>
                  {l.nome}
                  <Text as="span" fontWeight="normal" opacity={0.85}>
                    {n}
                  </Text>
                </BotaoEscolha>
              )
            })}
            <Button asChild size="sm" minH="11" variant="ghost" aria-label="Editar lugares de compra">
              <a href="#/ajustes">Editar</a>
            </Button>
          </HStack>

          <Secao
            titulo="Para comprar"
            ajuda={editando ? "Toque num item para mudar o detalhe, o lugar ou o ícone. Segurar o item também abre." : undefined}
            valor={
              lista.length > 0 && (
                <Button size="sm" variant="ghost" aria-pressed={editando} onClick={() => setEditando(!editando)}>
                  {editando ? "Pronto" : "Editar itens"}
                </Button>
              )
            }
          >
            {grupos.length ? (
              <Stack gap="4">
                {grupos.map((g) => (
                  <Box key={g.lugar.id}>
                    {filtro === TUDO && (
                      <Text as="h3" textStyle="xs" fontWeight="semibold" color="fg.muted" textTransform="uppercase" letterSpacing="wide" mb="1.5">
                        {g.lugar.nome}
                      </Text>
                    )}
                    <GradeItens>{g.itens.map((i) => quadrado(i, true))}</GradeItens>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Cartao>
                <Text color="fg.muted">
                  {lugarFiltro
                    ? `Nada para comprar em ${lugarFiltro.nome.toLowerCase()}.`
                    : "Nada para comprar. Toque num item dos recentes ou busque acima."}
                </Text>
              </Cartao>
            )}
          </Secao>

          {ultimos.length > 0 && (
            <Secao titulo="Recentes" ajuda="Toque para pôr na lista.">
              <GradeItens>{ultimos.map((i) => quadrado(i))}</GradeItens>
            </Secao>
          )}

          <Button asChild w="full" variant="outline" bg="bg.panel">
            <a href="#/compras/catalogo">Ver catálogo por seção</a>
          </Button>
        </>
      )}
    </Tela>
  )
}
