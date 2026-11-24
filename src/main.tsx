import { ChakraProvider, defaultSystem } from "@chakra-ui/react"
import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"

// Segue o tema claro/escuro do sistema; o Chakra aplica o escuro pela classe "dark".
const temaEscuro = matchMedia("(prefers-color-scheme: dark)")
const aplicarTema = () => document.documentElement.classList.toggle("dark", temaEscuro.matches)
aplicarTema()
temaEscuro.addEventListener("change", aplicarTema)

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ChakraProvider value={defaultSystem}>
      <App />
    </ChakraProvider>
  </React.StrictMode>,
)
