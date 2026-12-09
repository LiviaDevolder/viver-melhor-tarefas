# Tarefas

Tarefas por área da casa e da vida, com uma visão geral na tela inicial. Computador e celular, sincronizados.

## Rodar

```bash
npm install
npm run dev
```

Abre em http://localhost:5183, em **modo teste** (emulador do Firebase, dados só nesta máquina). Os dados ficam em `dados-emulador/` (fora do git), salvos a cada 30s e ao sair. Precisa do Firebase CLI e do Java, como o app de nutrição; os dois podem rodar juntos.

Testes: `npm test`.

## Como funciona

- **Visão geral:** uma linha (celular) ou um cartão (computador) por área, com a próxima tarefa e quantas faltam. Toque para ver tudo.
- **Repetição:** *uma vez* (data opcional), *a cada tantos dias* (conta da última vez que fez) ou *todo mês* (aparece 5 dias antes).
- **Passos:** aparece só o próximo. Nas tarefas que se repetem, voltam zerados.
- **Me ajuda a começar:** sugere uma tarefa pela energia e pelo tempo, e diz por quê. Tarefa sem energia ou tempo conta como o padrão escolhido (de início, média e 15 min) ou fica de fora, numa lista à parte para preencher. Se tiver passos, sugere só o próximo, que cabe em qualquer tempo.
- **Energia e tempo** (em Ajustes): de 2 a 5 níveis de energia e de 2 a 6 tempos, com nomes e minutos da pessoa. Tirar uma opção leva as tarefas para a de cima (ou para a de baixo, se era a maior).
- **Compras:** quadrados com ícone. Tocar num item da lista = comprei (vai para os recentes, com "Desfazer"); tocar num recente põe de volta. Segurar o item (ou botão direito, ou "Editar itens") abre o detalhe: o que comprar, onde, seção e ícone. A busca acha no catálogo ou cria um item novo, com o ícone sugerido pelo nome (ou a primeira letra, se não houver desenho). Filtros por lugar (mercado, farmácia…); o que se compra pensando, como uma cortina nova, é tarefa, não item.
- **Ajustes:** tema, energia e tempo, sair da conta, e criar, renomear (toque no nome), reordenar e arquivar áreas e lugares de compra. Itens de um lugar arquivado aparecem no primeiro lugar.

## Usar no celular (uma vez)

1. No [console do Firebase](https://console.firebase.google.com), crie um projeto (sem Analytics).
2. **Authentication** → ative o provedor **Google**.
3. **Firestore Database** → criar banco, modo produção, região `southamerica-east1`.
4. **Configurações do projeto → Seus apps → Web**: registre o app e copie a configuração para `.env.real` (modelo em `.env.example`; use `viver-melhor-tarefas.web.app` como domínio de login).
5. Como o site não é o padrão do projeto, libere o login: em **Authentication → Settings → Authorized domains**, `viver-melhor-tarefas.web.app`; no cliente OAuth "Web client" do [Google Cloud → Credenciais](https://console.cloud.google.com/apis/credentials), o URI de redirecionamento `https://viver-melhor-tarefas.web.app/__/auth/handler`.
6. No terminal, escolhendo o projeto e o apelido `real`:
   ```bash
   firebase login
   ```
   ```bash
   firebase use --add
   ```
   ```bash
   firebase hosting:sites:create viver-melhor-tarefas -P real
   ```
7. Publique o app e as regras de acesso (cada conta só enxerga os próprios dados):
   ```bash
   npm run deploy
   ```
8. No celular, abra https://viver-melhor-tarefas.web.app → compartilhar → **Adicionar à Tela de Início**.
