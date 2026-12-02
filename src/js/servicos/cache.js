// ============================================================
// cache.js — guarda a última resposta de cada busca (frente A, Paulo)
// Card #23 (3.1), com o gancho do #25 (3.3).
//
// Regra do projeto (critério P4): sem internet, o app mostra o que
// foi guardado na última busca, com o aviso "dados de 14h32".
//
// Aqui não existe fetch: quem busca é o api.js (regra A1). Este
// arquivo só guarda o resultado JÁ CONVERTIDO no localStorage, com
// a hora em que foi salvo.
// ============================================================

import {
  normalizarNome,
  buscarPokemon,
  buscarEspecie,
  buscarTipo,
  buscarNomes,
} from './api.js'

// Todas as chaves do cache começam com este prefixo, para nunca
// encostar na chave dos favoritos do Preferences.
const PREFIXO = 'cache:'

// Validade padrão: 24 horas. É o único lugar onde esse número aparece.
export const VALIDADE_PADRAO = 24 * 60 * 60 * 1000

// ------------------------------------------------------------
// Leitura: devolve { dados, salvoEm } ou null.
// Qualquer problema (chave ausente, JSON quebrado, armazenamento
// bloqueado) é tratado como "não tem cache".
// ------------------------------------------------------------
function ler(chave) {
  try {
    const texto = localStorage.getItem(PREFIXO + chave)
    if (!texto) return null

    const entrada = JSON.parse(texto)
    if (!entrada || typeof entrada.salvoEm !== 'number') return null

    return entrada
  } catch {
    // Dado corrompido fica preso ocupando espaço: apaga e segue sem cache
    apagar(chave)
    return null
  }
}

// Apaga uma entrada sem deixar o app quebrar se o armazenamento estiver bloqueado
function apagar(chave) {
  try {
    localStorage.removeItem(PREFIXO + chave)
  } catch {
    // Nada a fazer: o pior caso é o dado velho continuar lá
  }
}

// ------------------------------------------------------------
// Gravação: salva o objeto convertido junto com a hora (Date.now()).
// Se o localStorage estiver cheio, libera espaço e tenta de novo UMA vez.
// Card #25 (3.3) mora aqui.
// ------------------------------------------------------------
function gravar(chave, dados) {
  const texto = JSON.stringify({ dados, salvoEm: Date.now() })

  try {
    localStorage.setItem(PREFIXO + chave, texto)
    return
  } catch (erro) {
    // Armazenamento proibido ou outro assunto: segue sem guardar
    if (!estourouACota(erro)) return
  }

  // Sem espaço: apaga a entrada de cache mais antiga e tenta de novo,
  // no máximo 5 vezes. Se mesmo assim não couber, o app funciona só com
  // a rede — cache perdido não pode quebrar a tela.
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    if (!apagarMaisAntiga()) return // não há mais o que apagar

    try {
      localStorage.setItem(PREFIXO + chave, texto)
      return
    } catch (erro) {
      if (!estourouACota(erro)) return
    }
  }
}

// O navegador estourou a cota do localStorage?
function estourouACota(erro) {
  return erro.name === 'QuotaExceededError' || erro.name === 'NS_ERROR_DOM_QUOTA_REACHED'
}

// ------------------------------------------------------------
// Apaga a entrada de cache mais antiga (pelo salvoEm) e diz se apagou.
// Só olha chaves com o prefixo 'cache:' — a chave dos favoritos do
// Preferences nunca é tocada.
// ------------------------------------------------------------
function apagarMaisAntiga() {
  try {
    let maisAntiga = null

    for (let i = 0; i < localStorage.length; i++) {
      const nome = localStorage.key(i)
      if (!nome || !nome.startsWith(PREFIXO)) continue

      let salvoEm = 0
      try {
        salvoEm = JSON.parse(localStorage.getItem(nome))?.salvoEm || 0
      } catch {
        salvoEm = 0 // entrada ilegível: é a primeira a sair
      }

      if (!maisAntiga || salvoEm < maisAntiga.salvoEm) {
        maisAntiga = { nome, salvoEm }
      }
    }

    if (!maisAntiga) return false

    localStorage.removeItem(maisAntiga.nome)
    return true
  } catch {
    return false // se nem listar as chaves deu certo, não há o que liberar
  }
}

// ------------------------------------------------------------
// A função principal do card: cache primeiro, com validade.
//
// Devolve { dados, origem, salvoEm, desatualizado }:
//   origem:       'cache' ou 'rede'
//   salvoEm:      quando o dado foi guardado (Date.now())
//   desatualizado: true quando a rede falhou e devolvemos o cache velho
//
// Ordem das tentativas:
//   1. cache dentro da validade -> devolve sem tocar na rede
//   2. sem cache ou vencido     -> busca na rede, grava e devolve
//   3. rede falhou e tem cache  -> devolve o cache (mesmo vencido), SEM erro
//   4. rede falhou e não tem    -> repassa o ErroApi do api.js
// ------------------------------------------------------------
export async function buscarComCache(chave, validade, buscador) {
  const guardado = ler(chave)

  // 1. Cache ainda vale: resposta imediata, sem internet
  if (guardado && Date.now() - guardado.salvoEm < validade) {
    return {
      dados: guardado.dados,
      origem: 'cache',
      salvoEm: guardado.salvoEm,
      desatualizado: false,
    }
  }

  // 2. Busca na rede
  try {
    const dados = await buscador()
    gravar(chave, dados)

    return { dados, origem: 'rede', salvoEm: Date.now(), desatualizado: false }
  } catch (erro) {
    // 3. Deu ruim, mas existe algo guardado: é o que salva o modo avião
    if (guardado) {
      return {
        dados: guardado.dados,
        origem: 'cache',
        salvoEm: guardado.salvoEm,
        desatualizado: true,
      }
    }

    // 4. Sem rede e sem cache: a tela mostra o estado de erro
    throw erro
  }
}

// ------------------------------------------------------------
// Atalhos usados pelas telas: cada um monta a própria chave, então
// nenhuma tela precisa saber que existe cache.
// A validade é sempre a padrão (24 h).
// ------------------------------------------------------------

// Chave com o nome normalizado: 'Gyarados' e 'gyarados' dividem o mesmo cache
function chaveDoPokemon(nomeOuId) {
  const nome = typeof nomeOuId === 'number' ? nomeOuId : normalizarNome(String(nomeOuId))
  return 'pokemon:' + nome
}

export function pokemonComCache(nomeOuId) {
  return buscarComCache(chaveDoPokemon(nomeOuId), VALIDADE_PADRAO, () =>
    buscarPokemon(nomeOuId)
  )
}

export function especieComCache(idEspecie) {
  return buscarComCache('especie:' + idEspecie, VALIDADE_PADRAO, () =>
    buscarEspecie(idEspecie)
  )
}

export function tipoComCache(nome) {
  return buscarComCache('tipo:' + nome, VALIDADE_PADRAO, () => buscarTipo(nome))
}

// A lista do autocomplete é grande (1351 nomes): é a que mais compensa cachear
export function nomesComCache() {
  return buscarComCache('nomes', VALIDADE_PADRAO, buscarNomes)
}

// Observação para o card #20 (2.9, filtros/resultados): a lista de
// resultados é o único caso de "rede primeiro". Ela vai usar esta mesma
// função com validade 0 (cache sempre vencido) ou uma função própria;
// ficou de fora deste card de propósito.

// ------------------------------------------------------------
// Aviso "dados de 14h32" na tela (card #24, 3.2).
//
// Devolve true quando o dado veio do cache E a conexão está fora:
//   - desatualizado = true: a rede foi tentada e falhou;
//   - navigator.onLine === false: modo avião com cache ainda válido,
//     em que o app nem chega a tentar a rede.
//
// O segundo caso é o que faz o aviso aparecer no modo avião dentro das
// 24 h de validade — sem ele, o professor testaria o modo avião e não
// veria aviso nenhum (critério P4).
//
// O texto e a hora ficam na tela: estados.js já tem criarAvisoOffline(salvoEm).
// ------------------------------------------------------------
export function veioDoCacheOffline(resultado) {
  if (!resultado || resultado.origem !== 'cache') return false

  if (resultado.desatualizado) return true

  return typeof navigator !== 'undefined' && navigator.onLine === false
}
