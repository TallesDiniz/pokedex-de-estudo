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

## 6. Efetividade (proposta — `efetividade.js`, ainda não escrito)

Esta é a **única parte do contrato que ainda é proposta**, para a frente B confirmar antes de eu codar:

```js
{
  // Sempre 18 itens, ordenados do maior multiplicador para o menor
  contra: [{ tipo: 'grass', multiplicador: 4 }, { tipo: 'electric', multiplicador: 2 }, /* … */],

  // Os mesmos dados, já agrupados por faixa, para o Detalhe
  fraquezas: [{ tipo: 'grass', multiplicador: 4 }, { tipo: 'electric', multiplicador: 2 }],
  resistencias: [{ tipo: 'ice', multiplicador: 0.5 }],
  imunidades: [{ tipo: 'ground', multiplicador: 0 }]
}
```

`multiplicador` só assume `4`, `2`, `1`, `0.5`, `0.25` ou `0`. O 4x fica destacado no Resultados.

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

## 8. Entrada de cache e Favorito (já decididos no `CLAUDE.md`)

Não são produzidos pelo `api.js`, mas fazem parte do contrato com as telas:

```js
// cache.js — entrada guardada no localStorage, com chave prefixada 'cache:'
{ dados: /* objeto já convertido */, salvoEm: 1732900000000 }

// Preferences (favoritos) — resumo já convertido, para funcionar offline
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

1. `cache.js` — `buscarComCache(chave, validade, buscador)` envolvendo as funções acima, com origem e `salvoEm`.
2. `efetividade.js` — cálculo dos multiplicadores (seção 6, aguardando confirmação da frente B).
3. Busca de candidatos + filtros (lendário, mítico, variações, geração) e a chave `resultado:{alvo}`.
