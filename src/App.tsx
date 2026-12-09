import { Box, Button, Stack, Text } from "@chakra-ui/react"
import { useCallback, useState } from "react"
import { Aviso as Alerta, Casca, Entrada, Mensagem } from "viver-melhor-ui"
import { type Acoes, ContextoAcoes } from "./acoes"
import type { Aviso } from "./aviso"
import { Ajustes } from "./components/Ajustes"
import { BarraAviso } from "./components/BarraAviso"
import { Comecar } from "./components/Comecar"
import { EditorTarefa } from "./components/EditorTarefa"
import { PainelArea } from "./components/PainelArea"
import { VisaoGeral } from "./components/VisaoGeral"
import { entrar, sair, useDados, useHoje, useRota, useUsuario } from "./dados"
import { useEditor } from "./editor"
import { usandoEmulador } from "./firebase"
import { useContadorNoIcone } from "./contador"
import { antes, cabeMaisUma, concluir, contarNoIcone, reabrir } from "./tarefas"
import type { Tarefa } from "./tipos"

export default function App() {
  const usuario = useUsuario()
  const [erro, setErro] = useState(false)
  if (usuario === undefined) return <Mensagem>Carregando…</Mensagem>
  if (!usuario)
    return (
      <Entrada nome="Tarefas" icone="tarefas" frase="O que precisa ser feito, por área da casa e da vida.">
        {erro && <Alerta role="alert">Não consegui entrar. Tente de novo.</Alerta>}
        <Button
          size="lg"
          w="full"
          onClick={() => {
            setErro(false)
            entrar().catch(() => setErro(true))
          }}
        >
          Entrar com Google
        </Button>
      </Entrada>
    )
  return <Logado key={usuario.uid} uid={usuario.uid} />
}

function Logado({ uid }: { uid: string }) {
  const [aviso, setAviso] = useState<Aviso>()
  const onErro = useCallback((texto: string) => setAviso({ texto }), [])
  const dados = useDados(uid, onErro)
  const hoje = useHoje()
  const rota = useRota()
  const { editando, abrirEditor, fecharEditor } = useEditor()

  const fechar = () => setAviso(undefined)

  // Só conta tarefas de áreas não arquivadas, como o resto da tela.
  const areasVisiveis = new Set(dados.areas?.filter((a) => !a.arquivada).map((a) => a.id))
  useContadorNoIcone(contarNoIcone(dados.tarefas?.filter((t) => areasVisiveis.has(t.areaId)) ?? [], hoje))

  if (!dados.tarefas || !dados.areas)
    return (
      <Mensagem>
        {aviso ? (
          <Stack gap="4" maxW="md">
            <Alerta role="alert">{aviso.texto}</Alerta>
            <Button onClick={() => location.reload()}>Recarregar a página</Button>
          </Stack>
        ) : (
          <Text role="status">Carregando…</Text>
        )}
      </Mensagem>
    )

  const areas = dados.areas.filter((a) => !a.arquivada)
  const visiveis = new Set(areas.map((a) => a.id))
  const tarefas = dados.tarefas.filter((t) => visiveis.has(t.areaId))
  const limiteFixadas = dados.limiteFixadas
  const acoes: Acoes = {
    hoje,
    areas,
    tarefas,
    limiteFixadas,
    nova: (areaId) => abrirEditor({ areaId }),
    editar: (tarefa) => abrirEditor({ tarefa }),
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
    alternarFixada: (t) => {
      if (t.fixada) {
        dados.mudar(t.id, { fixada: false })
        setAviso({ texto: `Solta: ${t.nome}`, desfazer: () => dados.mudar(t.id, { fixada: true }) })
        return
      }
      const quantas = tarefas.filter((x) => x.fixada).length
      if (!cabeMaisUma(quantas, limiteFixadas)) {
        // Se o limite baixou depois de fixar, pode ter mais fixadas do que o limite.
        const ja = quantas === limiteFixadas ? `Já tem ${quantas} fixadas.` : `Já tem ${quantas} fixadas e o limite é ${limiteFixadas}.`
        setAviso({ texto: `${ja} Solte uma para fixar esta, ou mude o limite em Ajustes.` })
        return
      }
      dados.mudar(t.id, { fixada: true })
      setAviso({ texto: `Fixada: ${t.nome}`, desfazer: () => dados.mudar(t.id, { fixada: false }) })
    },
  }
  const apagar = (t: Tarefa) => {
    dados.apagar(t.id)
    setAviso({ texto: `Apagada: ${t.nome}`, desfazer: () => dados.restaurar(t) })
  }

  const areaAberta = areas.find((a) => rota === `#/area/${a.id}`)
  const comecar = rota === "#/comecar"
  const ajustes = rota === "#/ajustes"

  return (
    <ContextoAcoes.Provider value={acoes}>
      <Casca
        nome="Tarefas"
        icone="tarefas"
        detalhe={usandoEmulador && "modo teste"}
        itens={[
          { href: "#/", rotulo: "Início", icone: "inicio", atual: !comecar && !ajustes },
          { href: "#/comecar", rotulo: "Começar", icone: "comecar", atual: comecar },
          { href: "#/ajustes", rotulo: "Ajustes", icone: "ajustes", atual: ajustes },
        ]}
      >
        {areaAberta ? (
          <PainelArea key={areaAberta.id} area={areaAberta} />
        ) : comecar ? (
          <Comecar />
        ) : ajustes ? (
          <Ajustes
            areas={dados.areas}
            salvar={dados.salvarAreas}
            limiteFixadas={limiteFixadas}
            salvarLimiteFixadas={dados.salvarLimiteFixadas}
            onSair={sair}
          />
        ) : (
          <VisaoGeral />
        )}
        {/* Com a tarefa aberta o aviso espera: por cima da janela ele não receberia o toque. */}
        {aviso && !editando && (
          <Box
            position="sticky"
            bottom={{ base: "calc(5.75rem + env(safe-area-inset-bottom))", md: "6" }}
            px={{ base: "4", md: "8" }}
            pb={{ base: "6", md: "0" }}
            w="full"
            maxW={{ md: "xl" }}
            zIndex="toast"
            pointerEvents="none"
          >
            <BarraAviso aviso={aviso} onFechar={fechar} />
          </Box>
        )}
      </Casca>

      {editando && (
        <EditorTarefa
          rascunho={editando}
          onFechar={fecharEditor}
          onCriar={(t) => {
            dados.criar(t)
            setAviso({ texto: `Guardada: ${t.nome}` })
          }}
          onMudar={dados.mudar}
          onApagar={apagar}
        />
      )}
    </ContextoAcoes.Provider>
  )
}
