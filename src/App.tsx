import { Box, Button, Container, Heading, HStack, Stack, Text } from "@chakra-ui/react"
import { useCallback, useState } from "react"
import { Cabecalho, Mensagem } from "viver-melhor-ui"
import { type Acoes, ContextoAcoes } from "./acoes"
import { type AcoesCompras, ContextoCompras, semId } from "./acoesCompras"
import type { Aviso } from "./aviso"
import { Ajustes } from "./components/Ajustes"
import { BarraAviso } from "./components/BarraAviso"
import { CatalogoCompras } from "./components/CatalogoCompras"
import { Comecar } from "./components/Comecar"
import { DetalheItem } from "./components/DetalheItem"
import { EditorTarefa, type Rascunho } from "./components/EditorTarefa"
import { ListaCompras } from "./components/ListaCompras"
import { PainelArea } from "./components/PainelArea"
import { VisaoGeral } from "./components/VisaoGeral"
import { entrar, sair, useDados, useHoje, useRota, useUsuario } from "./dados"
import { usandoEmulador } from "./firebase"
import { CATALOGO, juntar, sugerirIcone } from "./compras"
import { antes, concluir, reabrir } from "./tarefas"
import type { ItemCompra, Tarefa } from "./tipos"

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
  const [itemAberto, setItemAberto] = useState<ItemCompra>()

  const fechar = () => setAviso(undefined)
  const barra = aviso && <BarraAviso aviso={aviso} onFechar={fechar} />
  const barraAviso = barra && (
    <Box position="fixed" bottom="calc(1rem + env(safe-area-inset-bottom))" insetX="4" maxW="lg" mx="auto" zIndex="toast">
      {barra}
    </Box>
  )

  if (!dados.tarefas || !dados.areas || !dados.compras || !dados.lugares)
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
  const itens = juntar(dados.compras)
  const lugares = dados.lugares.filter((l) => !l.arquivado)
  const compras: AcoesCompras = {
    itens,
    lugares,
    // Grava o item inteiro: um item do catálogo pode ainda não existir no banco.
    porNaLista: (i) => dados.gravarItem(i.id, { ...semId(i), naLista: true, mexidoEm: Date.now() }),
    comprar: (i) => {
      dados.gravarItem(i.id, { ...semId(i), naLista: false, detalhe: "", mexidoEm: Date.now() })
      setAviso({
        texto: `Comprado: ${i.nome}`,
        desfazer: () => dados.gravarItem(i.id, { naLista: true, detalhe: i.detalhe, mexidoEm: i.mexidoEm }),
      })
    },
    criar: (nome, lugarId) =>
      dados.criarItem({ nome, icone: sugerirIcone(nome), secao: "outros", lugarId, detalhe: "", naLista: true, mexidoEm: Date.now() }),
    abrir: (i) => {
      fechar()
      setItemAberto(i)
    },
  }
  const esquecer = (i: ItemCompra) => {
    const doCatalogo = CATALOGO.some((c) => c.id === i.id)
    if (doCatalogo) dados.gravarItem(i.id, { mexidoEm: 0 })
    else dados.apagarItem(i.id)
    setAviso({
      texto: doCatalogo ? `Saiu dos recentes: ${i.nome}` : `Apagado: ${i.nome}`,
      desfazer: () => dados.gravarItem(i.id, semId(i)),
    })
  }

  const apagar = (t: Tarefa) => {
    dados.apagar(t.id)
    setAviso({ texto: `Apagada: ${t.nome}`, desfazer: () => dados.restaurar(t) })
  }

  const areaAberta = areas.find((a) => rota === `#/area/${a.id}`)
  const ajustes = rota === "#/ajustes"
  const listaCompras = rota === "#/compras"
  const catalogo = rota === "#/compras/catalogo"

  return (
    <ContextoAcoes.Provider value={acoes}>
      <ContextoCompras.Provider value={compras}>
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
        ) : listaCompras ? (
          <ListaCompras />
        ) : catalogo ? (
          <CatalogoCompras />
        ) : ajustes ? (
          <Ajustes areas={dados.areas} salvar={dados.salvarAreas} lugares={dados.lugares} salvarLugares={dados.salvarLugares} />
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
      {itemAberto && (
        <DetalheItem
          // O item pode ter mudado em outro aparelho desde que foi aberto.
          item={itens.find((i) => i.id === itemAberto.id) ?? itemAberto}
          lugares={lugares}
          onFechar={() => setItemAberto(undefined)}
          onSalvar={(campos) => dados.gravarItem(itemAberto.id, { ...semId(itens.find((i) => i.id === itemAberto.id) ?? itemAberto), ...campos })}
          onEsquecer={() => esquecer(itens.find((i) => i.id === itemAberto.id) ?? itemAberto)}
        />
      )}
      {/* Com a tarefa ou o item aberto o aviso espera: por cima da janela ele não receberia o toque. */}
      {!comecando && !editando && !itemAberto && barraAviso}
      </ContextoCompras.Provider>
    </ContextoAcoes.Provider>
  )
}
