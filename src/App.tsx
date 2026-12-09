import { Box, Button, Stack, Text } from "@chakra-ui/react"
import { useCallback, useState } from "react"
import { Aviso as Alerta, Casca, Entrada, Mensagem } from "viver-melhor-ui"
import { type Acoes, ContextoAcoes } from "./acoes"
import { type AcoesCompras, ContextoCompras, semId } from "./acoesCompras"
import type { Aviso } from "./aviso"
import { Ajustes } from "./components/Ajustes"
import { BarraAviso } from "./components/BarraAviso"
import { FaixaVersao } from "./components/FaixaVersao"
import { CatalogoCompras } from "./components/CatalogoCompras"
import { Comecar } from "./components/Comecar"
import { DetalheItem } from "./components/DetalheItem"
import { EditorTarefa } from "./components/EditorTarefa"
import { ListaCompras } from "./components/ListaCompras"
import { EnergiaTempo } from "./components/EnergiaTempo"
import { PainelArea } from "./components/PainelArea"
import { VisaoGeral } from "./components/VisaoGeral"
import { entrar, sair, useDados, useHoje, useRota, useUsuario } from "./dados"
import { useEditor } from "./editor"
import { usandoEmulador } from "./firebase"
import { CATALOGO, juntar, sugerirIcone } from "./compras"
import { useContadorNoIcone } from "./contador"
import { useVersaoNova } from "./versao"
import { type Mudanca, trocarNasTarefas } from "./parametros"
import { antes, cabeMaisUma, concluir, contarNoIcone, reabrir } from "./tarefas"
import type { ItemCompra, Tarefa } from "./tipos"

export default function App() {
  const usuario = useUsuario()
  const [erro, setErro] = useState(false)
  // Aqui em cima, para procurar versão nova já na tela de entrar.
  const versao = useVersaoNova()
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
  return <Logado key={usuario.uid} uid={usuario.uid} versao={versao} />
}

function Logado({ uid, versao }: { uid: string; versao: ReturnType<typeof useVersaoNova> }) {
  const [aviso, setAviso] = useState<Aviso>()
  const onErro = useCallback((texto: string) => setAviso({ texto }), [])
  const dados = useDados(uid, onErro)
  const hoje = useHoje()
  const rota = useRota()
  const { editando, abrirEditor, fecharEditor } = useEditor()
  const [itemAberto, setItemAberto] = useState<ItemCompra>()

  const fechar = () => setAviso(undefined)

  // Só conta tarefas de áreas não arquivadas, como o resto da tela.
  const areasVisiveis = new Set(dados.areas?.filter((a) => !a.arquivada).map((a) => a.id))
  useContadorNoIcone(contarNoIcone(dados.tarefas?.filter((t) => areasVisiveis.has(t.areaId)) ?? [], hoje))

  if (!dados.tarefas || !dados.areas || !dados.parametros || !dados.compras || !dados.lugares)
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
    parametros: dados.parametros,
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
  // O item pode ter mudado em outro aparelho desde que foi aberto.
  const aberto = itemAberto && (itens.find((i) => i.id === itemAberto.id) ?? itemAberto)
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
  const listaCompras = rota === "#/compras"
  const catalogo = rota === "#/compras/catalogo"

  return (
    <ContextoAcoes.Provider value={acoes}>
      <ContextoCompras.Provider value={compras}>
        <Casca
          nome="Tarefas"
          icone="tarefas"
          detalhe={usandoEmulador && "modo teste"}
          itens={[
            { href: "#/", rotulo: "Início", icone: "inicio", atual: !comecar && !ajustes && !listaCompras && !catalogo },
            { href: "#/compras", rotulo: "Compras", icone: "compras", atual: listaCompras || catalogo },
            { href: "#/comecar", rotulo: "Começar", icone: "comecar", atual: comecar },
            { href: "#/ajustes", rotulo: "Ajustes", icone: "ajustes", atual: ajustes },
          ]}
        >
          {areaAberta ? (
            <PainelArea key={areaAberta.id} area={areaAberta} />
          ) : listaCompras ? (
            <ListaCompras />
          ) : catalogo ? (
            <CatalogoCompras />
          ) : comecar ? (
            <Comecar />
          ) : energiaTempo ? (
            <EnergiaTempo parametros={dados.parametros} tarefas={dados.tarefas} mudar={mudarParametros} />
          ) : ajustes ? (
            <Ajustes
              areas={dados.areas}
              parametros={dados.parametros}
              salvar={dados.salvarAreas}
              lugares={dados.lugares}
              salvarLugares={dados.salvarLugares}
              limiteFixadas={limiteFixadas}
              salvarLimiteFixadas={dados.salvarLimiteFixadas}
              onSair={sair}
            />
          ) : (
            <VisaoGeral />
          )}
          {/* Com a tarefa ou o item aberto os avisos esperam: por cima da janela ele não receberia o toque. */}
          {(aviso || versao.nova) && !editando && !aberto && (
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
              {/* O aviso do que acabou de acontecer vem antes; a versão nova espera ele sumir. */}
              {aviso ? <BarraAviso aviso={aviso} onFechar={fechar} /> : <FaixaVersao onAtualizar={versao.atualizar} onFechar={versao.dispensar} />}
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
        {aberto && (
          <DetalheItem
            item={aberto}
            lugares={lugares}
            onFechar={() => setItemAberto(undefined)}
            onSalvar={(campos) => dados.gravarItem(aberto.id, { ...semId(aberto), ...campos })}
            onEsquecer={() => esquecer(aberto)}
          />
        )}
      </ContextoCompras.Provider>
    </ContextoAcoes.Provider>
  )
}
