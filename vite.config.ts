import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { VitePWA } from "vite-plugin-pwa"
import { coresDoManifesto, viverMelhor } from "viver-melhor-ui/vite"

export default defineConfig({
  plugins: [
    react(),
    viverMelhor(),
    VitePWA({
      // A versão nova espera a pessoa tocar em Atualizar (src/versao.ts): recarregar sozinho perderia o que está sendo digitado.
      registerType: "prompt",
      injectRegister: false,
      // O login do Firebase mora em /__/auth: o cache não pode responder no lugar dele.
      // woff2: a fonte também precisa abrir sem internet.
      workbox: { navigateFallbackDenylist: [/^\/__\//], globPatterns: ["**/*.{js,css,html,woff2}"] },
      manifest: {
        name: "Tarefas",
        short_name: "Tarefas",
        lang: "pt-BR",
        start_url: "/",
        display: "standalone",
        ...coresDoManifesto,
        icons: [
          { src: "icone-192.png", sizes: "192x192", type: "image/png" },
          { src: "icone-512.png", sizes: "512x512", type: "image/png" },
          { src: "icone-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
})
