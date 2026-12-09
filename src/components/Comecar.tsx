import { Box, Button, Heading, HStack, Stack, Text } from "@chakra-ui/react"
import { useState } from "react"
import { Cartao, Escolha, Icone, Linha, Lista, Meio, Secao, Tela } from "viver-melhor-ui"
import { useAcoes } from "../acoes"
import { maiorTempo, nivel, opcoesEnergia, opcoesTempo } from "../parametros"
import { deFora, falta, motivo, sugerir } from "../sugestao"
import { proximoPasso } from "../tarefas"
import type { Energia, Parametros, Tarefa, Tempo } from "../tipos"

export function Comecar() {
  const { tarefas, areas, parametros: p, hoje, concluir, fazerPasso } = useAcoes()
  const [escolhaEnergia, setEnergia] = useState<Energia | null>(null)
  const [escolhaTempo, setTempo] = useState<Tempo | null>(null)
  const [puladas, setPuladas] = useState<string[]>([])
  // Uma opção tirada em outro aparelho deixa de valer.
  const energia = nivel(p, escolhaEnergia) >= 0 ? escolhaEnergia : null
  const tempo = escolhaTempo !== null && p.tempos.includes(escolhaTempo) ? escolhaTempo : null
  const maiorEnergia = p.energias[p.energias.length - 1].id
  const tudo = energia === maiorEnergia && tempo === maiorTempo(p)

  const lista = energia && tempo ? sugerir(tarefas, { energia, tempo }, p, hoje) : []
  const fora = deFora(tarefas, p, hoje)
  const t = lista.find((x) => !puladas.includes(x.id))
  const passo = t && proximoPasso(t)

  return (
    <Tela titulo="Me ajuda a começar" maxW="36rem">
      <Escolha titulo="Minha energia agora" opcoes={opcoesEnergia(p)} valor={energia} onChange={(v) => (setEnergia(v), setPuladas([]))} />
      <Escolha titulo="Tempo que tenho" opcoes={opcoesTempo(p)} valor={tempo} onChange={(v) => (setTempo(v), setPuladas([]))} />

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
        ) : tudo && !fora.length ? (
          <Vazio titulo="Nada para fazer agora" texto="Nenhuma tarefa está na hora de ser feita." />
        ) : (
          <Stack gap="6">
            <Vazio titulo="Nada cabe agora" texto="Nada cabe nessa energia e nesse tempo. Tudo bem parar por aqui.">
              {!tudo && (
                <Button variant="outline" onClick={() => (setEnergia(maiorEnergia), setTempo(maiorTempo(p)), setPuladas([]))}>
                  Mostrar mesmo o que não cabe
                </Button>
              )}
            </Vazio>
            {fora.length > 0 && <DeFora tarefas={fora} p={p} />}
          </Stack>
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

/** Tarefas que nunca aparecem porque falta energia ou tempo e a pessoa escolheu deixar essas de fora. */
function DeFora({ tarefas, p }: { tarefas: Tarefa[]; p: Parametros }) {
  const { areas, editar } = useAcoes()
  return (
    <Secao
      titulo={`Ficaram de fora (${tarefas.length})`}
      ajuda="Não têm energia ou tempo, e você escolheu deixar essas de fora. Preencha para elas poderem aparecer."
    >
      <Lista>
        {tarefas.map((t) => (
          <Linha key={t.id} gap="3" wrap="wrap">
            <Meio minW="10rem" overflowWrap="anywhere">
              <Text>{t.nome}</Text>
              <Text textStyle="sm" color="fg.muted">
                {areas.find((a) => a.id === t.areaId)?.nome} · sem {falta(t, p)}
              </Text>
            </Meio>
            <Button size="sm" variant="outline" ms="auto" aria-label={`Preencher ${t.nome}`} onClick={() => editar(t)}>
              Preencher
            </Button>
          </Linha>
        ))}
      </Lista>
      <Button asChild variant="plain" alignSelf="start" px="1" color="marinho.fg">
        <a href="#/ajustes/energia-tempo">
          Mudar em Energia e tempo
          <Icone nome="direita" tamanho="1.125rem" />
        </a>
      </Button>
    </Secao>
  )
}
