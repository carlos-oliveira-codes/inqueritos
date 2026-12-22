# Especificação do MVP — Sherlock Digital

## 1. Visão Geral

**Sherlock Digital** é uma aplicação web progressiva (**PWA**, *mobile-first*) de investigação policial dedutiva inspirada em *Sherlock Holmes: Consulting Detective*. O jogador assume o papel de um investigador que percorre endereços de uma cidade, consulta um diretório, lê o jornal do dia e cruza pistas para responder ao questionário final — comparando seu desempenho com o do Detetive Mestre.

### Princípios Fundamentais
- **Código 100% separado do conteúdo**: a aplicação é uma *engine* agnóstica a casos. Nenhum caso protegido por direitos autorais ou conteúdo privado vive no código-fonte. Casos são carregados como pacotes `.json` seguindo o contrato em [DATA_SCHEMA.md](./DATA_SCHEMA.md).
- **Mobile-first & PWA**: projetado primeiro para uso confortável com uma mão no celular (navegação por abas inferiores, gestos de zoom/arraste no mapa e suporte offline básico), escalando bem para tablets e desktops.
- **Anti-spoiler por design**: nenhuma pista de local não visitado, lista de suspeitos secretos ou resposta da solução é exposta prematuramente na interface.
- **Preparado para Multiplayer (Futuro)**: a camada de estado da partida (`CaseSession`) será isolada de forma a persistir inicialmente em `localStorage`/IndexedDB e evoluir no futuro para sincronização em tempo real via **Supabase** (salas cooperativas, pistas compartilhadas e notas em grupo).

---

## 2. Stack Técnica Planejada

- **Frontend**: React + TypeScript + Tailwind CSS (via Vite)
- **PWA**: `vite-plugin-pwa` (manifesto, ícones e cache offline dos assets da aplicação)
- **Persistência (MVP)**: `localStorage` / IndexedDB (casos importados e progresso da investigação)
- **Backend / Multiplayer (Fase Futura)**: Supabase (Auth, Postgres e Realtime)

---

## 3. Escopo Funcional do MVP

### 3.1 Importador de Pacotes de Caso (`.json`)
- Botão principal **"Importar Caso (.json)"** na tela inicial/biblioteca de casos (via seletor de arquivo e *drag-and-drop*).
- Validação automática do arquivo contra o schema definido em [DATA_SCHEMA.md](./DATA_SCHEMA.md), exibindo mensagens claras em caso de JSON inválido ou campos obrigatórios ausentes.
- Armazenamento local do caso importado no navegador do usuário (sem envio para servidor no MVP).
- Possibilidade de carregar casos de demonstração públicos (ex.: `casos-demo/mini-caso.json`) para testes rápidos.

### 3.2 Briefing e Painel da Investigação
- Tela de abertura do caso exibindo título, data, cidade, contexto inicial (`meta.briefing`) e botão para iniciar/retomar a investigação.
- Barra/cabeçalho discreto com o contador de **Pistas Seguidas** (`leadsVisited`) e acesso rápido ao **Caderno de Notas** simples do jogador (texto livre salvo localmente).

### 3.3 Mapa Interativo Clicável com Zoom
- Renderização do mapa da cidade com suporte fluido a **zoom** (*pinch-to-zoom* no touch, scroll/botões `+` / `-` / resetar) e **arraste (pan)**.
- Marcadores posicionados por coordenadas normalizadas `[x, y]` (`0` a `100` em porcentagem da largura e altura do mapa), garantindo compatibilidade entre diferentes tamanhos de tela e imagens.
- **Regra anti-spoiler no mapa**:
  - Exibe apenas marcadores que correspondem a locais já visitados, ao local inicial (`startingLocationId`) ou a um ponto temporariamente destacado a partir do Diretório.
  - Alternativamente, permite modo de mapa com pinos de endereços do diretório sem revelar o conteúdo nem quais locais pertencem à trilha oficial.
- Ao clicar em um pino, exibe um cartão compacto com nome e código do endereço e o botão **"Visitar local"** (que abre o Leitor de Pistas e registra a visita).

### 3.4 Diretório Pesquisável
- Lista pesquisável de pessoas, estabelecimentos, instituições e informantes (`directory`).
- Busca instantânea (sem distinção de maiúsculas/acentos) por nome, apelidos (`aliases`), código de endereço, distrito e descrição.
- Filtro rápido por categoria (`Todos`, `Pessoas`, `Estabelecimentos`, `Instituições`, `Informantes`).
- Ações por item: **Ver no Mapa** (centraliza o mapa no local) ou **Visitar Endereço** (abre diretamente no Leitor de Pistas).
- Também permite consulta direta digitando um código de endereço (ex.: `12 WC`).

### 3.5 Leitor de Pistas por Endereço (Sem Spoilers)
- Exibe o texto da pista apenas após o jogador confirmar a visita ao endereço.
- Na primeira visita de um endereço com `countsAsLead: true`, incrementa automaticamente o contador de pistas seguidas e registra o local na **Linha do Tempo** (ordem de visitas) para releitura gratuita a qualquer momento.
- Tipografia focada em leitura confortável no celular (estilo caderno/livro policial).
- Não exibe links de "próxima pista", porcentagem de pistas certas nem qualquer dica sobre a relevância do endereço para a solução.
- Permite marcar um local visitado como "Importante" (estrela) e adicionar uma nota rápida vinculada ao endereço.

### 3.6 Leitor de Jornal
- Exibe a edição do jornal do caso (`newspaper`) com cabeçalho editorial (nome do jornal, data e edição).
- Lista os artigos agrupados/identificados por seção (`Polícia`, `Cidade`, `Classificados`, etc.) com leitura expandida individual para evitar sobrecarga visual no mobile.
- Permite marcar artigos como "Lido" ou "Relevante" (armazenado no estado da sessão).
- Ler o jornal **não** conta como pista seguida.

### 3.7 Relatório Final e Pontuação
- Acessível a qualquer momento via botão **"Encerrar e Responder Relatório"**, protegido por diálogo de confirmação (*"Tem certeza? Ao continuar, você não poderá visitar novas pistas antes de responder."*).
- Apresenta o questionário (`solution.questions`), separando perguntas **Principais** (`primary`) e **Extras/Bônus** (`bonus`), com suporte a:
  - `single_choice`: correção automática baseada em `correctOptionId`.
  - `self_evaluated`: campo de resposta aberta seguido de autoavaliação assistida comparando com `expectedAnswer`.
- Após o envio:
  - Exibe a **Solução Oficial** (`solution.summary`) e o **Caminho do Detetive Mestre** (`solution.masterPath`) lado a lado com a linha do tempo do jogador.
  - Calcula a pontuação final:
    - **Pontos das Perguntas** = soma dos pesos (`weight`) das respostas corretas.
    - **Ajuste de Pistas**: se `pistasSeguidas > parLeads`, desconta `(pistasSeguidas - parLeads) * extraLeadPenalty`. (Não há penalidade se usar menos ou igual a `parLeads`).
    - **Comparativo**: exibe a pontuação do jogador frente à pontuação de referência (`targetScore`, padrão 100) do Detetive Mestre e a diferença de pistas utilizadas.

---

## 4. Navegação Mobile-First (Proposta de UX)

Barra de navegação inferior fixa durante uma investigação ativa com 5 destinos:
1. **Caso** (Briefing, Linha do Tempo de visitas e Notas)
2. **Mapa** (Mapa interativo com zoom)
3. **Diretório** (Busca de pessoas, locais e endereços)
4. **Jornal** (Leitor de artigos da edição)
5. **Relatório** (Questionário final e pontuação)

---

## 5. Preparação para Supabase (Pós-MVP)

Para evitar refatorações custosas ao introduzir multiplayer, o MVP seguirá duas fronteiras arquiteturais simples:
- **Repositório de Sessão (`SessionRepository`)**: interface assíncrona (`loadSession`, `saveSession`, `recordVisit`, `updateNotes`, `submitReport`) implementada inicialmente com `localStorage` e futuramente substituível por uma implementação Supabase.
- **Estado serializável e orientado a eventos simples**: o progresso da partida armazenará apenas IDs (`caseId`, `visitedLocationIds`, `notesByLocation`, `starredArticles`, `answers`, `completedAt`), sem duplicar o conteúdo estático do caso.

---

## 6. Fora de Escopo do MVP

- Autenticação de usuários e sincronização em nuvem (Supabase) — **Fase 6**
- Multiplayer cooperativo em tempo real e chat de equipe — **Fase 6**
- Editor visual de casos no navegador
- Narração em áudio (TTS) e efeitos sonoros
- Campanha com múltiplos casos interligados (jornais acumulados de casos anteriores)
