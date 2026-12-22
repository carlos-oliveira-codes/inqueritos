# Status do Projeto — Sherlock Digital

Acompanhamento das fases de desenvolvimento do MVP e evolução futura.

---

## Fase 1 — Planejamento, Arquitetura e Proteção de Dados `🔄 Em andamento`
- [x] Definir especificação enxuta do MVP ([docs/SPEC.md](./SPEC.md))
- [x] Definir schema completo de pacotes de caso JSON ([docs/DATA_SCHEMA.md](./DATA_SCHEMA.md))
- [x] Configurar `.gitignore` protegendo `casos-privados/`, `node_modules/`, `dist/` e `.env`
- [x] Criar estrutura da pasta `casos-privados/` (isolada do Git público)
- [x] Criar caso de teste público `casos-demo/mini-caso.json` compatível com o schema
- [ ] Revisar e aprovar a especificação e o schema antes de iniciar o código React

## Fase 2 — Setup Base (React + TypeScript + Tailwind + PWA) `⏳ Pendente`
- [ ] Inicializar projeto Vite + React + TypeScript
- [ ] Configurar Tailwind CSS com tema tipográfico/editorial mobile-first
- [ ] Configurar PWA (`manifest.webmanifest`, ícones e service worker básico)
- [ ] Estruturar pastas do projeto (`types/`, `services/`, `store/`, `components/`, `pages/`)

## Fase 3 — Engine de Dados, Validação e Importador `.json` `⏳ Pendente`
- [ ] Criar tipos TypeScript espelhando `docs/DATA_SCHEMA.md`
- [ ] Implementar validador de integridade de pacotes de caso `.json`
- [ ] Implementar botão/fluxo de importação de `.json` + carregamento de `casos-demo/mini-caso.json`
- [ ] Criar abstração `SessionRepository` usando `localStorage` (pronta para Supabase no futuro)

## Fase 4 — Módulos Core de Investigação `⏳ Pendente`
- [ ] Tela de Briefing do caso, Linha do Tempo de visitas e Caderno de Notas
- [ ] Mapa interativo clicável com pan/zoom e pinos por coordenadas `[x, y]`
- [ ] Diretório pesquisável com filtro por categoria e busca por endereço/apelidos
- [ ] Leitor de Pistas por endereço (sem spoilers, com registro automático de visitas)
- [ ] Leitor de Jornal dividido por artigos e seções

## Fase 5 — Relatório Final, Pontuação e Polimento Mobile-First `⏳ Pendente`
- [ ] Questionário final com confirmação anti-spoiler (`single_choice` e `self_evaluated`)
- [ ] Cálculo de pontuação comparando com o Detetive Mestre (`parLeads` e `extraLeadPenalty`)
- [ ] Tela de solução oficial e comparativo de trajetória (`masterPath` vs. jogador)
- [ ] Revisão de responsividade mobile, acessibilidade e testes ponta a ponta com `mini-caso.json`

## Fase 6 — Multiplayer e Nuvem com Supabase `⏳ Futuro`
- [ ] Modelar tabelas no Supabase (`rooms`, `room_players`, `room_events`, `shared_notes`)
- [ ] Implementar sincronização em tempo real de pistas visitadas e anotações da equipe
- [ ] Criar fluxo de entrada em sala por código de convite
