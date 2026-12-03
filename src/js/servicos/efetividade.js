// ============================================================
// efetividade.js — multiplicadores de dano (frente A, Paulo)
// Card #14 (2.3).
//
// Mesma conta serve para dois lugares:
//   - Resultados: quais tipos batem forte no pokémon buscado (2x ou mais);
//   - Detalhe: fraquezas, resistências e imunidades desse pokémon.
//
// Recebe os tipos já convertidos pelo api.js (converterTipo) e não faz
// nenhum fetch: quem busca é o api.js (regra A1).
// ============================================================

import { TIPOS_EM_PT } from './api.js'
import { tipoComCache } from './cache.js'

// Os 18 tipos que existem no app, na ordem do mapa de tradução
const TIPOS_ATACANTES = Object.keys(TIPOS_EM_PT)

// ------------------------------------------------------------
// Quanto UM tipo atacante causa em UM tipo defensor.
// As listas vêm do api.js: dobroDeDano, metadeDeDano e semDano
// descrevem o dano que o defensor RECEBE.
// ------------------------------------------------------------
function multiplicadorDeUmTipo(atacante, defensor) {
  // Imunidade ganha de tudo: 0x, independente do resto
  if (defensor.semDano.includes(atacante)) return 0

  let multiplicador = 1
  if (defensor.dobroDeDano.includes(atacante)) multiplicador *= 2
  if (defensor.metadeDeDano.includes(atacante)) multiplicador *= 0.5
  return multiplicador
}

// ------------------------------------------------------------
// Junta os tipos do alvo: o multiplicador final é o de cada defensor
// multiplicado. Ex.: gyarados (água/voador) contra elétrico:
// 2x (água) * 2x (voador) = 4x.
//
// Devolve os 18 tipos atacantes ordenados do maior para o menor.
// ------------------------------------------------------------
export function calcularMultiplicadores(tiposConhecidos) {
  return TIPOS_ATACANTES.map((tipo) => {
    let multiplicador = 1

    for (const defensor of tiposConhecidos) {
      multiplicador *= multiplicadorDeUmTipo(tipo, defensor)
    }

    return { tipo, multiplicador }
  }).sort((a, b) => b.multiplicador - a.multiplicador)
}

// ------------------------------------------------------------
// Separa os 18 tipos nas três listas que o Detalhe mostra.
// A ordem dentro de cada lista continua sendo do maior para o menor.
// ------------------------------------------------------------
export function agruparPorFaixa(contra) {
  return {
    fraquezas: contra.filter((item) => item.multiplicador > 1), // 4x e 2x
    resistencias: contra.filter((item) => item.multiplicador > 0 && item.multiplicador < 1), // 0,5x e 0,25x
    imunidades: contra.filter((item) => item.multiplicador === 0), // 0x
  }
}

// ------------------------------------------------------------
// Versão que as telas usam: recebe os tipos do pokémon (ex.
// ['water', 'flying']) e devolve tudo pronto.
//
// Em caso de falha da API, o erro sobe como ErroApi do api.js
// (tipo 'sem-internet', 'vazio' ou 'erro') e a tela mostra o estado.
// ------------------------------------------------------------
export async function buscarEfetividade(tipos) {
  // Um pokémon não repete tipo, mas se repetir não pode contar duas vezes
  const tiposUnicos = [...new Set(tipos)]

  // Busca as relações de dano de todos os tipos do pokémon ao mesmo tempo (com cache,
  // para funcionar também em modo avião quando os tipos já foram salvos).
  const dadosDosTipos = await Promise.all(
    tiposUnicos.map(async (tipo) => (await tipoComCache(tipo)).dados),
  )

  const contra = calcularMultiplicadores(dadosDosTipos)

  return {
    contra,
    ...agruparPorFaixa(contra),
  }
}
