import { Button, SimpleGrid, Stack, Text } from "@chakra-ui/react"
import { Cartao, Icone, Linha, Lista, Meio, Secao, Tela } from "viver-melhor-ui"
import { useAcoes } from "../acoes"
import { porExtenso } from "../datas"
import { paraFazer } from "../tarefas"
import type { Area, Grupo } from "../tipos"
import { CartaoCompras, LinhaCompras } from "./CartaoCompras"
import { Fixadas } from "./Fixadas"
import { Situacao } from "./Situacao"

export const GRUPOS: { id: Grupo; nome: string }[] = [
  { id: "casa", nome: "Casa" },
  { id: "vida", nome: "Vida" },
]

export function VisaoGeral() {
  const { areas, hoje, nova } = useAcoes()
  return (
    <Tela
      titulo="O que fazer"
      detalhe={porExtenso(hoje)}
      acoes={
        <>
          <Button hideBelow="md" variant="outline" onClick={() => nova()}>
            <Icone nome="mais" />
            Nova tarefa
          </Button>
          <Button asChild size={{ base: "lg", md: "md" }}>
            <a href="#/comecar">
              <Icone nome="comecar" />
              Me ajuda a começar
            </a>
          </Button>
        </>
      }
    >
      <Button hideFrom="md" w="full" variant="outline" bg="bg.panel" onClick={() => nova()}>
        <Icone nome="mais" />
        Nova tarefa
      </Button>
      {areas.length > 0 && <Fixadas />}
      {!areas.length && (
        <Cartao>
          <Stack gap="3">
            <Text>Nenhuma área na lista. Você pode criar uma ou trazer uma arquivada de volta.</Text>
            <Button asChild variant="outline">
              <a href="#/ajustes">Abrir Ajustes</a>
            </Button>
          </Stack>
        </Cartao>
      )}
      {GRUPOS.map((g) => {
        const lista = areas.filter((a) => a.grupo === g.id)
        if (!lista.length) return null
        return (
          <Secao key={g.id} titulo={g.nome}>
            <Lista hideFrom="md">
              {g.id === "casa" && <LinhaCompras />}
              {lista.map((a) => (
                <LinhaArea key={a.id} area={a} />
              ))}
            </Lista>
            <SimpleGrid hideBelow="md" columns={{ md: 2, lg: 3, xl: 4 }} gap="4">
              {g.id === "casa" && <CartaoCompras />}
              {lista.map((a) => (
                <CartaoArea key={a.id} area={a} />
              ))}
            </SimpleGrid>
          </Secao>
        )
      })}
    </Tela>
  )
}

function useArea(area: Area) {
  const { tarefas, hoje } = useAcoes()
  const daArea = tarefas.filter((t) => t.areaId === area.id)
  const fazer = paraFazer(daArea, hoje)
  return { primeira: fazer[0]?.nome, situacao: <Situacao fazer={fazer.length} total={daArea.length} /> }
}

function LinhaArea({ area }: { area: Area }) {
  const { primeira, situacao } = useArea(area)
  return (
    <Linha href={`#/area/${area.id}`}>
      <Meio>
        <Text fontWeight="bold">{area.nome}</Text>
        {primeira && (
          <Text textStyle="sm" color="fg.muted">
            {primeira}
          </Text>
        )}
      </Meio>
      {situacao}
    </Linha>
  )
}

function CartaoArea({ area }: { area: Area }) {
  const { primeira, situacao } = useArea(area)
  return (
    <Cartao asChild minW="0" minH="32" display="flex" flexDirection="column" alignItems="start" gap="3" _hover={{ borderColor: "border.controle" }}>
      <a href={`#/area/${area.id}`}>
        <Text fontSize="1.125rem" fontWeight="bold" overflowWrap="anywhere">
          {area.nome}
        </Text>
        {primeira && (
          <Text color="fg.muted" lineClamp={2} overflowWrap="anywhere">
            {primeira}
          </Text>
        )}
        <Text as="span" mt="auto">
          {situacao}
        </Text>
      </a>
    </Cartao>
  )
}
