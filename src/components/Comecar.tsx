import { Box, Button, Dialog, Heading, HStack, Portal, Stack, Text } from "@chakra-ui/react"
import { useState } from "react"
import { useAcoes } from "../acoes"
import { motivo, sugerir } from "../sugestao"
import { proximoPasso } from "../tarefas"
import type { Energia, Tempo } from "../tipos"
import { ENERGIAS, Escolha, TEMPOS } from "./Escolha"

export function Comecar({ aviso, onFechar }: { aviso: React.ReactNode; onFechar: () => void }) {
  const { tarefas, areas, hoje, concluir, fazerPasso } = useAcoes()
  const [energia, setEnergia] = useState<Energia | null>(null)
  const [tempo, setTempo] = useState<Tempo | null>(null)
  const [puladas, setPuladas] = useState<string[]>([])

  const lista = energia && tempo ? sugerir(tarefas, { energia, tempo }, hoje) : []
  const t = lista.find((x) => !puladas.includes(x.id))
  const passo = t && proximoPasso(t)

  return (
    <Dialog.Root open onOpenChange={(e) => !e.open && onFechar()} size={{ mdDown: "full", md: "md" }} scrollBehavior="inside">
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Me ajuda a começar</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap="5">
                <Escolha titulo="Minha energia agora" opcoes={ENERGIAS} valor={energia} onChange={(v) => (setEnergia(v), setPuladas([]))} />
                <Escolha titulo="Tempo que tenho" opcoes={TEMPOS} valor={tempo} onChange={(v) => (setTempo(v), setPuladas([]))} />

                {energia && tempo && (
                  <Box borderWidth="1px" rounded="lg" p="4" aria-live="polite">
                    {t ? (
                      <Stack gap="3">
                        <Box overflowWrap="anywhere">
                          <Text textStyle="sm" color="fg.muted">
                            {areas.find((a) => a.id === t.areaId)?.nome}
                            {passo && ` · ${t.nome}`}
                          </Text>
                          <Heading as="h3" size="xl">
                            {passo ? passo.texto : t.nome}
                          </Heading>
                          <Text mt="1">
                            {passo && "Só este passo. "}
                            {motivo(t, hoje)}
                          </Text>
                          {t.nota && (
                            <Text mt="1" textStyle="sm" color="fg.muted" whiteSpace="pre-wrap">
                              {t.nota}
                            </Text>
                          )}
                        </Box>
                        <HStack wrap="wrap">
                          <Button colorPalette="teal" onClick={() => (passo ? fazerPasso(t, passo) : concluir(t))}>
                            {passo ? "Fiz este passo" : "Fiz"}
                          </Button>
                          <Button variant="outline" onClick={() => setPuladas([...puladas, t.id])}>
                            Outra
                          </Button>
                          <Button variant="ghost" onClick={onFechar}>
                            Agora não
                          </Button>
                        </HStack>
                      </Stack>
                    ) : lista.length ? (
                      <Stack gap="3" align="start">
                        <Text>Você já viu todas as que cabem agora.</Text>
                        <Button variant="outline" onClick={() => setPuladas([])}>
                          Ver de novo
                        </Button>
                      </Stack>
                    ) : energia === "alta" && tempo === 60 ? (
                      <Text>Nada para fazer agora.</Text>
                    ) : (
                      <Stack gap="3" align="start">
                        <Text>Nada cabe nessa energia e nesse tempo. Tudo bem parar por aqui.</Text>
                        <Button variant="outline" onClick={() => (setEnergia("alta"), setTempo(60), setPuladas([]))}>
                          Mostrar mesmo o que não cabe
                        </Button>
                      </Stack>
                    )}
                  </Box>
                )}
                {/* Aqui dentro, porque fora da janela o Desfazer não receberia o toque. */}
                {aviso}
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="outline" onClick={onFechar}>
                Fechar
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
