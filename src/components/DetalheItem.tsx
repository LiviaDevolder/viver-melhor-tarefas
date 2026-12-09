import { Box, Button, Dialog, Field, HStack, Input, NativeSelect, Portal, SimpleGrid, Stack, Text } from "@chakra-ui/react"
import { useState } from "react"
import { CATALOGO, lugarDe, SECOES } from "../compras"
import { ICONES, LETRA } from "../icones"
import type { ItemCompra, Lugar, Secao } from "../tipos"
import { IconeItem } from "./IconeItem"

export function DetalheItem(props: {
  item: ItemCompra
  lugares: Lugar[]
  onFechar: () => void
  /** Grava os campos mudados (e, se vier, o novo naLista). */
  onSalvar: (campos: Partial<Omit<ItemCompra, "id">>) => void
  /** Item criado pela pessoa: apaga. Item do catálogo: tira dos recentes. */
  onEsquecer: () => void
}) {
  const { item, lugares } = props
  const doCatalogo = CATALOGO.some((c) => c.id === item.id)
  const [nome, setNome] = useState(item.nome)
  const [detalhe, setDetalhe] = useState(item.detalhe)
  const [lugarId, setLugarId] = useState(lugarDe(item, lugares))
  const [secao, setSecao] = useState<Secao>(item.secao)
  const [icone, setIcone] = useState(ICONES[item.icone] ? item.icone : LETRA)
  const opcoes = [{ chave: LETRA, rotulo: "Primeira letra do nome" }, ...Object.entries(ICONES).map(([chave, { rotulo }]) => ({ chave, rotulo }))]

  function salvar(naLista?: boolean) {
    const campos: Partial<Omit<ItemCompra, "id">> = {
      nome: nome.trim() || item.nome,
      detalhe: detalhe.trim(),
      lugarId,
      secao,
      icone,
    }
    const mudou = Object.fromEntries(Object.entries(campos).filter(([k, v]) => v !== item[k as keyof ItemCompra]))
    if (naLista !== undefined) Object.assign(mudou, { naLista, mexidoEm: Date.now(), ...(naLista ? {} : { detalhe: "" }) })
    if (Object.keys(mudou).length) props.onSalvar(mudou)
    props.onFechar()
  }

  const podeEsquecer = !doCatalogo || (!item.naLista && item.mexidoEm > 0)

  return (
    <Dialog.Root open onOpenChange={(e) => !e.open && props.onFechar()} size={{ mdDown: "full", md: "md" }} scrollBehavior="inside">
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
              <HStack gap="3">
                <Box
                  boxSize="12"
                  rounded="lg"
                  flexShrink="0"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  bg={item.naLista ? "marinho.solid" : "marinho.subtle"}
                  color={item.naLista ? "marinho.contrast" : "marinho.fg"}
                >
                  <IconeItem chave={icone} nome={nome.trim() || item.nome} tamanho={26} />
                </Box>
                <Box minW="0">
                  <Dialog.Title overflowWrap="anywhere">{item.nome}</Dialog.Title>
                  <Text textStyle="sm" color="fg.muted">
                    {item.naLista ? "Na lista" : "Fora da lista"} · {lugares.find((l) => l.id === lugarId)?.nome}
                  </Text>
                </Box>
              </HStack>
            </Dialog.Header>
            <Dialog.Body>
              <Stack gap="5">
                <Field.Root>
                  <Field.Label>Nome</Field.Label>
                  <Input value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="off" />
                </Field.Root>
                <Field.Root>
                  <Field.Label>Detalhe</Field.Label>
                  <Input value={detalhe} placeholder="2 caixas, desnatado" onChange={(e) => setDetalhe(e.target.value)} autoComplete="off" />
                  <Field.HelperText>Aparece embaixo do nome. Some quando você compra.</Field.HelperText>
                </Field.Root>
                <SimpleGrid columns={2} gap="3">
                  <Field.Root>
                    <Field.Label>Onde comprar</Field.Label>
                    <NativeSelect.Root>
                      <NativeSelect.Field value={lugarId} onChange={(e) => setLugarId(e.currentTarget.value)}>
                        {lugares.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.nome}
                          </option>
                        ))}
                      </NativeSelect.Field>
                      <NativeSelect.Indicator />
                    </NativeSelect.Root>
                  </Field.Root>
                  <Field.Root>
                    <Field.Label>Seção</Field.Label>
                    <NativeSelect.Root>
                      <NativeSelect.Field value={secao} onChange={(e) => setSecao(e.currentTarget.value as Secao)}>
                        {SECOES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.nome}
                          </option>
                        ))}
                      </NativeSelect.Field>
                      <NativeSelect.Indicator />
                    </NativeSelect.Root>
                  </Field.Root>
                </SimpleGrid>
                <Box as="fieldset">
                  <Text as="legend" textStyle="sm" fontWeight="medium" mb="2">
                    Ícone
                  </Text>
                  <SimpleGrid columns={{ base: 6, sm: 8 }} gap="1.5">
                    {opcoes.map(({ chave, rotulo }) => {
                      const ativo = chave === icone
                      return (
                        <Button
                          key={chave}
                          type="button"
                          aria-label={rotulo}
                          aria-pressed={ativo}
                          title={rotulo}
                          h="11"
                          minW="0"
                          px="0"
                          variant={ativo ? "subtle" : "outline"}
                          borderWidth={ativo ? "2px" : "1px"}
                          borderColor={ativo ? "marinho.solid" : "border"}
                          onClick={() => setIcone(chave)}
                        >
                          <IconeItem chave={chave} nome={nome.trim() || item.nome} tamanho={22} />
                        </Button>
                      )
                    })}
                  </SimpleGrid>
                </Box>
              </Stack>
            </Dialog.Body>
            <Dialog.Footer flexDirection="column" alignItems="stretch" gap="2.5">
              {podeEsquecer && (
                <Button
                  type="button"
                  variant="ghost"
                  alignSelf="flex-start"
                  ms="-4"
                  onClick={() => {
                    props.onEsquecer()
                    props.onFechar()
                  }}
                >
                  {doCatalogo ? "Tirar dos recentes" : "Apagar"}
                </Button>
              )}
              <HStack gap="2.5">
                <Button type="button" variant="outline" flex="1" onClick={() => salvar(!item.naLista)}>
                  {item.naLista ? "Tirar da lista" : "Pôr na lista"}
                </Button>
                <Button type="submit" flex="1">
                  Salvar
                </Button>
              </HStack>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
