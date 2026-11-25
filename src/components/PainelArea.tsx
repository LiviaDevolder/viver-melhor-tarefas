import { Button, Stack, Text } from "@chakra-ui/react"
import { useState } from "react"
import { Cartao, Icone, Secao, Tela } from "viver-melhor-ui"
import { useAcoes } from "../acoes"
import { estado, paraFazer, textoSituacao } from "../tarefas"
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
    <Tela titulo={area.nome} detalhe={textoSituacao(fazer.length, daArea.length)} voltar={{ href: "#/", rotulo: "Início" }} maxW="48rem">
      <Secao titulo={`Para fazer (${fazer.length})`}>
        {fazer.length ? (
          <Tarefas lista={fazer} />
        ) : (
          <Cartao>
            <Text>{daArea.length ? "Nada por agora." : "Ainda não tem tarefas aqui."}</Text>
          </Cartao>
        )}
      </Secao>
      <Button w="full" variant="outline" onClick={() => nova(area.id)}>
        <Icone nome="mais" />
        Nova tarefa em {area.nome}
      </Button>
      {emDia.length > 0 && (
        <Secao titulo={`Em dia (${emDia.length})`}>
          <Tarefas lista={emDia} />
        </Secao>
      )}
      {concluidas.length > 0 && (
        <>
          <Button w="full" variant="outline" aria-expanded={verConcluidas} onClick={() => setVerConcluidas(!verConcluidas)}>
            {verConcluidas ? "Esconder" : "Ver"} concluídas ({concluidas.length})
            <Icone nome={verConcluidas ? "cima" : "baixo"} tamanho="1.125rem" />
          </Button>
          {verConcluidas && <Tarefas lista={concluidas} />}
        </>
      )}
    </Tela>
  )
}

function Tarefas({ lista }: { lista: Tarefa[] }) {
  return (
    <Stack as="ul" gap="2.5">
      {lista.map((t) => (
        <ItemTarefa key={t.id} tarefa={t} />
      ))}
    </Stack>
  )
}
