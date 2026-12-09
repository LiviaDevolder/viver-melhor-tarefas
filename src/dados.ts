import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut, type User } from "firebase/auth"
import { collection, deleteDoc, doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore"
import { useEffect, useState } from "react"
import { paraData } from "./datas"
import { auth, db } from "./firebase"
import { lerParametros } from "./parametros"
import {
  AREAS_INICIAIS,
  type Area,
  type ItemCompra,
  LIMITE_FIXADAS_PADRAO,
  type LimiteFixadas,
  LUGARES_INICIAIS,
  type Lugar,
  type Parametros,
  type Tarefa,
} from "./tipos"

export function useUsuario() {
  const [usuario, setUsuario] = useState<User | null>()
  useEffect(() => onAuthStateChanged(auth, setUsuario), [])
  return usuario
}

// No app instalado no celular (tela cheia), popup não funciona bem: usa redirecionamento.
// No navegador tenta popup e, se for bloqueado, cai para redirecionamento.
export async function entrar() {
  const provedor = new GoogleAuthProvider()
  if (matchMedia("(display-mode: standalone)").matches) return signInWithRedirect(auth, provedor)
  try {
    await signInWithPopup(auth, provedor)
  } catch (e) {
    const codigo = (e as { code?: string }).code
    if (codigo === "auth/popup-blocked") return signInWithRedirect(auth, provedor)
    if (codigo === "auth/popup-closed-by-user" || codigo === "auth/cancelled-popup-request") return
    throw e
  }
}
export const sair = () => signOut(auth)

export interface Dados {
  /** `undefined` enquanto carrega. */
  tarefas?: Tarefa[]
  areas?: Area[]
  parametros?: Parametros
  limiteFixadas: LimiteFixadas
  criar: (t: Omit<Tarefa, "id">) => void
  /** Grava só os campos informados, para um aparelho não sobrescrever o que o outro mudou. */
  mudar: (id: string, campos: Partial<Omit<Tarefa, "id">>) => void
  apagar: (id: string) => void
  /** Devolve uma tarefa apagada. */
  restaurar: (t: Tarefa) => void
  salvarAreas: (areas: Area[]) => void
  salvarParametros: (p: Parametros) => void
  /** Só os itens já usados; junte com o catálogo (compras.ts). */
  compras?: ItemCompra[]
  lugares?: Lugar[]
  /** Grava os campos informados, criando o item se ele ainda não existir (item do catálogo usado pela primeira vez). */
  gravarItem: (id: string, campos: Partial<Omit<ItemCompra, "id">>) => void
  /** Item novo, criado pela pessoa. Devolve o id. */
  criarItem: (item: Omit<ItemCompra, "id">) => string
  apagarItem: (id: string) => void
  salvarLugares: (lugares: Lugar[]) => void
  salvarLimiteFixadas: (limite: LimiteFixadas) => void
}

/**
 * Cada tarefa é um documento em users/{uid}/tarefas; as áreas ficam juntas em ajustes/areas.
 * Energia e tempo ficam em ajustes/parametros; o limite de fixadas, em ajustes/fixadas.
 * Itens de compra em users/{uid}/compras; os lugares em ajustes/lugares.
 */
export function useDados(uid: string, onErro: (mensagem: string) => void): Dados {
  const [tarefas, setTarefas] = useState<Tarefa[]>()
  const [areas, setAreas] = useState<Area[]>()
  const [parametros, setParametros] = useState<Parametros>()
  const [compras, setCompras] = useState<ItemCompra[]>()
  const [lugares, setLugares] = useState<Lugar[]>()
  const [limiteFixadas, setLimiteFixadas] = useState<LimiteFixadas>(LIMITE_FIXADAS_PADRAO)

  useEffect(() => {
    const falhou = () => onErro("Não consegui ler seus dados. Tente recarregar a página.")
    const a = onSnapshot(
      collection(db, "users", uid, "tarefas"),
      (s) => setTarefas(s.docs.map((d) => ({ ...(d.data() as Omit<Tarefa, "id">), id: d.id }))),
      falhou,
    )
    const b = onSnapshot(
      doc(db, "users", uid, "ajustes", "areas"),
      (s) => setAreas(s.exists() ? (s.data().lista as Area[]) : AREAS_INICIAIS),
      falhou,
    )
    const c = onSnapshot(
      collection(db, "users", uid, "compras"),
      (s) => setCompras(s.docs.map((d) => ({ ...(d.data() as Omit<ItemCompra, "id">), id: d.id }))),
      falhou,
    )
    const l = onSnapshot(
      doc(db, "users", uid, "ajustes", "lugares"),
      (s) => setLugares(s.exists() ? (s.data().lista as Lugar[]) : LUGARES_INICIAIS),
      falhou,
    )
    const f = onSnapshot(
      doc(db, "users", uid, "ajustes", "fixadas"),
      (s) => setLimiteFixadas(s.exists() ? (s.data().limite as LimiteFixadas) : LIMITE_FIXADAS_PADRAO),
      falhou,
    )
    const p = onSnapshot(
      doc(db, "users", uid, "ajustes", "parametros"),
      (s) => setParametros(lerParametros(s.data() as Partial<Parametros> | undefined)),
      falhou,
    )
    return () => {
      a()
      b()
      c()
      l()
      f()
      p()
    }
  }, [uid, onErro])

  const ref = (id: string) => doc(db, "users", uid, "tarefas", id)
  const refItem = (id: string) => doc(db, "users", uid, "compras", id)
  // Sem internet a gravação fica na fila e não dá erro; isto é só para falha de verdade.
  const gravar = (p: Promise<void>) => void p.catch(() => onErro("Não consegui salvar a última mudança."))

  return {
    tarefas,
    areas,
    parametros,
    limiteFixadas,
    criar: (t) => gravar(setDoc(doc(collection(db, "users", uid, "tarefas")), t)),
    mudar: (id, campos) => gravar(updateDoc(ref(id), campos)),
    apagar: (id) => gravar(deleteDoc(ref(id))),
    restaurar: ({ id, ...t }) => gravar(setDoc(ref(id), t)),
    salvarAreas: (lista) => gravar(setDoc(doc(db, "users", uid, "ajustes", "areas"), { lista })),
    compras,
    lugares,
    gravarItem: (id, campos) => gravar(setDoc(refItem(id), campos, { merge: true })),
    criarItem: (item) => {
      const novo = doc(collection(db, "users", uid, "compras"))
      gravar(setDoc(novo, item))
      return novo.id
    },
    apagarItem: (id) => gravar(deleteDoc(refItem(id))),
    salvarLugares: (lista) => gravar(setDoc(doc(db, "users", uid, "ajustes", "lugares"), { lista })),
    salvarLimiteFixadas: (limite) => gravar(setDoc(doc(db, "users", uid, "ajustes", "fixadas"), { limite })),
    salvarParametros: (p) => gravar(setDoc(doc(db, "users", uid, "ajustes", "parametros"), p)),
  }
}

/** O dia de hoje, atualizado quando vira o dia ou quando o app volta para a frente. */
export function useHoje() {
  const [hoje, setHoje] = useState(() => paraData(new Date()))
  useEffect(() => {
    const ver = () => setHoje(paraData(new Date()))
    const relogio = setInterval(ver, 60_000)
    document.addEventListener("visibilitychange", ver)
    return () => {
      clearInterval(relogio)
      document.removeEventListener("visibilitychange", ver)
    }
  }, [])
  return hoje
}

/** A tela fica no endereço (#/area/cozinha), então o "voltar" do celular funciona. */
export function useRota() {
  const [rota, setRota] = useState(location.hash)
  useEffect(() => {
    const ver = () => {
      setRota(location.hash)
      scrollTo(0, 0)
    }
    addEventListener("hashchange", ver)
    return () => removeEventListener("hashchange", ver)
  }, [])
  return rota
}
