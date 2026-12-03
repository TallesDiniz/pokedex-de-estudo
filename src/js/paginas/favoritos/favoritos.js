// Tela Favoritos (#/favoritos): lê os favoritos salvos no Preferences,
// abre o Detalhe ao tocar no card e permite remover direto da lista.
// Cards #26 (3.4) e #27 (3.5) — Frente C (Talles).
import estilos from './favoritos.module.css'
import { listarFavoritos, removerFavorito } from '../../servicos/favoritos.js'
import { criarChipTipo } from '../../componentes/chipTipo.js'
import { mostrarVazio } from '../../estados/estados.js'

function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag)
  elemento.className = classe
  if (texto !== undefined) elemento.textContent = texto
  return elemento
}

function irParaInicio() {
  window.location.hash = '#/'
}

function irParaDetalhe(id) {
  window.location.hash = '#/detalhe/' + encodeURIComponent(String(id))
}

function criarCartaoFavorito(pokemon, aoRemover) {
  const cartao = criarElemento('article', estilos.cartao)
  cartao.tabIndex = 0
  cartao.setAttribute('role', 'link')
  cartao.setAttribute('aria-label', 'Abrir detalhes de ' + pokemon.nome)

  // Tocar no card leva para a tela de Detalhe
  cartao.addEventListener('click', () => irParaDetalhe(pokemon.id))
  cartao.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault()
      irParaDetalhe(pokemon.id)
    }
  })

  // Miniatura
  const miniatura = criarElemento('div', estilos.miniatura)
  if (pokemon.imagem) {
    const img = criarElemento('img', estilos.imagem)
    img.src = pokemon.imagem
    img.alt = pokemon.nome
    img.loading = 'lazy'
    miniatura.appendChild(img)
  } else {
    miniatura.appendChild(criarElemento('span', estilos.placeholder, '?'))
  }

  // Nome, total e chips de tipos
  const info = criarElemento('div', estilos.info)
  const linhaNome = criarElemento('div', estilos.linhaNome)
  linhaNome.append(
    criarElemento('span', estilos.nome, pokemon.nome),
    criarElemento('span', estilos.total, 'Total ' + pokemon.total),
  )

  const chips = criarElemento('div', estilos.chips)
  for (const tipo of pokemon.tipos) {
    chips.appendChild(criarChipTipo(tipo))
  }
  info.append(linhaNome, chips)

  // Botão remover direto (stopPropagation para não abrir o Detalhe)
  const botaoRemover = criarElemento('button', estilos.botaoRemover, 'Remover')
  botaoRemover.type = 'button'
  botaoRemover.setAttribute('aria-label', 'Remover ' + pokemon.nome + ' dos favoritos')
  botaoRemover.addEventListener('click', (evento) => {
    evento.stopPropagation()
    aoRemover(pokemon.id)
  })

  cartao.append(miniatura, info, botaoRemover)
  return cartao
}

async function favoritos(app) {
  const tela = criarElemento('div', estilos.tela)

  const cabecalho = criarElemento('div', estilos.cabecalho)
  cabecalho.append(
    criarElemento('h1', '', 'Favoritos'),
    criarElemento('p', estilos.subtitulo, 'Salvos no aparelho para consulta rápida, mesmo sem internet.'),
  )

  const areaErro = criarElemento('div', '')
  const areaLista = criarElemento('div', '')
  tela.append(cabecalho, areaErro, areaLista)
  app.replaceChildren(tela)

  function mostrarErroGravacao(mensagem) {
    const aviso = criarElemento('div', estilos.avisoErro, mensagem)
    aviso.setAttribute('role', 'alert')
    areaErro.replaceChildren(aviso)
  }

  function desenharLista(lista) {
    if (lista.length === 0) {
      mostrarVazio(areaLista, {
        texto: 'Nenhum favorito ainda. Abra um pokémon e toque em Favoritar.',
        textoBotao: 'Buscar pokémon',
        aoClicar: irParaInicio,
      })
      return
    }

    const container = criarElemento('div', estilos.lista)
    for (const pokemon of lista) {
      container.appendChild(
        criarCartaoFavorito(pokemon, async (id) => {
          areaErro.replaceChildren()
          try {
            const novaLista = await removerFavorito(id)
            desenharLista(novaLista)
          } catch (erro) {
            // Card #27: avisa na tela sem perder a lista que estava salva
            mostrarErroGravacao(erro.message)
          }
        }),
      )
    }
    areaLista.replaceChildren(container)
  }

  // Lê os favoritos do Preferences ao abrir a tela
  const listaInicial = await listarFavoritos()
  desenharLista(listaInicial)
}

export default { url: '#/favoritos', label: 'Favoritos', pagina: favoritos }
