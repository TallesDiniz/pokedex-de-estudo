// ============================================================
// api.js — o ÚNICO arquivo do projeto que chama fetch (regra A1).
// Toda resposta da PokéAPI passa por uma função de conversão antes
// de chegar às telas (regra A2): as telas só conhecem os campos do
// nosso modelo, documentados em docs/modelo-de-dados.md.
// Frente A (Dados) — Paulo.
// ============================================================

const ENDERECO_BASE = 'https://pokeapi.co/api/v2'

// Tempo máximo de espera de uma resposta (10 s). Passou disso, é erro.
const TEMPO_LIMITE = 10000

// ------------------------------------------------------------
// Erros: o api.js classifica antes de a tela receber (regra A3).
// A tela olha erro.tipo para escolher o estado:
//   'sem-internet' -> aviso de conexão (+ dados do cache, quando houver)
//   'vazio'        -> "não encontrado"
//   'erro'         -> "tentar de novo"
// ------------------------------------------------------------
export class ErroApi extends Error {
  constructor(tipo, mensagem) {
    super(mensagem)
    this.tipo = tipo
  }
}

// ------------------------------------------------------------
// pedir(): faz a chamada, espera no máximo 10 s e classifica o erro.
// É o único lugar com fetch do projeto inteiro.
// ------------------------------------------------------------
async function pedir(caminho) {
  // O AbortController corta a chamada se ela demorar demais
  const controle = new AbortController()
  const relogio = setTimeout(() => controle.abort(), TEMPO_LIMITE)

  try {
    const resposta = await fetch(ENDERECO_BASE + caminho, { signal: controle.signal })

    // 404: o pokémon ou o tipo não existe -> estado vazio
    if (resposta.status === 404) {
      throw new ErroApi('vazio', 'Não encontrado na PokéAPI.')
    }

    // 5xx ou qualquer status fora do 2xx -> estado de erro
    if (!resposta.ok) {
      throw new ErroApi('erro', 'A PokéAPI respondeu com status ' + resposta.status + '.')
    }

    return await resposta.json()
  } catch (erro) {
    // Erro que nós mesmos lançamos: repassa sem trocar o tipo
    if (erro instanceof ErroApi) throw erro

    // Tempo esgotado: o abort gera um erro chamado AbortError
    if (erro.name === 'AbortError') {
      throw new ErroApi('erro', 'A PokéAPI demorou demais para responder.')
    }

    // Resposta que não é JSON válido: é problema da API, não da conexão
    if (erro instanceof SyntaxError) {
      throw new ErroApi('erro', 'A resposta da PokéAPI veio em formato inesperado.')
    }

    // Sobrou o TypeError do fetch, que significa falha de rede
    throw new ErroApi('sem-internet', 'Não foi possível falar com a PokéAPI.')
  } finally {
    // Sempre desliga o relógio, deu certo ou não
    clearTimeout(relogio)
  }
}

// ------------------------------------------------------------
// Conversão: nomes de campo da API -> campos do nosso modelo.
// ------------------------------------------------------------

// Nomes dos stats na API -> nomes usados no app
const NOMES_DOS_STATS = {
  hp: 'hp',
  attack: 'ataque',
  defense: 'defesa',
  'special-attack': 'ataqueEspecial',
  'special-defense': 'defesaEspecial',
  speed: 'velocidade'
}

// Tradução dos 18 tipos (chave da API -> texto em PT-BR).
// A PokéAPI também devolve 'stellar', 'unknown' e 'shadow': o app ignora.
// A tela usa este mapa para exibir; as chaves continuam em inglês.
export const TIPOS_EM_PT = {
  normal: 'Normal',
  fire: 'Fogo',
  water: 'Água',
  electric: 'Elétrico',
  grass: 'Planta',
  ice: 'Gelo',
  fighting: 'Lutador',
  poison: 'Venenoso',
  ground: 'Terra',
  flying: 'Voador',
  psychic: 'Psíquico',
  bug: 'Inseto',
  rock: 'Pedra',
  ghost: 'Fantasma',
  dragon: 'Dragão',
  dark: 'Sombrio',
  steel: 'Aço',
  fairy: 'Fada'
}

// Números romanos das gerações: 'generation-iii' -> 3
const ROMANOS = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9 }

// Pega o número que está no fim de uma URL da API.
// Ex.: 'https://pokeapi.co/api/v2/pokemon-species/130/' -> 130
function idDaUrl(url) {
  const partes = url.split('/').filter(parte => parte !== '')
  return Number(partes[partes.length - 1])
}

// Lista de stats da API -> objeto com os seis nomes do app
function converterStats(listaDaApi) {
  const stats = {
    hp: 0,
    ataque: 0,
    defesa: 0,
    ataqueEspecial: 0,
    defesaEspecial: 0,
    velocidade: 0
  }

  for (const item of listaDaApi) {
    const nomeNoApp = NOMES_DOS_STATS[item.stat.name]
    if (nomeNoApp) stats[nomeNoApp] = item.base_stat
  }

  return stats
}

// Soma dos seis stats: é o "status geral" que ordena os candidatos
function somarStats(stats) {
  return (
    stats.hp +
    stats.ataque +
    stats.defesa +
    stats.ataqueEspecial +
    stats.defesaEspecial +
    stats.velocidade
  )
}

// Resposta de /pokemon/{nome} -> Pokémon do nosso modelo
function converterPokemon(bruto) {
  const stats = converterStats(bruto.stats)

  // Arte oficial primeiro; se não existir, o sprite pequeno; se nem isso,
  // null e a tela mostra o placeholder dela.
  const arte = bruto.sprites.other?.['official-artwork']?.front_default

  return {
    id: bruto.id,
    nome: bruto.name,
    // Chaves em inglês, na ordem da API (slot 1, slot 2)
    tipos: bruto.types.map(item => item.type.name),
    imagem: arte || bruto.sprites.front_default || null,
    stats,
    total: somarStats(stats),
    // Formas alternativas têm is_default = false
    variacao: !bruto.is_default,
    idEspecie: idDaUrl(bruto.species.url)
  }
}

// Resposta de /pokemon-species/{id} -> Espécie do nosso modelo
function converterEspecie(bruto) {
  const romano = bruto.generation.name.split('-')[1]

  return {
    idEspecie: bruto.id,
    lendario: bruto.is_legendary,
    mitico: bruto.is_mythical,
    geracao: ROMANOS[romano] || 0
  }
}

// Resposta de /type/{nome} -> Tipo do nosso modelo
function converterTipo(bruto) {
  return {
    nome: bruto.name,
    // Tipos que causam dano dobrado / metade / nenhum NESTE tipo.
    // O efetividade.js usa estas listas para calcular os multiplicadores.
    dobroDeDano: bruto.damage_relations.double_damage_from.map(item => item.name),
    metadeDeDano: bruto.damage_relations.half_damage_from.map(item => item.name),
    semDano: bruto.damage_relations.no_damage_from.map(item => item.name),
    // Só nome e id: os stats são buscados depois, só dos candidatos que interessam
    pokemons: bruto.pokemon.map(item => ({
      id: idDaUrl(item.pokemon.url),
      nome: item.pokemon.name
    }))
  }
}

// Resposta de /pokemon?limit=1400 -> lista para o autocomplete
function converterNomes(bruto) {
  return bruto.results.map(item => ({ id: idDaUrl(item.url), nome: item.name }))
}

// ------------------------------------------------------------
// Texto digitado -> nome como a PokéAPI usa:
// minúsculas, sem acento, sem ponto e com hífen no lugar dos espaços.
// Ex.: 'Mr. Mime' -> 'mr-mime' · 'Nidoran♀' fica como a API escreve.
// ------------------------------------------------------------
export function normalizarNome(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // tira os acentos
    .replace(/[.'’]/g, '') // tira ponto e apóstrofo
    .trim()
    .replace(/\s+/g, '-') // espaço vira hífen
}

// ------------------------------------------------------------
// Funções usadas pelas telas (o cache.js vai envolver estas depois)
// ------------------------------------------------------------

// Pokémon pelo nome ou pelo número: buscarPokemon('gyarados') / (130)
export async function buscarPokemon(nomeOuId) {
  const chave = typeof nomeOuId === 'number' ? nomeOuId : normalizarNome(String(nomeOuId))
  const bruto = await pedir('/pokemon/' + chave)
  return converterPokemon(bruto)
}

// Espécie pelo id da ESPÉCIE (não pelo id do pokémon: formas
// alternativas apontam para a espécie base)
export async function buscarEspecie(idEspecie) {
  const bruto = await pedir('/pokemon-species/' + idEspecie)
  return converterEspecie(bruto)
}

// Relações de dano de um tipo: usado no Resultados e no Detalhe
export async function buscarTipo(nome) {
  const bruto = await pedir('/type/' + nome)
  return converterTipo(bruto)
}

// Lista completa para o autocomplete (1351 nomes numa chamada só)
export async function buscarNomes() {
  const bruto = await pedir('/pokemon?limit=1400')
  return converterNomes(bruto)
}
