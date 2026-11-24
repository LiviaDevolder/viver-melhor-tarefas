import { initializeApp } from "firebase/app"
import { connectAuthEmulator, getAuth } from "firebase/auth"
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore"

const env = import.meta.env

// Sem configuração (.env.real), roda contra o emulador local com um projeto "demo-",
// que não precisa de conta nem de internet.
export const usandoEmulador = !env.VITE_FIREBASE_PROJECT_ID

const app = initializeApp(
  usandoEmulador
    ? { apiKey: "demo", projectId: "demo-chores", authDomain: "demo-chores.firebaseapp.com" }
    : {
        apiKey: env.VITE_FIREBASE_API_KEY,
        authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: env.VITE_FIREBASE_PROJECT_ID,
        appId: env.VITE_FIREBASE_APP_ID,
      },
)

export const auth = getAuth(app)

// Cache local: o app abre mesmo sem sinal, e sincroniza quando voltar.
export const db = initializeFirestore(app, {
  ignoreUndefinedProperties: true,
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})

if (usandoEmulador) {
  connectAuthEmulator(auth, `http://${location.hostname}:9109`, { disableWarnings: true })
  connectFirestoreEmulator(db, location.hostname, 8090)
}
