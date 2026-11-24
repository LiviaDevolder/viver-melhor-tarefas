import { Box, Button, Container, Heading, HStack, Stack, Text } from "@chakra-ui/react"
import { useCallback, useState } from "react"
import { Cabecalho, Mensagem } from "viver-melhor-ui"
import { type Acoes, ContextoAcoes } from "./acoes"
import type { Aviso } from "./aviso"
import { Ajustes } from "./components/Ajustes"
import { BarraAviso } from "./components/BarraAviso"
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
          <Button onClick={() => entrar().catch(() => setErro(true))}>
            Entrar com Google
          </Button>
          {erro && <Text>Não consegui entrar. Tente de novo.</Text>}
        </Stack>
      </Mensagem>
    )
  return <Logado key={usuario.uid} uid={usuario.uid} />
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
      <Cabecalho nome="Tarefas" href="#/" detalhe={usandoEmulador && "modo teste"}>
        <Button
          size="sm"
          onClick={() => {
            fechar()
            setComecando(true)
          }}
        >
          Me ajuda a começar
        </Button>
        <Button size="sm" variant="outline" onClick={() => acoes.nova(areaAberta?.id)}>
          + Nova tarefa
        </Button>
      </Cabecalho>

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
      {/* Com a tarefa aberta o aviso espera: por cima da janela ele não receberia o toque. */}
      {!comecando && !editando && barraAviso}
    </ContextoAcoes.Provider>
  )
}
