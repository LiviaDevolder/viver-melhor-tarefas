import { Box, Button, Heading, HStack, Input, Stack, Text } from "@chakra-ui/react"
import { useState } from "react"
import { SeletorTema } from "viver-melhor-ui"
import type { Area, Grupo, Lugar } from "../tipos"
import { GRUPOS } from "./VisaoGeral"

type Props = {
  areas: Area[]
  salvar: (areas: Area[]) => void
  lugares: Lugar[]
  salvarLugares: (lugares: Lugar[]) => void
}

const novoId = (prefixo: string) => `${prefixo}-${Date.now().toString(36)}`

/** Troca de lugar dois itens de `todos`, dados pela posição na lista visível. */
function trocarPosicao<T>(todos: T[], visiveis: T[], i: number, para: number) {
  const [a, b] = [todos.indexOf(visiveis[i]), todos.indexOf(visiveis[para])]
  const copia = [...todos]
  ;[copia[a], copia[b]] = [copia[b], copia[a]]
  return copia
}

export function Ajustes({ areas, salvar, lugares, salvarLugares }: Props) {
  const arquivadas = areas.filter((a) => a.arquivada)
  const trocar = (id: string, campos: Partial<Area>) => salvar(areas.map((a) => (a.id === id ? { ...a, ...campos } : a)))

  return (
    <Stack gap="8" maxW="2xl">
      <Box>
        <Button asChild size="sm" variant="ghost" ms="-3">
          <a href="#/">← Visão geral</a>
        </Button>
        <Heading as="h2" size="xl">
          Ajustes
        </Heading>
      </Box>
      <SeletorTema />
      <LugaresDeCompra lugares={lugares} salvar={salvarLugares} />
      <Box>
        <Heading as="h3" size="lg" mb="1">
          Áreas
        </Heading>
        <Text color="fg.muted">Arquivar esconde a área e suas tarefas, sem apagar nada.</Text>
      </Box>
      {GRUPOS.map((g) => {
        const lista = areas.filter((a) => a.grupo === g.id && !a.arquivada)
        return (
          <ListaNomes
            key={g.id}
            titulo={g.nome}
            tipo="área"
            novo="Nova área"
            itens={lista}
            onRenomear={(id, nome) => trocar(id, { nome })}
            onMover={(i, para) => salvar(trocarPosicao(areas, lista, i, para))}
            onArquivar={(id) => trocar(id, { arquivada: true })}
            onAdicionar={(nome) => salvar([...areas, { id: novoId("area"), nome, grupo: g.id as Grupo }])}
          />
        )
      })}
      <Arquivados titulo="Arquivadas" itens={arquivadas} onTrazer={(id) => trocar(id, { arquivada: false })} />
    </Stack>
  )
}

function LugaresDeCompra({ lugares, salvar }: { lugares: Lugar[]; salvar: (l: Lugar[]) => void }) {
  const ativos = lugares.filter((l) => !l.arquivado)
  const trocar = (id: string, campos: Partial<Lugar>) => salvar(lugares.map((l) => (l.id === id ? { ...l, ...campos } : l)))
  return (
    <Stack as="section" gap="3" p="4" borderWidth="1px" borderColor="marinho.border" rounded="xl" bg="bg.panel">
      <Box>
        <Heading as="h3" size="lg" mb="1">
          Lugares de compra
        </Heading>
        <Text color="fg.muted">
          A ordem aqui é a ordem dos filtros na lista. Os itens de um lugar arquivado aparecem no primeiro da lista.
        </Text>
      </Box>
      <ListaNomes
        tipo="lugar"
        novo="Novo lugar"
        itens={ativos}
        // Sempre fica pelo menos um lugar, para os itens terem onde aparecer.
        podeArquivar={ativos.length > 1}
        onRenomear={(id, nome) => trocar(id, { nome })}
        onMover={(i, para) => salvar(trocarPosicao(lugares, ativos, i, para))}
        onArquivar={(id) => trocar(id, { arquivado: true })}
        onAdicionar={(nome) => salvar([...lugares, { id: novoId("lugar"), nome }])}
      />
      <Arquivados titulo="Arquivados" itens={lugares.filter((l) => l.arquivado)} onTrazer={(id) => trocar(id, { arquivado: false })} />
    </Stack>
  )
}

function ListaNomes(props: {
  titulo?: string
  /** "área", "lugar": vai nos rótulos para leitor de tela. */
  tipo: string
  novo: string
  itens: { id: string; nome: string }[]
  podeArquivar?: boolean
  onRenomear: (id: string, nome: string) => void
  onMover: (i: number, para: number) => void
  onArquivar: (id: string) => void
  onAdicionar: (nome: string) => void
}) {
  const [nova, setNova] = useState("")
  const { itens, tipo } = props
  const rotuloNovo = props.titulo ? `${props.novo} em ${props.titulo}` : props.novo

  return (
    <section>
      {props.titulo && (
        <Heading as="h4" size="md" mb="2">
          {props.titulo}
        </Heading>
      )}
      <Stack gap="2">
        {itens.map((a, i) => (
          <HStack key={a.id} gap="1">
            <Input
              key={a.nome}
              aria-label={`Nome d${tipo === "área" ? "a" : "o"} ${tipo} ${a.nome}`}
              defaultValue={a.nome}
              onBlur={(e) => {
                const novo = e.target.value.trim()
                if (!novo) e.target.value = a.nome
                else if (novo !== a.nome) props.onRenomear(a.id, novo)
              }}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            />
            <Button size="sm" variant="ghost" disabled={i === 0} aria-label={`Subir ${a.nome}`} onClick={() => props.onMover(i, i - 1)}>
              ↑
            </Button>
            <Button size="sm" variant="ghost" disabled={i === itens.length - 1} aria-label={`Descer ${a.nome}`} onClick={() => props.onMover(i, i + 1)}>
              ↓
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={props.podeArquivar === false}
              aria-label={`Arquivar ${a.nome}`}
              onClick={() => props.onArquivar(a.id)}
            >
              Arquivar
            </Button>
          </HStack>
        ))}
        <HStack
          as="form"
          mt="1"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault()
            if (!nova.trim()) return
            props.onAdicionar(nova.trim())
            setNova("")
          }}
        >
          <Input aria-label={rotuloNovo} placeholder={props.novo} value={nova} onChange={(e) => setNova(e.target.value)} />
          <Button type="submit" variant="outline" disabled={!nova.trim()}>
            Adicionar
          </Button>
        </HStack>
      </Stack>
    </section>
  )
}

function Arquivados({ titulo, itens, onTrazer }: { titulo: string; itens: { id: string; nome: string }[]; onTrazer: (id: string) => void }) {
  if (!itens.length) return null
  return (
    <section>
      <Heading as="h4" size="md" mb="2">
        {titulo}
      </Heading>
      <Stack gap="2">
        {itens.map((a) => (
          <HStack key={a.id} justify="space-between">
            <Text>{a.nome}</Text>
            <Button size="sm" variant="outline" aria-label={`Trazer ${a.nome} de volta`} onClick={() => onTrazer(a.id)}>
              Trazer de volta
            </Button>
          </HStack>
        ))}
      </Stack>
    </section>
  )
}
