// ============================================================
// resultado.js — junta tudo que a tela Resultados precisa
// (frente A, Paulo). Card #20 (2.9).
//
// Junta três peças que já existem:
//   api.js        -> pokémon, tipo e espécie convertidos
//   efetividade.js-> quais tipos batem 2x ou mais no alvo
//   cache.js      -> guarda o resultado para funcionar sem internet
//
// Devolve o mesmo formato do mock da frente B:
//   { alvo, efetividade, candidatos }
// com candidatos já ordenados por total e SEM filtro aplicado
// (os filtros são da tela, que filtra a lista inteira).
// ============================================================

import {
  buscarComCache,
  pokemonComCache,
  especieComCache,
  tipoComCache,
} from './cache.js'
import { buscarEfetividade } from './efetividade.js'

// Quantos candidatos a busca avalia. Cada candidato custa duas chamadas
// à API (pokémon + espécie), então o limite mantém a busca rápida no
// celular. Com 40 dá para os filtros ainda acharem 5 em qualquer geração.
const MAX_CANDIDATOS = 40

// Quantas chamadas simultâneas. Muitas de uma vez sobrecarregam a
// PokéAPI (e a rede do celular); poucas deixam a busca lenta.
const TAMANHO_DO_LOTE = 10

// A lista de resultados é o único caso de "rede primeiro": validade 0
// faz o buscarComCache sempre tentar a rede e só usar o cache se ela falhar.
const VALIDADE_RESULTADO = 0

// ------------------------------------------------------------
// Faz a mesma tarefa em vários itens, de pouco em pouco, e devolve
// só o que deu certo. Um candidato com problema não derruba a busca.
// ------------------------------------------------------------
async function buscarEmLotes(itens, tarefa) {
  const respostas = []

  for (let i = 0; i < itens.length; i += TAMANHO_DO_LOTE) {
    const lote = itens.slice(i, i + TAMANHO_DO_LOTE)
    const resultadosDoLote = await Promise.allSettled(lote.map(tarefa))

    for (const resultado of resultadosDoLote) {
      if (resultado.status === 'fulfilled') respostas.push(resultado.value)
    }
  }

  return respostas
}

// ------------------------------------------------------------
// Pega até `limite` pokémons espalhados pela lista inteira do tipo
// (um a cada `passo`). Pegando só os primeiros, a busca ficaria sempre
// com os pokémons de id baixo (geração 1) e os filtros de geração
// nunca achariam nada.
// ------------------------------------------------------------
function espalhar(lista, limite) {
  if (lista.length <= limite) return lista

  const passo = lista.length / limite
  const amostra = []

  for (let i = 0; i < limite; i++) {
    amostra.push(lista[Math.floor(i * passo)])
  }

  return amostra
}

// ------------------------------------------------------------
// Pega uma lista de cada tipo efetivo e intercala as duas, para que
// os candidatos não venham todos de um tipo só.
// ------------------------------------------------------------
function intercalar(listas) {
  const misturada = []
  const maior = Math.max(...listas.map((lista) => lista.length))

  for (let i = 0; i < maior; i++) {
    for (const lista of listas) {
      if (lista[i]) misturada.push(lista[i])
    }
  }

  return misturada
}

// ------------------------------------------------------------
// Monta o resultado completo de uma busca (é o que fica no cache).
// ------------------------------------------------------------
async function montarResultado(nome) {
  // 1. O pokémon buscado (com cache: o mesmo nome não busca duas vezes)
  const alvo = (await pokemonComCache(nome)).dados

  // 2. Quais tipos batem 2x ou mais nele
  const efetividade = await buscarEfetividade(alvo.tipos)
  const tiposEfetivos = efetividade.contra
    .filter((item) => item.multiplicador >= 2)
    .map((item) => item.tipo)

  // Pokémon sem fraqueza: não há candidato possível
  if (tiposEfetivos.length === 0) {
    return { alvo, efetividade, candidatos: [] }
  }

  // 3. Os pokémons de cada tipo efetivo (só nome e id, sem stats)
  const dadosDosTipos = await buscarEmLotes(tiposEfetivos, async (tipo) => {
    return (await tipoComCache(tipo)).dados
  })

  // 4. Lista única: tira repetidos (um pokémon pode ter dois tipos efetivos)
  // e o próprio alvo, e corta no limite antes de buscar os stats.
  // A amostra é espalhada pela lista inteira de cada tipo, para todos os
  // filtros de geração terem chance de achar alguém.
  const porTipo = Math.max(1, Math.ceil(MAX_CANDIDATOS / dadosDosTipos.length))
  const listas = dadosDosTipos.map((dado) => espalhar(dado.pokemons, porTipo))

  const vistos = new Set([alvo.id])
  const escolhidos = []

  for (const item of intercalar(listas)) {
    if (vistos.has(item.id)) continue
    vistos.add(item.id)
    escolhidos.push(item)
    if (escolhidos.length === MAX_CANDIDATOS) break
  }

  // 5. Os stats de cada escolhido: é o que permite somar e ordenar
  const pokemons = await buscarEmLotes(escolhidos, async (item) => {
    return (await pokemonComCache(item.id)).dados
  })

  if (pokemons.length === 0) {
    throw new Error('Não foi possível carregar os candidatos.')
  }

  // 6. Do maior total para o menor: os "melhores" da tela
  pokemons.sort((a, b) => b.total - a.total)

  // 7. As espécies: dão lendário, mítico e geração, usados pelos filtros.
  // Sem elas a tela não consegue filtrar, então vale buscar de uma vez
  // só para os candidatos que sobraram.
  const especies = await buscarEmLotes(pokemons, async (pokemon) => {
    return (await especieComCache(pokemon.idEspecie)).dados
  })

  // Espécie indexada pelo idEspecie (formas alternativas compartilham a base)
  const porEspecie = new Map(especies.map((especie) => [especie.idEspecie, especie]))

  // 8. Junta Pokémon + Espécie no formato que a tela já usa
  const candidatos = pokemons.map((pokemon) => {
    const especie = porEspecie.get(pokemon.idEspecie) || {}

    return {
      id: pokemon.id,
      nome: pokemon.nome,
      tipos: pokemon.tipos,
      imagem: pokemon.imagem,
      total: pokemon.total,
      variacao: pokemon.variacao,
      lendario: especie.lendario === true,
      mitico: especie.mitico === true,
      geracao: especie.geracao || 0,
    }
  })

  return { alvo, efetividade, candidatos }
}

// ------------------------------------------------------------
// Função usada pela tela Resultados (#/resultados/pokemon/{nome}).
// Rede primeiro: se a rede falhar, devolve o último resultado guardado.
// ------------------------------------------------------------
export function buscarResultado(nome) {
  return buscarComCache('resultado:' + nome, VALIDADE_RESULTADO, () =>
    montarResultado(nome)
  )
}

// Observação: como os pokémons e as espécies ficam em cache de 24 h,
// repetir a mesma busca (ou abrir o Detalhe em seguida) é quase instantâneo.
