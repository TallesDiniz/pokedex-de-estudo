# Testes da PokéAPI — Card #7 (1.7)

Validação real dos 5 endpoints da PokéAPI feita em **28/11/2026** (sem chave de API, HTTP 200 em todos).  
Para importar os 5 endpoints direto no Postman: **File → Import → `docs/postman/pokeapi-collection.json`**.

---

## Resumo dos 5 endpoints confirmados

### 1. `GET https://pokeapi.co/api/v2/type`
- **Status:** `200 OK`
- **Campos confirmados:** `count` (`21`), `results[]` com `name` e `url` (retorna 20 por padrão).
- **Achado importante para a Frente A (Paulo):** além dos **18 tipos normais**, a PokéAPI inclui `stellar`, `unknown` (e `shadow` na página seguinte). O app deve filtrar apenas os 18 tipos do mapa EN→PT.

```json
{
  "count": 21,
  "results": [
    { "name": "normal", "url": "https://pokeapi.co/api/v2/type/1/" },
    { "name": "water", "url": "https://pokeapi.co/api/v2/type/11/" }
  ]
}
```

---

### 2. `GET https://pokeapi.co/api/v2/type/water`
- **Status:** `200 OK`
- **Campos confirmados em `damage_relations`:**
  - `double_damage_from`: `grass`, `electric`
  - `half_damage_from`: `steel`, `fire`, `water`, `ice`
  - `no_damage_from`: `[]`
- **Campos confirmados em `pokemon[]`:** `192` itens no formato `{ pokemon: { name, url }, slot }`.
- **Achado importante (ajuda o card #8):** **38 dos 192 itens têm `id >= 10000`** na URL (ex.: `rotom-wash`, `castform-rainy`, `basculin-blue-striped`). Confirma que o filtro "Sem variações" pode descartar formas alternativas pelo id extraído da URL antes de buscar os stats.

```json
{
  "name": "water",
  "damage_relations": {
    "double_damage_from": [
      { "name": "grass" },
      { "name": "electric" }
    ],
    "half_damage_from": [
      { "name": "steel" },
      { "name": "fire" },
      { "name": "water" },
      { "name": "ice" }
    ],
    "no_damage_from": []
  },
  "pokemon": [
    { "pokemon": { "name": "squirtle", "url": "https://pokeapi.co/api/v2/pokemon/7/" }, "slot": 1 }
  ]
}
```

---

### 3. `GET https://pokeapi.co/api/v2/pokemon/gyarados`
- **Status:** `200 OK`
- **Campos confirmados:**
  - `id`: `130`
  - `name`: `"gyarados"`
  - `is_default`: `true`
  - `types`: `water`, `flying` (em `types[].type.name`)
  - `species.url`: `"https://pokeapi.co/api/v2/pokemon-species/130/"`
  - `stats`: `hp: 95`, `attack: 125`, `defense: 79`, `special-attack: 60`, `special-defense: 100`, `speed: 81` (total = `540`)
  - `sprites.other["official-artwork"].front_default`: URL válida da arte oficial
  - `sprites.front_default`: URL válida do sprite (fallback)

```json
{
  "id": 130,
  "name": "gyarados",
  "is_default": true,
  "types": [
    { "slot": 1, "type": { "name": "water" } },
    { "slot": 2, "type": { "name": "flying" } }
  ],
  "stats": [
    { "base_stat": 95, "stat": { "name": "hp" } },
    { "base_stat": 125, "stat": { "name": "attack" } },
    { "base_stat": 79, "stat": { "name": "defense" } },
    { "base_stat": 60, "stat": { "name": "special-attack" } },
    { "base_stat": 100, "stat": { "name": "special-defense" } },
    { "base_stat": 81, "stat": { "name": "speed" } }
  ],
  "sprites": {
    "front_default": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/130.png",
    "other": {
      "official-artwork": {
        "front_default": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/130.png"
      }
    }
  },
  "species": {
    "name": "gyarados",
    "url": "https://pokeapi.co/api/v2/pokemon-species/130/"
  }
}
```

---

### 4. `GET https://pokeapi.co/api/v2/pokemon-species/130`
- **Status:** `200 OK`
- **Campos confirmados:**
  - `id`: `130`
  - `name`: `"gyarados"`
  - `is_legendary`: `false`
  - `is_mythical`: `false`
  - `generation.name`: `"generation-i"` (a Frente A converte para `1`..`9`)

```json
{
  "id": 130,
  "name": "gyarados",
  "is_legendary": false,
  "is_mythical": false,
  "generation": {
    "name": "generation-i"
  }
}
```

---

### 5. `GET https://pokeapi.co/api/v2/pokemon?limit=1400`
- **Status:** `200 OK`
- **Campos confirmados:** `count: 1351`, `results.length: 1351`, `next: null`.
- **Confirmação:** `limit=1400` traz a lista inteira em **uma única chamada** (sem paginação), pronta para o autocomplete.

```json
{
  "count": 1351,
  "next": null,
  "results": [
    { "name": "bulbasaur", "url": "https://pokeapi.co/api/v2/pokemon/1/" },
    { "name": "ivysaur", "url": "https://pokeapi.co/api/v2/pokemon/2/" }
  ]
}
```

---

## Roteiro de prints no Postman (para E1 e card #10)

1. Abra o Postman → **Import** → selecione `docs/postman/pokeapi-collection.json`.
2. Execute cada uma das 5 requisições (**Send**) e verifique `200 OK`.
3. Tire um print legível mostrando a URL, o status `200 OK` e o corpo JSON (principalmente `/type/water`, `/pokemon/gyarados` e `/pokemon-species/130`) para colar no documento do grupo (Seção 3 — A API).
4. Copie os exemplos resumidos de JSON acima como **bloco de texto** na Seção 3 do Google Docs (o enunciado pede código e JSON em texto, e os prints do Postman como comprovação da E1).
