import { Button, Checkbox, HStack, IconButton, Input, Stack, Text } from "@chakra-ui/react"
import { useEffect, useState } from "react"
import { Cartao, Icone, Linha, Lista, Meio, Secao, SeletorTema, Tela } from "viver-melhor-ui"
import { ehIOS, instalado, lerPermissao, temContador, useContadorLigado } from "../contador"
import { resumo } from "../parametros"
import { lerLimite } from "../tarefas"
import { type Area, LIMITE_FIXADAS_PADRAO, type LimiteFixadas, type Lugar, type Parametros } from "../tipos"
import { GRUPOS } from "./VisaoGeral"

type Props = {
  areas: Area[]
  salvar: (areas: Area[]) => void
  lugares: Lugar[]
  salvarLugares: (lugares: Lugar[]) => void
  onSair: () => void
}

type PropsLimite = { limiteFixadas: LimiteFixadas; salvarLimiteFixadas: (limite: LimiteFixadas) => void }

const novoId = (prefixo: string) => `${prefixo}-${Date.now().toString(36)}`

/** Troca de lugar dois itens de `todos`, dados pela posição na lista visível. */
function trocarPosicao<T>(todos: T[], visiveis: T[], i: number, para: number) {
  const [a, b] = [todos.indexOf(visiveis[i]), todos.indexOf(visiveis[para])]
  const copia = [...todos]
  ;[copia[a], copia[b]] = [copia[b], copia[a]]
  return copia
}

export function Ajustes({
  areas,
  parametros,
  salvar,
  lugares,
  salvarLugares,
  limiteFixadas,
  salvarLimiteFixadas,
  onSair,
}: Props & PropsLimite & { parametros: Parametros }) {
  const arquivadas = areas.filter((a) => a.arquivada)
  const trocar = (id: string, campos: Partial<Area>) => salvar(areas.map((a) => (a.id === id ? { ...a, ...campos } : a)))

  return (
    <Tela titulo="Ajustes" maxW="40rem">
      <SeletorTema />
      <Secao titulo="Energia e tempo" ajuda="As opções que aparecem na tarefa e em Me ajuda a começar.">
        <Lista>
          <Linha href="#/ajustes/energia-tempo">
            <Meio>
              <Text fontWeight="semibold">Mudar energia e tempo</Text>
              <Text textStyle="sm" color="fg.muted">
                {resumo(parametros)}
              </Text>
            </Meio>
          </Linha>
        </Lista>
      </Secao>
      <LimiteDeFixadas limiteFixadas={limiteFixadas} salvarLimiteFixadas={salvarLimiteFixadas} />
      <ContadorNoIcone />
      <Secao titulo="Áreas" ajuda="Toque no nome para mudar. Arquivar esconde a área e suas tarefas, sem apagar nada." />
      {GRUPOS.map((g) => {
        const lista = areas.filter((a) => a.grupo === g.id && !a.arquivada)
        return (
          <ListaNomes
            key={g.id}
            titulo={g.nome}
            nomeDe="Nome da área"
            novo="Nova área"
            rotuloNovo={`Nova área em ${g.nome}`}
            itens={lista}
            onRenomear={(id, nome) => trocar(id, { nome })}
            onMover={(i, para) => salvar(trocarPosicao(areas, lista, i, para))}
            onArquivar={(id) => trocar(id, { arquivada: true })}
            onAdicionar={(nome) => salvar([...areas, { id: novoId("area"), nome, grupo: g.id }])}
          />
        )
      })}
      <Arquivados titulo="Arquivadas" itens={arquivadas} onTrazer={(id) => trocar(id, { arquivada: false })} />
      <LugaresDeCompra lugares={lugares} salvar={salvarLugares} />
      <Button w="full" variant="outline" onClick={onSair}>
        Sair
      </Button>
      <Text textAlign="center" textStyle="sm" color="fg.muted">
        Versão {__VERSAO__}
      </Text>
    </Tela>
  )
}

function LugaresDeCompra({ lugares, salvar }: { lugares: Lugar[]; salvar: (l: Lugar[]) => void }) {
  const ativos = lugares.filter((l) => !l.arquivado)
  const trocar = (id: string, campos: Partial<Lugar>) => salvar(lugares.map((l) => (l.id === id ? { ...l, ...campos } : l)))
  return (
    <>
      <ListaNomes
        titulo="Lugares de compra"
        ajuda="A ordem aqui é a ordem dos filtros na lista de compras. Os itens de um lugar arquivado aparecem no primeiro da lista."
        nomeDe="Nome do lugar"
        novo="Novo lugar"
        rotuloNovo="Novo lugar de compra"
        itens={ativos}
        // Sempre fica pelo menos um lugar, para os itens terem onde aparecer.
        podeArquivar={ativos.length > 1}
        onRenomear={(id, nome) => trocar(id, { nome })}
        onMover={(i, para) => salvar(trocarPosicao(lugares, ativos, i, para))}
        onArquivar={(id) => trocar(id, { arquivado: true })}
        onAdicionar={(nome) => salvar([...lugares, { id: novoId("lugar"), nome }])}
      />
      <Arquivados titulo="Lugares arquivados" itens={lugares.filter((l) => l.arquivado)} onTrazer={(id) => trocar(id, { arquivado: false })} />
    </>
  )
}

/** Nomes que se renomeiam (tocando no nome), reordenam, arquivam e criam. Serve para áreas e lugares. */
function ListaNomes(props: {
  titulo: string
  ajuda?: string
  /** Rótulo do campo ao renomear, para leitor de tela: "Nome da área". */
  nomeDe: string
  novo: string
  rotuloNovo: string
  itens: { id: string; nome: string }[]
  podeArquivar?: boolean
  onRenomear: (id: string, nome: string) => void
  onMover: (i: number, para: number) => void
  onArquivar: (id: string) => void
  onAdicionar: (nome: string) => void
}) {
  const [nova, setNova] = useState("")
  const [renomeando, setRenomeando] = useState<string>()
  // Ao fechar a edição, o foco volta para o nome.
  const [ultima, setUltima] = useState<string>()
  const { itens } = props

  return (
    <Secao titulo={props.titulo} ajuda={props.ajuda}>
      {itens.length > 0 && (
        <Lista>
          {itens.map((a, i) =>
            a.id === renomeando ? (
              <Linha key={a.id}>
                <Renomear
                  nome={a.nome}
                  rotulo={`${props.nomeDe} ${a.nome}`}
                  onFechar={(novo) => {
                    if (novo && novo !== a.nome) props.onRenomear(a.id, novo)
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
                  <IconButton size="sm" px="0" variant="ghost" color="fg.muted" disabled={i === 0} aria-label={`Subir ${a.nome}`} onClick={() => props.onMover(i, i - 1)}>
                    <Icone nome="cima" />
                  </IconButton>
                  <IconButton
                    size="sm"
                    px="0"
                    variant="ghost"
                    color="fg.muted"
                    disabled={i === itens.length - 1}
                    aria-label={`Descer ${a.nome}`}
                    onClick={() => props.onMover(i, i + 1)}
                  >
                    <Icone nome="baixo" />
                  </IconButton>
                  <Button
                    size="sm"
                    px="2.5"
                    variant="ghost"
                    disabled={props.podeArquivar === false}
                    aria-label={`Arquivar ${a.nome}`}
                    onClick={() => props.onArquivar(a.id)}
                  >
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
          props.onAdicionar(nova.trim())
          setNova("")
        }}
      >
        <Input aria-label={props.rotuloNovo} placeholder={props.novo} value={nova} onChange={(e) => setNova(e.target.value)} />
        <Button type="submit" variant="outline" disabled={!nova.trim()}>
          Adicionar
        </Button>
      </HStack>
    </Secao>
  )
}

function Arquivados({ titulo, itens, onTrazer }: { titulo: string; itens: { id: string; nome: string }[]; onTrazer: (id: string) => void }) {
  if (!itens.length) return null
  return (
    <Secao titulo={titulo}>
      <Lista>
        {itens.map((a) => (
          <Linha key={a.id}>
            <Meio>{a.nome}</Meio>
            <Button size="sm" variant="outline" aria-label={`Trazer de volta: ${a.nome}`} onClick={() => onTrazer(a.id)}>
              Trazer de volta
            </Button>
          </Linha>
        ))}
      </Lista>
    </Secao>
  )
}

/** Vazio mantém o nome que estava. */
export function Renomear({ nome, rotulo, onFechar }: { nome: string; rotulo: string; onFechar: (novo?: string) => void }) {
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
        aria-label={rotulo}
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
