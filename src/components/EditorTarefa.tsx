import { Button, CloseButton, Dialog, Field, HStack, Input, NativeSelect, Portal, Stack, Text, Textarea } from "@chakra-ui/react"
import { useState } from "react"
import { useAcoes } from "../acoes"
import type { Passo, Repeticao, Tarefa } from "../tipos"
import { ENERGIAS, Escolha, TEMPOS } from "./Escolha"
import { GRUPOS } from "./VisaoGeral"

export interface Rascunho {
  tarefa?: Tarefa
  areaId?: string
}

const TIPOS = [
  { valor: "uma-vez", rotulo: "Uma vez" },
  { valor: "ritmo", rotulo: "A cada tantos dias" },
  { valor: "mensal", rotulo: "Todo mês" },
] as const

const limitar = (texto: string, max: number) => Math.min(max, Math.max(1, Math.round(Number(texto)) || 1))
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

export function EditorTarefa(props: {
  rascunho: Rascunho
  onFechar: () => void
  onCriar: (t: Omit<Tarefa, "id">) => void
  onMudar: (id: string, campos: Partial<Omit<Tarefa, "id">>) => void
  onApagar: (t: Tarefa) => void
}) {
  const { hoje, areas } = useAcoes()
  const original = props.rascunho.tarefa
  const r = original?.repeticao
  const [nome, setNome] = useState(original?.nome ?? "")
  const [areaId, setAreaId] = useState(original?.areaId ?? props.rascunho.areaId ?? "")
  const [tipo, setTipo] = useState<Repeticao["tipo"]>(r?.tipo ?? "uma-vez")
  const [data, setData] = useState(r?.tipo === "uma-vez" ? (r.data ?? "") : "")
  const [dias, setDias] = useState(r?.tipo === "ritmo" ? String(r.aCadaDias) : "7")
  const [dia, setDia] = useState(r?.tipo === "mensal" ? String(r.dia) : "10")
  const [ultimaVez, setUltimaVez] = useState(r && r.tipo !== "uma-vez" ? (original!.ultimaVez ?? "") : "")
  const [passos, setPassos] = useState<Passo[]>(original?.passos ?? [])
  const [novoPasso, setNovoPasso] = useState("")
  const [energia, setEnergia] = useState(original?.energia ?? null)
  const [tempo, setTempo] = useState(original?.tempo ?? null)
  const [nota, setNota] = useState(original?.nota ?? "")
  const [mais, setMais] = useState(Boolean(original && (original.energia || original.tempo || original.nota)))

  const pronto = nome.trim() !== "" && areaId !== ""
  // Passo digitado e ainda não adicionado também conta ao salvar.
  const comNovo = () => (novoPasso.trim() ? [...passos, { id: novoId(), texto: novoPasso.trim(), feito: false }] : passos)

  function adicionarPasso() {
    setPassos(comNovo())
    setNovoPasso("")
  }

  function salvar() {
    if (!pronto) return
    const repeticao: Repeticao =
      tipo === "uma-vez"
        ? data
          ? { tipo, data }
          : { tipo }
        : tipo === "ritmo"
          ? { tipo, aCadaDias: limitar(dias, 3650) }
          : { tipo, dia: limitar(dia, 31) }
    const campos: Omit<Tarefa, "id" | "criadaEm"> = {
      nome: nome.trim(),
      areaId,
      repeticao,
      passos: comNovo().filter((p) => p.texto.trim()),
      energia,
      tempo,
      nota: nota.trim(),
      // Em "uma vez", a data de conclusão só muda pelos botões Fiz/Reabrir.
      ultimaVez: tipo === "uma-vez" ? (r?.tipo === "uma-vez" ? original!.ultimaVez : null) : ultimaVez || null,
    }
    if (original) {
      const mudou = Object.entries(campos).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(original[k as keyof Tarefa]))
      if (mudou.length) props.onMudar(original.id, Object.fromEntries(mudou))
    } else props.onCriar({ ...campos, criadaEm: hoje })
    props.onFechar()
  }

  return (
    <Dialog.Root
      open
      onOpenChange={(e) => !e.open && props.onFechar()}
      // Tocar fora sem querer não descarta o que foi escrito.
      closeOnInteractOutside={false}
      size={{ mdDown: "full", md: "lg" }}
      scrollBehavior="inside"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content
            as="form"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault()
              salvar()
            }}
          >
            <Dialog.Header>
              <Dialog.Title>{original ? "Editar tarefa" : "Nova tarefa"}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap="5">
                <Field.Root>
                  <Field.Label>O que precisa ser feito</Field.Label>
                  <Input value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="off" />
                </Field.Root>
                <Field.Root>
                  <Field.Label>Área</Field.Label>
                  <NativeSelect.Root>
                    <NativeSelect.Field value={areaId} onChange={(e) => setAreaId(e.currentTarget.value)}>
                      <option value="">Escolha a área</option>
                      {GRUPOS.map((g) => (
                        <optgroup key={g.id} label={g.nome}>
                          {areas
                            .filter((a) => a.grupo === g.id)
                            .map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.nome}
                              </option>
                            ))}
                        </optgroup>
                      ))}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Field.Root>

                <Escolha titulo="Repetição" opcoes={TIPOS} valor={tipo} onChange={setTipo} />
                {tipo === "uma-vez" && (
                  <Field.Root>
                    <Field.Label>Data (só se existir uma)</Field.Label>
                    <Input type="date" value={data} onChange={(e) => setData(e.target.value)} />
                  </Field.Root>
                )}
                {tipo === "ritmo" && (
                  <Field.Root>
                    <Field.Label>A cada quantos dias</Field.Label>
                    <Input type="number" inputMode="numeric" min={1} max={3650} value={dias} onChange={(e) => setDias(e.target.value)} />
                  </Field.Root>
                )}
                {tipo === "mensal" && (
                  <Field.Root>
                    <Field.Label>Dia do mês</Field.Label>
                    <Input type="number" inputMode="numeric" min={1} max={31} value={dia} onChange={(e) => setDia(e.target.value)} />
                    <Field.HelperText>Aparece 5 dias antes. Dia 31 vira o último dia em meses curtos.</Field.HelperText>
                  </Field.Root>
                )}
                {tipo !== "uma-vez" && (
                  <Field.Root>
                    <Field.Label>Última vez que fiz (se souber)</Field.Label>
                    <Input type="date" max={hoje} value={ultimaVez} onChange={(e) => setUltimaVez(e.target.value)} />
                  </Field.Root>
                )}

                <Stack gap="2">
                  <Text textStyle="sm" fontWeight="medium">
                    Passos (opcional)
                  </Text>
                  {passos.map((p, i) => (
                    <HStack key={p.id} gap="1">
                      <Text w="6" flexShrink="0" color="fg.muted" aria-hidden>
                        {p.feito ? "✓" : `${i + 1}.`}
                      </Text>
                      <Input
                        aria-label={`Passo ${i + 1}${p.feito ? ", feito" : ""}`}
                        value={p.texto}
                        onChange={(e) => setPassos(passos.map((x) => (x.id === p.id ? { ...x, texto: e.target.value } : x)))}
                      />
                      {p.feito && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setPassos(passos.map((x) => (x.id === p.id ? { ...x, feito: false } : x)))}
                        >
                          Refazer
                        </Button>
                      )}
                      <CloseButton
                        type="button"
                        aria-label={`Tirar passo ${i + 1}`}
                        onClick={() => setPassos(passos.filter((x) => x.id !== p.id))}
                      />
                    </HStack>
                  ))}
                  <HStack>
                    <Input
                      aria-label="Novo passo"
                      placeholder={passos.length ? "Próximo passo" : "Primeiro passo, bem pequeno"}
                      value={novoPasso}
                      onChange={(e) => setNovoPasso(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && novoPasso.trim()) {
                          e.preventDefault()
                          adicionarPasso()
                        }
                      }}
                    />
                    <Button type="button" variant="outline" disabled={!novoPasso.trim()} onClick={adicionarPasso}>
                      Adicionar
                    </Button>
                  </HStack>
                </Stack>

                {mais ? (
                  <>
                    <Escolha titulo="Energia que pede" opcoes={ENERGIAS} valor={energia} onChange={setEnergia} onLimpar={() => setEnergia(null)} />
                    <Escolha titulo="Tempo que leva" opcoes={TEMPOS} valor={tempo} onChange={setTempo} onLimpar={() => setTempo(null)} />
                    <Field.Root>
                      <Field.Label>Nota</Field.Label>
                      <Textarea autoresize value={nota} onChange={(e) => setNota(e.target.value)} />
                    </Field.Root>
                  </>
                ) : (
                  <Button type="button" alignSelf="start" size="sm" variant="ghost" ms="-3" onClick={() => setMais(true)}>
                    Energia, tempo e nota (opcional)
                  </Button>
                )}
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              {original && (
                <Button
                  type="button"
                  variant="ghost"
                  me="auto"
                  onClick={() => {
                    props.onApagar(original)
                    props.onFechar()
                  }}
                >
                  Apagar
                </Button>
              )}
              <Button type="button" variant="outline" onClick={props.onFechar}>
                Cancelar
              </Button>
              <Button type="submit" colorPalette="teal" disabled={!pronto}>
                Salvar
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
