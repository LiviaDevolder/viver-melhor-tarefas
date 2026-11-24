import { Box, Button, Heading, HStack, Input, Stack, Text } from "@chakra-ui/react"
import { useState } from "react"
import { SeletorTema } from "viver-melhor-ui"
import type { Area, Grupo } from "../tipos"
import { GRUPOS } from "./VisaoGeral"

type Props = { areas: Area[]; salvar: (areas: Area[]) => void }

export function Ajustes({ areas, salvar }: Props) {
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
      <Text color="fg.muted">Arquivar esconde a área e suas tarefas, sem apagar nada.</Text>
      {GRUPOS.map((g) => (
        <GrupoAreas key={g.id} grupo={g.id} nome={g.nome} areas={areas} salvar={salvar} trocar={trocar} />
      ))}
      {arquivadas.length > 0 && (
        <section>
          <Heading as="h3" size="md" mb="2">
            Arquivadas
          </Heading>
          <Stack gap="2">
            {arquivadas.map((a) => (
              <HStack key={a.id} justify="space-between">
                <Text>{a.nome}</Text>
                <Button size="sm" variant="outline" aria-label={`Trazer ${a.nome} de volta`} onClick={() => trocar(a.id, { arquivada: false })}>
                  Trazer de volta
                </Button>
              </HStack>
            ))}
          </Stack>
        </section>
      )}
    </Stack>
  )
}

function GrupoAreas({ grupo, nome, areas, salvar, trocar }: Props & { grupo: Grupo; nome: string; trocar: (id: string, c: Partial<Area>) => void }) {
  const [nova, setNova] = useState("")
  const lista = areas.filter((a) => a.grupo === grupo && !a.arquivada)

  function mover(i: number, para: number) {
    const [a, b] = [areas.indexOf(lista[i]), areas.indexOf(lista[para])]
    const copia = [...areas]
    ;[copia[a], copia[b]] = [copia[b], copia[a]]
    salvar(copia)
  }

  return (
    <section>
      <Heading as="h3" size="md" mb="2">
        {nome}
      </Heading>
      <Stack gap="2">
        {lista.map((a, i) => (
          <HStack key={a.id} gap="1">
            <Input
              key={a.nome}
              aria-label={`Nome da área ${a.nome}`}
              defaultValue={a.nome}
              onBlur={(e) => {
                const novo = e.target.value.trim()
                if (!novo) e.target.value = a.nome
                else if (novo !== a.nome) trocar(a.id, { nome: novo })
              }}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            />
            <Button size="sm" variant="ghost" disabled={i === 0} aria-label={`Subir ${a.nome}`} onClick={() => mover(i, i - 1)}>
              ↑
            </Button>
            <Button size="sm" variant="ghost" disabled={i === lista.length - 1} aria-label={`Descer ${a.nome}`} onClick={() => mover(i, i + 1)}>
              ↓
            </Button>
            <Button size="sm" variant="ghost" aria-label={`Arquivar ${a.nome}`} onClick={() => trocar(a.id, { arquivada: true })}>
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
            salvar([...areas, { id: `area-${Date.now().toString(36)}`, nome: nova.trim(), grupo }])
            setNova("")
          }}
        >
          <Input aria-label={`Nova área em ${nome}`} placeholder="Nova área" value={nova} onChange={(e) => setNova(e.target.value)} />
          <Button type="submit" variant="outline" disabled={!nova.trim()}>
            Adicionar
          </Button>
        </HStack>
      </Stack>
    </section>
  )
}
