import { Box, Button, HStack, IconButton, Input, Stack, Text } from "@chakra-ui/react"
import { useId, useState } from "react"
import { Escolha, Icone, Linha, Lista, Meio, Secao, Tela } from "viver-melhor-ui"
import {
  adicionarEnergia,
  adicionarTempo,
  destinoEnergia,
  destinoTempo,
  erroEnergia,
  erroTempo,
  LIMITES,
  lerMinutos,
  type Mudanca,
  moverEnergia,
  nivel,
  opcoesEnergia,
  opcoesTempo,
  renomearEnergia,
  textoTempo,
  tirarEnergia,
  tirarTempo,
  voltarAoPadrao,
} from "../parametros"
import { PARAMETROS_INICIAIS, type Parametros, type Tarefa } from "../tipos"
import { Renomear } from "./Ajustes"

type Props = {
  parametros: Parametros
  /** Todas, também as de áreas arquivadas: tirar uma opção muda todas elas. */
  tarefas: Tarefa[]
  mudar: (m: Mudanca, aviso?: string) => void
}

// Valores das escolhas que querem dizer "deixar de fora".
const FORA_ENERGIA = "__fora"
const FORA_TEMPO = 0

const contar = (n: number, um: string, varios: string) => (n === 1 ? `1 tarefa ${um}` : `${n} tarefas ${varios}`)

export function EnergiaTempo({ parametros: p, tarefas, mudar }: Props) {
  const padrao = JSON.stringify(p) === JSON.stringify(PARAMETROS_INICIAIS)
  return (
    <Tela titulo="Energia e tempo" detalhe="As opções da tarefa e de Me ajuda a começar." voltar={{ href: "#/ajustes", rotulo: "Ajustes" }} maxW="40rem">
      <Energias p={p} tarefas={tarefas} mudar={mudar} />
      <Tempos p={p} tarefas={tarefas} mudar={mudar} />
      <Secao
        titulo="Tarefa sem energia ou tempo"
        ajuda="Como ela conta na hora de sugerir. “Deixar de fora” só sugere a tarefa depois que você preencher a energia ou o tempo dela."
      >
        <Escolha
          titulo="Conta como energia"
          opcoes={[{ valor: FORA_ENERGIA, rotulo: "Deixar de fora" }, ...opcoesEnergia(p)]}
          valor={p.energiaPadrao ?? FORA_ENERGIA}
          onChange={(v) => mudar({ parametros: { ...p, energiaPadrao: v === FORA_ENERGIA ? null : v } })}
        />
        <Escolha
          titulo="Conta como tempo"
          opcoes={[{ valor: FORA_TEMPO, rotulo: "Deixar de fora" }, ...opcoesTempo(p)]}
          valor={p.tempoPadrao ?? FORA_TEMPO}
          onChange={(v) => mudar({ parametros: { ...p, tempoPadrao: v === FORA_TEMPO ? null : v } })}
        />
      </Secao>
      <Button w="full" variant="outline" disabled={padrao} onClick={() => mudar(voltarAoPadrao(p), "Energia e tempo voltaram ao padrão.")}>
        Voltar ao padrão
      </Button>
    </Tela>
  )
}

function Energias({ p, tarefas, mudar }: { p: Parametros } & Omit<Props, "parametros">) {
  const [renomeando, setRenomeando] = useState<string>()
  const [tirando, setTirando] = useState<string>()
  // Ao fechar a edição, o foco volta para o nome.
  const [ultima, setUltima] = useState<string>()
  const [min, max] = LIMITES.energias
  const n = p.energias.length

  function tirar(id: string) {
    setTirando(undefined)
    mudar(tirarEnergia(p, id))
  }

  return (
    <Secao titulo="Energia" ajuda={`Da menor para a maior. Toque no nome para mudar. Um nível novo entra como o maior. De ${min} a ${max} níveis.`}>
      <Lista>
        {p.energias.map((e, i) => {
          if (e.id === renomeando)
            return (
              <Linha key={e.id}>
                <Renomear
                  nome={e.nome}
                  rotulo={`Nome do nível ${i + 1} de ${n}`}
                  onFechar={(novo) => {
                    if (novo && novo !== e.nome && !erroEnergia(p, novo, e.id)) mudar({ parametros: renomearEnergia(p, e.id, novo) })
                    setUltima(e.id)
                    setRenomeando(undefined)
                  }}
                />
              </Linha>
            )
          if (e.id === tirando) {
            const afetadas = tarefas.filter((t) => t.energia === e.id).length
            const destino = destinoEnergia(p, e.id)
            const sobe = nivel(p, destino.id) > i
            return (
              <Linha key={e.id}>
                <Confirmar
                  titulo={`Tirar ${e.nome}?`}
                  texto={`${contar(afetadas, "pede", "pedem")} ${e.nome}. ${afetadas === 1 ? "Ela passa" : "Elas passam"} para ${destino.nome}${sobe ? `, para não ${afetadas === 1 ? "aparecer" : "aparecerem"} quando a energia está baixa` : ""}.`}
                  botao={`Tirar ${e.nome}`}
                  onSim={() => tirar(e.id)}
                  onNao={() => setTirando(undefined)}
                />
              </Linha>
            )
          }
          return (
            // Com letra grande ou tela estreita, os botões descem em vez de espremer o nome.
            <Linha key={e.id} gap="1" wrap="wrap">
              <Barras nivel={i} total={n} />
              <Meio minW="7rem">
                <Button
                  autoFocus={e.id === ultima}
                  size="sm"
                  variant="plain"
                  px="0"
                  gap="1.5"
                  color="fg"
                  fontWeight="normal"
                  textAlign="start"
                  justifyContent="start"
                  overflowWrap="anywhere"
                  aria-label={`Mudar o nome: ${e.nome}`}
                  onClick={() => setRenomeando(e.id)}
                >
                  {e.nome}
                  <Icone nome="editar" tamanho="1rem" color="fg.muted" />
                </Button>
              </Meio>
              <HStack gap="1" ms="auto">
                <IconButton size="sm" px="0" variant="ghost" color="fg.muted" disabled={i === 0} aria-label={`Subir ${e.nome}`} onClick={() => mudar({ parametros: moverEnergia(p, i, i - 1) })}>
                  <Icone nome="cima" />
                </IconButton>
                <IconButton
                  size="sm"
                  px="0"
                  variant="ghost"
                  color="fg.muted"
                  disabled={i === n - 1}
                  aria-label={`Descer ${e.nome}`}
                  onClick={() => mudar({ parametros: moverEnergia(p, i, i + 1) })}
                >
                  <Icone nome="baixo" />
                </IconButton>
                <Button
                  size="sm"
                  px="2.5"
                  variant="ghost"
                  disabled={n <= min}
                  aria-label={`Tirar ${e.nome}`}
                  onClick={() => (tarefas.some((t) => t.energia === e.id) ? setTirando(e.id) : tirar(e.id))}
                >
                  Tirar
                </Button>
              </HStack>
            </Linha>
          )
        })}
      </Lista>
      {n < max ? (
        <Adicionar
          rotulo="Novo nível de energia"
          placeholder="Novo nível"
          validar={(texto) => erroEnergia(p, texto)}
          onAdicionar={(texto) => mudar({ parametros: adicionarEnergia(p, texto, `energia-${Date.now().toString(36)}`) })}
        />
      ) : (
        <Text textStyle="sm" color="fg.muted">
          Já tem {max} níveis, o máximo. Tire um para pôr outro.
        </Text>
      )}
    </Secao>
  )
}

function Tempos({ p, tarefas, mudar }: { p: Parametros } & Omit<Props, "parametros">) {
  const [tirando, setTirando] = useState<number>()
  const [min, max] = LIMITES.tempos
  const n = p.tempos.length

  function tirar(t: number) {
    setTirando(undefined)
    mudar(tirarTempo(p, t))
  }

  return (
    <Secao titulo="Tempo" ajuda={`Em minutos, sempre em ordem. O maior vale como “ou mais”. De ${min} a ${max} tempos.`}>
      <Lista>
        {p.tempos.map((t) => {
          const texto = textoTempo(p, t)
          if (t === tirando) {
            const afetadas = tarefas.filter((x) => x.tempo === t).length
            const destino = destinoTempo(p, t)
            const resto = { ...p, tempos: p.tempos.filter((x) => x !== t) }
            return (
              <Linha key={t}>
                <Confirmar
                  titulo={`Tirar ${t} min?`}
                  texto={`${contar(afetadas, "leva", "levam")} ${t} min. ${afetadas === 1 ? "Ela passa" : "Elas passam"} para ${textoTempo(resto, destino)}${destino > t ? `, para não ${afetadas === 1 ? "aparecer" : "aparecerem"} quando o tempo é curto` : ""}.`}
                  botao={`Tirar ${t} min`}
                  onSim={() => tirar(t)}
                  onNao={() => setTirando(undefined)}
                />
              </Linha>
            )
          }
          return (
            <Linha key={t}>
              <Meio fontVariantNumeric="tabular-nums">{texto}</Meio>
              <Button
                size="sm"
                px="2.5"
                variant="ghost"
                disabled={n <= min}
                aria-label={`Tirar ${texto}`}
                onClick={() => (tarefas.some((x) => x.tempo === t) ? setTirando(t) : tirar(t))}
              >
                Tirar
              </Button>
            </Linha>
          )
        })}
      </Lista>
      {n < max ? (
        <Adicionar
          rotulo="Novo tempo, em minutos"
          placeholder="Minutos"
          numero
          validar={(texto) => erroTempo(p, texto)}
          onAdicionar={(texto) => mudar({ parametros: adicionarTempo(p, lerMinutos(texto)!) })}
        />
      ) : (
        <Text textStyle="sm" color="fg.muted">
          Já tem {max} tempos, o máximo. Tire um para pôr outro.
        </Text>
      )}
    </Secao>
  )
}

/** Campo com botão Adicionar. O erro aparece ao tentar adicionar e some ao digitar. */
function Adicionar(props: { rotulo: string; placeholder: string; numero?: boolean; validar: (texto: string) => string | undefined; onAdicionar: (texto: string) => void }) {
  const [texto, setTexto] = useState("")
  const [erro, setErro] = useState<string>()
  const idErro = useId()
  return (
    <Stack gap="1.5">
      <HStack
        as="form"
        gap="2.5"
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault()
          if (!texto.trim()) return
          const problema = props.validar(texto)
          if (problema) return setErro(problema)
          props.onAdicionar(texto.trim())
          setTexto("")
        }}
      >
        <Input
          aria-label={props.rotulo}
          placeholder={props.placeholder}
          autoComplete="off"
          type={props.numero ? "number" : "text"}
          inputMode={props.numero ? "numeric" : undefined}
          min={props.numero ? 1 : undefined}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? idErro : undefined}
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setErro(undefined)
          }}
        />
        <Button type="submit" variant="outline" disabled={!texto.trim()}>
          Adicionar
        </Button>
      </HStack>
      {erro && (
        <HStack id={idErro} gap="1.5" textStyle="sm" color="red.fg" role="alert">
          <Icone nome="atencao" tamanho="1rem" />
          {erro}
        </HStack>
      )}
    </Stack>
  )
}

function Confirmar(props: { titulo: string; texto: string; botao: string; onSim: () => void; onNao: () => void }) {
  const id = useId()
  return (
    <Stack w="full" gap="2.5" py="3" role="group" aria-labelledby={id}>
      <Text id={id}>
        <Text as="span" fontWeight="bold">
          {props.titulo}
        </Text>{" "}
        {props.texto}
      </Text>
      <HStack gap="2" justify="end" wrap="wrap">
        <Button size="sm" variant="outline" autoFocus onClick={props.onNao}>
          Cancelar
        </Button>
        <Button size="sm" onClick={props.onSim}>
          {props.botao}
        </Button>
      </HStack>
    </Stack>
  )
}

/** Barrinhas que mostram a altura do nível: as cheias vão até ele. */
function Barras({ nivel, total }: { nivel: number; total: number }) {
  const largura = 22 / total
  return (
    <Box color="marinho.fg" pe="2" flex="none" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" style={{ display: "block" }}>
        {Array.from({ length: total }, (_, i) => {
          const h = 6 + (i * 14) / Math.max(1, total - 1)
          return (
            <rect
              key={i}
              x={1 + i * largura + 0.75}
              y={22 - h}
              width={largura - 2.25}
              height={h}
              rx="1"
              fill={i <= nivel ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.5"
            />
          )
        })}
      </svg>
    </Box>
  )
}
