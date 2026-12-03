// Gera o menu inferior a partir da lista única de rotas.
// Só entram no menu as rotas com label preenchido (Início, Favoritos, Sobre).
import estilos from './navbar.module.css'

function navbar(itensMenu) {
  const navbarElement = document.getElementById('navbar')

  function render() {
    // Sem hash (ou só '#') conta como Início
    let hashAtual = window.location.hash
    if (hashAtual === '' || hashAtual === '#') hashAtual = '#/'

    const nav = document.createElement('nav')
    nav.className = estilos.barra
    nav.setAttribute('aria-label', 'Navegação principal')

    const lista = document.createElement('div')
    lista.className = estilos.lista

    for (const item of itensMenu) {
      if (item.label === '') continue

      const link = document.createElement('a')
      link.href = item.url
      link.textContent = item.label

      const ativo = item.url === hashAtual
      link.className = ativo ? `${estilos.item} ${estilos.ativo}` : estilos.item
      if (ativo) link.setAttribute('aria-current', 'page')

      lista.appendChild(link)
    }

    nav.appendChild(lista)
    navbarElement.replaceChildren(nav)
  }

  render()
  // Redesenha o menu quando a rota muda, para atualizar o item ativo
  window.addEventListener('hashchange', render)
}

export { navbar }
