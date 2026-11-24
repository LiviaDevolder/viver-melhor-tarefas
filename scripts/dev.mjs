// Modo teste: emulador + Vite, salvando os dados em dados-emulador/ a cada 30s e ao sair.
// (O --export-on-exit do firebase não salva quando o processo é interrompido.)
import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import { resolve } from "node:path"

const PASTA = resolve("dados-emulador")
const HUB = `http://127.0.0.1:${process.env.PORTA_HUB ?? 4410}`
const args = ["emulators:exec", "--project", "demo-chores", "--only", "auth,firestore", "--ui"]
if (existsSync(PASTA)) args.push("--import", PASTA)

// detached: o Ctrl+C chega só aqui, para dar tempo de salvar antes de desligar o emulador
const firebase = spawn("firebase", [...args, `vite --port ${process.env.PORT ?? 5183} --strictPort`], {
  stdio: ["ignore", "inherit", "inherit"],
  detached: true,
})

let noAr = false
async function salvar() {
  try {
    const r = await fetch(`${HUB}/_admin/export`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: PASTA, initiatedBy: "dev" }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!r.ok) throw new Error(await r.text())
    noAr = true
  } catch (e) {
    if (noAr) console.error("Não consegui salvar os dados do modo teste:", e.message)
  }
}

let fila = Promise.resolve()
const agendar = () => (fila = fila.then(salvar))
setInterval(agendar, 30_000)

let saindo = false
async function sair() {
  if (saindo) return
  saindo = true
  await agendar()
  process.kill(-firebase.pid, "SIGTERM")
}
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, sair)
firebase.on("exit", (codigo) => process.exit(saindo ? 0 : (codigo ?? 1)))
