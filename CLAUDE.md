# CLAUDE.md — Pokédex de estudo (Prova final · "O app conversa com o mundo")

Contexto para continuar o projeto com um agente de IA. Leia tudo antes de responder ou de mexer em qualquer arquivo.

Última atualização: 30/11/2026. Apresentação em **03/12/2026** (faltam 3 dias; priorize o que vale nota). Esqueleto, protótipo Figma, Postman, APK de debug vazio e `api.js` (contrato fechado) prontos — ver seção "Estado atual".

## Como trabalhar neste projeto

- Responda em **português (PT-BR)**. Comentários de código, mensagens de commit e textos do app também em PT-BR.
- **Fase atual (30/11/2026):** esqueleto (`#4`–`#6`), protótipo interativo no Figma, Postman (`#7`), APK de debug vazio (`#11`) e `api.js` + contrato (`#12`, `#13`) concluídos na `main`. **Só gere ou altere código para a tarefa (card do Kanban) que o usuário indicar.** Não adiante etapas, não refatore o que não foi pedido, não crie arquivos fora do escopo do card.
- Separe sempre o que o grupo **já decidiu** do que é **proposta**. Não trate proposta como decisão.
- Antes de afirmar qualquer detalhe da PokéAPI, lembre que os campos citados abaixo vêm de conhecimento geral e **precisam ser confirmados no Postman** (a E1 exige isso de qualquer forma). Se o usuário colar uma resposta real da API, ela vale mais que este arquivo.
- Faça uma pergunta de cada vez quando precisar de uma decisão.
- Se algo neste arquivo contradizer o que você vê no repositório, avise o usuário em vez de escolher sozinho.

### Regras específicas para agentes de IA

- **Autoria e fator individual:** a nota de cada integrante depende de commits na **própria conta** e de cards movidos por quem os fez. Por isso: **não faça commit nem push sem o usuário pedir**, nunca altere `git config user.name`/`user.email`, e nunca faça commit em nome de outra pessoa.
- **Código tem de ser explicável.** Cada integrante responde na apresentação sobre a própria parte, sem ler. Prefira código simples, curto e comentado; evite abstrações sofisticadas e explique o que escreveu quando entregar.
- **Respeite as regras que zeram nota** (seção abaixo): `fetch` só em `servicos/api.js`, nada de `display: grid`, nenhum framework de CSS/JS, nenhuma chave de API.
- **Não invente dependências.** Só instale pacote novo se o usuário aprovar. O projeto deve rodar com `npm install` e `npm run dev` em pasta limpa.
- **Uso de IA precisa ser declarado** no documento (seção 9, obrigatória). Ao terminar uma tarefa, resuma em 2 a 3 linhas o que você fez, para o usuário registrar (proposta: arquivo `docs/uso-de-ia.md` ou tabela no Docs, com data, tarefa e o que foi gerado/revisado).
- Não crie nem edite o documento do grupo no Google Docs por conta própria; o histórico do Docs entra no fator individual e o documento **não pode ser recriado ou copiado**. Pode ajudar com rascunhos de texto para o usuário colar.
- Dado de teste: não cole dados pessoais nem tokens em código ou commits.

## Estado atual (30/11/2026)

**Feito**
- Repositório **público**: https://github.com/TallesDiniz/pokedex-de-estudo (branch `main`), com os 3 integrantes como colaboradores.
- Kanban: https://github.com/TallesDiniz/pokedex-de-estudo/projects/2 — colunas **A fazer / Fazendo / Feito**, 30 Issues (`#1` a `#30`); cards `#1` a `#6` movidos para "Feito".
- Ambiente do Talles (computador do trabalho): `gh` (GitHub CLI) em `%LOCALAPPDATA%\Programs\gh\bin` e identidade git local configurada (`Talles Diniz` / `tallessdiniz@gmail.com`). Nota: após o pull do Capacitor, rodar `npm.cmd install` para baixar `@capacitor/*` em `node_modules`.

**Esqueleto (cards #4 e #5, commitados na `main`):** `package.json` só com `vite` (^7.3.1) em devDependencies, `vite.config.js` (root `src/`, build em `dist/`, sem Tailwind), `src/index.html`, `css/style.css`, `js/main.js`, `rotas/rotas.js`, `navbar/navbar.js`, `paginas/{inicio,favoritos,sobre}/` provisórias e `servicos/` vazia (`.gitkeep`; os arquivos são da frente A). Validado com `npm install`, `npm run dev` e `npm run build` em pasta limpa. **Capacitor e APK de debug vazio (card #11, 28/11/2026):** `@capacitor/core`, `@capacitor/android` e `@capacitor/cli` instalados; `capacitor.config.json` com `webDir: "dist"` e pasta `android/` gerada (`npx.cmd cap add android`). Ambiente configurado nesta máquina com Temurin JDK 21 (`JAVA_HOME`) e Android SDK (`ANDROID_HOME = %LOCALAPPDATA%\Android\Sdk`, `android-36`, `build-tools 35/36`). APK de debug vazio compilado com sucesso em `android/app/build/outputs/apk/debug/app-debug.apk` (~4,1 MB) via `.\gradlew.bat assembleDebug`.

**Rotas (card #6, commitado na `main`):** `main.js` compara o hash com o modelo de cada rota pedaço por pedaço (`combinarRota`); pedaços com `:` viram parâmetros, passados para a tela como `pagina(app, parametros)` (ex. `parametros.nome`, `parametros.id`). Rota com `label: ''` não aparece no menu. Nenhuma rota combinou → `paginas/nao-encontrada/` (404, fora da lista). Resultados e Detalhe são provisórias para a frente B substituir; ao mostrar texto vindo do endereço, usar `textContent`, não `innerHTML`.

**Layout e Protótipo no Figma (26/11/2026):** guia visual e tokens em `docs/layout/guia-de-layout.md` (+ 5 imagens de referência) e protótipo interativo no Figma:
- Edição: https://www.figma.com/design/44MvU7mjgwUiLh0occiBC3
- Modo Protótipo (clicável): https://www.figma.com/proto/44MvU7mjgwUiLh0occiBC3?node-id=5-2
- Contém coleção `Tokens (tokens.css)` (43 variáveis com sintaxe CSS `var(--...)`), estilos de tipografia/sombra, `Component Sets` (`ChipTipo` com 18 tipos em PT-BR, `Botao`, `ChipFiltro`, `NavbarInferior`) e as 6 telas mobile a `360px` com 33 interações e 2 fluxos (*Fluxo Principal* e *Estados*).

**Postman e validação da PokéAPI (card #7, 28/11/2026):** collection pronta para importar em `docs/postman/pokeapi-collection.json` e respostas reais documentadas em `docs/postman/testes-api.md` (5 endpoints `200 OK`; confirmados `id >= 10000` em `/type/water` e tipos extras `stellar`/`unknown`/`shadow` em `/type`).

**Frente A — `api.js` e contrato (cards #12 e #13, 29/11/2026, Paulo):** `src/js/servicos/api.js` implementado com `fetch` isolado, timeout de `10 s`, classe `ErroApi` (`'sem-internet'`, `'vazio'`, `'erro'`), `TIPOS_EM_PT`, `normalizarNome` e conversores (`buscarPokemon`, `buscarEspecie`, `buscarTipo`, `buscarNomes`). Contrato fechado em `docs/modelo-de-dados.md` (única proposta pendente: formato de retorno do `efetividade.js` na seção 6).

**Documento entregável (30/11/2026):** rascunhos prontos (seções 1, 2, 3, 4, 6, 7 e 9) para o Talles colar no Google Docs; faltam os prints do Postman (`#10`), testes de falha (`#29`), dificuldades reais e conclusão (`#30`).

- No Windows deste computador, o PowerShell bloqueia `npm.ps1` (política de execução): usar `npm.cmd run dev` ou rodar no Prompt de Comando/Git Bash.

**Mapa das Issues** (a Issue é o card do plano; a numeração não bate com o número do card)
- E1: **#1 = 1.1**, #2 = 1.2, #3 = 1.3, #4 = 1.4, #5 = 1.5, #6 = 1.6, #7 = 1.7, #8 = 1.8, #9 = 1.9, #10 = 1.10, #11 = 1.11
- E2: **#12 = 2.1**, #13 = 2.2, #14 = 2.3, #15 = 2.4, #16 = 2.5, #17 = 2.6, #18 = 2.7, #19 = 2.8, #20 = 2.9, #21 = 2.10, #22 = 2.11
- E3: **#23 = 3.1**, #24 = 3.2, #25 = 3.3, #26 = 3.4, #27 = 3.5, #28 = 3.6, #29 = 3.7, #30 = 3.8

Convenção de commit: citar a Issue, ex.: `rotas e navbar (#6)`.

**Resolvido em 25/11/2026 (noite)**
- Cards **#1** e **#2** movidos para "Feito" pelo Talles.
- Frentes definidas: **A (Dados) = Paulo**, **B (Telas e CSS) = João Pedro** (card #3).
- Datas: **E1, E2 e E3 vencem todas em 03/12/2026**, junto com a entrega e a apresentação.

**Pendências imediatas (30/11/2026)**
1. Mover cards `#7` e `#11` para "Feito" (e fechar Issues `#1` a `#7`, `#11` se concluídas) + definir responsável pelo `#29`.
2. Frente C (Talles): concluir documento E1 (`#9`, `#10`), implementar `#22` (Sobre) e `#26`/`#27` (Favoritos com `Preferences` + erro de gravação).
3. Frente A (Paulo): `cache.js` (`#23`, `#25`), `efetividade.js` (`#14`) e busca/filtros (`#15`).
4. Frente B (João Pedro): `tokens.css`/`base.css`/estados (`#16`–`#18`) e telas Início, Resultados e Detalhe (`#19`–`#21`).

**Continuar em outro computador**
- `git clone https://github.com/TallesDiniz/pokedex-de-estudo`
- Cada integrante configura a **própria** identidade (`git config user.name` / `user.email`) na própria conta; não reaproveitar a configuração local deste repositório.
- Para usar o Kanban pelo terminal: instalar o `gh` e rodar `gh auth login` (escopo `project` é necessário para mexer no Project).

## Equipe e organização

- Grupo de **3 pessoas**:
  - **Talles Diniz** — GitHub `TallesDiniz` — **frente C (Base e nativo)** (decidido)
  - **Paulo Gustavo Lisboa** — GitHub `Pgustavols` — **frente A (Dados)** (decidido)
  - **João Pedro do Carmo** — GitHub `docarmojoao4` — **frente B (Telas e CSS)** (decidido)
- **Divisão em três frentes (decidida pelo grupo):**
  - **A. Dados:** `servicos/api.js`, conversão, `servicos/cache.js`, `servicos/efetividade.js`.
  - **B. Telas e CSS:** `paginas/` (Início, Resultados, Detalhe), `tokens.css`, `base.css`, helper de estados.
  - **C. Base e nativo:** esqueleto, `main.js`, `rotas.js`, `navbar.js`, Favoritos com Preferences, Capacitor, APK, telas Favoritos, Sobre e 404.
- A frente B depende dos dados da A: combinar cedo o contrato do modelo convertido (seção "Modelo de dados convertido") para trabalharem em paralelo.
- **Repositório:** não há organização do GitHub; foi criado na conta do Talles em **https://github.com/TallesDiniz/pokedex-de-estudo** (público, 25/11/2026) com os outros dois convidados como colaboradores (aceitação pendente). Falta confirmar no enunciado como o professor recebe o link — sendo público, não precisa de convite.
- **Kanban:** GitHub Projects em **https://github.com/TallesDiniz/pokedex-de-estudo/projects/2**, vinculado ao repositório, colunas A fazer, Fazendo, Feito, com uma Issue por tarefa do plano (30 Issues; mapa na seção "Estado atual"). Cada card tem um responsável e **quem faz move o próprio card**.
- **Plano de tarefas e acompanhamento:** documento "Pokédex de estudo — Plano e acompanhamento", no Claude Docs do Talles, com situação geral, tarefas por etapa, checklist final e registro de andamento.
- Convenção de commits (proposta): mensagens curtas em PT-BR citando o card, ex.: `rotas e navbar (#6)`. Cada integrante deve commitar em pelo menos 2 dias diferentes.

## A prova (resumo do enunciado)

- FATEC Mogi das Cruzes · Análise e Desenvolvimento de Sistemas · Programação para Dispositivos Móveis · Prof. Rodrigo dos Santos Faustino.
- Grupos de 3 a 4 pessoas. Um repositório por grupo na organização do GitHub, com Kanban.
- Etapas: **E1** (esqueleto, docs com capa e identificação, pergunta do app, esqueleto rodando com rotas e menu, API testada no Postman com print no Docs), **E2** (busca, resultados e detalhe vindos da API, com estados carregando, erro e vazio), **E3** (cache, recurso nativo, favoritos e documento completo). **E1, E2 e E3 têm a mesma data da entrega e da apresentação: 03/12/2026** (confirmado pelo grupo). **Apresentação: 03/12**, 10 minutos, app rodando a 360 px, uma pergunta para cada integrante.
- Nota: app 50 pts, documento 30 pts, apresentação 20 pts. A nota do grupo é multiplicada por um fator individual (histórico do Google Docs, commits em pelo menos 2 dias diferentes, cards concluídos no Kanban).
- Esqueleto base: o do KiOferta (Desafio 1), trocando `dadosMockados/` por `servicos/`.

### Regras que valem nota

- **A1** Todo `fetch` mora em `servicos/api.js`. Nenhuma tela chama `fetch`.
- **A2** `async`/`await` e `try/catch` em toda chamada. A resposta passa por uma função que converte para o formato do app; a tela não conhece os nomes de campo da API.
- **A3** Quatro estados em toda tela que busca dados: carregando, erro (com botão "tentar de novo"), vazio e sem internet.
- **A4** A última resposta de cada busca fica guardada. Sem internet, mostrar o que foi guardado com o aviso "dados de 14h32".
- **A5** Nenhuma chave de API no código (só APIs abertas).
- **Layout (L1–L4):** tudo em Flexbox (**nada de `display: grid`**), nenhum filho flex com largura ou altura fixa, cores só de `tokens.css`, tudo funcionando a 360 px sem rolagem lateral. **Sem framework de CSS ou de JavaScript.**
- **Recurso nativo:** um entre Geolocation, Camera, Share e Preferences (Capacitor). Preferences só conta se guardar os **favoritos**; usada só como cache, não conta.
- **Penalidades:** não rodar com `npm install` e `npm run dev` em pasta limpa (máx. metade em P1–P7); `fetch` fora de `api.js` (P2 pela metade); `display: grid` ou framework de CSS (P7 zerado); chave de API no código (P2 zerado); documento recriado ou copiado (fator sem a fonte Docs); código idêntico ao de outro grupo (zero para os dois).
- **Rubrica do app (50):** P1 estrutura e rotas (8), P2 API isolada e convertida (10), P3 quatro estados (8), P4 cache com hora sem internet (6), P5 recurso nativo (8), P6 favoritos no aparelho (4), P7 layout (6).
- **Documento (30), seções obrigatórias:** 1 problema e três situações de uso; 2 mapa de telas; 3 a API (endereços, exemplo de resposta resumido, função de conversão, limites); 4 recurso nativo (inclui o que o app faz quando a permissão é negada); 5 testes de falha com prints dos quatro estados; 6 três decisões e um descartado; 7 organização da equipe (Kanban e tabela integrante → telas, arquivos, seções); 8 duas dificuldades reais; 9 uso de IA (declarar é obrigatório); 10 o que ficou de fora, conclusão e referências. Padrão Fatec: capa, sumário automático, tópicos numerados. Código e JSON em bloco de texto, prints só das telas a 360 px.
- **Apresentação (20):** sem slides; pergunta do app (1 min), fluxo buscar → detalhe → favoritar → recurso nativo (3 min), **modo avião** mostrando aviso e cache (2 min), código de `api.js`, conversão e estados explicado por quem escreveu (4 min).

## Decisões confirmadas pelo grupo

- Tema **12 · Pokédex de estudo**: pergunta do app "qual pokémon vence esse tipo?", API **PokéAPI**.
- **O usuário pesquisa pelo nome do pokémon** (não por tipo). Texto normalizado (minúsculas, sem acento, sem espaços). Há **autocomplete**.
- Resultado da busca: os **tipos efetivos** contra o pokémon e uma lista com os **5 melhores pokémons por status geral** (soma dos stats base) contra ele.
- **Filtros na tela de Resultados** (sem filtro inclui todos): remover lendários; remover míticos; remover megas e todas as variações (gigantamax, regionais etc.); **select** de **uma única geração**, aplicado à geração do **pokémon candidato** (não do alvo).
- **Detalhe** mostra imagem, tipos, stats, total e também **fraquezas, resistências e imunidades**.
- **Favoritos:** é possível favoritar/desfavoritar na tela de Detalhe **e também remover direto na tela de Favoritos**. Favoritos guardados com **Preferences** (Capacitor); o cache da última resposta fica em `localStorage`.
- **Idioma do app: PT-BR.**
- Stack: **JavaScript puro**, **CSS puro com CSS Modules (de preferência)**, **Capacitor** para o app mobile. Tailwind foi descartado porque o enunciado proíbe framework de CSS.
- **Rotas definidas:** `#/` (Início), `#/resultados/pokemon/{nome}` (Resultados), `#/detalhe/{id}` (Detalhe), `#/favoritos` (Favoritos), `#/sobre` (Sobre) e fallback 404 com saída para o início.
- Vão gerar um **APK**.
- **Política de cache:** cache primeiro, com validade, para `pokemon`, `tipo`, `especie` e `nomes`; rede primeiro para a lista de resultados.
- **Divisão em três frentes:** **A Dados = Paulo**, **B Telas e CSS = João Pedro**, **C Base e nativo = Talles**.
- **Prazo único:** E1, E2 e E3 vencem em 03/12/2026, mesma data da entrega e da apresentação.
- Grupo: Talles Diniz, Paulo Gustavo Lisboa e João Pedro do Carmo.

## Ordem de trabalho combinada (próximos passos)

1. ~~Criar repositório e Kanban~~ — **feito em 25/11/2026** (ver "Estado atual").
2. ~~Atribuir as frentes A e B~~ — **feito**: A = Paulo, B = João Pedro (card #3).
3. ~~Conferir as datas de E1, E2 e E3~~ — **todas em 03/12/2026**.
4. ~~**Esqueleto rodando**~~ — **feito** (cards `#4`, `#5`, `#6`).
5. ~~**Postman**~~ — **feito em 28/11/2026** (card `#7`, `docs/postman/`).
6. ~~**APK de debug vazio**~~ — **feito em 28/11/2026** (card `#11`, `android/`).

## Desenho proposto (ponto de partida; rever livremente)

### Fluxo
1. Usuário digita; o autocomplete sugere nomes da lista `/pokemon?limit=1400` (guardada em cache).
2. `/pokemon/{nome}` traz os tipos do alvo (1 ou 2).
3. `/type/{tipo}` de cada tipo do alvo traz `damage_relations`. O app calcula o multiplicador de cada um dos 18 tipos atacantes (4x, 2x, 1x, 0,5x, 0,25x, 0x). Tipos efetivos = 2x ou mais, com 4x em destaque.
4. Candidatos = pokémons dos tipos efetivos (de `/type/{tipo}`, só nome e URL). Busca os stats de cada um, soma e ordena.
5. Filtros: **variações** se resolvem antes de buscar stats (ids acima de 10000 nas formas alternativas). **Lendário, mítico e geração** vêm de `/pokemon-species/{idEspecie}`; sugestão: buscar a espécie de forma preguiçosa, descendo a lista ordenada até completar 5 que passem nos filtros.
6. Menos de 5 resultados: mostrar o que houver; nenhum resultado = estado **vazio** com "limpar filtros".

### Mesma lógica, dois usos
`servicos/efetividade.js` recebe os tipos de um pokémon e as relações de dano e devolve o multiplicador por tipo atacante. Usado em Resultados (tipos efetivos contra o alvo) e no Detalhe (fraquezas, resistências, imunidades). Só ~18 tipos existem, então o cache de `/type/{tipo}` é muito reaproveitado.

### Telas e menu
| Rota | Tela | No menu principal? (proposta) |
|---|---|---|
| `#/` | Início: pergunta do app, campo com autocomplete | Sim |
| `#/resultados/pokemon/{nome}` | Resultados: alvo, tipos efetivos, 5 melhores, filtros | Não (acesso via busca) |
| `#/detalhe/{id}` | Detalhe: aberto pelo id, funciona após F5; botão de favoritar | Não (acesso via card/lista) |
| `#/favoritos` | Favoritos (do Preferences), com opção de remover item | Sim |
| `#/sobre` | Sobre: link da PokéAPI e hora da última atualização | Sim |
| qualquer outra | 404 com saída para o início | Não |

### Modelo de dados convertido (contrato com as telas)
- **Pokémon:** `id`, `nome`, `tipos` (chaves em inglês, ex. `water`; PT-BR só para exibir), `imagem` (official-artwork, fallback `front_default`, depois placeholder), `stats` (`hp`, `ataque`, `defesa`, `ataqueEspecial`, `defesaEspecial`, `velocidade`), `total`, `variacao` (não é a forma padrão), `idEspecie` (extraído da URL de `species`).
- **Espécie** (indexada pelo `idEspecie`, **não** pelo id do pokémon, pois formas alternativas apontam para a espécie base): `idEspecie`, `lendario`, `mitico`, `geracao` (número de 1 a 9, convertido de `generation-iii` etc.).
- **Efetividade:** multiplicador por tipo atacante, agrupado por faixa (4x, 2x, 0,5x, 0,25x, 0x). O Detalhe recebe `fraquezas`/resistências/imunidades calculadas pelo app (não vêm da API).
- **Lista de nomes** (autocomplete): `[{ id, nome }]`.
- **Entrada de cache:** `{ dados, salvoEm }`.
- **Favorito:** resumo já convertido (`id`, `nome`, `tipos`, `imagem`, `total`), para funcionar offline.
- Nomes de pokémons ficam como a PokéAPI devolve; só os 18 tipos têm tradução própria (mapa EN→PT para exibição).

### Cache e estados
- `api.js` classifica o erro antes da tela: falha de rede (`TypeError` do fetch) → **sem internet**; 404 → **vazio**; 5xx ou timeout (ex.: `AbortController` ~10 s) → **erro** com "tentar de novo". `navigator.onLine` e os eventos `online`/`offline` servem só como dica.
- Leitura (função tipo `buscarComCache(chave, validade, buscador)`): cache válido → devolve sem rede; vencido ou ausente → tenta a rede e grava; rede falhou e há cache (mesmo vencido) → devolve marcado como desatualizado; rede falhou e não há cache → sem internet. Validade sugerida: 24 h, como constante em um só lugar.
- A função devolve também a **origem** (`rede` ou `cache`) e o `salvoEm`. O aviso "dados de HH h MM" aparece quando o dado veio do cache **e** a conexão está fora (falha de rede ou `navigator.onLine === false`). Sem isso, em modo avião com cache válido o aviso nunca apareceria (critério P4).
- Guardar o **objeto já convertido**, não a resposta bruta (limite do `localStorage`, ~5 MB). Tratar `QuotaExceededError` com `try/catch` removendo entradas antigas.
- Chaves de cache com prefixo (ex. `cache:`), para não colidir com a chave dos favoritos (no navegador, o plugin Preferences usa `localStorage`).
- `resultado:{alvo}` guarda a lista de candidatos inteira e ordenada, sem filtros, para os filtros funcionarem offline. Se faltar espécie no cache, avisar que o resultado pode estar incompleto.
- No Detalhe, se o pokémon carregar mas as relações de tipo falharem, mostrar o pokémon e deixar só a seção de fraquezas em erro (com "tentar de novo").
- Estados por tela: Início, Resultados e Detalhe buscam dados (os quatro estados); Favoritos vem do aparelho (vazio = "nenhum favorito ainda"; ao remover o último item, entra direto no estado vazio); Sobre não busca.

### Favoritos (Preferences)
- Uma chave (ex. `favoritos`) com array de resumos em JSON (`JSON.stringify` / `JSON.parse`); `get`/`set` são assíncronos, então o botão do Detalhe lê a lista ao abrir.
- Identificar por `id`; no Detalhe o botão alterna favoritar/desfavoritar, e na tela de Favoritos há um botão de remover em cada card (sem disparar a navegação para o Detalhe).
- O Preferences não pede permissão: no documento, explicar isso e o que o app faz quando a **gravação falha** (aviso na tela, sem perder a lista).
- Extra opcional: Detalhe de um favorito, sem cache e sem internet, mostra o resumo guardado.

### Estrutura de pastas (a do enunciado)
```
src/
  index.html               página única com #app e o menu
  css/                     tokens.css, base.css, style.css
  js/
    main.js                roteador: hashchange + find na lista de rotas
    rotas/rotas.js         lista única de telas
    navbar/navbar.js       menu gerado a partir da lista
    servicos/api.js        único arquivo com fetch (+ conversão, ou conversores.js separado)
    servicos/cache.js      guarda e devolve a última resposta
    servicos/efetividade.js  (proposta) cálculo dos multiplicadores
    paginas/               uma pasta por tela, com o CSS Module dela
```

Vite como `npm run dev` (para cumprir a penalidade de rodar em pasta limpa). Capacitor com `webDir` apontando para o build do Vite. Colocar uma ou mais funções de estados (carregando/erro/vazio/sem internet) em um helper compartilhado.

## Pontos a confirmar na API (Postman, E1)
`/type` (lista dos 18 tipos), `/type/water` (`damage_relations` com `double_damage_from`, `half_damage_from`, `no_damage_from` e `pokemon` com nome e URL), `/pokemon/gyarados` (tipos, stats, sprites, `is_default`, `species`), `/pokemon-species/{id}` (`is_legendary`, `is_mythical`, `generation`), `/pokemon?limit=1400`. Verificar se formas alternativas aparecem em `/type/{tipo}` com ids acima de 10000. O GraphQL beta da PokéAPI poderia reduzir o número de chamadas, mas é beta e não foi verificado; só usar se o Postman confirmar e o grupo aceitar.

## Pontos em aberto
- **Como o professor recebe o link do repositório** (não há organização do GitHub).
- **Layout e tokens** a 360 px — proposta fechada em `docs/layout/guia-de-layout.md` e protótipo interativo no Figma (aguardando implementação em CSS pela frente B).
- **Menu gerado da lista de rotas** (confirmar se apenas `Início`, `Favoritos` e `Sobre` aparecem na barra de navegação).
- **Testes de falha** (como provocar e registrar os quatro estados e a falha de gravação do Preferences).
- **Divisão dos blocos da apresentação** entre os três.
- **APK:** o enunciado marcava "[VERIFICAR] gerar o APK é obrigatório ou ponto extra"; o grupo decidiu gerar. Conferir cedo que Android Studio e JDK funcionam e gerar um APK de debug vazio.
- Registro para o documento: candidatos a "três decisões e um descartado" (cache primeiro com validade e o descartado rede primeiro para tudo; CSS Modules sem framework e o descartado Tailwind).

## Checklist antes de entregar (do enunciado)
Todo integrante na tabela de identificação e escrevendo na própria conta; clone em pasta limpa com `npm install` e `npm run dev` abrindo o app; `fetch` só em `api.js`; modo avião mostra aviso e dados guardados; F5 no detalhe e numa rota inexistente; permissão do recurso nativo negada e o app continua funcionando; teste a 360 px sem rolagem lateral; seção "Uso de IA" preenchida; cada integrante sabe explicar a própria parte sem ler.
