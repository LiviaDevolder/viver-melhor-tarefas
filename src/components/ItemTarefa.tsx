import { Button, HStack, IconButton, Stack, Text } from "@chakra-ui/react"
import { Cartao, Icone, Meio } from "viver-melhor-ui"
import { useAcoes } from "../acoes"
import { estado, proximoPasso, textoTempo } from "../tarefas"
import type { Tarefa } from "../tipos"
import { Alfinete } from "./Alfinete"

export function ItemTarefa({ tarefa: t }: { tarefa: Tarefa }) {
  const { hoje, editar, concluir, reabrir, fazerPasso, alternarFixada } = useAcoes()
  const e = estado(t, hoje)
  const passo = e === "fazer" ? proximoPasso(t) : undefined
  const feitos = t.passos.filter((p) => p.feito).length
  const tempo = textoTempo(t, hoje)

  return (
    <Cartao as="li" listStyleType="none">
      <Stack gap="3">
        <HStack align="start" gap="2.5">
          <Meio>
            <Text fontWeight="bold">{t.nome}</Text>
            {tempo && (
              <Text textStyle="sm" color="fg.muted">
                {tempo}
              </Text>
            )}
          </Meio>
          {e !== "concluida" && (
            <IconButton
              size="sm"
              px="0"
              variant={t.fixada ? "solid" : "outline"}
              color={t.fixada ? undefined : "fg.muted"}
              aria-pressed={!!t.fixada}
              aria-label={`${t.fixada ? "Soltar" : "Fixar"} ${t.nome}`}
              onClick={() => alternarFixada(t)}
            >
              <Alfinete cheio={!!t.fixada} />
            </IconButton>
          )}
          <IconButton size="sm" px="0" variant="ghost" color="fg.muted" aria-label={`Editar ${t.nome}`} onClick={() => editar(t)}>
            <Icone nome="editar" />
          </IconButton>
        </HStack>
        {t.nota && (
          <Text textStyle="sm" color="fg.muted" whiteSpace="pre-wrap" overflowWrap="anywhere">
            {t.nota}
          </Text>
        )}
        {passo && (
          <Stack gap="2" p="3" bg="bg.subtle" borderRadius="xl" overflowWrap="anywhere">
            <Text textStyle="sm" color="fg.muted">
              Próximo passo ({feitos + 1} de {t.passos.length})
            </Text>
            <Text>{passo.texto}</Text>
            <Button size="sm" variant="subtle" aria-label={`Passo feito: ${passo.texto}`} onClick={() => fazerPasso(t, passo)}>
              <Icone nome="certo" tamanho="1.125rem" />
              Passo feito
            </Button>
          </Stack>
        )}
        {e === "fazer" && !passo && t.passos.length > 0 && (
          <Text textStyle="sm" color="fg.muted">
            Todos os passos feitos. Falta só marcar a tarefa.
          </Text>
        )}
        {e === "concluida" ? (
          <Button size="sm" variant="outline" aria-label={`Reabrir ${t.nome}`} onClick={() => reabrir(t)}>
            Reabrir
          </Button>
        ) : (
          // Conta mensal em dia não tem o que concluir; um ritmo pode ser feito antes da hora.
          (e === "fazer" || t.repeticao.tipo === "ritmo") && (
            <Button size="sm" variant="outline" aria-label={`Fiz: ${t.nome}`} onClick={() => concluir(t)}>
              <Icone nome="certo" tamanho="1.125rem" />
              Fiz
            </Button>
          )
        )}
      </Stack>
    </Cartao>
  )
}
