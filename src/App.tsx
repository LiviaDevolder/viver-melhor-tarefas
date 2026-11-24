import { Box, Button, Center, Container, Heading, HStack, Stack, Text } from "@chakra-ui/react"
import { useCallback, useState } from "react"
import { type Acoes, ContextoAcoes } from "./acoes"
import { Ajustes } from "./components/Ajustes"
import { Comecar } from "./components/Comecar"
import { EditorTarefa, type Rascunho } from "./components/EditorTarefa"
import { PainelArea } from "./components/PainelArea"
import { VisaoGeral } from "./components/VisaoGeral"
import { entrar, sair, useDados, useHoje, useRota, useUsuario } from "./dados"
import { usandoEmulador } from "./firebase"
import { antes, concluir, reabrir } from "./tarefas"
import type { Tarefa } from "./tipos"

export default function App() {
  const usuario = useUsuario()
  const [erro, setErro] = useState(false)
  if (usuario === undefined) return <Mensagem>Carregando…</Mensagem>
  if (!usuario)
    return (
      <Mensagem>
        <Stack align="center" gap="4" textAlign="center">
          <Heading size="2xl">Tarefas</Heading>
          <Text color="fg.muted">O que precisa ser feito, por área da casa e da vida.</Text>
          <Button colorPalette="teal" onClick={() => entrar().catch(() => setErro(true))}>
            Entrar com Google
          </Button>
          {erro && <Text>Não consegui entrar. Tente de novo.</Text>}
        </Stack>
      </Mensagem>
    )
  return <Logado key={usuario.uid} uid={usuario.uid} />
}

interface Aviso {
  texto: string
  desfazer?: () => void
}

function Logado({ uid }: { uid: string }) {
  const [aviso, setAviso] = useState<Aviso>()
  const onErro = useCallback((texto: string) => setAviso({ texto }), [])
  const dados = useDados(uid, onErro)
  const hoje = useHoje()
  const rota = useRota()
  const [editando, setEditando] = useState<Rascunho>()
  const [comecando, setComecando] = useState(false)

  const fechar = () => setAviso(undefined)
  const barra = aviso && <BarraAviso aviso={aviso} onFechar={fechar} />
  const barraAviso = barra && (
    <Box position="fixed" bottom="calc(1rem + env(safe-area-inset-bottom))" insetX="4" maxW="lg" mx="auto" zIndex="toast">
      {barra}
    </Box>
  )

  if (!dados.tarefas || !dados.areas)
    return (
      <>
        <Mensagem>Carregando…</Mensagem>
        {barraAviso}
      </>
    )

  const areas = dados.areas.filter((a) => !a.arquivada)
  const visiveis = new Set(areas.map((a) => a.id))
  const acoes: Acoes = {
    hoje,
    areas,
    tarefas: dados.tarefas.filter((t) => visiveis.has(t.areaId)),
    nova: (areaId) => setEditando({ areaId }),
    editar: (tarefa) => setEditando({ tarefa }),
    concluir: (t) => {
      dados.mudar(t.id, concluir(t, hoje))
      setAviso({ texto: `Feita: ${t.nome}`, desfazer: () => dados.mudar(t.id, antes(t)) })
    },
    reabrir: (t) => {
      dados.mudar(t.id, reabrir(t))
      setAviso({ texto: `Voltou para a lista: ${t.nome}`, desfazer: () => dados.mudar(t.id, antes(t)) })
    },
    fazerPasso: (t, p) => {
      dados.mudar(t.id, { passos: t.passos.map((x) => (x.id === p.id ? { ...x, feito: true } : x)) })
      setAviso({ texto: `Passo feito: ${p.texto}`, desfazer: () => dados.mudar(t.id, { passos: t.passos }) })
    },
  }
  const apagar = (t: Tarefa) => {
    dados.apagar(t.id)
    setAviso({ texto: `Apagada: ${t.nome}`, desfazer: () => dados.restaurar(t) })
  }

  const areaAberta = areas.find((a) => rota === `#/area/${a.id}`)
  const ajustes = rota === "#/ajustes"

  return (
    <ContextoAcoes.Provider value={acoes}>
      <Box as="header" position="sticky" top="0" bg="bg" zIndex="docked" borderBottomWidth="1px">
        <Container maxW="6xl" px={{ base: "4", md: "6" }} py="2">
          <HStack gap="2" wrap="wrap" justify="space-between">
            <HStack gap="3">
              <Heading size="lg">
                <a href="#/">Tarefas</a>
              </Heading>
              {usandoEmulador && (
                <Text textStyle="xs" color="fg.muted">
                  modo teste
                </Text>
              )}
            </HStack>
            <HStack gap="2" wrap="wrap">
              <Button size="sm" colorPalette="teal" onClick={() => {
                  fechar()
                  setComecando(true)
                }}>
                Me ajuda a começar
              </Button>
              <Button size="sm" variant="outline" onClick={() => acoes.nova(areaAberta?.id)}>
                + Nova tarefa
              </Button>
            </HStack>
          </HStack>
        </Container>
      </Box>

      <Container as="main" maxW="6xl" px={{ base: "4", md: "6" }} pt="4" pb="28">
        {areaAberta ? (
          <PainelArea area={areaAberta} />
        ) : ajustes ? (
          <Ajustes areas={dados.areas} salvar={dados.salvarAreas} />
        ) : (
          <>
            <VisaoGeral />
            <HStack mt="8" gap="4">
              <Button asChild size="sm" variant="ghost">
                <a href="#/ajustes">Ajustes</a>
              </Button>
              <Button size="sm" variant="ghost" onClick={sair}>
                Sair
              </Button>
            </HStack>
          </>
        )}
      </Container>

      {comecando && <Comecar aviso={barra} onFechar={() => setComecando(false)} />}
      {editando && (
        <EditorTarefa
          rascunho={editando}
          onFechar={() => setEditando(undefined)}
          onCriar={(t) => {
            dados.criar(t)
            setAviso({ texto: `Guardada: ${t.nome}` })
          }}
          onMudar={dados.mudar}
          onApagar={apagar}
        />
      )}
      {!comecando && barraAviso}
    </ContextoAcoes.Provider>
  )
}

function BarraAviso({ aviso, onFechar }: { aviso: Aviso; onFechar: () => void }) {
  return (
    <HStack role="status" bg="bg.inverted" color="fg.inverted" rounded="lg" ps="4" pe="2" py="2" gap="1">
      <Text flex="1" minW="0" lineClamp={2}>
        {aviso.texto}
      </Text>
      {aviso.desfazer && (
        <Button
          size="sm"
          variant="plain"
          color="fg.inverted"
          textDecoration="underline"
          onClick={() => {
            aviso.desfazer!()
            onFechar()
          }}
        >
          Desfazer
        </Button>
      )}
      <Button size="sm" variant="plain" color="fg.inverted" onClick={onFechar}>
        Fechar aviso
      </Button>
    </HStack>
  )
}

function Mensagem({ children }: { children: React.ReactNode }) {
  return (
    <Center minH="100dvh" p="6">
      {children}
    </Center>
  )
}
