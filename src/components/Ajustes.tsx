import { Button, HStack, IconButton, Input, Stack } from "@chakra-ui/react"
import { useState } from "react"
import { Icone, Linha, Lista, Meio, Secao, SeletorTema, Tela } from "viver-melhor-ui"
import type { Area, Lugar } from "../tipos"
import { GRUPOS } from "./VisaoGeral"

type Props = {
  areas: Area[]
  salvar: (areas: Area[]) => void
  lugares: Lugar[]
  salvarLugares: (lugares: Lugar[]) => void
  onSair: () => void
}

const novoId = (prefixo: string) => `${prefixo}-${Date.now().toString(36)}`

/** Troca de lugar dois itens de `todos`, dados pela posição na lista visível. */
function trocarPosicao<T>(todos: T[], visiveis: T[], i: number, para: number) {
  const [a, b] = [todos.indexOf(visiveis[i]), todos.indexOf(visiveis[para])]
  const copia = [...todos]
  ;[copia[a], copia[b]] = [copia[b], copia[a]]
  return copia
}

export function Ajustes({ areas, salvar, lugares, salvarLugares, onSair }: Props) {
  const arquivadas = areas.filter((a) => a.arquivada)
  const trocar = (id: string, campos: Partial<Area>) => salvar(areas.map((a) => (a.id === id ? { ...a, ...campos } : a)))

  return (
    <Tela titulo="Ajustes" maxW="40rem">
      <SeletorTema />
      <Secao titulo="Áreas" ajuda="Toque no nome para mudar. Arquivar esconde a área e suas tarefas, sem apagar nada." />
      {GRUPOS.map((g) => {
        const lista = areas.filter((a) => a.grupo === g.id && !a.arquivada)
        return (
          <ListaNomes
            key={g.id}
            titulo={g.nome}
            nomeDe="Nome da área"
            novo="Nova área"
            rotuloNovo={`Nova área em ${g.nome}`}
            itens={lista}
            onRenomear={(id, nome) => trocar(id, { nome })}
            onMover={(i, para) => salvar(trocarPosicao(areas, lista, i, para))}
            onArquivar={(id) => trocar(id, { arquivada: true })}
            onAdicionar={(nome) => salvar([...areas, { id: novoId("area"), nome, grupo: g.id }])}
          />
        )
      })}
      <Arquivados titulo="Arquivadas" itens={arquivadas} onTrazer={(id) => trocar(id, { arquivada: false })} />
      <LugaresDeCompra lugares={lugares} salvar={salvarLugares} />
      <Button w="full" variant="outline" onClick={onSair}>
        Sair
      </Button>
    </Tela>
  )
}

function LugaresDeCompra({ lugares, salvar }: { lugares: Lugar[]; salvar: (l: Lugar[]) => void }) {
  const ativos = lugares.filter((l) => !l.arquivado)
  const trocar = (id: string, campos: Partial<Lugar>) => salvar(lugares.map((l) => (l.id === id ? { ...l, ...campos } : l)))
  return (
    <>
      <ListaNomes
        titulo="Lugares de compra"
        ajuda="A ordem aqui é a ordem dos filtros na lista de compras. Os itens de um lugar arquivado aparecem no primeiro da lista."
        nomeDe="Nome do lugar"
        novo="Novo lugar"
        rotuloNovo="Novo lugar de compra"
        itens={ativos}
        // Sempre fica pelo menos um lugar, para os itens terem onde aparecer.
        podeArquivar={ativos.length > 1}
        onRenomear={(id, nome) => trocar(id, { nome })}
        onMover={(i, para) => salvar(trocarPosicao(lugares, ativos, i, para))}
        onArquivar={(id) => trocar(id, { arquivado: true })}
        onAdicionar={(nome) => salvar([...lugares, { id: novoId("lugar"), nome }])}
      />
      <Arquivados titulo="Lugares arquivados" itens={lugares.filter((l) => l.arquivado)} onTrazer={(id) => trocar(id, { arquivado: false })} />
    </>
  )
}

/** Nomes que se renomeiam (tocando no nome), reordenam, arquivam e criam. Serve para áreas e lugares. */
function ListaNomes(props: {
  titulo: string
  ajuda?: string
  /** Rótulo do campo ao renomear, para leitor de tela: "Nome da área". */
  nomeDe: string
  novo: string
  rotuloNovo: string
  itens: { id: string; nome: string }[]
  podeArquivar?: boolean
  onRenomear: (id: string, nome: string) => void
  onMover: (i: number, para: number) => void
  onArquivar: (id: string) => void
  onAdicionar: (nome: string) => void
}) {
  const [nova, setNova] = useState("")
  const [renomeando, setRenomeando] = useState<string>()
  // Ao fechar a edição, o foco volta para o nome.
  const [ultima, setUltima] = useState<string>()
  const { itens } = props

  return (
    <Secao titulo={props.titulo} ajuda={props.ajuda}>
      {itens.length > 0 && (
        <Lista>
          {itens.map((a, i) =>
            a.id === renomeando ? (
              <Linha key={a.id}>
                <Renomear
                  nome={a.nome}
                  rotulo={`${props.nomeDe} ${a.nome}`}
                  onFechar={(novo) => {
                    if (novo && novo !== a.nome) props.onRenomear(a.id, novo)
                    setUltima(a.id)
                    setRenomeando(undefined)
                  }}
                />
              </Linha>
            ) : (
              // Com letra grande ou tela estreita, os botões descem em vez de espremer o nome.
              <Linha key={a.id} gap="1" wrap="wrap">
                <Meio minW="7rem">
                  <Button
                    autoFocus={a.id === ultima}
                    size="sm"
                    variant="plain"
                    px="0"
                    gap="1.5"
                    color="fg"
                    fontWeight="normal"
                    textAlign="start"
                    justifyContent="start"
                    overflowWrap="anywhere"
                    aria-label={`Mudar o nome: ${a.nome}`}
                    onClick={() => setRenomeando(a.id)}
                  >
                    {a.nome}
                    <Icone nome="editar" tamanho="1rem" color="fg.muted" />
                  </Button>
                </Meio>
                <HStack gap="1" ms="auto">
                  <IconButton size="sm" px="0" variant="ghost" color="fg.muted" disabled={i === 0} aria-label={`Subir ${a.nome}`} onClick={() => props.onMover(i, i - 1)}>
                    <Icone nome="cima" />
                  </IconButton>
                  <IconButton
                    size="sm"
                    px="0"
                    variant="ghost"
                    color="fg.muted"
                    disabled={i === itens.length - 1}
                    aria-label={`Descer ${a.nome}`}
                    onClick={() => props.onMover(i, i + 1)}
                  >
                    <Icone nome="baixo" />
                  </IconButton>
                  <Button
                    size="sm"
                    px="2.5"
                    variant="ghost"
                    disabled={props.podeArquivar === false}
                    aria-label={`Arquivar ${a.nome}`}
                    onClick={() => props.onArquivar(a.id)}
                  >
                    Arquivar
                  </Button>
                </HStack>
              </Linha>
            ),
          )}
        </Lista>
      )}
      <HStack
        as="form"
        gap="2.5"
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault()
          if (!nova.trim()) return
          props.onAdicionar(nova.trim())
          setNova("")
        }}
      >
        <Input aria-label={props.rotuloNovo} placeholder={props.novo} value={nova} onChange={(e) => setNova(e.target.value)} />
        <Button type="submit" variant="outline" disabled={!nova.trim()}>
          Adicionar
        </Button>
      </HStack>
    </Secao>
  )
}

function Arquivados({ titulo, itens, onTrazer }: { titulo: string; itens: { id: string; nome: string }[]; onTrazer: (id: string) => void }) {
  if (!itens.length) return null
  return (
    <Secao titulo={titulo}>
      <Lista>
        {itens.map((a) => (
          <Linha key={a.id}>
            <Meio>{a.nome}</Meio>
            <Button size="sm" variant="outline" aria-label={`Trazer de volta: ${a.nome}`} onClick={() => onTrazer(a.id)}>
              Trazer de volta
            </Button>
          </Linha>
        ))}
      </Lista>
    </Secao>
  )
}

/** Vazio mantém o nome que estava. */
function Renomear({ nome, rotulo, onFechar }: { nome: string; rotulo: string; onFechar: (novo?: string) => void }) {
  const [texto, setTexto] = useState(nome)
  return (
    <Stack
      as="form"
      w="full"
      gap="2"
      py="1"
      onSubmit={(e: React.FormEvent) => {
        e.preventDefault()
        onFechar(texto.trim())
      }}
    >
      <Input
        autoFocus
        aria-label={rotulo}
        autoComplete="off"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onFechar()}
      />
      <HStack gap="2" justify="end">
        <Button type="button" size="sm" variant="outline" onClick={() => onFechar()}>
          Cancelar
        </Button>
        <Button type="submit" size="sm" disabled={!texto.trim()}>
          Salvar nome
        </Button>
      </HStack>
    </Stack>
  )
}
