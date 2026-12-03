// Tela Sobre (#/sobre): explica o app, mostra o link da PokéAPI e a hora
// da última atualização dos dados em cache. Não busca dados na API.
// Card #22 (2.11) — Frente C (Talles).
import estilos from './sobre.module.css'
import { formatarHora } from '../../estados/estados.js'

function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag)
  elemento.className = classe
  if (texto !== undefined) elemento.textContent = texto
  return elemento
}

// Percorre as entradas salvas pelo cache.js (prefixo 'cache:') no localStorage
// e devolve o timestamp (salvoEm) mais recente, ou null se ainda não houver cache.
function obterUltimaAtualizacao() {
  let maisRecente = null

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const chave = localStorage.key(i)
      if (!chave || !chave.startsWith('cache:')) continue

      const entrada = JSON.parse(localStorage.getItem(chave))
      if (entrada && typeof entrada.salvoEm === 'number') {
        if (maisRecente === null || entrada.salvoEm > maisRecente) {
          maisRecente = entrada.salvoEm
        }
      }
    }
  } catch {
    return null
  }

  return maisRecente
}

function formatarDataHora(salvoEm) {
  const data = new Date(salvoEm)
  const dia = String(data.getDate()).padStart(2, '0')
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const ano = data.getFullYear()
  return `${dia}/${mes}/${ano} às ${formatarHora(salvoEm)}`
}

async function sobre(app) {
  const tela = criarElemento('div', estilos.tela)
  tela.appendChild(criarElemento('h1', '', 'Sobre'))

  // Cartão principal do app
  const cartaoApp = criarElemento('section', estilos.cartao)
  cartaoApp.append(
    criarElemento('h2', '', 'Pokédex de estudo'),
    criarElemento('p', estilos.pergunta, '“Qual pokémon vence esse tipo?”'),
    criarElemento(
      'p',
      estilos.texto,
      'Busque um pokémon pelo nome para descobrir os tipos efetivos contra ele (com destaque para dano 4×) e os 5 melhores candidatos por status geral.',
    ),
  )

  // Cartão da API e última atualização
  const cartaoDados = criarElemento('section', estilos.cartao)
  const linkApi = criarElemento('a', estilos.link, 'https://pokeapi.co/')
  linkApi.href = 'https://pokeapi.co/'
  linkApi.target = '_blank'
  linkApi.rel = 'noopener noreferrer'

  const linhaApi = criarElemento('p', estilos.texto)
  linhaApi.append('Dados fornecidos pela ', linkApi, ' (API aberta, sem chave).')

  const ultima = obterUltimaAtualizacao()
  const textoAtualizacao = ultima
    ? 'Última atualização dos dados: ' + formatarDataHora(ultima)
    : 'Última atualização dos dados: nenhuma busca salva no aparelho ainda.'

  cartaoDados.append(
    criarElemento('h2', '', 'Dados e atualização'),
    linhaApi,
    criarElemento('p', estilos.destaque, textoAtualizacao),
  )

  // Cartão da equipe
  const cartaoEquipe = criarElemento('section', estilos.cartao)
  const lista = criarElemento('ul', estilos.lista)
  for (const membro of [
    'Talles Diniz — Base, rotas, favoritos e APK',
    'Paulo Gustavo Lisboa — API, conversão, efetividade e cache',
    'João Pedro do Carmo — Layout, tokens, estados e telas de busca',
  ]) {
    lista.appendChild(criarElemento('li', '', membro))
  }
  cartaoEquipe.append(
    criarElemento('h2', '', 'Equipe · FATEC Mogi das Cruzes'),
    criarElemento('p', estilos.texto, 'Programação para Dispositivos Móveis — Prof. Rodrigo dos Santos Faustino'),
    lista,
  )

  tela.append(cartaoApp, cartaoDados, cartaoEquipe)
  app.replaceChildren(tela)
}

export default { url: '#/sobre', label: 'Sobre', pagina: sobre }
