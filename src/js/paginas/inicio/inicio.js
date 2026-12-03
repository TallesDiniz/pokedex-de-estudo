// Tela Início (#/): pergunta do app, campo de busca com autocomplete e exemplos rápidos.
// O CSS desta tela está em inicio.module.css (CSS Module: as classes só valem aqui).
import estilos from './inicio.module.css'
import { normalizarNome } from '../../servicos/api.js'
import { nomesComCache, veioDoCacheOffline } from '../../servicos/cache.js'
import { criarIcone } from '../../componentes/icones.js'
import {
  mostrarCarregando,
  mostrarEstadoDoErro,
  mostrarVazio,
  criarAvisoOffline,
} from '../../estados/estados.js'

// Quantas sugestões aparecem no máximo embaixo do campo
const MAX_SUGESTOES = 6

// Pokémons dos botões de exemplo (a tela de Resultados cuida do resto)
const EXEMPLOS = ['charizard', 'gyarados', 'garchomp']

// Vai para a tela de Resultados. O nome já deve estar normalizado.
function irParaResultados(nome) {
  window.location.hash = '#/resultados/pokemon/' + encodeURIComponent(nome)
}

// Escolhe as sugestões para o texto digitado: primeiro os nomes que COMEÇAM com
// o texto, depois os que apenas CONTÊM o texto. Ex.: 'gyara' -> gyarados, gyarados-mega...
function filtrarSugestoes(nomes, texto) {
  const comecam = nomes.filter((pokemon) => pokemon.nome.startsWith(texto))
  const contem = nomes.filter(
    (pokemon) => !pokemon.nome.startsWith(texto) && pokemon.nome.includes(texto),
  )
  return [...comecam, ...contem].slice(0, MAX_SUGESTOES)
}

// Desenha a lista de sugestões. Os nomes entram por textContent (nunca innerHTML).
function desenharSugestoes(lista, sugestoes, aoEscolher) {
  lista.replaceChildren()

  for (const pokemon of sugestoes) {
    const item = document.createElement('li')

    const botao = document.createElement('button')
    botao.type = 'button'
    botao.className = estilos.sugestao

    const nome = document.createElement('span')
    nome.className = estilos.sugestaoNome
    nome.textContent = pokemon.nome

    const numero = document.createElement('span')
    numero.className = estilos.sugestaoNumero
    numero.textContent = '#' + pokemon.id

    botao.append(nome, numero)
    botao.addEventListener('click', () => aoEscolher(pokemon.nome))
    item.appendChild(botao)
    lista.appendChild(item)
  }

  // Sem sugestões, a lista some
  lista.hidden = sugestoes.length === 0
}

// Desenha o formulário de busca e os exemplos. Só roda depois que a lista de nomes chegou.
function desenharBusca(area, nomes) {
  area.innerHTML = `
    <div class="${estilos.blocos}">
      <form class="${estilos.cartao}" autocomplete="off" novalidate>
        <label class="${estilos.campo}">
          <span class="icone-lupa" aria-hidden="true"></span>
          <input
            type="text"
            placeholder="Nome do pokémon"
            aria-label="Nome do pokémon"
            autocomplete="off"
            autocapitalize="none"
            spellcheck="false"
          />
        </label>
        <ul class="${estilos.sugestoes}" hidden></ul>
        <p class="${estilos.aviso}" role="alert" hidden></p>
        <button type="submit" class="${estilos.botao}">Buscar</button>
      </form>

      <div class="${estilos.cartao}">
        <div class="${estilos.exemplos}">
          <span class="${estilos.exemplosRotulo}">Exemplos:</span>
          ${EXEMPLOS.map(
            (nome) =>
              `<button type="button" class="${estilos.chip}" data-nome="${nome}">${nome}</button>`,
          ).join('')}
        </div>
      </div>
    </div>
  `

  const formulario = area.querySelector('form')
  const espacoLupa = area.querySelector('.icone-lupa')
  if (espacoLupa) espacoLupa.replaceWith(criarIcone('lupa'))
  const campo = area.querySelector('input')
  const lista = area.querySelector('ul')
  const aviso = area.querySelector('p[role="alert"]')

  function mostrarAviso(texto) {
    aviso.textContent = texto
    aviso.hidden = false
  }

  // Usuário tocou numa sugestão: o nome vai para o campo e a lista fecha
  function escolher(nome) {
    campo.value = nome
    lista.hidden = true
    lista.replaceChildren()
    campo.focus()
  }

  // A cada letra digitada, atualiza as sugestões
  campo.addEventListener('input', () => {
    aviso.hidden = true
    const texto = normalizarNome(campo.value)
    const sugestoes = texto === '' ? [] : filtrarSugestoes(nomes, texto)
    desenharSugestoes(lista, sugestoes, escolher)
  })

  // Buscar (botão ou Enter): só segue se o nome existir na lista
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault()
    const nome = normalizarNome(campo.value)

    if (nome === '') {
      mostrarAviso('Digite o nome de um pokémon.')
      return
    }

    if (!nomes.some((pokemon) => pokemon.nome === nome)) {
      mostrarAviso('Não encontramos "' + campo.value.trim() + '". Escolha um nome das sugestões.')
      return
    }

    irParaResultados(nome)
  })

  // Exemplos: um toque já abre os resultados
  for (const botao of area.querySelectorAll('[data-nome]')) {
    botao.addEventListener('click', () => irParaResultados(botao.dataset.nome))
  }
}

async function inicio(app) {
  app.innerHTML = `
    <section class="${estilos.tela}">
      <div class="${estilos.cabecalho}">
        <h1 class="${estilos.titulo}">Qual pokémon vence esse tipo?</h1>
        <p class="${estilos.subtitulo}">
          Digite o nome de um pokémon para descobrir os tipos efetivos e os 5 melhores contra ele.
        </p>
      </div>
      <div id="area-busca"></div>
    </section>
  `
  const area = app.querySelector('#area-busca')

  // Busca a lista de nomes (autocomplete) usando cache de 24 h.
  // Se vier do cache sem internet, mostra o aviso "Sem internet · dados de HHhMM".
  async function carregar() {
    mostrarCarregando(area, 'Carregando pokémons...')

    let resultado
    try {
      resultado = await nomesComCache()
    } catch (erro) {
      mostrarEstadoDoErro(area, erro, carregar, {
        texto: 'A PokéAPI não devolveu nenhum pokémon.',
        textoBotao: 'Tentar de novo',
        aoClicar: carregar,
      })
      return
    }

    const nomes = resultado.dados

    // Deu certo, mas a lista veio vazia: estado vazio
    if (nomes.length === 0) {
      mostrarVazio(area, {
        texto: 'A PokéAPI não devolveu nenhum pokémon.',
        textoBotao: 'Tentar de novo',
        aoClicar: carregar,
      })
      return
    }

    desenharBusca(area, nomes)
    if (veioDoCacheOffline(resultado)) {
      area.prepend(criarAvisoOffline(resultado.salvoEm))
    }
  }

  carregar()
}

export default { url: '#/', label: 'Início', pagina: inicio }
