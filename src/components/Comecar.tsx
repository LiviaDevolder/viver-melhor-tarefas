import { Box, Button, Heading, HStack, Stack, Text } from "@chakra-ui/react"
import { useState } from "react"
import { Cartao, Escolha, Icone, Tela } from "viver-melhor-ui"
import { useAcoes } from "../acoes"
import { ENERGIAS, TEMPOS } from "../opcoes"
import { motivo, sugerir } from "../sugestao"
import { proximoPasso } from "../tarefas"
import type { Energia, Tempo } from "../tipos"

export function Comecar() {
  const { tarefas, areas, hoje, concluir, fazerPasso } = useAcoes()
  const [energia, setEnergia] = useState<Energia | null>(null)
  const [tempo, setTempo] = useState<Tempo | null>(null)
  const [puladas, setPuladas] = useState<string[]>([])

  const lista = energia && tempo ? sugerir(tarefas, { energia, tempo }, hoje) : []
  const t = lista.find((x) => !puladas.includes(x.id))
  const passo = t && proximoPasso(t)

  return (
    <Tela titulo="Me ajuda a começar" maxW="36rem">
      <Escolha titulo="Minha energia agora" opcoes={ENERGIAS} valor={energia} onChange={(v) => (setEnergia(v), setPuladas([]))} />
      <Escolha titulo="Tempo que tenho" opcoes={TEMPOS} valor={tempo} onChange={(v) => (setTempo(v), setPuladas([]))} />

      <Box aria-live="polite">
        {!energia || !tempo ? (
          <Text color="fg.muted">Escolha a energia e o tempo para ver uma sugestão.</Text>
        ) : t ? (
          <Cartao borderWidth="2px" borderColor="marinho.solid">
            <Stack gap="3" overflowWrap="anywhere">
              <Text color="fg.muted">
                {areas.find((a) => a.id === t.areaId)?.nome}
                {passo && ` · ${t.nome}`}
              </Text>
              <Heading as="h2" fontSize="1.625rem" lineHeight="1.2" fontWeight="bold">
                {passo ? passo.texto : t.nome}
              </Heading>
              <Text>
                {passo && "Só este passo. "}
                {motivo(t, hoje)}
              </Text>
              {t.nota && (
                <Text textStyle="sm" color="fg.muted" whiteSpace="pre-wrap">
                  {t.nota}
                </Text>
              )}
              <Button size="lg" onClick={() => (passo ? fazerPasso(t, passo) : concluir(t))}>
                <Icone nome="certo" />
                {passo ? "Fiz este passo" : "Fiz"}
              </Button>
              <HStack gap="2.5">
                <Button flex="1" variant="outline" onClick={() => setPuladas([...puladas, t.id])}>
                  Outra
                </Button>
                <Button asChild flex="1" variant="outline">
                  <a href="#/">Agora não</a>
                </Button>
              </HStack>
            </Stack>
          </Cartao>
        ) : lista.length ? (
          <Vazio titulo="Você já viu todas" texto="Essas eram todas as que cabem agora.">
            <Button variant="outline" onClick={() => setPuladas([])}>
              Ver de novo
            </Button>
          </Vazio>
        ) : energia === "alta" && tempo === 60 ? (
          <Vazio titulo="Nada para fazer agora" texto="Nenhuma tarefa está na hora de ser feita." />
        ) : (
          <Vazio titulo="Nada cabe agora" texto="Nada cabe nessa energia e nesse tempo. Tudo bem parar por aqui.">
            <Button variant="outline" onClick={() => (setEnergia("alta"), setTempo(60), setPuladas([]))}>
              Mostrar mesmo o que não cabe
            </Button>
          </Vazio>
        )}
      </Box>
    </Tela>
  )
}

function Vazio({ titulo, texto, children }: { titulo: string; texto: string; children?: React.ReactNode }) {
  return (
    <Cartao>
      <Stack gap="3">
        <Heading as="h2" fontSize="1.375rem" lineHeight="1.3" fontWeight="bold">
          {titulo}
        </Heading>
        <Text>{texto}</Text>
        {children}
      </Stack>
    </Cartao>
  )
}
