# Design System — Investigação Policial Realista

Direção de arte do **INQUÉRITOS**: uma **mesa de delegacia** onde o jogador manuseia **pastas de inquérito físicas** e consulta um **terminal policial utilitário**. A mecânica continua a mesma (investigação aberta, sem trilha guiada); só a identidade visual muda.

> **Frase-guia:** *"Parece um objeto de delegacia, não um dashboard."* Se uma tela parece um app SaaS, está errada.

---

## 1. Princípios

1. **Diegese primeiro.** Todo conteúdo narrativo (depoimento, laudo, boletim…) é um **objeto de papel** sobre uma mesa escura. Todo conteúdo de consulta (diretório, registros digitais) é uma **tela de terminal**.
2. **Mesa escura, papel claro.** O contraste vem do papel off-white sobre o grafite — nunca de cartões escuros "flutuando" com sombra suave.
3. **Quase nada arredondado.** Raio máximo de **3px** (papel/fichas) e **0** em terminais e tabelas. `rounded-full` só é permitido em furos de pasta, carimbos circulares e marcadores numéricos pequenos.
4. **Cor com função.** Vermelho = carimbo/evidência. Amarelo = fita de isolamento/marca-texto/destaque ativo. Azul-aço = institucional/forense/status. Nunca decorativo.
5. **Leitura longa é sagrada.** Texto corrido sempre em tinta carvão sobre papel (≥ 16px, entrelinha ≥ 1.7) ou claro sobre grafite com ≥ 7:1 de contraste.

### Proibido
- Cantos `rounded-2xl`/`rounded-3xl`, "pílulas" e botões arredondados grandes.
- Gradientes roxo/azul/neon, *glassmorphism*, brilhos difusos (`blur-3xl`), sombras flutuantes genéricas.
- Cards brancos/cinza com ícone-em-quadrado ao estilo dashboard corporativo; métricas em "KPI cards" coloridos.
- Emojis como ícones. Ícones de linha fina (Lucide, `stroke-width` 1.75) apenas como apoio a rótulos técnicos.

---

## 2. Paleta

### 2.1 Ambiente (mesa / fundo)
| Token | Hex | Uso |
| --- | --- | --- |
| `asphalt-950` | `#121316` | Fundo da mesa (base da página) |
| `asphalt-900` | `#1B1D22` | Painéis fixos (navegação, terminal, cabeçalhos) |
| `asphalt-850` | `#202329` | Campos, linhas alternadas de tabela |
| `asphalt-800` | `#272A31` | Hover / botões secundários |
| `asphalt-700` | `#33373F` | Bordas fortes |
| `asphalt-600` | `#454A54` | Bordas de foco secundárias, texto desabilitado |

**Iluminação focal:** um único *spot* quente muito sutil (≈5% de opacidade) no canto superior esquerdo, simulando a luminária da mesa, mais uma textura de ruído (≈4%) sobre a mesa. Nada de gradientes coloridos.

### 2.2 Superfícies diegéticas (papel)
| Token | Hex | Uso |
| --- | --- | --- |
| `paper-sulfite` | `#E9E4D8` | Folha off-white (depoimento, laudo, boletim, relatório) |
| `paper-kraft` | `#D6C7A9` | Pasta/capa, etiquetas, envelopes, separadores |
| `paper-kraft-dark` | `#B9A883` | Dobras, bordas, sombra de pasta |
| `ink` | `#1A1B1E` | Tinta carvão (texto sobre papel) |
| `ink-soft` | `#4A4B50` | Rótulos de formulário, texto secundário sobre papel |
| `paper-rule` | `#BDB6A3` | Linhas finas e pautas sobre papel |

Texto claro sobre a mesa (`parchment-*`): `#F3EFE4` (títulos), `#E9E4D8` (corpo), `#CFC9BA`, `#A8A394`, `#8B877B` (mínimo AA).

### 2.3 Acentos policiais
| Token | Hex | Papel |
| --- | --- | --- |
| `stamp` | `#B3261E` | Carimbos, fita de evidência, alertas, penalidades (texto sobre fundo escuro: `stamp-400 #E5645B`) |
| `tape` | `#D9A404` | Fita de isolamento, marca-texto, item ativo, CTA principal (tons: `#F0CC5E`, `#E2B31A`, `#A67F03`) |
| `steel` | `#3B5B78` | Azul-aço institucional: faixas de laudo, status "visitado" (texto sobre fundo escuro: `steel-400 #7C9BB8`) |

> **Compatibilidade:** as classes utilitárias herdadas das telas da Fase 2 (`noir-*`, `parchment-*`, `brass-*`, `crimson-*`, `emerald-*`) foram **remapeadas** para esta paleta em `src/index.css` (`brass` → amarelo-fita, `crimson` → vermelho-carimbo, `emerald` → azul-aço). Assim, as telas ainda não redesenhadas (Mapa, Jornal, Briefing, Relatório) já herdam a identidade enquanto aguardam o redesign detalhado.

---

## 3. Tipografia (Google Fonts)

| Função | Fonte | Fallback | Onde |
| --- | --- | --- | --- |
| **Mono / sistema** | **IBM Plex Mono** (400, 500, 600) | Courier Prime, ui-monospace | Códigos de endereço, carimbos, protocolos, terminal, rótulos técnicos, transcrições |
| **Formulários oficiais** | **Source Sans 3** (400, 500, 600, 700) | Inter, system-ui | Texto corrido de relatórios/boletins, interface, botões |
| **Cabeçalhos de inquérito** | **Oswald** (500, 600, 700) | Space Grotesk, Impact | Títulos de página e de documento (caixa-alta, `tracking` 0.04em) |

Escala base: corpo de documento `1rem–1.0625rem` / `1.75`; rótulos de formulário `0.6875rem` mono, caixa-alta, `tracking-[0.14em]`; títulos de documento Oswald `1.25–1.75rem`.

As fontes são carregadas por `<link>` em `index.html` com `display=swap`. **Pendência PWA (Fase 3):** servir as fontes localmente (self-host) para uso 100% offline.

---

## 4. Superfícies e componentes diegéticos

### 4.1 Folha de papel (`Paper`)
- Fundo `paper-sulfite` (ou `paper-kraft`) + **ruído SVG** (`feTurbulence`, `baseFrequency ≈ 0.9`, opacidade ≈ 8%) aplicado como `background-image` inline (sem requisição de rede).
- Raio `2px`, borda `1px` em tom mais escuro, sombra **dura e curta** (`0 1px 0 …, 0 10px 18px -12px rgba(0,0,0,.8)`), nunca difusa.
- **Clipe/grampo sutil** (SVG) no topo; rotação ≤ 0.4° opcional para dar peso físico.
- Texto sempre `ink`; marca-texto = `tape` a 55% de opacidade atrás de `**negrito**`.

### 4.2 Carimbo (`Stamp`)
Texto mono caixa-alta, borda dupla `2px`, cor `stamp` (ou `steel` para carimbos institucionais), rotação −3° a −8°, `mix-blend-mode: multiply`, leve aspereza via filtro SVG de deslocamento. Exemplos: `ANEXADO AOS AUTOS`, `REGISTRADO`, `CADEIA DE CUSTÓDIA`.

### 4.3 Terminal do banco de dados (Diretório / registro digital)
- Fundo `asphalt-900` fosco, **sem cantos arredondados**, bordas `1px asphalt-700`.
- Tipografia **IBM Plex Mono**, linhas de tabela finas, cabeçalho de colunas em caixa-alta (`ID  NOME  CATEGORIA  DISTRITO  ENDEREÇO`).
- Rótulos técnicos (`CONSULTA Nº`, `NÍVEL DE ACESSO: INVESTIGADOR`), cursor de bloco `█`, destaque de linha ativa com barra `tape` à esquerda.

### 4.4 Pasta / etiqueta de caso
Etiqueta `paper-kraft` com furo (círculo vazado), número do caso em mono e título em Oswald — usada na navegação e na capa do Briefing.

### 4.5 Navegação
- **Desktop:** coluna lateral `asphalt-900`, faixa de fita de isolamento fina no topo, itens como índice de terminal (`01 BRIEFING`), ativo com barra `tape` à esquerda.
- **Mobile:** barra inferior plana (`asphalt-900`), rótulos mono caixa-alta, ativo com filete `tape` no topo.

### 4.6 Central de Operações (mapa dos EUA)
Tela inicial do jogo: **mesa de operações** com o mapa tático dos EUA (referência: sala de operações escura, bordas luminosas e marcadores em losango).
- **Mapa:** estados em `asphalt-900` com contorno fino `steel-400` a baixa opacidade; grade fina (a cada 10% de `normalized-100`) e marcas de coordenadas em mono. Estado do escritório selecionado recebe tinta `stamp` (~25%) e contorno luminoso discreto. Sem gradientes coloridos.
- **Marcadores:** botões HTML sobre o SVG (alvo de toque ≥ 36px), losango plano (quadrado rotacionado a 45°) com **cor + selo de dificuldade**: Iniciante = `steel-400` com 1 chevron; Intermediário = `tape` com 2; Avançado = `stamp-400` com 3. Escritório sem caso jogável aparece **esmaecido com cadeado**; o selecionado ganha anel `tape`.
- **Gaveta de dossiê:** coluna lateral (desktop) ou *bottom sheet* (mobile). Cabeçalho em etiqueta kraft; cada caso é uma **ficha de papel** com número em mono. Casos `coming_soon`/`locked` recebem **fita de evidência diagonal** e carimbo **ARQUIVO EM PREPARAÇÃO** / **ARQUIVO SELADO**; casos concluídos recebem carimbo **ENCERRADO** + pontuação.
- **Mobile:** o mapa escala fluidamente (`w-full`, preservando `975 × 610`) para caber 100% na largura da tela sem rolagem horizontal, com marcadores e rótulos proporcionais posicionados para evitar sobreposição entre Boston e Nova York. Navegação direta no mapa (sem tabela redundante abaixo).

---

## 5. Tipos de documento (`docType`)

O leitor de pistas escolhe um componente conforme `locations[id].docType` (ver [DATA_SCHEMA.md](./DATA_SCHEMA.md)). Todos compartilham: protocolo derivado (`PROT. {caseNumber}-{addressCode}/{ano}`), data narrativa do caso, local/distrito e lista opcional de **anexos** como etiquetas de evidência.

| `docType` | Metáfora | Suporte | Elementos característicos |
| --- | --- | --- | --- |
| `depoimento` | Transcrição oficial de oitiva | Sulfite | Cabeçalho "TERMO DE DEPOIMENTO", quadro de protocolo, **linhas numeradas** em mono com margem vermelha, linhas de assinatura, carimbo **ANEXADO AOS AUTOS** |
| `laudo_pericial` | Documento forense estruturado | Sulfite + faixa azul-aço | Cabeçalho institucional, **tabela de identificação do exame**, seções numeradas (1. Identificação, 2. Constatações), assinatura do perito, carimbo de cadeia de custódia |
| `relatorio_campo` | Anotações do investigador na cena | Sulfite pautado | Formulário "RELATÓRIO DE CAMPO", campos de data/endereço/tipo de local, texto sobre pauta, **marca-texto amarelo** em termos em negrito |
| `registro_digital` | Consulta no terminal | Tela escura (sem papel) | Barra de sistema, `CAMPO: valor`, linhas prefixadas com `>`, status de acesso, cursor `█` |
| `boletim` | Boletim de ocorrência | Sulfite + cabeçalho kraft | Campos em caixas (Nº, data, distrito, local), quadro "HISTÓRICO DA OCORRÊNCIA", assinatura do registrante, carimbo **REGISTRADO** |

**Inferência quando `docType` é omitido** (arquivos `1.0` antigos): `crime_scene` → `relatorio_campo`; demais tipos de local → `depoimento`.

---

## 6. Implementação (mapa de arquivos)

| Camada | Arquivo(s) |
| --- | --- |
| Tokens de tema, texturas, fontes, raios | `src/index.css`, `index.html` |
| Primitivas de papel (`Paper`, `Paperclip`, `Stamp`, `SvgDefs`) | `src/components/paper/` |
| Documentos por `docType` + anexos | `src/components/documents/` |
| Leitor de pistas (mesa + documento + anotações) | `src/components/LocationReaderModal.tsx` |
| Navegação + etiqueta de caso | `src/components/AppShell.tsx` |
| Central de Operações (mapa dos EUA, marcadores, gaveta de dossiê) | `src/pages/OperationsScreen.tsx`, `src/components/operations/`, `src/data/usStates.ts` (gerado por `npm run gen:us-map`) |

## 7. Roteiro de adoção

1. ✅ **Passo 1:** tema global, navegação, leitor de pistas e componentes por `docType`.
2. ✅ **Passo 1.5:** Central de Operações (mapa dos EUA + gaveta de dossiê).
3. ✅ **Passo 2:** redesign detalhado do **Mapa da cidade** (carta tática policial A1–F6, alfinetes e barbante) e do **Jornal** (folha física de imprensa sobre a mesa).
4. ✅ **Passo 3:** **Briefing** como capa de pasta kraft + folha de abertura + bloco pautado, **Diretório** como terminal policial em tabela e **Relatório Final** como formulário oficial de encerramento em sulfite com carimbos.
