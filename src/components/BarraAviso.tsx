import { Button, HStack, Text } from "@chakra-ui/react"
import { useEffect, useRef, useState } from "react"
import { type Aviso, duracaoAviso } from "../aviso"

/** Some sozinha. Com o mouse em cima ou o foco dentro, espera. */
export function BarraAviso({ aviso, onFechar }: { aviso: Aviso; onFechar: () => void }) {
  const [mouse, setMouse] = useState(false)
  const [foco, setFoco] = useState(false)
  const fechar = useRef(onFechar)
  fechar.current = onFechar

  useEffect(() => {
    if (mouse || foco) return
    const t = setTimeout(() => fechar.current(), duracaoAviso(aviso))
    return () => clearTimeout(t)
  }, [aviso, mouse, foco])

  return (
    <HStack
      role="status"
      bg="bg.inverted"
      color="fg.inverted"
      rounded="lg"
      ps="4"
      pe="1"
      py="1"
      gap="1"
      onPointerEnter={(e) => e.pointerType === "mouse" && setMouse(true)}
      onPointerLeave={() => setMouse(false)}
      onFocus={() => setFoco(true)}
      onBlur={() => setFoco(false)}
    >
      <Text flex="1" minW="0" lineClamp={2}>
        {aviso.texto}
      </Text>
      {aviso.desfazer && (
        <Button
          size="lg"
          px="3"
          textStyle="sm"
          variant="plain"
          color="fg.inverted"
          textDecoration="underline"
          onClick={() => {
            aviso.desfazer!()
            onFechar()
          }}
        >
          Desfazer
        </Button>
      )}
      <Button size="lg" px="3" textStyle="sm" variant="plain" color="fg.inverted" aria-label="Fechar aviso" onClick={onFechar}>
        Fechar
      </Button>
    </HStack>
  )
}
