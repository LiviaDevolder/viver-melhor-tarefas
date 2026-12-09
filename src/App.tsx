import { Box, Button, Stack, Text } from "@chakra-ui/react"
import { useCallback, useState } from "react"
import { Aviso as Alerta, Casca, Entrada, Mensagem } from "viver-melhor-ui"
import { type Acoes, ContextoAcoes } from "./acoes"
import type { Aviso } from "./aviso"
import { Ajustes } from "./components/Ajustes"
import { BarraAviso } from "./components/BarraAviso"
import { Comecar } from "./components/Comecar"
import { EditorTarefa } from "./components/EditorTarefa"
import { EnergiaTempo } from "./components/EnergiaTempo"
import { PainelArea } from "./components/PainelArea"
import { VisaoGeral } from "./components/VisaoGeral"
import { entrar, sair, useDados, useHoje, useRota, useUsuario } from "./dados"
import { useEditor } from "./editor"
import { usandoEmulador } from "./firebase"
import { type Mudanca, trocarNasTarefas } from "./parametros"
import { antes, concluir, reabrir } from "./tarefas"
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

  if (!dados.tarefas || !dados.areas || !dados.parametros)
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
  const acoes: Acoes = {
    hoje,
    areas,
    parametros: dados.parametros,
    tarefas: dados.tarefas.filter((t) => visiveis.has(t.areaId)),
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
  }
  const apagar = (t: Tarefa) => {
    dados.apagar(t.id)
    setAviso({ texto: `Apagada: ${t.nome}`, desfazer: () => dados.restaurar(t) })
  }

  /** Grava os parâmetros novos e leva as tarefas das opções tiradas para as que ficaram. */
  const mudarParametros = ({ parametros, troca }: Mudanca, texto?: string) => {
    const anteriores = dados.parametros!
    const afetadas = trocarNasTarefas(dados.tarefas!, troca)
    dados.salvarParametros(parametros)
    for (const { tarefa, campos } of afetadas) dados.mudar(tarefa.id, campos)
    if (texto)
      setAviso({
        texto,
        desfazer: () => {
          dados.salvarParametros(anteriores)
          for (const { tarefa } of afetadas) dados.mudar(tarefa.id, { energia: tarefa.energia, tempo: tarefa.tempo })
        },
      })
  }

  const areaAberta = areas.find((a) => rota === `#/area/${a.id}`)
  const comecar = rota === "#/comecar"
  const energiaTempo = rota === "#/ajustes/energia-tempo"
  const ajustes = rota === "#/ajustes" || energiaTempo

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
        ) : energiaTempo ? (
          <EnergiaTempo parametros={dados.parametros} tarefas={dados.tarefas} mudar={mudarParametros} />
        ) : ajustes ? (
          <Ajustes areas={dados.areas} parametros={dados.parametros} salvar={dados.salvarAreas} onSair={sair} />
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
