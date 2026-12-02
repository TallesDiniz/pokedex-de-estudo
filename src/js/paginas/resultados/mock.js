// DADOS MOCKADOS da tela Resultados (provisório!).
// Servem só para montar e testar o visual enquanto a frente A não entrega
// efetividade.js, cache.js e a busca de candidatos. Quando isso chegar:
//   1) trocar buscarResultadoMock(...) por as funções reais em resultados.js;
//   2) apagar este arquivo.
//
// O formato abaixo é uma PROPOSTA a confirmar com o Paulo (frente A):
// - alvo: igual ao Pokémon do contrato (docs/modelo-de-dados.md, seção 1)
// - efetividade.contra: igual à seção 6 (18 tipos, do maior multiplicador para o menor)
// - candidatos: lista inteira, já ordenada por total, SEM filtros (a tela filtra).
//   Cada item junta o Pokémon (id, nome, tipos, imagem, total, variacao)
//   com a Espécie (lendario, mitico, geracao).
import { ErroApi } from '../../servicos/api.js'

// Valores aproximados, só para testar a tela
const arte = (id) =>
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/' +
  id +
  '.png'

function candidato(id, nome, tipos, total, geracao, extras = {}) {
  return {
    id,
    nome,
    tipos,
    imagem: arte(id),
    total,
    variacao: false,
    lendario: false,
    mitico: false,
    geracao,
    ...extras,
  }
}

const candidatos = [
  candidato(644, 'zekrom', ['dragon', 'electric'], 680, 5, { lendario: true }),
  candidato(1008, 'miraidon', ['electric', 'dragon'], 670, 9, { lendario: true }),
  candidato(10049, 'tyranitar-mega', ['rock', 'dark'], 700, 2, { variacao: true }),
  candidato(248, 'tyranitar', ['rock', 'dark'], 600, 2),
  candidato(807, 'zeraora', ['electric'], 600, 7, { mitico: true }),
  candidato(243, 'raikou', ['electric'], 580, 2, { lendario: true }),
  candidato(145, 'zapdos', ['electric', 'flying'], 580, 1, { lendario: true }),
  candidato(639, 'terrakion', ['rock', 'fighting'], 580, 5, { lendario: true }),
  candidato(894, 'regieleki', ['electric'], 580, 8, { lendario: true }),
  candidato(567, 'archeops', ['rock', 'flying'], 567, 5),
  candidato(466, 'electivire', ['electric'], 540, 4),
  candidato(464, 'rhyperior', ['ground', 'rock'], 535, 4),
  candidato(462, 'magnezone', ['electric', 'steel'], 535, 4),
  candidato(306, 'aggron', ['steel', 'rock'], 530, 3),
  candidato(405, 'luxray', ['electric'], 523, 4),
  candidato(10110, 'golem-alola', ['rock', 'electric'], 495, 1, { variacao: true }),
]
// Garante a ordem que o contrato promete: maior total primeiro
candidatos.sort((a, b) => b.total - a.total)

const RESULTADO_MOCK = {
  alvo: {
    id: 130,
    nome: 'gyarados',
    tipos: ['water', 'flying'],
    imagem: arte(130),
    stats: { hp: 95, ataque: 125, defesa: 79, ataqueEspecial: 60, defesaEspecial: 100, velocidade: 81 },
    total: 540,
    variacao: false,
    idEspecie: 130,
  },
  efetividade: {
    contra: [
      { tipo: 'electric', multiplicador: 4 },
      { tipo: 'rock', multiplicador: 2 },
      { tipo: 'normal', multiplicador: 1 },
      { tipo: 'grass', multiplicador: 1 },
      { tipo: 'ice', multiplicador: 1 },
      { tipo: 'poison', multiplicador: 1 },
      { tipo: 'flying', multiplicador: 1 },
      { tipo: 'psychic', multiplicador: 1 },
      { tipo: 'ghost', multiplicador: 1 },
      { tipo: 'dragon', multiplicador: 1 },
      { tipo: 'dark', multiplicador: 1 },
      { tipo: 'fairy', multiplicador: 1 },
      { tipo: 'fire', multiplicador: 0.5 },
      { tipo: 'water', multiplicador: 0.5 },
      { tipo: 'steel', multiplicador: 0.5 },
      { tipo: 'fighting', multiplicador: 0.5 },
      { tipo: 'bug', multiplicador: 0.5 },
      { tipo: 'ground', multiplicador: 0 },
    ],
  },
  candidatos,
}

const ESPERA_EM_MS = 600

// Imita a busca real: demora um pouco (para ver o "carregando") e devolve sempre o Gyarados.
// Gatilhos de teste dos estados, digitando o endereço na barra do navegador:
//   #/resultados/pokemon/erro          -> estado de erro
//   #/resultados/pokemon/sem-internet  -> estado sem internet
//   #/resultados/pokemon/inexistente   -> estado vazio (pokémon não encontrado)
export async function buscarResultadoMock(nome) {
  await new Promise((resolver) => setTimeout(resolver, ESPERA_EM_MS))

  if (nome === 'erro') throw new ErroApi('erro', 'Erro simulado.')
  if (nome === 'sem-internet') throw new ErroApi('sem-internet', 'Sem internet simulada.')
  if (nome === 'inexistente') throw new ErroApi('vazio', 'Pokémon inexistente simulado.')

  return RESULTADO_MOCK
}
