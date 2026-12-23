# Schema de Dados de Caso (`schemaVersion: "1.0"`)

Este documento define os formatos JSON oficiais do **INQUÉRITOS**, em **dois níveis**:

1. **Catálogo** (`public/cases/catalog.json`) — lista de escritórios de campo (cidades dos EUA) e dos casos vinculados a cada um. Alimenta a Central de Operações (mapa dos EUA). Ver [Seção 0](#0-catálogo-de-casos-catalogjson).
2. **Pacote de caso** (`public/cases/<arquivo>.json`) — um caso individual (`schemaVersion: "1.0"`). Ver Seções 1 a 4. O formato de cada caso **permanece inalterado**; o catálogo apenas o referencia por `filePath`.

O jogador **não importa arquivos**: todo conteúdo é carregado do catálogo interno. Arquivos de caso em `public/cases/` são **publicados junto com o app** — conteúdo privado ou protegido por direitos autorais deve ficar em `casos-privados/` (ignorada pelo Git) e só ser copiado para `public/cases/` em builds privados.

---

## 0. Catálogo de Casos (`catalog.json`)

Arquivo em `public/cases/catalog.json`, carregado na abertura do app. Estrutura:

```json
{
  "catalogVersion": "1.0",
  "offices": [
    {
      "id": "albuquerque",
      "city": "Albuquerque",
      "state": "NM",
      "fieldOffice": "FBI Albuquerque Field Office",
      "difficulty": "iniciante",
      "coordinates": [31, 61.8],
      "cases": [
        {
          "id": "demo-relogio-parado",
          "title": "O Relógio Parado da Rua Pendelton",
          "caseNumber": "DEMO-01",
          "status": "available",
          "filePath": "cases/demo-relogio-parado.json"
        }
      ]
    }
  ]
}
```

### 0.1 Raiz
| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `catalogVersion` | `string` | Sim | Versão do formato do catálogo. Valor atual: `"1.0"`. |
| `offices` | `FieldOffice[]` | Sim | Escritórios de campo exibidos no mapa dos EUA (mínimo 1). |

### 0.2 `offices[]` (`FieldOffice`)
| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | Sim | Slug único do escritório (`^[a-z0-9-]+$`). |
| `city` | `string` | Sim | Nome da cidade exibido ao jogador. |
| `state` | `string` | Sim | Sigla USPS do estado com 2 letras maiúsculas (ex.: `"NM"`); o estado é destacado no mapa. |
| `fieldOffice` | `string` | Sim | Nome do escritório de campo. |
| `difficulty` | `"iniciante" \| "intermediario" \| "avancado"` | Sim | Dificuldade da região (define cor e selo do marcador). |
| `coordinates` | `[number, number]` | Sim | Posição `[x, y]` em *normalized-100* (`0` a `100`) sobre o **mapa dos EUA embutido no app** (proporção `975 × 610`, projeção Albers USA; `x`: esquerda → direita, `y`: topo → base). |
| `cases` | `CatalogCase[]` | Sim | Casos vinculados à cidade (pode ser vazio). |

> **Como obter `coordinates`:** `npm run map:coords -- <latitude> <longitude>` (ex.: `npm run map:coords -- 35.0844 -106.6504`) imprime o par já normalizado.

### 0.3 `offices[].cases[]` (`CatalogCase`)
| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | Sim | Deve ser **idêntico** a `meta.id` do arquivo do caso. Também é a chave do progresso salvo. Único em todo o catálogo. |
| `title` | `string` | Sim | Título exibido na gaveta do dossiê (para casos não disponíveis, use um título neutro, sem spoilers). |
| `caseNumber` | `string` | Sim | Código exibido (ex.: `"DEMO-01"`). |
| `status` | `"available" \| "locked" \| "coming_soon"` | Sim | Estado do caso (ver tabela abaixo). |
| `filePath` | `string` | Condicional | Caminho do arquivo do caso **relativo à raiz pública** (ex.: `"cases/demo-relogio-parado.json"`). **Obrigatório quando `status === "available"`.** |

| `status` | Comportamento na interface |
| --- | --- |
| `available` | Jogável. O botão **"Abrir Inquérito"** carrega e valida `filePath`. |
| `coming_soon` | Exibido como **ARQUIVO EM PREPARAÇÃO**. Não abre. |
| `locked` | Exibido como **ARQUIVO SELADO**. Não abre. (No MVP é um estado manual do autor; não há lógica de desbloqueio.) |

### 0.4 Regras de Validação do Catálogo
1. `catalogVersion === "1.0"` e `offices` é um array com ao menos 1 item.
2. `offices[].id` e `offices[].cases[].id` são slugs únicos em todo o catálogo.
3. `city`, `fieldOffice`, `caseNumber` e `title` são strings não vazias; `state` tem 2 letras maiúsculas.
4. `difficulty` e `status` pertencem aos valores permitidos.
5. `coordinates` é um par `[x, y]` com `0 <= x <= 100` e `0 <= y <= 100`.
6. Casos com `status: "available"` possuem `filePath` não vazio.
7. Ao abrir um caso, o arquivo é validado pela Seção 3 e `meta.id` deve ser igual ao `id` declarado no catálogo.

### 0.5 Progresso
O catálogo é **somente leitura**. O progresso (em andamento / concluído + pontuação) é lido da sessão salva localmente para cada `cases[].id` (`CaseSession`: `started`, `visitedLocationIds`, `reportStage`, `finalScore`, `completedAt`).

---

## 1. Estrutura de Alto Nível

Um arquivo de caso é um único objeto JSON contendo 5 blocos obrigatórios na raiz:

```json
{
  "meta": { ... },
  "locations": { ... },
  "directory": [ ... ],
  "newspaper": { ... },
  "solution": { ... }
}
```

| Campo raiz | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `meta` | `object` | Sim | Metadados do caso, briefing, configuração do mapa e parâmetros do Detetive Mestre. |
| `locations` | `Record<string, Location>` | Sim | Mapa de locais indexado pelo `id` único do endereço (ex.: `"12-WC"`). |
| `directory` | `DirectoryEntry[]` | Sim | Entradas públicas pesquisáveis no diretório da cidade. |
| `newspaper` | `object` | Sim | Edição do jornal do dia dividida em artigos. |
| `solution` | `object` | Sim | Resolução oficial, caminho do Detetive Mestre e questionário com pesos. |

---

## 2. Detalhamento dos Blocos

### 2.1 `meta`

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | Sim | Identificador único em formato slug (`^[a-z0-9-]+$`). |
| `schemaVersion` | `string` | Sim | Versão do schema. Valor atual: `"1.0"`. |
| `title` | `string` | Sim | Título do caso. |
| `subtitle` | `string` | Não | Subtítulo ou gancho curto. |
| `caseNumber` | `string` | Sim | Código exibido ao jogador (ex.: `"CASO-01"`, `"DEMO-01"`). |
| `date` | `string` | Sim | Data ISO (`YYYY-MM-DD`) do caso. |
| `displayDate` | `string` | Sim | Data formatada para exibição narrativa (ex.: `"14 de Novembro de 1889"`). |
| `city` | `string` | Sim | Cidade onde a investigação ocorre. |
| `difficulty` | `"iniciante" \| "intermediario" \| "avancado"` | Sim | Nível de dificuldade sugerido. |
| `estimatedMinutes` | `number` | Sim | Duração estimada em minutos (inteiro > 0). |
| `language` | `string` | Sim | Código BCP-47 do idioma (ex.: `"pt-BR"`). |
| `author` | `string` | Sim | Autor ou crédito do pacote de caso. |
| `briefing` | `string` | Sim | Texto introdutório lido antes de começar a investigação (suporta `\n\n` para parágrafos). |
| `startingLocationId` | `string \| null` | Não | `id` de um local em `locations` já acessível inicialmente (geralmente com `countsAsLead: false`). |
| `maxPlayers` | `number` | Não | Máximo de jogadores do modo Força-Tarefa (inteiro de `2` a `4`; padrão `3`). Define quais divisões de funções (`src/data/roles.ts`) o caso suporta. |
| `map` | `MapConfig` | Sim | Configuração do mapa visual e sistema de coordenadas. |
| `masterDetective` | `MasterDetectiveConfig` | Sim | Referência de desempenho do Detetive Mestre. |

#### `meta.map`
| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `imageUrl` | `string` | Não | URL ou caminho de imagem customizada do mapa. Se vazio ou omitido, a aplicação usa o mapa padrão embutido. |
| `coordinateSystem` | `"normalized-100"` | Sim | Define que as coordenadas `[x, y]` estão em porcentagem (`0` a `100`) da largura e altura do mapa. |
| `width` | `number` | Sim | Largura lógica de referência do mapa (ex.: `1000`), usada para proporção (*aspect ratio*). |
| `height` | `number` | Sim | Altura lógica de referência do mapa (ex.: `700`). |

#### `meta.masterDetective`
| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `name` | `string` | Sim | Nome do detetive de referência (ex.: `"Sherlock Holmes"`). |
| `parLeads` | `number` | Sim | Número de pistas seguidas pelo Detetive Mestre (inteiro ≥ 0). |
| `targetScore` | `number` | Sim | Pontuação base de referência (normalmente `100`). |
| `extraLeadPenalty` | `number` | Sim | Pontos descontados por cada pista seguida acima de `parLeads` (ex.: `5`). |

---

### 2.2 `locations`

Objeto dicionário onde cada chave **deve** ser idêntica ao campo `id` do objeto interno (ex.: `"12-WC"`).

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | Sim | Identificador único do local (mesmo valor da chave no objeto `locations`). |
| `addressCode` | `string` | Sim | Código legível do endereço usado no jogo (ex.: `"12 WC"`). |
| `name` | `string` | Sim | Nome do local (ex.: `"Oficina de Relojoaria Pendelton"`). |
| `district` | `string` | Sim | Código ou nome do distrito/região (ex.: `"WC"`, `"EC"`, `"NW"`, `"SW"`). |
| `type` | `"crime_scene" \| "residence" \| "business" \| "institution" \| "informant"` | Sim | Classificação do local para ícone/estilo no mapa. |
| `coordinates` | `[number, number]` | Sim | Par `[x, y]` com valores entre `0` e `100` (`x`: esquerda → direita, `y`: topo → base). |
| `countsAsLead` | `boolean` | Sim | Indica se visitar este local soma `+1` ao contador de pistas seguidas (`false` para cena inicial já conhecida ou contatos gratuitos, `true` para pistas regulares). |
| `content` | `string` | Sim | Texto completo da pista revelada ao visitar o local. Suporta parágrafos com `\n\n` e Markdown simples (`**negrito**`, `*itálico*`). |
| `docType` | `"depoimento" \| "laudo_pericial" \| "relatorio_campo" \| "registro_digital" \| "boletim"` | Não | Formato do documento exibido ao abrir a pista (ver [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md#5-tipos-de-documento-doctype)). Se omitido, a aplicação infere: `crime_scene` → `relatorio_campo`; demais tipos → `depoimento`. **Não altera a mecânica** (pistas, pontuação, anti-spoiler). |
| `attachments` | `LocationAttachment[]` | Não | Anexos de evidência exibidos junto ao documento (somente após a visita). Omitido = nenhum anexo. |

#### `locations[].docType` — significado
| Valor | Documento exibido |
| --- | --- |
| `depoimento` | Transcrição oficial de oitiva, com protocolo, linhas numeradas e carimbo "ANEXADO AOS AUTOS". |
| `laudo_pericial` | Laudo forense estruturado (identificação do exame, constatações numeradas, assinatura do perito). |
| `relatorio_campo` | Relatório de campo do investigador sobre papel pautado, com marca-texto nos termos em negrito. |
| `registro_digital` | Consulta em terminal do sistema policial (campos `CAMPO: valor`, linhas prefixadas). |
| `boletim` | Boletim de ocorrência em formulário com campos em caixas e carimbo "REGISTRADO". |

> O `content` continua sendo **texto livre** (com `\n\n` e Markdown simples) em todos os `docType`: o app apenas muda a *moldura* do documento (cabeçalho, protocolo, campos, carimbos) usando dados que já existem em `meta` e no próprio local.

#### `locations[].attachments[]` (`LocationAttachment`)
| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | Sim | Identificador único do anexo dentro do local. |
| `kind` | `"foto" \| "objeto" \| "documento" \| "croqui"` | Sim | Natureza da evidência (define o ícone e o rótulo da etiqueta). |
| `label` | `string` | Sim | Título curto da evidência (ex.: `"Livro-caixa — contracapa"`). |
| `caption` | `string` | Não | Legenda descritiva. **Sem spoilers além do que o `content` do mesmo local já revela.** |
| `imageUrl` | `string` | Não | URL/caminho de imagem da evidência. Se omitido, a aplicação exibe uma etiqueta de evidência sem imagem. |

#### Compatibilidade
`docType` e `attachments` são **opcionais e aditivos**: todo arquivo `schemaVersion: "1.0"` anterior continua válido, sem alterações. Por isso `schemaVersion` permanece `"1.0"`.

---

### 2.3 `directory`

Array de entradas públicas disponíveis na busca do Diretório. Pode haver mais de uma entrada apontando para o mesmo `locationId` (por exemplo, uma pessoa e o estabelecimento onde ela trabalha).

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | Sim | Identificador único da entrada do diretório. |
| `name` | `string` | Sim | Nome principal exibido e indexado na busca. |
| `category` | `"person" \| "business" \| "institution" \| "informant"` | Sim | Categoria para filtragem no diretório. |
| `description` | `string` | Sim | Breve descrição pública (profissão, função ou ramo), **sem spoilers**. |
| `district` | `string` | Sim | Distrito exibido ao lado do endereço. |
| `addressCode` | `string` | Sim | Código de endereço exibido (deve coincidir com `locations[locationId].addressCode`). |
| `locationId` | `string` | Sim | Referência obrigatória a uma chave existente em `locations`. |
| `aliases` | `string[]` | Não | Termos alternativos para melhorar a busca (sobrenomes, apelidos, palavras-chave). |

---

### 2.4 `newspaper`

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `publicationName` | `string` | Sim | Nome do jornal (ex.: `"The London Chronicle"`). |
| `date` | `string` | Sim | Data exibida no cabeçalho da edição. |
| `edition` | `string` | Sim | Identificação da edição (ex.: `"Edição da Manhã — Nº 4.112"`). |
| `articles` | `NewspaperArticle[]` | Sim | Lista de artigos/notícias do jornal (mínimo 1 artigo). |

#### `newspaper.articles[]`
| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | Sim | Identificador único do artigo. |
| `section` | `string` | Sim | Seção do jornal (ex.: `"Cidade"`, `"Polícia"`, `"Classificados"`, `"Sociedade"`). |
| `headline` | `string` | Sim | Manchete principal do artigo. |
| `subheadline` | `string` | Não | Linha fina / subtítulo. |
| `byline` | `string` | Não | Assinatura do repórter ou correspondente. |
| `body` | `string` | Sim | Corpo da notícia (suporta `\n\n` para parágrafos). |
| `imageUrl` | `string` | Não | URL ou caminho de fotografia da matéria. Quando presente, renderizada no jornal com tratamento P&B de imprensa e ampliação ao clicar. |
| `imageCaption` | `string` | Não | Legenda impressa abaixo da fotografia da matéria. |

---

### 2.5 `solution`

| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `summary` | `string` | Sim | Explicação narrativa completa de como o crime ocorreu e como o Detetive Mestre o solucionou. |
| `masterPath` | `MasterPathStep[]` | Sim | Sequência ordenada dos locais visitados pelo Detetive Mestre. |
| `questions` | `SolutionQuestion[]` | Sim | Perguntas do Relatório Final com seus respectivos pesos. |

#### `solution.masterPath[]`
| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `locationId` | `string` | Sim | Chave existente em `locations`. |
| `reason` | `string` | Sim | Justificativa resumida do porquê o Detetive Mestre seguiu esta pista. |

#### `solution.questions[]`
| Campo | Tipo | Obrigatório | Descrição |
| --- | --- | --- | --- |
| `id` | `string` | Sim | Identificador único da pergunta. |
| `tier` | `"primary" \| "bonus"` | Sim | `"primary"` compõe a pontuação principal; `"bonus"` concede pontos extras. |
| `prompt` | `string` | Sim | Enunciado da pergunta exibido ao jogador. |
| `weight` | `number` | Sim | Pontos concedidos quando respondida corretamente (inteiro > 0). |
| `type` | `"single_choice" \| "self_evaluated"` | Sim | Modo de resposta e correção. |
| `options` | `{ id: string; label: string }[]` | Condicional | Obrigatório quando `type === "single_choice"` (mínimo 2 opções). |
| `correctOptionId` | `string` | Condicional | Obrigatório quando `type === "single_choice"`. Deve corresponder a um `options[].id`. |
| `expectedAnswer` | `string` | Sim | Resposta esperada resumida (exibida no gabarito e usada na autoavaliação). |
| `explanation` | `string` | Sim | Explicação detalhada do porquê a resposta está correta. |

---

## 3. Regras de Validação e Integridade

Ao carregar o arquivo de um caso (via catálogo), a aplicação deve validar:
1. `meta.schemaVersion === "1.0"`.
2. Todos os campos obrigatórios existem e respeitam os tipos declarados.
3. Em `locations`, cada chave `k` é igual a `locations[k].id`.
4. Todas as `coordinates` possuem exatamente 2 números `[x, y]` no intervalo `0 <= x <= 100` e `0 <= y <= 100`.
5. Se `meta.startingLocationId` for informado, deve existir em `locations`. Se `meta.maxPlayers` for informado, deve ser um inteiro entre 2 e 4.
6. Todo `directory[].locationId` e todo `solution.masterPath[].locationId` deve existir em `locations`.
7. Em `solution.questions`, perguntas com `type === "single_choice"` devem conter `options` e um `correctOptionId` válido presente em `options`.
8. Recomenda-se que a soma dos pesos (`weight`) das perguntas com `tier === "primary"` seja igual a `meta.masterDetective.targetScore` (ex.: `100`).
9. Se `locations[].docType` for informado, deve ser um dos cinco valores listados na Seção 2.2.
10. Se `locations[].attachments` for informado, deve ser um array de objetos com `id` (único no local), `kind` válido e `label` não vazio; `caption` e `imageUrl`, quando presentes, devem ser strings.
11. Se `newspaper.articles[].imageUrl` ou `imageCaption` forem informados, devem ser strings.

---

## 4. Exemplo Completo Mínimo (2 Locais)

```json
{
  "meta": {
    "id": "exemplo-carta-roubada",
    "schemaVersion": "1.0",
    "title": "A Carta Desaparecida",
    "subtitle": "Exemplo mínimo de validação do schema com 2 locais",
    "caseNumber": "EX-01",
    "date": "1888-05-03",
    "displayDate": "3 de Maio de 1888",
    "city": "Londres",
    "difficulty": "iniciante",
    "estimatedMinutes": 5,
    "language": "pt-BR",
    "author": "Equipe INQUÉRITOS",
    "briefing": "Uma carta diplomática selada sumiu da escrivaninha de Lorde Aldridge durante um chá da tarde. Apenas o mordomo e o mensageiro entraram no escritório antes de o sumiço ser notado.",
    "startingLocationId": "01-WC",
    "map": {
      "imageUrl": "",
      "coordinateSystem": "normalized-100",
      "width": 1000,
      "height": 700
    },
    "masterDetective": {
      "name": "Sherlock Holmes",
      "parLeads": 1,
      "targetScore": 100,
      "extraLeadPenalty": 5
    }
  },
  "locations": {
    "01-WC": {
      "id": "01-WC",
      "addressCode": "01 WC",
      "name": "Residência de Lorde Aldridge",
      "district": "WC",
      "type": "crime_scene",
      "coordinates": [42, 46],
      "countsAsLead": false,
      "content": "A escrivaninha não apresenta sinais de arrombamento. Próximo ao mata-borrão, há pequenos pingos de cera vermelha recente e o cartão de visita amassado do **Mensageiro Rápido da Rua Strand (18 EC)**."
    },
    "18-EC": {
      "id": "18-EC",
      "addressCode": "18 EC",
      "name": "Mensageiro Rápido da Rua Strand",
      "district": "EC",
      "type": "business",
      "coordinates": [67, 52],
      "countsAsLead": true,
      "content": "O atendente consulta o livro de registros e confirma que o estafeta Jonas recebeu meia libra extra de um desconhecido de capa cinza para trocar o envelope oficial de Lorde Aldridge por uma cópia vazia com selo de cera vermelha."
    }
  },
  "directory": [
    {
      "id": "dir-aldridge",
      "name": "Aldridge, Lorde Henry",
      "category": "person",
      "description": "Diplomata aposentado",
      "district": "WC",
      "addressCode": "01 WC",
      "locationId": "01-WC",
      "aliases": ["Lorde Aldridge", "Henry Aldridge"]
    },
    {
      "id": "dir-mensageiro",
      "name": "Mensageiro Rápido da Rua Strand",
      "category": "business",
      "description": "Serviço expresso de correspondências",
      "district": "EC",
      "addressCode": "18 EC",
      "locationId": "18-EC",
      "aliases": ["Jonas", "Estafeta", "Strand"]
    }
  ],
  "newspaper": {
    "publicationName": "The London Chronicle",
    "date": "3 de Maio de 1888",
    "edition": "Edição da Manhã — Nº 3.801",
    "articles": [
      {
        "id": "art-01",
        "section": "Cidade",
        "headline": "Aumento de fraudes em entregas expressas",
        "subheadline": "Autoridades alertam para suborno de estafetas na região da Strand",
        "byline": "Correspondente Local",
        "body": "A polícia metropolitana recebeu duas queixas esta semana envolvendo envelopes oficiais violados e resselados com cera vermelha barata durante o transporte por serviços expressos particulares."
      }
    ]
  },
  "solution": {
    "summary": "A carta não foi roubada pelo mordomo, mas trocada pelo estafeta Jonas, do Mensageiro Rápido da Rua Strand, que foi subornado e utilizou cera vermelha para forjar o selo sobre a escrivaninha antes de fugir com o original.",
    "masterPath": [
      {
        "locationId": "18-EC",
        "reason": "O cartão deixado na escrivaninha e a nota no jornal sobre estafetas na Strand apontavam diretamente para o serviço de entregas."
      }
    ],
    "questions": [
      {
        "id": "q-culpado",
        "tier": "primary",
        "prompt": "Quem realizou a troca da carta diplomática?",
        "weight": 100,
        "type": "single_choice",
        "options": [
          { "id": "a", "label": "O mordomo de Lorde Aldridge" },
          { "id": "b", "label": "O estafeta Jonas, do Mensageiro Rápido da Rua Strand" },
          { "id": "c", "label": "O próprio Lorde Aldridge" }
        ],
        "correctOptionId": "b",
        "expectedAnswer": "O estafeta Jonas, do Mensageiro Rápido da Rua Strand.",
        "explanation": "Os registros em 18 EC confirmam que Jonas foi subornado para substituir o envelope oficial usando cera vermelha."
      }
    ]
  }
}
```
