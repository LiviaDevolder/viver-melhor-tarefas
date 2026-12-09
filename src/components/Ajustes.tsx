import { Button, HStack, IconButton, Input, Stack, Text } from "@chakra-ui/react"
import { useState } from "react"
import { Icone, Linha, Lista, Meio, Secao, SeletorTema, Tela } from "viver-melhor-ui"
import { resumo } from "../parametros"
import type { Area, Grupo, Parametros } from "../tipos"
import { GRUPOS } from "./VisaoGeral"

type Props = { areas: Area[]; salvar: (areas: Area[]) => void }

export function Ajustes({ areas, parametros, salvar, onSair }: Props & { parametros: Parametros; onSair: () => void }) {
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
                  rotulo={`Nome da área ${a.nome}`}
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
