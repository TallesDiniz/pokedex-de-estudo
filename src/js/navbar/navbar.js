// Gera o cabeçalho superior vermelho Pokédex e o menu inferior com ícones
// a partir da lista única de rotas (Início, Favoritos, Sobre).
import estilos from './navbar.module.css'
import { criarIcone } from '../componentes/icones.js'
import { obterTema, alternarTema } from '../servicos/tema.js'

const ICONE_DA_ROTA = {
  '#/': 'inicio',
  '#/favoritos': 'favoritos',
  '#/sobre': 'sobre',
}

// Configuração do cabeçalho vermelho para cada rota, seguindo o Figma:
// - Início: centralizado com Pokébola + "Pokédex de estudo"
// - Resultados / Detalhe: "←" + título à esquerda e slot de ação (Favoritar) à direita
// - Favoritos / Sobre: título centralizado (sem duplicar <h1> na tela)
function dadosDoTopo(hashAtual) {
  if (hashAtual.startsWith('#/resultados/')) {
    return { titulo: 'Resultados', comVoltar: true, icone: null, centralizado: false }
  }
  if (hashAtual.startsWith('#/detalhe/')) {
    return { titulo: 'Detalhe', comVoltar: true, icone: null, centralizado: false }
  }
  if (hashAtual === '#/favoritos') {
    return { titulo: 'Favoritos', comVoltar: false, icone: null, centralizado: true }
  }
  if (hashAtual === '#/sobre') {
    return { titulo: 'Sobre', comVoltar: false, icone: null, centralizado: true }
  }
  return { titulo: 'Pokédex de estudo', comVoltar: false, icone: 'pokebola', centralizado: true }
}

function voltarTela() {
  if (window.history.length > 1) {
    window.history.back()
  } else {
    window.location.hash = '#/'
  }
}

// Permite que Detalhe e Resultados coloquem o botão Favoritar no canto superior direito do cabeçalho
export function definirAcaoTopo(elemento) {
  const slot = document.getElementById('acao-topo')
  if (!slot) return
  if (elemento) {
    slot.replaceChildren(elemento)
  } else {
    slot.replaceChildren()
  }
}

// Cria o botão pílula Favoritar/Favoritado com o visual exato do cabeçalho no Figma
export function criarBotaoFavoritarTopo() {
  const botao = document.createElement('button')
  botao.type = 'button'
  botao.className = estilos.botaoTopoFavoritar
  return botao
}

function navbar(itensMenu) {
  const navbarElement = document.getElementById('navbar')

  function render() {
    let hashAtual = window.location.hash
    if (hashAtual === '' || hashAtual === '#') hashAtual = '#/'

    const infoTopo = dadosDoTopo(hashAtual)
    const topo = document.createElement('div')
    topo.className = estilos.topo

    const topoConteudo = document.createElement('div')
    topoConteudo.className = infoTopo.centralizado
      ? `${estilos.topoConteudo} ${estilos.topoCentralizado}`
      : estilos.topoConteudo

    const esquerda = document.createElement('div')
    esquerda.className = estilos.topoEsquerda

    if (infoTopo.comVoltar) {
      const botaoVoltar = document.createElement('button')
      botaoVoltar.type = 'button'
      botaoVoltar.className = estilos.botaoVoltar
      botaoVoltar.setAttribute('aria-label', 'Voltar')
      botaoVoltar.appendChild(criarIcone('voltar'))
      botaoVoltar.addEventListener('click', voltarTela)
      esquerda.appendChild(botaoVoltar)
    } else if (infoTopo.icone) {
      esquerda.appendChild(criarIcone(infoTopo.icone))
    }

    const titulo = document.createElement('span')
    titulo.className = estilos.topoTitulo
    titulo.textContent = infoTopo.titulo
    esquerda.appendChild(titulo)
    topoConteudo.appendChild(esquerda)

    // Slot no canto superior direito (usado por Detalhe e Resultados)
    // Nas telas centralizadas (Início, Favoritos, Sobre), mostra o botão sol/lua do tema
    if (!infoTopo.centralizado) {
      const slotAcao = document.createElement('div')
      slotAcao.id = 'acao-topo'
      slotAcao.className = estilos.topoAcao
      topoConteudo.appendChild(slotAcao)
    } else {
      const botaoTema = document.createElement('button')
      botaoTema.type = 'button'
      botaoTema.className = `${estilos.botaoTema} ${estilos.botaoTemaDireita}`

      function atualizarIconeTema() {
        const escuro = obterTema() === 'escuro'
        botaoTema.setAttribute('aria-label', escuro ? 'Mudar para tema claro' : 'Mudar para tema escuro')
        botaoTema.title = escuro ? 'Tema claro' : 'Tema escuro'
        botaoTema.replaceChildren(criarIcone(escuro ? 'sol' : 'lua'))
      }

      atualizarIconeTema()
      botaoTema.addEventListener('click', () => {
        alternarTema()
        atualizarIconeTema()
      })
      topoConteudo.appendChild(botaoTema)
    }

    topo.appendChild(topoConteudo)

    // Barra de navegação inferior fixa com ícones + rótulo
    const nav = document.createElement('nav')
    nav.className = estilos.barra
    nav.setAttribute('aria-label', 'Navegação principal')

    const lista = document.createElement('div')
    lista.className = estilos.lista

    for (const item of itensMenu) {
      if (item.label === '') continue

      const link = document.createElement('a')
      link.href = item.url

      const nomeIcone = ICONE_DA_ROTA[item.url]
      if (nomeIcone) {
        link.appendChild(criarIcone(nomeIcone))
      }

      const rotulo = document.createElement('span')
      rotulo.textContent = item.label
      link.appendChild(rotulo)

      const ativo = item.url === hashAtual
      link.className = ativo ? `${estilos.item} ${estilos.ativo}` : estilos.item
      if (ativo) link.setAttribute('aria-current', 'page')

      lista.appendChild(link)
    }

    nav.appendChild(lista)
    navbarElement.replaceChildren(topo, nav)
  }

  render()
  window.addEventListener('hashchange', render)
}

export { navbar }
