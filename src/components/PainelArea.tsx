import { Box, Button, Heading, Stack, Text } from "@chakra-ui/react"
import { useState } from "react"
import { useAcoes } from "../acoes"
import { estado, paraFazer } from "../tarefas"
import type { Area, Tarefa } from "../tipos"
import { ItemTarefa } from "./ItemTarefa"

export function PainelArea({ area }: { area: Area }) {
  const { tarefas, hoje, nova } = useAcoes()
  const [verConcluidas, setVerConcluidas] = useState(false)
  const daArea = tarefas.filter((t) => t.areaId === area.id)
  const fazer = paraFazer(daArea, hoje)
  const emDia = daArea.filter((t) => estado(t, hoje) === "em-dia").sort((a, b) => a.nome.localeCompare(b.nome))
  const concluidas = daArea
    .filter((t) => estado(t, hoje) === "concluida")
    .sort((a, b) => b.ultimaVez!.localeCompare(a.ultimaVez!) || a.nome.localeCompare(b.nome))

  return (
    <Stack gap="6" maxW="3xl">
      <Box>
        <Button asChild size="sm" variant="ghost" ms="-3">
          <a href="#/">← Visão geral</a>
        </Button>
        <Heading as="h2" size="xl">
          {area.nome}
        </Heading>
      </Box>
      <Lista titulo={`Para fazer (${fazer.length})`} tarefas={fazer}>
        <Text color="fg.muted">{daArea.length ? "Nada por agora." : "Ainda não tem tarefas aqui."}</Text>
      </Lista>
      <Button alignSelf="start" size="sm" variant="outline" onClick={() => nova(area.id)}>
        + Nova tarefa em {area.nome}
      </Button>
      {emDia.length > 0 && <Lista titulo={`Em dia (${emDia.length})`} tarefas={emDia} />}
      {concluidas.length > 0 && (
        <Box>
          <Button size="sm" variant="ghost" ms="-3" aria-expanded={verConcluidas} onClick={() => setVerConcluidas(!verConcluidas)}>
            {verConcluidas ? "Esconder" : "Ver"} concluídas ({concluidas.length})
          </Button>
          {verConcluidas && <Lista titulo="Concluídas" tarefas={concluidas} />}
        </Box>
      )}
    </Stack>
  )
}

function Lista({ titulo, tarefas, children }: { titulo: string; tarefas: Tarefa[]; children?: React.ReactNode }) {
  return (
    <section>
      <Heading as="h3" size="md" mb="2">
        {titulo}
      </Heading>
      {tarefas.length ? (
        <Stack as="ul" gap="2">
          {tarefas.map((t) => (
            <ItemTarefa key={t.id} tarefa={t} />
          ))}
        </Stack>
      ) : (
        children
      )}
    </section>
  )
}
