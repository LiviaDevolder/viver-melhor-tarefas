# Viver Melhor: Tarefas

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25024931.svg)](https://doi.org/10.5281/zenodo.25024931)

Aplicativo de tarefas da casa e da vida que ajuda a decidir por onde começar, no computador e no celular, com os dados sincronizados.

## O problema

Uma lista de tarefas comum mostra tudo de uma vez e deixa para a pessoa decidir o que fazer, em que ordem e quando. Para muita gente, essa decisão já é o obstáculo: a lista cresce, tudo parece urgente e fica difícil dar o primeiro passo. Essa sobrecarga de decisão e a dificuldade de começar tarefas são especialmente comuns entre pessoas neurodivergentes, como pessoas com TDAH ou autismo, para quem as funções executivas (planejar, priorizar, iniciar) costumam exigir mais esforço.

## Para quem é e por que foi criado

O app foi pensado para pessoas neurodivergentes e para qualquer pessoa que trava diante de uma lista longa. A proposta é tirar decisões do caminho: mostrar pouco de cada vez, lembrar das tarefas que se repetem sem cobrar e sugerir uma tarefa que caiba na energia e no tempo do momento, dizendo por que ela foi escolhida.

Sou uma pessoa autista com nível 1 de suporte e tenho muita dificuldade para gerir as minhas tarefas no dia a dia. Moro sozinho, e isso acaba gerando muita ansiedade. O app nasceu da vontade de resolver esse problema na minha própria rotina e de ajudar outras pessoas que passam pela mesma questão.

## Funcionalidades

- **Visão geral por área:** a tela inicial tem uma linha (celular) ou um cartão (computador) por área da casa e da vida, com a próxima tarefa e quantas faltam. Toque para ver tudo.
- **Tarefas fixadas:** as tarefas mais importantes ficam fixadas no topo, sempre à vista, com um limite ajustável em Ajustes. No app instalado, o ícone mostra quantas estão fixadas (onde o aparelho permite).
- **Repetição:** *uma vez* (data opcional), *a cada tantos dias* (conta da última vez que fez) ou *todo mês* (aparece 5 dias antes).
- **Passos:** aparece só o próximo. Os passos podem ser reordenados e, nas tarefas que se repetem, voltam zerados.
- **Me ajuda a começar:** sugere uma tarefa pela energia e pelo tempo, e diz por quê (por exemplo, "É para amanhã." ou "O ritmo é a cada 7 dias, e foi feita há 9 dias."). Tarefa sem energia ou tempo conta como o padrão escolhido (de início, média e 15 min) ou fica de fora, numa lista à parte para preencher. Se tiver passos, sugere só o próximo, que cabe em qualquer tempo.
- **Energia e tempo personalizáveis** (em Ajustes): de 2 a 5 níveis de energia e de 2 a 6 tempos, com nomes e minutos da pessoa. Tirar uma opção leva as tarefas para a de cima (ou para a de baixo, se era a maior).
- **Compras:** quadrados com ícone. Tocar num item da lista = comprei (vai para os recentes, com "Desfazer"); tocar num recente põe de volta. Segurar o item (ou botão direito, ou "Editar itens") abre o detalhe: o que comprar, onde, seção e ícone. A busca acha no catálogo ou cria um item novo, com o ícone sugerido pelo nome (ou a primeira letra, se não houver desenho). Filtros por lugar (mercado, farmácia…); o que se compra pensando, como uma cortina nova, é tarefa, não item.
- **Ajustes:** tema claro ou escuro, energia e tempo, limite de fixadas, sair da conta, e criar, renomear (toque no nome), reordenar e arquivar áreas e lugares de compra. Itens de um lugar arquivado aparecem no primeiro lugar. A versão do app aparece no fim.
- **Funciona sem internet:** é um PWA com cache local; sincroniza quando a conexão volta e avisa quando há uma versão nova para atualizar. Cada conta só enxerga os próprios dados.

O histórico de versões está no [`CHANGELOG.md`](CHANGELOG.md).

Tecnologias: React, TypeScript, Chakra UI, Vite, Firebase (Authentication e Firestore) e Vitest. O visual vem do tema compartilhado [viver-melhor-ui](https://github.com/LiviaDevolder/viver-melhor-ui), instalado direto do GitHub.

## Como rodar (modo teste)

Precisa do Node.js 24.12 ou mais novo (exigido pelo Firebase), do [Firebase CLI](https://firebase.google.com/docs/cli) e do Java (usado pelo emulador do Firebase).

```bash
npm install
```

```bash
npm run dev
```

Abre em http://localhost:5183, em **modo teste** (emulador do Firebase, dados só nesta máquina, sem conta e sem internet). Os dados ficam em `dados-emulador/` (fora do git), salvos a cada 30s e ao sair. Pode rodar junto com outros apps da família Viver Melhor, porque as portas não se repetem.

## Como testar

```bash
npm test
```

Os testes cobrem a lógica de repetição, datas, passos, textos de situação e da lista de compras (`src/logica.test.ts` e `src/compras.test.ts`).

## Usar no celular (uma vez)

1. No [console do Firebase](https://console.firebase.google.com), crie um projeto (sem Analytics).
2. **Authentication** → ative o provedor **Google**.
3. **Firestore Database** → criar banco, modo produção, região `southamerica-east1`.
4. **Configurações do projeto → Seus apps → Web**: registre o app e copie a configuração para `.env.real` (modelo em `.env.example`; use `viver-melhor-tarefas.web.app` como domínio de login).
5. Como o site não é o padrão do projeto, libere o login: em **Authentication → Settings → Authorized domains**, `viver-melhor-tarefas.web.app`; no cliente OAuth "Web client" do [Google Cloud → Credenciais](https://console.cloud.google.com/apis/credentials), o URI de redirecionamento `https://viver-melhor-tarefas.web.app/__/auth/handler`.
6. No terminal, escolhendo o projeto e o apelido `real` (isso grava o ID do seu projeto no `.firebaserc`, que no repositório vem com um valor de exemplo):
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

Se for publicar a sua própria cópia, troque `viver-melhor-tarefas` por um nome de site seu nos passos acima e no `firebase.json`.

## Limitações atuais

- As sugestões do "Me ajuda a começar" seguem regras fixas (energia, tempo, datas e ritmo); o app não aprende com o uso.
- Energia e tempo de cada tarefa são preenchidos à mão.
- Não há lembretes nem notificações.
- O login é só com conta Google, e a interface é só em português.
- Ainda não houve avaliação com usuárias e usuários.

## Próximos passos

- **Sugestão de tarefas com inteligência artificial (ainda não implementada):** usar IA para sugerir tarefas e quebrar tarefas grandes em passos, levando em conta o histórico, a energia e o tempo, sempre explicando o motivo da sugestão.
- Avaliar o app com pessoas neurodivergentes, medindo se ele reduz a dificuldade de começar.
- Lembretes opcionais e gentis.
- Interface em outros idiomas, começando pelo inglês e pelo espanhol.
- Dividir o código em partes menores para o app abrir mais rápido.

## Como citar

Os dados para citação estão em [`CITATION.cff`](CITATION.cff). No GitHub, use o botão **Cite this repository**, na lateral da página do repositório, para copiar a referência em APA ou BibTeX. Cada versão publicada também fica arquivada no Zenodo com DOI:

- Todas as versões (sempre leva à mais recente): [10.5281/zenodo.25024931](https://doi.org/10.5281/zenodo.25024931)
- Versão 1.8.2: [10.5281/zenodo.25024932](https://doi.org/10.5281/zenodo.25024932)

Referência da versão 1.8.2:

> Devolder Pinheiro, L. (2026). *Viver Melhor: Tarefas* (versão 1.8.2) [Software]. Zenodo. https://doi.org/10.5281/zenodo.25024932

## Licença

[MIT](LICENSE) © 2026 Lívia Devolder Pinheiro
