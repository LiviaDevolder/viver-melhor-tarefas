import React from "react"
import ReactDOM from "react-dom/client"
import { Provedor } from "viver-melhor-ui"
import "viver-melhor-ui/fonte.css"
import App from "./App"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provedor>
      <App />
    </Provedor>
  </React.StrictMode>,
)
