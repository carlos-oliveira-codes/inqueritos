# Especificação do MVP — INQUÉRITOS

## 1. Visão Geral

**INQUÉRITOS** é uma aplicação web progressiva (**PWA**, *mobile-first*) de investigação policial dedutiva. O jogador assume o papel de um investigador que escolhe um escritório de campo no mapa dos EUA, abre um inquérito, percorre endereços de uma cidade, consulta um diretório, lê o jornal do dia e cruza pistas para responder ao questionário final — comparando seu desempenho com o do agente de referência do caso.

É um **jogo completo e fechado**, não uma ferramenta: o jogador **não importa arquivos**. Todo o conteúdo vem do **catálogo interno** do jogo (`public/cases/catalog.json`), mantido pelos desenvolvedores.

### Princípios Fundamentais
- **Código 100% separado do conteúdo**: a aplicação é uma *engine* agnóstica a casos. Casos são pacotes `.json` seguindo o contrato em [DATA_SCHEMA.md](./DATA_SCHEMA.md), publicados em `public/cases/` e **vinculados ao catálogo** (`catalog.json`). Adicionar um caso = adicionar o arquivo + uma entrada no catálogo, sem alterar código.
- **Mobile-first & PWA**: projetado primeiro para uso confortável com uma mão no celular (navegação por abas inferiores, gestos de zoom/arraste no mapa e suporte offline básico), escalando bem para tablets e desktops.
- **Anti-spoiler por design**: nenhuma pista de local não visitado, lista de suspeitos secretos ou resposta da solução é exposta prematuramente na interface. O catálogo só expõe título, número e status do caso — nunca conteúdo.
- **Investigação aberta, sem ordem imposta**: o jogador troca livremente de cidade/caso a qualquer momento; o progresso de cada caso é independente e salvo localmente.
- **Preparado para Multiplayer (Futuro)**: a camada de estado da partida (`CaseSession`) é isolada e persiste inicialmente em `localStorage`, podendo evoluir para sincronização em tempo real via **Supabase**.
- **Direção de arte**: ver [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) (mesa de delegacia + pastas de inquérito + terminal policial).

---

## 2. Stack Técnica

- **Frontend**: React + TypeScript + Tailwind CSS (via Vite)
- **Conteúdo**: arquivos estáticos em `public/cases/` (`catalog.json` + um `.json` por caso), carregados via `fetch`
- **PWA** (Fase 3): `vite-plugin-pwa` (manifesto, ícones e cache offline dos assets e dos casos)
- **Persistência (MVP)**: `localStorage` (progresso por caso)
- **Backend / Multiplayer (Fase Futura)**: Supabase (Auth, Postgres e Realtime)

---

## 3. Arquitetura de Dois Níveis de Mapa

```
Nível 1 — Central de Operações (mapa dos EUA)      ← catalog.json
   └─ Escritório de campo (cidade)  ── dificuldade da região
        └─ Casos vinculados (available | locked | coming_soon)
             └─ Abrir Inquérito
Nível 2 — Investigação (mapa da cidade do caso)    ← <caso>.json
   Briefing · Mapa · Diretório · Jornal · Relatório
```

- **Nível 1** é a tela inicial do jogo. **Nível 2** é a investigação em si (Seções 5 a 8).
- Cada caso mantém o **formato individual intacto** (`schemaVersion: "1.0"`); o catálogo apenas o referencia por `filePath`.
- Dentro de qualquer investigação existe o botão discreto **"Voltar ao Mapa dos EUA"**, que salva o estado e retorna ao Nível 1 sem perder progresso.

---

## 4. Central de Operações (Nível 1)

### 4.1 Catálogo (`public/cases/catalog.json`)
Lista de **escritórios de campo** (cidades dos EUA). Cada escritório possui `id`, `city`, `state`, `fieldOffice`, `difficulty` (`"iniciante" | "intermediario" | "avancado"`), `coordinates` `[x, y]` (*normalized-100* sobre o mapa dos EUA do app) e a lista de `cases` vinculados (`id`, `title`, `caseNumber`, `status`, `filePath`). Formato completo em [DATA_SCHEMA.md](./DATA_SCHEMA.md#0-catálogo-de-casos-catalogjson).

### 4.2 Mapa dos EUA
- Mapa tático estilizado dos 50 estados + DC (SVG embutido, projeção Albers USA), em tema escuro de sala de operações: linhas de grade, bordas luminosas, marcadores em losango.
- **Legenda de dificuldade** por cor + selo: Iniciante (azul-aço), Intermediário (amarelo-fita), Avançado (vermelho-carimbo).
- Cada escritório é um marcador clicável (junto com o polígono do estado correspondente), com escala 100% fluida para caber inteiro na largura do celular sem rolagem horizontal. Marcadores de escritórios sem caso disponível aparecem como **arquivo em preparação / selado**.

### 4.3 Gaveta de Dossiê (painel lateral)
Ao selecionar um escritório abre-se um painel (coluna lateral no desktop; *bottom sheet* no celular) com:
- cidade/estado, nome do escritório de campo e **dificuldade da região**;
- os **casos da cidade** com status: `available` (jogável), `coming_soon` (**ARQUIVO EM PREPARAÇÃO**) e `locked` (**ARQUIVO SELADO**);
- o **progresso salvo** de cada caso: *não iniciado*, *em andamento* (locais visitados) ou *concluído* (com a **pontuação obtida**);
- o botão **"Abrir Inquérito"** (somente para casos `available`).

### 4.4 Carregamento e Erros
- O catálogo é carregado na abertura do app; cada caso é carregado **sob demanda** ao abrir o inquérito, e validado pelas regras da Seção 3 do DATA_SCHEMA.
- Se o catálogo ou um caso estiver inválido/ausente, a interface exibe mensagem clara com os campos incorretos (útil durante o desenvolvimento de novos casos).

---

## 5. Escopo Funcional da Investigação (Nível 2)

### 5.1 Briefing e Painel da Investigação
- Tela de abertura do caso exibindo título, data, cidade, contexto inicial (`meta.briefing`) e botão para iniciar/retomar a investigação.
- Barra/cabeçalho discreto com o contador de **Pistas Seguidas** (`leadsVisited`) e atalho discreto **"Abrir Quadro de Pistas"** (o antigo Caderno de texto livre foi removido no Bloco 3A).

### 5.2 Mapa da Cidade
- Renderização do mapa da cidade do caso (`meta.map`) com marcadores posicionados por coordenadas normalizadas `[x, y]` (`0` a `100` em porcentagem da largura e altura do mapa).
- **Regra anti-spoiler no mapa**:
  - Exibe apenas marcadores de locais já visitados, do local inicial (`startingLocationId`) ou de um ponto temporariamente destacado a partir do Diretório.
  - Alternativamente, permite modo com pinos de endereços do diretório sem revelar o conteúdo nem quais locais pertencem à trilha oficial.
- Ao clicar em um pino, exibe um cartão compacto com nome e código do endereço e o botão **"Visitar local"**.
- *(Fase 3)* Zoom (*pinch*, scroll, botões) e pan; imagem ilustrada da cidade.

### 5.3 Diretório Pesquisável
- Lista pesquisável de pessoas, estabelecimentos, instituições e informantes (`directory`).
- Busca instantânea (sem distinção de maiúsculas/acentos) por nome, apelidos (`aliases`), código de endereço, distrito e descrição.
- Filtro rápido por categoria (`Todos`, `Pessoas`, `Estabelecimentos`, `Instituições`, `Informantes`).
- Ações por item: **Ver no Mapa** ou **Visitar Endereço**, sempre com **confirmação** antes de visitar (avisando se contará como pista, `countsAsLead: true`).
- Consulta direta digitando um código de endereço (ex.: `12 WC`).

### 5.4 Leitor de Pistas por Endereço (Sem Spoilers)
- Exibe o texto da pista apenas após o jogador confirmar a visita ao endereço, no formato de documento definido por `docType` (ver DESIGN_SYSTEM).
- Na primeira visita de um endereço com `countsAsLead: true`, incrementa o contador de pistas seguidas e registra o local na **Linha do Tempo** para releitura gratuita.
- Não exibe links de "próxima pista", porcentagem de pistas certas nem qualquer dica sobre a relevância do endereço.
- Permite marcar um local visitado como "Importante" (estrela) e adicionar uma nota rápida vinculada ao endereço.

### 5.5 Leitor de Jornal
- Edição do jornal do caso (`newspaper`) em folha física sobre a mesa, com cabeçalho editorial, colunas no desktop, suporte a fotografias de imprensa em P&B (`imageUrl` / `imageCaption`, clicáveis para ampliar) e artigos agrupados por seção (`Polícia`, `Cidade`, `Economia`, etc.).
- Permite marcar artigos como "Lido" ou "Relevante" com carimbos físicos. Ler o jornal **não** conta como pista seguida.

### 5.6 Relatório Final e Pontuação
- Acessível a qualquer momento via **"Encerrar e Responder Relatório"**, protegido por diálogo de confirmação.
- **Padrão oficial do jogo INQUÉRITOS — Correção 100% objetiva:** todas as perguntas do questionário (`solution.questions`), tanto **Principais** (`primary`) quanto **Bônus** (`bonus`), devem utilizar `type: "single_choice"` com correção automática objetiva (sem autoavaliação subjetiva). O tipo `self_evaluated` permanece suportado apenas por retrocompatibilidade com arquivos `schemaVersion: "1.0"` legados.
- Após o envio:
  - Exibe a **Solução Oficial** (`solution.summary`) e a trajetória ideal (`solution.masterPath`) do agente de referência ao lado da trajetória do jogador.
  - **Pontuação final** = soma dos `weight` das respostas corretas − `max(0, pistasSeguidas − parLeads) × extraLeadPenalty`.
  - Compara com a pontuação de referência (`targetScore`, padrão 100).
  - **A pontuação final é salva no progresso do caso** e exibida na Gaveta de Dossiê do Nível 1.

---

## 6. Navegação (Proposta de UX)

- **Tela inicial:** Central de Operações (mapa dos EUA + gaveta de dossiê).
- **Durante uma investigação:** barra inferior fixa (mobile) / lateral (desktop) com 6 destinos — **01 Caso**, **02 Mapa**, **03 Diretório**, **04 Jornal**, **05 Quadro**, **06 Relatório** — mais o botão discreto **"Voltar ao Mapa dos EUA"**.

---

## 7. Persistência e Preparação para Supabase (Pós-MVP)

- **Repositório de Sessão (`SessionRepository`)**: interface (`loadSession`, `saveSession`, `resetSession`) implementada com `localStorage`, uma sessão **por `meta.id` de caso**, substituível por Supabase.
- **Estado serializável**: o progresso armazena apenas IDs e respostas (`visitedLocationIds`, `notesByLocation`, `starredArticleIds`, `answers`, `reportStage`, `finalScore`, `completedAt`), sem duplicar o conteúdo estático do caso.
- **Quadro de Pistas**: `CaseSession.board = { nodes, edges }` (JSON puro; `nodes[].data` com `createdByRole?`/`createdByName?`), persistido em `localStorage` e zerado ao reiniciar o caso — pronto para Supabase Realtime no Bloco 3B.
- O catálogo é conteúdo estático (somente leitura); o progresso nunca é gravado nele.

---

## 8. Fora de Escopo do MVP

- **Importação de casos pelo jogador** (removida: o conteúdo é distribuído pelo catálogo interno).
- Autenticação de usuários e sincronização em nuvem (Supabase) — **Fase 6**
- Multiplayer cooperativo em tempo real e chat de equipe — **Fase 6**
- Lógica de desbloqueio de casos (`locked` é apenas um estado manual do catálogo no MVP)
- Editor visual de casos no navegador
- Narração em áudio (TTS) e efeitos sonoros
- Campanha com múltiplos casos interligados (jornais acumulados de casos anteriores)

## 9. Tela Inicial, Glossário e Funções Assimétricas (Bloco 2)

- **Tela Inicial** (`StartScreen`): primeira tela do app. **Investigação Solo** abre a Central de Operações (acesso completo); **Força-Tarefa** abre o Lobby. A Central possui o botão "Tela Inicial" no cabeçalho.
- **Glossário Policial**: termos detectados com fronteiras Unicode (acentos do português); primeira aparição por documento marcada com sublinhado pontilhado e `?`; botão **Glossário** no menu (desktop/mobile) abre a Ficha com todos os termos (encontrados e disponíveis).
- **Funções assimétricas** (`src/data/roles.ts`, `meta.maxPlayers`, padrão 3): o Briefing, o `startingLocationId` e o `boletim` são abertos a todos.
  - 2 jogadores: `campo_oitivas` (depoimento, relatorio_campo) e `analise_pericia` (laudo_pericial, registro_digital + Jornal).
  - 3 jogadores: `interrogatorio` (depoimento), `campo` (relatorio_campo + Jornal), `pesquisador` (laudo_pericial, registro_digital).
  - 4 jogadores: `interrogatorio`, `campo` (+ Jornal), `perito` (laudo_pericial), `inteligencia` (registro_digital).
  - Com `activeRoleId` ativo, locais fora da função continuam visíveis no Diretório/Mapa com o selo **ACESSO RESTRITO — APENAS [FUNÇÃO]** e não abrem; o Jornal exibe aviso. No Solo (`activeRoleId === null`) tudo é liberado.
- **Lobby** (`MultiplayerLobbyScreen`): Criar Sala/Entrar com Código (placeholder "Sincronização Online — Próxima Etapa", Fase 5) e **Simular Função (Teste Local)** para testar as restrições reais no caso de Albuquerque.

---

## 10. Quadro de Pistas Interativo (Bloco 3A)

Módulo **05 QUADRO** (`src/pages/BoardView.tsx`, motor `@xyflow/react`), substituindo o Caderno do Investigador. Ocupa a área útil inteira (desktop e smartphone) com arraste, pan, zoom e pinça.

- **Visual:** mesa `asphalt-950` com grade sutil; conexões como **barbante vermelho** `#B3261E` (clique na linha → botão "Remover linha"; ou `Delete`/`Backspace`).
- **Cartões:** `note` (papel sulfite/kraft/post-it por etiqueta *Nota, Suspeito, Álibi, Contradição*; título + texto editáveis) e `evidence` (foto/croqui/recorte com fita e pino, legenda e código de origem editáveis; clicar na imagem abre o `ImageLightbox`).
- **Ligações:** desktop — arrastar do pino de um cartão ao pino de outro; toque — selecionar cartão → **Conectar** → tocar no outro cartão. Botão **Excluir** no cartão selecionado.
- **Regra rígida de imagens:** a gaveta **Fixar Evidência** e os botões **Fixar no Quadro** (`Attachments.tsx`, `NewspaperView.tsx`) só oferecem imagens de (a) locais em `visitedLocationIds` cujo `docType` a função ativa pode ler (Solo = todos) e (b) artigos em `readArticleIds`, se a função tiver acesso ao Jornal. Duplicatas são barradas por `data.sourceKey`.
- **Preparação multiplayer (3B):** cada node guarda `createdByRole`/`createdByName` (selo no rodapé do cartão em Força-Tarefa; ausentes no Solo). O estado é plano e serializável (`src/services/boardModel.ts`).
