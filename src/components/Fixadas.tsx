import { Button, HStack, SimpleGrid, Stack, Text } from "@chakra-ui/react"
import { Cartao, Icone, Meio, Secao } from "viver-melhor-ui"
import { useAcoes } from "../acoes"
import { estado, fixadas, proximoPasso, textoTempo } from "../tarefas"
import type { Tarefa } from "../tipos"
import { Alfinete } from "./Alfinete"

/** O topo de "O que fazer": as tarefas que a pessoa fixou, para ficarem sempre à vista. */
export function Fixadas() {
  const { tarefas, hoje, limiteFixadas } = useAcoes()
  const lista = fixadas(tarefas, hoje)
  const valor = limiteFixadas === null ? String(lista.length) : `${lista.length} de ${limiteFixadas}`

  return (
    <Secao
      titulo="Fixadas"
      valor={lista.length ? <Text as="span" fontWeight="normal" color="fg.muted" textStyle="sm">{valor}</Text> : undefined}
    >
      {lista.length ? (
        <SimpleGrid as="ul" columns={{ base: 1, md: 2, xl: 3 }} gap="2.5">
          {lista.map((t) => (
            <CartaoFixada key={t.id} tarefa={t} />
          ))}
        </SimpleGrid>
      ) : (
        <Cartao borderStyle="dashed" borderColor="colorPalette.muted" bg="colorPalette.subtle">
          <HStack align="start" gap="3">
            <Alfinete color="colorPalette.fg" mt="0.5" />
            <Stack gap="1">
              <Text fontWeight="bold">Deixe o importante à vista</Text>
              <Text textStyle="sm" color="fg.muted">
                Toque no alfinete de uma tarefa, dentro da área dela, para ela aparecer aqui.
                {limiteFixadas !== null && (
                  <>
                    {" "}
                    Cabem até {limiteFixadas}, e dá para mudar em <a href="#/ajustes" style={{ textDecoration: "underline" }}>Ajustes</a>.
                  </>
                )}
              </Text>
            </Stack>
          </HStack>
        </Cartao>
      )}
    </Secao>
  )
}

function CartaoFixada({ tarefa: t }: { tarefa: Tarefa }) {
  const { hoje, areas, concluir } = useAcoes()
  const e = estado(t, hoje)
  const area = areas.find((a) => a.id === t.areaId)
  const passo = e === "fazer" ? proximoPasso(t) : undefined
  const tempo = textoTempo(t, hoje)
  // Mesma regra do cartão da área: conta mensal em dia não tem o que concluir.
  const podeFazer = e === "fazer" || t.repeticao.tipo === "ritmo"

  return (
    <Cartao as="li" listStyleType="none" minW="0" bg="colorPalette.subtle" borderColor="colorPalette.muted">
      <HStack align="center" gap="3">
        <Meio>
          <Text fontWeight="bold" overflowWrap="anywhere">
            {t.nome}
          </Text>
          <Text textStyle="sm" color="fg.muted" overflowWrap="anywhere">
            {area && <a href={`#/area/${area.id}`}>{area.nome}</a>}
            {area && tempo && " · "}
            {tempo}
          </Text>
          {passo && (
            <Text textStyle="sm" color="fg.muted" overflowWrap="anywhere">
              Próximo passo: {passo.texto}
            </Text>
          )}
        </Meio>
        {podeFazer && (
          <Button size="sm" variant="outline" bg="bg.panel" aria-label={`Fiz: ${t.nome}`} onClick={() => concluir(t)}>
            <Icone nome="certo" tamanho="1.125rem" />
            Fiz
          </Button>
        )}
      </HStack>
    </Cartao>
  )
}
