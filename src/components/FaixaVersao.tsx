import { Button, HStack, IconButton, Text } from "@chakra-ui/react"
import { Icone } from "viver-melhor-ui"

/** Como a Faixa de "Feita: …", mas com Atualizar no lugar de Desfazer. Não some sozinha. */
export function FaixaVersao({ onAtualizar, onFechar }: { onAtualizar: () => void; onFechar: () => void }) {
  return (
    <HStack role="status" bg="bg.inverted" color="fg.inverted" rounded="xl" pointerEvents="auto" ps="4" pe="1.5" py="1.5" gap="1">
      <Text flex="1" minW="0">
        Versão nova pronta.
      </Text>
      <Button size="sm" px="3" variant="plain" color="fg.inverted" textDecoration="underline" onClick={onAtualizar}>
        Atualizar
      </Button>
      <IconButton size="sm" px="0" variant="plain" color="fg.inverted" aria-label="Fechar aviso" onClick={onFechar}>
        <Icone nome="fechar" />
      </IconButton>
    </HStack>
  )
}
