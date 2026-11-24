import { Box, Button, HStack, Text } from "@chakra-ui/react"
import { Cartao } from "viver-melhor-ui"
import { useAcoes } from "../acoes"
import { estado, proximoPasso, textoTempo } from "../tarefas"
import type { Tarefa } from "../tipos"

export function ItemTarefa({ tarefa: t }: { tarefa: Tarefa }) {
  const { hoje, editar, concluir, reabrir, fazerPasso } = useAcoes()
  const e = estado(t, hoje)
  const passo = e === "fazer" ? proximoPasso(t) : undefined
  const feitos = t.passos.filter((p) => p.feito).length
  const tempo = textoTempo(t, hoje)

  return (
    <Cartao as="li" listStyleType="none" p="3">
      <HStack justify="space-between" align="start" gap="3">
        <Box minW="0" overflowWrap="anywhere">
          <Text fontWeight="medium">{t.nome}</Text>
          {tempo && (
            <Text textStyle="sm" color="fg.muted">
              {tempo}
            </Text>
          )}
          {t.nota && (
            <Text textStyle="sm" color="fg.muted" whiteSpace="pre-wrap">
              {t.nota}
            </Text>
          )}
        </Box>
        <HStack gap="1" flexShrink="0">
          <Button size="sm" variant="ghost" onClick={() => editar(t)} aria-label={`Editar ${t.nome}`}>
            Editar
          </Button>
          {e === "concluida" ? (
            <Button size="sm" variant="outline" onClick={() => reabrir(t)} aria-label={`Reabrir ${t.nome}`}>
              Reabrir
            </Button>
          ) : (
            // Conta mensal em dia não tem o que concluir; um ritmo pode ser feito antes da hora.
            (e === "fazer" || t.repeticao.tipo === "ritmo") && (
              <Button size="sm" variant="outline" onClick={() => concluir(t)} aria-label={`Concluir ${t.nome}`}>
                Fiz
              </Button>
            )
          )}
        </HStack>
      </HStack>
      {passo && (
        <HStack mt="2" pt="2" borderTopWidth="1px" justify="space-between" gap="3">
          <Box minW="0" overflowWrap="anywhere">
            <Text textStyle="sm" color="fg.muted">
              Próximo passo ({feitos + 1} de {t.passos.length})
            </Text>
            <Text>{passo.texto}</Text>
          </Box>
          <Button size="sm" variant="subtle" flexShrink="0" onClick={() => fazerPasso(t, passo)}>
            Passo feito
          </Button>
        </HStack>
      )}
      {e === "fazer" && !passo && t.passos.length > 0 && (
        <Text mt="2" textStyle="sm" color="fg.muted">
          Todos os passos feitos. Falta só marcar a tarefa.
        </Text>
      )}
    </Cartao>
  )
}
