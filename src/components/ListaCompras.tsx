import { Box, Button, Heading, HStack, Input, InputGroup, Stack, Text } from "@chakra-ui/react"
import { Search } from "lucide-react"
import { useState } from "react"
import { useCompras } from "../acoesCompras"
import { buscar, existe, lugarDe, naLista, porLugar, recentes, sugerirIcone, textoContagemCompras } from "../compras"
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
  const doFiltro = (i: (typeof itens)[number]) => filtro === TUDO || lugarDe(i, lugares) === filtro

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

  const quadrado = (i: (typeof itens)[number], grande = false) => (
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
    <Stack gap="5" maxW="3xl">
      <Box>
        <Button asChild size="sm" variant="ghost" ms="-3">
          <a href="#/">← Visão geral</a>
        </Button>
        <HStack justify="space-between" align="baseline">
          <Heading as="h2" size="xl">
            Compras
          </Heading>
          <Text textStyle="sm" color="fg.muted">
            {textoContagemCompras(lista.length)}
          </Text>
        </HStack>
      </Box>

      <form onSubmit={enviar}>
        <InputGroup startElement={<Search size={18} aria-hidden />}>
          <Input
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
        <Stack gap="4">
          {resultados.length > 0 && (
            <section>
              <Heading as="h3" size="sm" mb="2">
                No catálogo
              </Heading>
              <GradeItens>{resultados.map((i) => quadrado(i))}</GradeItens>
              <Text mt="2" textStyle="sm" color="fg.muted">
                Toque para pôr ou tirar da lista. Enter põe o primeiro.
              </Text>
            </section>
          )}
          {podeCriar && (
            <Button
              variant="outline"
              borderStyle="dashed"
              justifyContent="start"
              h="auto"
              py="3"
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
        </Stack>
      ) : (
        <>
          <HStack as="nav" aria-label="Onde comprar" wrap="wrap" gap="1.5">
            {[{ id: TUDO, nome: "Tudo" }, ...lugares].map((l) => {
              const n = lista.filter((i) => l.id === TUDO || lugarDe(i, lugares) === l.id).length
              if (l.id !== TUDO && n === 0 && filtro !== l.id) return null
              const ativo = filtro === l.id
              return (
                <Button
                  key={l.id}
                  size="sm"
                  rounded="full"
                  variant={ativo ? "solid" : "outline"}
                  aria-pressed={ativo}
                  onClick={() => setFiltro(l.id)}
                >
                  {l.nome}
                  <Text as="span" fontWeight="normal" opacity={0.85}>
                    {n}
                  </Text>
                </Button>
              )
            })}
            <Button asChild size="sm" variant="ghost" aria-label="Editar lugares de compra">
              <a href="#/ajustes">Editar</a>
            </Button>
          </HStack>

          <section>
            <HStack justify="space-between" mb="2">
              <Heading as="h3" size="md">
                Para comprar
              </Heading>
              {lista.length > 0 && (
                <Button size="sm" variant="ghost" aria-pressed={editando} onClick={() => setEditando(!editando)}>
                  {editando ? "Pronto" : "Editar itens"}
                </Button>
              )}
            </HStack>
            {editando && (
              <Text mb="2" textStyle="sm" color="fg.muted">
                Toque num item para mudar o detalhe, o lugar ou o ícone. Segurar o item também abre.
              </Text>
            )}
            {grupos.length ? (
              <Stack gap="4">
                {grupos.map((g) => (
                  <Box key={g.lugar.id}>
                    {filtro === TUDO && (
                      <Heading as="h4" textStyle="xs" fontWeight="semibold" color="fg.muted" textTransform="uppercase" letterSpacing="wide" mb="1.5">
                        {g.lugar.nome}
                      </Heading>
                    )}
                    <GradeItens>{g.itens.map((i) => quadrado(i, true))}</GradeItens>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Text p="5" borderWidth="1px" borderStyle="dashed" borderColor="border.controle" rounded="xl" textStyle="sm" color="fg.muted" textAlign="center">
                {lugarFiltro
                  ? `Nada para comprar em ${lugarFiltro.nome.toLowerCase()}.`
                  : "Nada para comprar. Toque num item dos recentes ou busque acima."}
              </Text>
            )}
          </section>

          {ultimos.length > 0 && (
            <section>
              <HStack justify="space-between" align="baseline" mb="2">
                <Heading as="h3" size="md">
                  Recentes
                </Heading>
                <Text textStyle="sm" color="fg.muted">
                  toque para pôr na lista
                </Text>
              </HStack>
              <GradeItens>{ultimos.map((i) => quadrado(i))}</GradeItens>
            </section>
          )}

          <Button asChild variant="outline">
            <a href="#/compras/catalogo">Ver catálogo por seção</a>
          </Button>
        </>
      )}
    </Stack>
  )
}
