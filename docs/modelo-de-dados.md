# Modelo de dados convertido — contrato entre Dados (frente A) e Telas (frente B)

**Autor:** Paulo Gustavo Lisboa (frente A) · **Data:** 29/11/2026
**Arquivo de origem:** `src/js/servicos/api.js` · **Documento de contexto:** `CLAUDE.md`

Este documento fecha o contrato que o `CLAUDE.md` deixou em rascunho: **o formato exato dos dados que as telas recebem**. A regra A2 do enunciado diz que a resposta da API passa por uma função de conversão e que **a tela não conhece os nomes de campo da API**. Então, na prática:

- a tela **nunca** lê `base_stat`, `damage_relations`, `is_legendary`, `generation`;
- a tela lê **só** os campos descritos abaixo;
- quem converte é o `api.js`, e os exemplos deste documento foram copiados da execução real do código contra a PokéAPI (29/11/2026).

Os exemplos usam o **gyarados (id 130)** porque ele já tinha sido testado no Postman (card #7).

---

## 1. Pokémon

Devolvido por `buscarPokemon(nomeOuId)` — resposta de `GET /pokemon/{nome}` convertida.

| Campo | Tipo | Vem de |
|---|---|---|
| `id` | número | `id` |
| `nome` | texto | `name` (como a API escreve: minúsculo, com hífen) |
| `tipos` | lista de texto | `types[].type.name` — **chaves em inglês**, na ordem da API |
| `imagem` | texto ou `null` | `sprites.other["official-artwork"].front_default`, senão `sprites.front_default`, senão `null` |
| `stats` | objeto | `stats[].base_stat`, renomeado (ver abaixo) |
| `total` | número | soma dos seis stats (o "status geral") |
| `variacao` | booleano | `is_default` invertido |
| `idEspecie` | número | número no fim de `species.url` |

Os seis stats:

| API | App |
|---|---|
| `hp` | `hp` |
| `attack` | `ataque` |
| `defense` | `defesa` |
| `special-attack` | `ataqueEspecial` |
| `special-defense` | `defesaEspecial` |
| `speed` | `velocidade` |

```js
// buscarPokemon('gyarados') — saída real
{
  id: 130,
  nome: 'gyarados',
  tipos: ['water', 'flying'],
  imagem: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/130.png',
  stats: { hp: 95, ataque: 125, defesa: 79, ataqueEspecial: 60, defesaEspecial: 100, velocidade: 81 },
  total: 540,
  variacao: false,
  idEspecie: 130
}
```

Notas para a frente B:

- `imagem` pode ser `null` → mostre o placeholder da tela.
- `tipos` está em inglês de propósito; para exibir use `TIPOS_EM_PT` (exportado pelo `api.js`, seção 7).
- `variacao: true` = forma alternativa (mega, gigantamax, regional, rotom-wash…). Serve para o filtro "sem variações".
- `idEspecie` **não** é sempre igual ao `id` — é a espécie base.

---

## 2. Espécie

Devolvido por `buscarEspecie(idEspecie)` — resposta de `GET /pokemon-species/{id}` convertida.

| Campo | Tipo | Vem de |
|---|---|---|
| `idEspecie` | número | `id` |
| `lendario` | booleano | `is_legendary` |
| `mitico` | booleano | `is_mythical` |
| `geracao` | número (1 a 9) | `generation.name` (`'generation-i'` → `1`) |

```js
// buscarEspecie(130) — saída real
{ idEspecie: 130, lendario: false, mitico: false, geracao: 1 }
```

A chave da espécie é o **`idEspecie`**, não o `id` do pokémon: formas alternativas (id ≥ 10000) apontam para a espécie base. `geracao` é do **candidato**, não do alvo — é o que o filtro de geração usa.

---

## 3. Tipo

Devolvido por `buscarTipo(nome)` — resposta de `GET /type/{nome}` convertida.

| Campo | Tipo | Vem de |
|---|---|---|
| `nome` | texto | `name` |
| `dobroDeDano` | lista de texto | `damage_relations.double_damage_from[].name` |
| `metadeDeDano` | lista de texto | `damage_relations.half_damage_from[].name` |
| `semDano` | lista de texto | `damage_relations.no_damage_from[].name` |
| `pokemons` | lista de `{ id, nome }` | `pokemon[].pokemon`, com o id extraído da URL |

```js
// buscarTipo('water') — saída real (a lista de pokémons foi resumida)
{
  nome: 'water',
  dobroDeDano: ['grass', 'electric'],
  metadeDeDano: ['steel', 'fire', 'water', 'ice'],
  semDano: [],
  pokemons: [{ id: 7, nome: 'squirtle' }, /* …192 itens no total */]
}
```

As três listas descrevem o dano **recebido** por este tipo (é o que a PokéAPI devolve). O `efetividade.js` usa essas listas para calcular o multiplicador de cada um dos 18 tipos atacantes. `pokemons` traz só nome e id porque os stats de cada candidato são buscados depois — assim não fazemos 192 chamadas de uma vez.

---

## 4. Lista de nomes (autocomplete)

Devolvido por `buscarNomes()` — resposta de `GET /pokemon?limit=1400` convertida.

```js
// buscarNomes() — saída real (1351 itens, resumido)
[
  { id: 1, nome: 'bulbasaur' },
  { id: 2, nome: 'ivysaur' }
  // …
]
```

Confirmado no Postman: `limit=1400` traz a lista inteira em **uma chamada só** (`count: 1351`, `next: null`). Ideal para cachear (24 h) e filtrar no próprio app.

---

## 5. Erros

O `api.js` classifica o erro antes de a tela receber. Toda função exportada pode lançar um `ErroApi`, que tem `tipo` e `mensagem`:

| `erro.tipo` | Quando acontece | Estado na tela |
|---|---|---|
| `'sem-internet'` | falha de rede no `fetch` (`TypeError`) | aviso de conexão + dados do cache, se houver |
| `'vazio'` | status **404** | "não encontrado" |
| `'erro'` | 5xx, outro status fora do 2xx, timeout de 10 s ou JSON inválido | "tentar de novo" |

```js
try {
  const pokemon = await buscarPokemon(nome)
  // desenha a tela
} catch (erro) {
  // erro.tipo decide qual dos estados mostrar
}
```

O aviso "dados de 14h32" **não** é decidido aqui: vem do `cache.js`, que informa a origem (`rede` ou `cache`) e o `salvoEm`.

---

## 6. Efetividade (**entregue no card #14**)

`src/js/servicos/efetividade.js` — `buscarEfetividade(tipos)` recebe os tipos do pokémon (ex. `['water', 'flying']`) e devolve:

```js
{
  // Sempre 18 itens, ordenados do maior multiplicador para o menor
  contra: [{ tipo: 'electric', multiplicador: 4 }, { tipo: 'rock', multiplicador: 2 }, /* … */],

  // Os mesmos dados, já agrupados por faixa, para o Detalhe
  fraquezas: [{ tipo: 'electric', multiplicador: 4 }, { tipo: 'rock', multiplicador: 2 }],
  resistencias: [{ tipo: 'fire', multiplicador: 0.5 }],
  imunidades: [{ tipo: 'ground', multiplicador: 0 }]
}
```

`multiplicador` só assume `4`, `2`, `1`, `0.5`, `0.25` ou `0`. O 4x fica destacado no Resultados. A tela usa `contra.filter(item => item.multiplicador >= 2)` para os tipos efetivos. Em caso de falha da API o erro sobe como `ErroApi`, e só a seção de fraquezas fica em erro.

---

## 7. Mapas prontos no `api.js`

Exportados para as telas usarem, sem duplicar texto:

```js
import { TIPOS_EM_PT, normalizarNome } from './servicos/api.js'

TIPOS_EM_PT.water        // 'Água'  (18 tipos; a API devolve 21 e o app ignora stellar/unknown/shadow)
normalizarNome('Mr. Mime') // 'mr-mime'
```

`normalizarNome` deixa o texto do usuário no formato da API: minúsculas, sem acento, sem ponto/apóstrofo e espaço virando hífen. **Proposta minha** (não estava decidida no `CLAUDE.md`): se o grupo preferir outro comportamento, é aqui que muda.

---

## 8. Cache (entregue no card #23)

`src/js/servicos/cache.js` guarda o resultado **já convertido** no `localStorage`, com a hora em que foi salvo. As telas não montam chave nem sabem que existe cache — usam os atalhos:

```js
import { pokemonComCache, especieComCache, tipoComCache, nomesComCache } from './servicos/cache.js'

const { dados, origem, salvoEm, desatualizado } = await pokemonComCache('gyarados')
```

| Campo | Significado |
|---|---|
| `dados` | o objeto do contrato (seções 1 a 4), igual ao que o `api.js` devolveria |
| `origem` | `'rede'` (veio da API agora) ou `'cache'` (veio do aparelho) |
| `salvoEm` | `Date.now()` de quando aquele dado foi guardado |
| `desatualizado` | `true` **só** quando a rede falhou e devolvemos o cache vencido |

Atalhos disponíveis: `pokemonComCache(nomeOuId)`, `especieComCache(idEspecie)`, `tipoComCache(nome)`, `nomesComCache()`. Todos com validade de 24 h (`VALIDADE_PADRAO`).

**Para a frente B (aviso "dados de 14h32", card #24):** o aviso aparece quando `origem === 'cache'` **e** (`desatualizado` ou `navigator.onLine === false`). O `desatualizado` cobre o caso da rede ter falhado; o `navigator.onLine` cobre o modo avião com cache ainda válido, em que o app nem tenta a rede. A hora exibida vem de `salvoEm`.

O storage guardado é:

```js
// localStorage, chave 'cache:pokemon:gyarados'
{ dados: /* objeto convertido */, salvoEm: 1732900000000 }
```

Chaves sempre com o prefixo `cache:` — a chave dos favoritos do Preferences (sem prefixo) nunca é tocada. Se o `localStorage` encher (`QuotaExceededError`), o `cache.js` apaga a entrada **mais antiga** e tenta gravar de novo, até 5 vezes; se ainda não couber, segue sem guardar e a tela usa os dados da rede normalmente.

**Favorito** (Preferences, frente C) continua sendo o resumo já convertido, independente do cache:

```js
{ id: 130, nome: 'gyarados', tipos: ['water', 'flying'], imagem: '…', total: 540 }
```

---

## 9. Quem usa o quê

| Função | Quem chama | Tela |
|---|---|---|
| `buscarNomes()` | frente B | Início (autocomplete) |
| `buscarPokemon(nome)` | frente B | Resultados (alvo) e Detalhe |
| `buscarTipo(tipo)` | frente A (efetividade) | Resultados e Detalhe |
| `buscarEspecie(idEspecie)` | frente A (filtros) | Resultados |
| `TIPOS_EM_PT` | frente B | todas as telas com tipo |

---

## 10. O que ainda falta (minhas próximas tasks)

1. ~~`cache.js`~~ — **entregue no card #23**: `buscarComCache` com cache primeiro e validade, mais os atalhos `pokemonComCache`, `especieComCache`, `tipoComCache` e `nomesComCache`.
2. `efetividade.js` — **entregue no card #14**: `buscarEfetividade(tipos)` devolve `{ contra, fraquezas, resistencias, imunidades }` no formato da seção 6. A tela Detalhe ainda usa mock; a troca é do card #21 (frente B).
3. Busca de candidatos + filtros (lendário, mítico, variações, geração) e a chave `resultado:{alvo}` — card #20, o único caso de "rede primeiro". **Entregue**: `src/js/servicos/resultado.js` exporta `buscarResultado(nome)`.

## 11. Resultados com dados reais (card #20, entregue)

`src/js/servicos/resultado.js` junta `api.js` + `efetividade.js` + `cache.js` e devolve o mesmo formato do mock da frente B:

```js
const { dados, origem, salvoEm } = await buscarResultado('gyarados')
// dados = { alvo, efetividade: { contra, fraquezas, resistencias, imunidades }, candidatos }
// candidatos = { id, nome, tipos, imagem, total, variacao, lendario, mitico, geracao }
```

- `candidatos` vem **ordenado por total, sem filtro aplicado** — quem filtra é a tela (`aplicarFiltros`), que já está pronta no `resultados.js`.
- É o único caso de **rede primeiro** (`VALIDADE_RESULTADO = 0`): sempre tenta a rede e, se falhar, devolve o último resultado guardado em `cache:resultado:{nome}`.
- **Limite conhecido (vai para a seção 10 do documento):** a API não devolve os stats na lista de um tipo, então cada candidato custa uma chamada. A busca avalia no máximo **40 candidatos**, amostrados ao longo da lista inteira de cada tipo efetivo (não só os primeiros ids), em lotes de 10 chamadas simultâneas. Medido: ~1,2 s na primeira busca e ~20 ms na segunda (pokémon e espécies ficam em cache de 24 h).
