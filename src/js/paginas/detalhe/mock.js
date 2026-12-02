// DADOS MOCKADOS das fraquezas do Detalhe (provisório!).
// O pokémon em si (nome, tipos, stats, imagem) já vem do api.js de verdade.
// Só as fraquezas, resistências e imunidades são de mentira, até a frente A
// entregar o efetividade.js. Quando isso chegar:
//   1) trocar buscarEfetividadeMock(...) pela função real em detalhe.js;
//   2) apagar este arquivo.
//
// Formato igual ao da seção 6 do contrato (docs/modelo-de-dados.md):
// listas de { tipo, multiplicador }. ATENÇÃO: o mock devolve SEMPRE os valores do
// Gyarados (água/voador), qualquer que seja o pokémon aberto.
import { ErroApi } from '../../servicos/api.js'

const EFETIVIDADE_MOCK = {
  fraquezas: [
    { tipo: 'electric', multiplicador: 4 },
    { tipo: 'rock', multiplicador: 2 },
  ],
  resistencias: [
    { tipo: 'fire', multiplicador: 0.5 },
    { tipo: 'water', multiplicador: 0.5 },
    { tipo: 'fighting', multiplicador: 0.5 },
    { tipo: 'bug', multiplicador: 0.5 },
    { tipo: 'steel', multiplicador: 0.5 },
  ],
  imunidades: [{ tipo: 'ground', multiplicador: 0 }],
}

const ESPERA_EM_MS = 500

// Teste do estado de erro só da seção de fraquezas: pokémons do tipo fantasma
// (ex.: Gengar, #/detalhe/94) falham na PRIMEIRA vez e funcionam no "Tentar de novo".
const jaFalharam = new Set()

export async function buscarEfetividadeMock(tipos) {
  await new Promise((resolver) => setTimeout(resolver, ESPERA_EM_MS))

  const chave = tipos.join('/')
  if (tipos.includes('ghost') && !jaFalharam.has(chave)) {
    jaFalharam.add(chave)
    throw new ErroApi('erro', 'Erro simulado nas fraquezas.')
  }

  return EFETIVIDADE_MOCK
}
