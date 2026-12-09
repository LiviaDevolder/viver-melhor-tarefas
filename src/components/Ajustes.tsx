import { Button, Checkbox, HStack, IconButton, Input, Stack, Text } from "@chakra-ui/react"
import { useEffect, useState } from "react"
import { Cartao, Icone, Linha, Lista, Meio, Secao, SeletorTema, Tela } from "viver-melhor-ui"
import { ehIOS, instalado, lerPermissao, temContador, useContadorLigado } from "../contador"
import { lerLimite } from "../tarefas"
import { type Area, type Grupo, LIMITE_FIXADAS_PADRAO, type LimiteFixadas } from "../tipos"
import { GRUPOS } from "./VisaoGeral"

type Props = { areas: Area[]; salvar: (areas: Area[]) => void }

type PropsLimite = { limiteFixadas: LimiteFixadas; salvarLimiteFixadas: (limite: LimiteFixadas) => void }

export function Ajustes({ areas, salvar, limiteFixadas, salvarLimiteFixadas, onSair }: Props & PropsLimite & { onSair: () => void }) {
  const arquivadas = areas.filter((a) => a.arquivada)
  const trocar = (id: string, campos: Partial<Area>) => salvar(areas.map((a) => (a.id === id ? { ...a, ...campos } : a)))

  return (
    <Tela titulo="Ajustes" maxW="40rem">
      <SeletorTema />
      <LimiteDeFixadas limiteFixadas={limiteFixadas} salvarLimiteFixadas={salvarLimiteFixadas} />
      <ContadorNoIcone />
      <Secao titulo="Áreas" ajuda="Toque no nome para mudar. Arquivar esconde a área e suas tarefas, sem apagar nada." />
      {GRUPOS.map((g) => (
        <GrupoAreas key={g.id} grupo={g.id} nome={g.nome} areas={areas} salvar={salvar} trocar={trocar} />
      ))}
      {arquivadas.length > 0 && (
        <Secao titulo="Arquivadas">
          <Lista>
            {arquivadas.map((a) => (
              <Linha key={a.id}>
                <Meio>{a.nome}</Meio>
                <Button size="sm" variant="outline" aria-label={`Trazer de volta: ${a.nome}`} onClick={() => trocar(a.id, { arquivada: false })}>
                  Trazer de volta
                </Button>
              </Linha>
            ))}
          </Lista>
        </Secao>
      )}
      <Button w="full" variant="outline" onClick={onSair}>
        Sair
      </Button>
    </Tela>
  )
}

function GrupoAreas({ grupo, nome, areas, salvar, trocar }: Props & { grupo: Grupo; nome: string; trocar: (id: string, c: Partial<Area>) => void }) {
  const [nova, setNova] = useState("")
  const [renomeando, setRenomeando] = useState<string>()
  // Ao fechar a edição, o foco volta para o nome.
  const [ultima, setUltima] = useState<string>()
  const lista = areas.filter((a) => a.grupo === grupo && !a.arquivada)

  function mover(i: number, para: number) {
    const [a, b] = [areas.indexOf(lista[i]), areas.indexOf(lista[para])]
    const copia = [...areas]
    ;[copia[a], copia[b]] = [copia[b], copia[a]]
    salvar(copia)
  }

  return (
    <Secao titulo={nome}>
      {lista.length > 0 && (
        <Lista>
          {lista.map((a, i) =>
            a.id === renomeando ? (
              <Linha key={a.id}>
                <Renomear
                  nome={a.nome}
                  onFechar={(novo) => {
                    if (novo && novo !== a.nome) trocar(a.id, { nome: novo })
                    setUltima(a.id)
                    setRenomeando(undefined)
                  }}
                />
              </Linha>
            ) : (
              // Com letra grande ou tela estreita, os botões descem em vez de espremer o nome.
              <Linha key={a.id} gap="1" wrap="wrap">
                <Meio minW="7rem">
                  <Button
                    autoFocus={a.id === ultima}
                    size="sm"
                    variant="plain"
                    px="0"
                    gap="1.5"
                    color="fg"
                    fontWeight="normal"
                    textAlign="start"
                    justifyContent="start"
                    overflowWrap="anywhere"
                    aria-label={`Mudar o nome: ${a.nome}`}
                    onClick={() => setRenomeando(a.id)}
                  >
                    {a.nome}
                    <Icone nome="editar" tamanho="1rem" color="fg.muted" />
                  </Button>
                </Meio>
                <HStack gap="1" ms="auto">
                  <IconButton size="sm" px="0" variant="ghost" color="fg.muted" disabled={i === 0} aria-label={`Subir ${a.nome}`} onClick={() => mover(i, i - 1)}>
                    <Icone nome="cima" />
                  </IconButton>
                  <IconButton
                    size="sm"
                    px="0"
                    variant="ghost"
                    color="fg.muted"
                    disabled={i === lista.length - 1}
                    aria-label={`Descer ${a.nome}`}
                    onClick={() => mover(i, i + 1)}
                  >
                    <Icone nome="baixo" />
                  </IconButton>
                  <Button size="sm" px="2.5" variant="ghost" aria-label={`Arquivar ${a.nome}`} onClick={() => trocar(a.id, { arquivada: true })}>
                    Arquivar
                  </Button>
                </HStack>
              </Linha>
            ),
          )}
        </Lista>
      )}
      <HStack
        as="form"
        gap="2.5"
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault()
          if (!nova.trim()) return
          salvar([...areas, { id: `area-${Date.now().toString(36)}`, nome: nova.trim(), grupo }])
          setNova("")
        }}
      >
        <Input aria-label={`Nova área em ${nome}`} placeholder="Nova área" value={nova} onChange={(e) => setNova(e.target.value)} />
        <Button type="submit" variant="outline" disabled={!nova.trim()}>
          Adicionar
        </Button>
      </HStack>
    </Secao>
  )
}

/** Vazio mantém o nome que estava. */
function Renomear({ nome, onFechar }: { nome: string; onFechar: (novo?: string) => void }) {
  const [texto, setTexto] = useState(nome)
  return (
    <Stack
      as="form"
      w="full"
      gap="2"
      py="1"
      onSubmit={(e: React.FormEvent) => {
        e.preventDefault()
        onFechar(texto.trim())
      }}
    >
      <Input
        autoFocus
        aria-label={`Nome da área ${nome}`}
        autoComplete="off"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onFechar()}
      />
      <HStack gap="2" justify="end">
        <Button type="button" size="sm" variant="outline" onClick={() => onFechar()}>
          Cancelar
        </Button>
        <Button type="submit" size="sm" disabled={!texto.trim()}>
          Salvar nome
        </Button>
      </HStack>
    </Stack>
  )
}

/** Um número a partir de 1, digitado ou nos botões, ou sem limite. Salva a cada número válido. */
function LimiteDeFixadas({ limiteFixadas: limite, salvarLimiteFixadas: salvar }: PropsLimite) {
  const semLimite = limite === null
  const [texto, setTexto] = useState(String(limite ?? LIMITE_FIXADAS_PADRAO))
  const digitado = lerLimite(texto)

  // Mudou em outro aparelho: o campo acompanha, a menos que seja o mesmo número.
  useEffect(() => {
    if (limite !== null) setTexto((t) => (lerLimite(t) === limite ? t : String(limite)))
  }, [limite])

  function mudar(novo: string) {
    setTexto(novo)
    const n = lerLimite(novo)
    if (n !== undefined && n !== limite) salvar(n)
  }
  const base = digitado ?? limite ?? LIMITE_FIXADAS_PADRAO
  const erro = !semLimite && digitado === undefined

  const ajuda = semLimite
    ? "Sem limite: tudo que você fixar aparece no topo. Se a lista crescer muito, o destaque perde a força."
    : erro
      ? `Enquanto isso, continua valendo ${limite}.`
      : digitado === 1
        ? "Só 1 por vez: a tarefa mais importante, sozinha no topo."
        : digitado! > 7
          ? `Até ${digitado} por vez. Com muitas fixadas, a tela inicial fica longa e o destaque perde a força.`
          : `Até ${digitado} por vez. Quando chegar no limite, solte uma para fixar outra.`

  return (
    <Secao titulo="Tarefas fixadas" ajuda={'Quantas tarefas podem ficar no topo de "O que fazer" ao mesmo tempo.'}>
      <Cartao>
        <Stack gap="4">
          <Stack gap="2">
            <Text asChild fontWeight="bold">
              <label htmlFor="limite-fixadas">Limite</label>
            </Text>
            <HStack gap="2" wrap="wrap">
              <IconButton variant="outline" disabled={semLimite} aria-label="Diminuir o limite" onClick={() => mudar(String(Math.max(1, base - 1)))}>
                <Icone nome="menos" />
              </IconButton>
              <Input
                id="limite-fixadas"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                w="5.5rem"
                textAlign="center"
                fontWeight="bold"
                fontSize="lg"
                disabled={semLimite}
                aria-invalid={erro || undefined}
                aria-describedby="ajuda-limite-fixadas"
                value={texto}
                onChange={(e) => mudar(e.target.value)}
              />
              <IconButton variant="outline" disabled={semLimite} aria-label="Aumentar o limite" onClick={() => mudar(String(base + 1))}>
                <Icone nome="mais" />
              </IconButton>
              <Text color="fg.muted">tarefas</Text>
            </HStack>
            {erro && (
              <Text role="alert" textStyle="sm" color="red.fg">
                Escreva um número a partir de 1.
              </Text>
            )}
          </Stack>
          <Checkbox.Root
            checked={semLimite}
            onCheckedChange={(e) => salvar(e.checked ? null : (digitado ?? LIMITE_FIXADAS_PADRAO))}
            borderTopWidth="1px"
            borderColor="border.subtle"
            pt="3"
            minH="11"
          >
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label>Sem limite</Checkbox.Label>
          </Checkbox.Root>
          <Text id="ajuda-limite-fixadas" textStyle="sm" color="colorPalette.fg" bg="colorPalette.subtle" borderRadius="md" px="3" py="2.5">
            {ajuda}
          </Text>
        </Stack>
      </Cartao>
    </Secao>
  )
}

/** Liga e desliga o número no ícone, neste aparelho. No iPhone, pede a permissão de notificações que ele exige. */
function ContadorNoIcone() {
  const [ligado, setLigado] = useContadorLigado()
  const [permissao, setPermissao] = useState(lerPermissao)
  const ios = ehIOS()

  const titulo = "Contador no ícone"
  const ajuda = "O ícone do app mostra quantas tarefas fixadas faltam fazer. Vale só neste aparelho."

  if (!temContador())
    return (
      <Secao titulo={titulo} ajuda={ajuda}>
        <Text textStyle="sm" color="fg.muted">
          {ios && !instalado()
            ? "Para ver o contador, adicione o app à Tela de Início (no Safari, Compartilhar e depois Adicionar à Tela de Início) e abra por lá."
            : "Este aparelho não mostra números no ícone dos apps."}
        </Text>
      </Secao>
    )

  const precisaPermitir = ios && ligado && permissao === "default"
  return (
    <Secao titulo={titulo} ajuda={ajuda}>
      <Cartao>
        <Stack gap="3">
          <Checkbox.Root checked={ligado} onCheckedChange={(e) => setLigado(!!e.checked)} minH="11">
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label>Mostrar o número no ícone</Checkbox.Label>
          </Checkbox.Root>
          {precisaPermitir && (
            <Stack gap="2">
              <Text textStyle="sm" color="fg.muted">
                No iPhone, o número só aparece com a permissão de notificações. O app não manda notificações.
              </Text>
              <Button variant="outline" onClick={() => Notification.requestPermission().then(setPermissao, () => {})}>
                Permitir
              </Button>
            </Stack>
          )}
          {ios && ligado && permissao === "denied" && (
            <Text textStyle="sm" color="fg.muted">
              As notificações estão bloqueadas. Para ver o número, libere em Ajustes do iPhone, Notificações, Tarefas.
            </Text>
          )}
        </Stack>
      </Cartao>
    </Secao>
  )
}
