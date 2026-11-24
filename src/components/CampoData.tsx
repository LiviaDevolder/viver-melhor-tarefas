import { Button, Field, HStack, Input } from "@chakra-ui/react"
import { useState } from "react"

export function CampoData(props: { titulo: string; valor: string; max?: string; onChange: (v: string) => void }) {
  // Recriar o campo também apaga uma data digitada pela metade, que o navegador não informa.
  const [versao, setVersao] = useState(0)
  return (
    <Field.Root>
      <Field.Label>{props.titulo}</Field.Label>
      <HStack w="full">
        <Input key={versao} type="date" max={props.max} value={props.valor} onChange={(e) => props.onChange(e.target.value)} />
        <Button
          type="button"
          variant="outline"
          flexShrink="0"
          onClick={() => {
            props.onChange("")
            setVersao(versao + 1)
          }}
        >
          Limpar data
        </Button>
      </HStack>
    </Field.Root>
  )
}
