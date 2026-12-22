# Status do Projeto — Sherlock Digital

Acompanhamento das fases de desenvolvimento do MVP e evolução futura.

---

## Fase 1 — Planejamento, Arquitetura e Proteção de Dados `✅ Concluída`
- [x] Definir especificação enxuta do MVP ([docs/SPEC.md](./SPEC.md))
- [x] Definir schema completo de pacotes de caso JSON ([docs/DATA_SCHEMA.md](./DATA_SCHEMA.md))
- [x] Configurar `.gitignore` protegendo `casos-privados/`, `node_modules/`, `dist/` e `.env`
- [x] Criar estrutura da pasta `casos-privados/` (isolada do Git público)
- [x] Criar caso de teste público `casos-demo/mini-caso.json` compatível com o schema
- [x] Revisar e aprovar a especificação e o schema antes de iniciar o código React

## Fase 2 — MVP Offline Funcional (React + TypeScript + Tailwind) `✅ Concluída`
- [x] Inicializar projeto Vite + React + TypeScript + Tailwind CSS na raiz preservando `docs/`, `casos-demo/`, `casos-privados/` e `.gitignore`
- [x] Configurar tema escuro de alto contraste (estética dossiê/noir minimalista, tipografia editorial e navegação responsiva: barra inferior no mobile e barra lateral no desktop)
- [x] Criar tipos TypeScript espelhando `docs/DATA_SCHEMA.md` (`src/types/`)
- [x] Implementar validador completo conforme a Seção 3 do `docs/DATA_SCHEMA.md` (`src/services/caseValidator.ts`)
- [x] Carregar automaticamente `casos-demo/mini-caso.json` e adicionar botão/modal **Importar Caso (.json)** com validação detalhada e suporte a arrastar/soltar
- [x] Criar camada `SessionRepository` com persistência offline em `localStorage` (`src/services/sessionRepository.ts`) e botão **Reiniciar Caso** (preparada para evoluir para Supabase)
- [x] Implementar as 5 telas essenciais:
  - [x] **Briefing**: capa do caso, dados iniciais, relato narrativo, botão iniciar/continuar, Linha do Tempo de visitas e Caderno do Investigador
  - [x] **Mapa**: canvas SVG estilizado respeitando `width × height` e coordenadas `normalized-100`, com pinos anti-spoiler (visitados/inicial/destacados e opção de mostrar endereços do diretório) e trajeto
  - [x] **Diretório**: busca instantânea (sem acentos/maiúsculas) por nome, descrição, código ou aliases, filtro por categoria, consulta direta de código e confirmação antes de visitar (alertando quando `countsAsLead: true`)
  - [x] **Jornal**: leitor editorial agrupado por seção com marcação de artigos lidos e relevantes
  - [x] **Relatório Final**: exibição de pistas usadas, perguntas `single_choice` e `self_evaluated`, cálculo de pontuação com penalidade `extraLeadPenalty` acima de `parLeads`, resolução do Detetive Mestre e comparativo de trajetória (`masterPath` vs. jogador)
- [x] Validar build de produção (`tsc -b && vite build`) e testes do validador contra `casos-demo/mini-caso.json`

## Fase 2.5 — Identidade Visual "Investigação Policial Realista" `🔄 Em andamento`
Direção de arte em [docs/DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md). Mesa grafite + pastas/fichas de papel + terminal policial; sem visual de dashboard SaaS.
- [x] **Passo 1 — Base visual e documentos**
  - [x] Criar `docs/DESIGN_SYSTEM.md` (paleta, tipografia, superfícies diegéticas, carimbos, terminal, regras proibidas)
  - [x] Tema global em `src/index.css` (tokens asfalto/papel/acentos, raios ≤ 3px, ruído SVG, fontes IBM Plex Mono + Source Sans 3 + Oswald); paleta herdada remapeada para as telas ainda não redesenhadas
  - [x] Navegação redesenhada: coluna lateral de terminal com etiqueta de pasta kraft (desktop) e barra inferior plana (mobile)
  - [x] `docs/DATA_SCHEMA.md`: campos opcionais `locations[].docType` e `locations[].attachments` (compatível com todos os arquivos `1.0`; regras 9 e 10 de validação)
  - [x] Tipos + validador atualizados; `casos-demo/mini-caso.json` com `docType`/`attachments`; novo `casos-demo/vitrine-documentos.json` exibindo os 5 `docType`
  - [x] Leitor de pistas com componente por `docType`: depoimento, laudo pericial, relatório de campo, registro digital e boletim + etiquetas de evidência (`src/components/documents/`)
- [ ] **Passo 2 — Redesign do Mapa** (carta/mesa de operações) **e do Jornal** (papel-jornal sobre a mesa)
- [ ] **Passo 3 — Diretório** como terminal em tabela, **Briefing** como capa de pasta, **Relatório Final** como formulário oficial com carimbos
- [ ] Self-host das fontes (necessário para uso 100% offline na Fase 3/PWA)

## Fase 3 — Mapa Avançado, Arte de Londres e PWA Offline `⏳ Pendente`
- [ ] Adicionar imagem ilustrada/histórica do mapa de Londres (com suporte a `meta.map.imageUrl` customizado)
- [ ] Implementar zoom fluido (*pinch-to-zoom*, scroll, botões `+`/`-`/resetar) e arraste (*pan*) no mapa
- [ ] Configurar PWA (`vite-plugin-pwa`, `manifest.webmanifest`, ícones e cache offline dos assets)

## Fase 4 — Polimento, Acessibilidade e Biblioteca de Casos `⏳ Pendente`
- [ ] Suporte a múltiplos casos importados em biblioteca local (IndexedDB)
- [ ] Revisão detalhada de acessibilidade (teclado/leitores de tela) e testes ponta a ponta automatizados
- [ ] Exportar/importar progresso de investigação

## Fase 5 — Multiplayer e Nuvem com Supabase `⏳ Futuro`
- [ ] Modelar tabelas no Supabase (`rooms`, `room_players`, `room_events`, `shared_notes`)
- [ ] Implementar sincronização em tempo real de pistas visitadas e anotações da equipe
- [ ] Criar fluxo de entrada em sala por código de convite
