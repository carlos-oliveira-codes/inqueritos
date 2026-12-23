# Status do Projeto — INQUÉRITOS

Acompanhamento das fases de desenvolvimento do MVP e evolução futura.

---

## Fase 1 — Planejamento, Arquitetura e Proteção de Dados `✅ Concluída`
- [x] Definir especificação enxuta do MVP ([docs/SPEC.md](./SPEC.md))
- [x] Definir schema completo de pacotes de caso JSON ([docs/DATA_SCHEMA.md](./DATA_SCHEMA.md))
- [x] Configurar `.gitignore` protegendo `casos-privados/`, `node_modules/`, `dist/` e `.env`
- [x] Criar estrutura da pasta `casos-privados/` (isolada do Git público)
- [x] Criar caso de teste público `mini-caso.json` compatível com o schema (posteriormente migrado para `public/cases/demo-relogio-parado.json`)
- [x] Revisar e aprovar a especificação e o schema antes de iniciar o código React

## Fase 2 — MVP Offline Funcional (React + TypeScript + Tailwind) `✅ Concluída`
- [x] Inicializar projeto Vite + React + TypeScript + Tailwind CSS na raiz preservando `docs/`, `casos-demo/`, `casos-privados/` e `.gitignore`
- [x] Configurar tema escuro de alto contraste e navegação responsiva (barra inferior no mobile e barra lateral no desktop)
- [x] Criar tipos TypeScript espelhando `docs/DATA_SCHEMA.md` (`src/types/`)
- [x] Implementar validador completo conforme a Seção 3 do `docs/DATA_SCHEMA.md` (`src/services/caseValidator.ts`)
- [x] Criar camada `SessionRepository` com persistência offline em `localStorage` (`src/services/sessionRepository.ts`) e botão **Reiniciar Caso** (preparada para evoluir para Supabase)
- [x] Implementar as 5 telas essenciais:
  - [x] **Briefing**: capa do caso, dados iniciais, relato narrativo, botão iniciar/continuar, Linha do Tempo de visitas e Caderno do Investigador (substituído pelo Quadro de Pistas no Bloco 3A)
  - [x] **Mapa**: canvas SVG estilizado respeitando `width × height` e coordenadas `normalized-100`, com pinos anti-spoiler (visitados/inicial/destacados e opção de mostrar endereços do diretório) e trajeto
  - [x] **Diretório**: busca instantânea (sem acentos/maiúsculas) por nome, descrição, código ou aliases, filtro por categoria, consulta direta de código e confirmação antes de visitar (alertando quando `countsAsLead: true`)
  - [x] **Jornal**: leitor editorial agrupado por seção com marcação de artigos lidos e relevantes
  - [x] **Relatório Final**: exibição de pistas usadas, perguntas `single_choice` e `self_evaluated`, cálculo de pontuação com penalidade `extraLeadPenalty` acima de `parLeads`, resolução do Detetive Mestre e comparativo de trajetória (`masterPath` vs. jogador)
- [x] Validar build de produção (`tsc -b && vite build`) e testes do validador

## Fase 2.5 — Identidade Visual "Investigação Policial Realista" & Catálogo Interno `✅ Concluída`
Direção de arte em [docs/DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md). Mesa grafite + pastas/fichas de papel + terminal policial; sem visual de dashboard SaaS.
- [x] **Passo 1 — Base visual e documentos**
  - [x] Criar `docs/DESIGN_SYSTEM.md` (paleta, tipografia, superfícies diegéticas, carimbos, terminal, regras proibidas)
  - [x] Tema global em `src/index.css` (tokens asfalto/papel/acentos, raios ≤ 3px, ruído SVG, fontes IBM Plex Mono + Source Sans 3 + Oswald); paleta herdada remapeada para as telas ainda não redesenhadas
  - [x] Navegação redesenhada: coluna lateral de terminal com etiqueta de pasta kraft (desktop) e barra inferior plana (mobile)
  - [x] `docs/DATA_SCHEMA.md`: campos opcionais `locations[].docType` e `locations[].attachments` (compatível com todos os arquivos `1.0`; regras 9 e 10 de validação)
  - [x] Tipos + validador atualizados; caso demo com `docType`/`attachments`; `casos-demo/vitrine-documentos.json` exibindo os 5 `docType`
  - [x] Leitor de pistas com componente por `docType`: depoimento, laudo pericial, relatório de campo, registro digital e boletim + etiquetas de evidência (`src/components/documents/`)
- [x] **Passo 1.5 — Jogo Fechado, Catálogo Interno e Central de Operações (Mapa dos EUA)**
  - [x] Remover completamente o fluxo/botão **"Importar Caso (.json)"** da interface (`ImportCaseModal.tsx` removido, `App.tsx`, `AppShell.tsx` e `BriefingView.tsx` limpos, limpeza automática de chaves antigas do `localStorage`)
  - [x] Atualizar `docs/SPEC.md`, `docs/DATA_SCHEMA.md` (Seção 0) e `docs/DESIGN_SYSTEM.md` (Seção 4.6) documentando a arquitetura de **2 níveis de mapa** (Nível 1: EUA via `catalog.json` → Nível 2: cidade do caso via `<caso>.json`)
  - [x] Criar catálogo interno `public/cases/catalog.json` com 5 escritórios de campo nos EUA (Albuquerque/Iniciante, Boston/Intermediário, Chicago/Intermediário, Nova York/Avançado, Los Angeles/Avançado) e mover `mini-caso.json` para `public/cases/demo-relogio-parado.json` (vinculado como `available` em Albuquerque; demais cidades marcadas como `coming_soon` / `locked`)
  - [x] Gerar malha SVG limpa dos 50 estados + DC em `src/data/usStates.ts` (projeção Albers USA via `scripts/build-us-map.mjs`) e utilitário `npm run map:coords -- <lat> <lon>` (`scripts/geo-to-map.mjs`) para converter latitude/longitude em `normalized-100`
  - [x] Criar tipos (`src/types/catalog.ts`), validador do catálogo (`src/services/catalogValidator.ts`), carregador sob demanda via `fetch` (`src/services/contentLoader.ts`) e cálculo compartilhado de pontuação (`src/services/scoring.ts`) persistindo `finalScore` na sessão ao concluir o relatório
  - [x] Construir **Tela Inicial de Operações** (`src/pages/OperationsScreen.tsx`, `src/components/operations/UsMapBoard.tsx`, `OfficeDossierDrawer.tsx`, `difficulty.tsx`): mapa tático escuro dos EUA com grade, legenda de dificuldade por cor/selo, tabela acessível de escritórios e gaveta de dossiê lateral/mobile exibindo dificuldade da região, progresso salvo (não iniciado / em andamento / concluído + pontuação), selos **ARQUIVO EM PREPARAÇÃO / ARQUIVO SELADO** e botão **"Abrir Inquérito"**
  - [x] Adicionar botão discreto **"Voltar ao Mapa dos EUA"** no `AppShell` (sidebar e cabeçalho mobile) e no encerramento do `ReportView`, permitindo alternar livremente entre cidades/casos sem perder progresso
- [x] **Passo 2 — Interatividade do Mapa dos EUA + Redesign do Mapa da Cidade e do Jornal**
  - [x] Corrigir interatividade do Mapa dos EUA (`src/components/operations/UsMapBoard.tsx`): camadas decorativas com `pointer-events-none`, marcadores (losango + rótulo da cidade) e polígonos dos estados vinculados ao catálogo clicáveis com `cursor-pointer`, destaque sincronizado no hover e navegação por teclado
  - [x] Redesenhar o **Mapa da Cidade** (`src/pages/MapView.tsx`) como carta tática policial sobre a mesa de operações: grade de setores `A1–F6` com detecção de setor na ficha kraft, moldura técnica com escala gráfica e rosa dos ventos sóbria, alfinetes físicos diferenciando cena do crime / visitados numerados / diretório, linha tracejada estilo barbante vermelho na trajetória e suporte a `meta.map.imageUrl`
  - [x] Redesenhar o **Jornal** (`src/pages/NewspaperView.tsx`) como folha física de imprensa em papel claro (`Paper`) sobre a mesa grafite, com cabeçalho clássico de filetes duplos, colunas no desktop, tipografia serifada de imprensa e carimbos físicos (`Stamp`) para **Lido** e **Relevante**
- [x] **Passo 3 — Caso 1 Real (Albuquerque) + Redesign das 3 Telas Internas Finais**
  - [x] Substituir o caso demo de Londres (`demo-relogio-parado.json` removido) pelo Caso 1 real em Albuquerque: `public/cases/abq-90-01-fumaca-vermelha.json` (*Fumaça Vermelha na Central*, `ABQ-90-01` — 10 locais cobrindo todos os 5 `docType`, 3 artigos em 3 seções de jornal, 4 perguntas) vinculado ao escritório de Albuquerque em `public/cases/catalog.json`
  - [x] Eliminar referências residuais hardcoded (`Londres`, `Sherlock Holmes`, `12 WC`, `Detetive Mestre`), exibindo sempre `meta.city` e `meta.masterDetective.name` vindos do JSON
  - [x] Redesenhar **Briefing** (`src/pages/BriefingView.tsx`) como capa de pasta de inquérito em papel kraft + folha de abertura em sulfite com clipe, protocolo e área inferior integrando Linha do Tempo de Visitas e Caderno do Investigador em bloco pautado (`paper-ruled`)
  - [x] Redesenhar **Diretório** (`src/pages/DirectoryView.tsx`) como terminal policial utilitário em tabela (`asphalt-900`, `IBM Plex Mono`, colunas `CÓD | NOME / REGISTRO | CATEGORIA | DISTRITO | AÇÃO`, barra `CONSULTA >` e destaque lateral amarelo `tape`), alinhando também os modais de confirmação (`ConfirmVisitModal.tsx` e `ConfirmResetModal.tsx`)
  - [x] Redesenhar **Relatório Final** (`src/pages/ReportView.tsx`) como formulário oficial de encerramento em papel sulfite com campos técnicos no topo, questionário estruturado e carimbos físicos (`ENCERRADO`, `APROVADO` / `REVISÃO NECESSÁRIA`) no comparativo com `masterPath`
- [x] **Polimento Pós-Playtest (Identidade INQUÉRITOS, Mobile, Glossário, Imagens e Correção Objetiva)**
  - [x] Renomear o projeto e toda a interface/documentação/manifesto (`public/manifest.webmanifest`) de *Sherlock Digital* para **INQUÉRITOS**
  - [x] Limpar a Central de Operações (`OperationsScreen.tsx` / `UsMapBoard.tsx`): removida a tabela `Índice de Escritórios` e eliminada a largura fixa/rolagem horizontal (`min-w-[560px]`), escalando o SVG 100% dentro da tela mobile com marcadores/rótulos proporcionais sem sobreposição entre Boston e Nova York
  - [x] Implementar **Glossário Policial na primeira aparição** (`src/data/glossary.ts` + `src/components/GlossaryText.tsx`) para 13 termos investigativos e variações, integrado ao Briefing, aos 5 `docType` de documentos e ao Jornal com sublinhado pontilhado + `?` abrindo nota de rodapé diegética
  - [x] Implementar suporte completo a imagens: campos opcionais `newspaper.articles[].imageUrl` e `imageCaption` documentados e validados (`schemaVersion: "1.0"`), fotografias de imprensa P&B no `NewspaperView.tsx`, miniaturas estilizadas por `kind` (`foto`, `croqui`, `documento`, `objeto`) em `Attachments.tsx` e **Lightbox / Mesa de Inspeção** (`src/components/ImageLightbox.tsx`) com zoom (`+` / `-` / `Resetar`) e arraste
  - [x] Conectar os 6 ativos visuais do Caso 1 (`public/assets/cases/abq-90-01/` → `abq-90-01-fumaca-vermelha.json`): mapa ilustrado de Albuquerque (`map-albuquerque.jpeg`, proporção 3:2 `1200×800`) sob a grade `A1–F6` do `MapView.tsx` com coordenadas dos 10 locais recalibradas por quadrante (`NW`, `NE`, `DT`, `SW`, `SE`), 2 fotografias jornalísticas no *Albuquerque Morning Tribune* (`news-patrulha-i40.jpeg` e `news-capsula-termica.jpeg`) e 3 evidências (`ev-01-croqui-banco.jpeg`, `ev-04-notas-calca.jpeg` e `v-06-album-14.jpeg`), todas resolvidas via `resolvePublicUrl` (`src/utils/assets.ts` / `import.meta.env.BASE_URL`)
  - [x] Converter a questão bônus `q-bonus-garza` de `abq-90-01-fumaca-vermelha.json` para `single_choice` (4 alternativas, 20 pts) e registrar em `docs/SPEC.md` que o padrão oficial de **INQUÉRITOS** é correção **100% objetiva**
- [x] **Bloco 2 — Tela Inicial, Glossário e Arquitetura de Funções Multiplayer**
  - [x] `src/pages/StartScreen.tsx`: tela inicial (INQUÉRITOS) com modos **Investigação Solo** (→ Central de Operações) e **Força-Tarefa** (→ `MultiplayerLobbyScreen.tsx`); botão discreto "Tela Inicial" no cabeçalho da Central de Operações
  - [x] Glossário auditado: a detecção já usa fronteiras Unicode (`(?<![\p{L}\p{N}])…(?![\p{L}\p{N}])`, flags `giu`, sem `\b`); adicionada normalização NFC; `<GlossaryText>`/`GlossaryInline` confirmados no Briefing, nos 5 `docType` e no Jornal; destaque tátil reforçado (sublinhado pontilhado 2px + indicador `?` maior) e botão **Glossário** (desktop e mobile) abrindo a Ficha com todos os termos, marcando os já encontrados (persistidos em `localStorage`)
  - [x] `meta.maxPlayers` (opcional, padrão 3) em `DATA_SCHEMA.md`, `caseValidator.ts` e no caso de Albuquerque
  - [x] `src/data/roles.ts`: divisões de 2, 3 e 4 jogadores por `docType`; estado `activeRoleId` com selo **ACESSO RESTRITO — APENAS [FUNÇÃO]** no Diretório e no Mapa, bloqueio de abertura do arquivo, aviso de restrição na aba Jornal e crachá da função na barra lateral/cabeçalho mobile (Solo = `null` = 100% liberado)
  - [x] Lobby: Criar Sala / Entrar com Código ("Sincronização Online — Próxima Etapa") + **Simular Função (Teste Local)**
- [x] **Bloco 3A — Quadro de Pistas Interativo**
  - [x] Instalado `@xyflow/react`; novo módulo **05 QUADRO** em `AppShell.tsx` (Relatório Final → **06 RELATÓRIO**), barra mobile com 6 itens e quadro em tela cheia
  - [x] Removido o Caderno do Investigador do `BriefingView.tsx` (Linha do Tempo limpa + atalho "Abrir Quadro de Pistas")
  - [x] `src/pages/BoardView.tsx` + `src/components/board/`: cartões `note`/`evidence`, barbante vermelho removível, modo **Conectar** por toque, botão Excluir, gaveta **Fixar Evidência** e botões **Fixar no Quadro** (anexos e Jornal lido) respeitando visitas/leituras e função ativa
  - [x] `CaseSession.board` ({ nodes, edges }) persistido em `localStorage` e zerado ao reiniciar; metadados `createdByRole?`/`createdByName?` com selo no cartão (Força-Tarefa)
  - [x] `npm run build` validado
  - [ ] Pendente (Bloco 3B): sincronização em tempo real do `board` via Supabase; teste manual em iPhone real
- [ ] Self-host das fontes (movido para a Fase 3 / PWA offline)

## Fase 3 — Mapa Avançado, Arte das Cidades e PWA Offline `⏳ Pendente`
- [ ] Expandir arte/mapas ilustrados para as demais cidades do catálogo (Albuquerque concluída com `map-albuquerque.jpeg`)
- [ ] Implementar zoom fluido (*pinch-to-zoom*, scroll, botões `+`/`-`/resetar) e arraste (*pan*) no mapa da cidade
- [ ] Configurar PWA (`vite-plugin-pwa`, `manifest.webmanifest`, ícones e cache offline dos assets e dos casos em `public/cases/`)

## Fase 4 — Polimento, Acessibilidade e Novos Casos `⏳ Pendente`
- [ ] Adicionar novos casos jogáveis para Boston, Chicago, Nova York e Los Angeles no `public/cases/catalog.json`
- [ ] Revisão detalhada de acessibilidade (teclado/leitores de tela) e testes ponta a ponta automatizados
- [ ] Exportar/importar backup do progresso do jogador

## Fase 5 — Multiplayer e Nuvem com Supabase `⏳ Futuro`
- [ ] Modelar tabelas no Supabase (`rooms`, `room_players`, `room_events`, `shared_notes`)
- [ ] Implementar sincronização em tempo real de pistas visitadas e anotações da equipe
- [ ] Criar fluxo de entrada em sala por código de convite
