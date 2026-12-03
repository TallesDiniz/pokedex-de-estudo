// Tela Resultados (#/resultados/pokemon/{nome}): o pokémon buscado, os tipos efetivos
// contra ele e os 5 melhores por status geral, com filtros.
// O CSS desta tela está em resultados.module.css.
import estilos from './resultados.module.css'
import { buscarResultado } from '../../servicos/resultado.js'
import { veioDoCacheOffline } from '../../servicos/cache.js'
import { ehFavorito, alternarFavorito } from '../../servicos/favoritos.js'
import { criarIcone } from '../../componentes/icones.js'
import { definirAcaoTopo, criarBotaoFavoritarTopo } from '../../navbar/navbar.js'
import { criarChipTipo } from '../../componentes/chipTipo.js'
import {
  mostrarCarregando,
  mostrarEstadoDoErro,
  mostrarVazio,
  criarAvisoOffline,
} from '../../estados/estados.js'

// Quantos pokémons aparecem na lista
const TOTAL_NA_LISTA = 5

// Gerações do select (1 a 9)
const GERACOES = [1, 2, 3, 4, 5, 6, 7, 8, 9]

// Botões de filtro: 'campo' é o nome da opção dentro do objeto de filtros
const OPCOES_DE_FILTRO = [
  { campo: 'semLendarios', texto: 'Sem lendários' },
  { campo: 'semMiticos', texto: 'Sem míticos' },
  { campo: 'semVariacoes', texto: 'Sem variações' },
]

// Cria um elemento com classe e texto. textContent (e não innerHTML) para
// que nenhum texto vindo de fora vire HTML.
function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag)
  elemento.className = classe
  if (texto !== undefined) elemento.textContent = texto
  return elemento
}

// Quando o pokémon não tem imagem (ou ela falha, ex.: sem internet), aparece um "?"
function criarSemImagem() {
  return criarElemento('span', estilos.semImagem, '?')
}

function criarImagem(url, classe) {
  if (!url) return criarSemImagem()

  const imagem = document.createElement('img')
  imagem.src = url
  imagem.alt = '' // decorativa: o nome do pokémon já está escrito ao lado
  imagem.loading = 'lazy'
  imagem.className = classe
  // Se a imagem não carregar, troca pelo "?"
  imagem.addEventListener('error', () => imagem.replaceWith(criarSemImagem()))
  return imagem
}

// Linha de chips (quebra de linha quando não cabe)
function criarLinhaDeChips(chips, classeExtra = '') {
  const linha = criarElemento('div', estilos.chips + ' ' + classeExtra)
  linha.append(...chips)
  return linha
}

// ---------- Card do pokémon buscado ----------
function criarCartaoAlvo(alvo) {
  const cartao = criarElemento('section', estilos.cartao + ' ' + estilos.cartaoAlvo)

  const titulo = criarElemento('div', estilos.alvoTitulo)
  titulo.append(
    criarElemento('h1', estilos.alvoNome, alvo.nome),
    criarElemento('span', estilos.alvoNumero, '#' + alvo.id),
  )

  const texto = criarElemento('div', estilos.alvoTexto)
  texto.append(titulo, criarLinhaDeChips(alvo.tipos.map((tipo) => criarChipTipo(tipo))))

  cartao.append(criarImagem(alvo.imagem, estilos.imagemAlvo), texto)
  return cartao
}

// ---------- Card dos tipos efetivos (2× ou mais) ----------
function criarCartaoEfetivos(alvo, efetividade) {
  const cartao = criarElemento('section', estilos.cartao + ' ' + estilos.cartaoEfetivos)

  const titulo = criarElemento('h2', estilos.tituloCentral)
  titulo.append('Tipos efetivos contra ', criarElemento('span', estilos.nomeProprio, alvo.nome))
  cartao.appendChild(titulo)

  // Efetivos = multiplicador 2 ou mais (a lista já vem do maior para o menor)
  const efetivos = efetividade.contra.filter((item) => item.multiplicador >= 2)

  if (efetivos.length === 0) {
    cartao.appendChild(criarElemento('p', estilos.nota, 'Nenhum tipo é super efetivo contra ele.'))
  } else {
    cartao.appendChild(
      criarLinhaDeChips(
        efetivos.map((item) => criarChipTipo(item.tipo, item.multiplicador)),
        estilos.chipsCentro,
      ),
    )
  }
  return cartao
}

// ---------- Card dos filtros ----------
// 'filtros' é o objeto que guarda as escolhas; aoMudar() redesenha a lista.
// Devolve o card e a função limpar() (usada pelo botão "Limpar filtros").
function criarFiltros(filtros, aoMudar) {
  const cartao = criarElemento('section', estilos.cartao)
  cartao.appendChild(criarElemento('h2', estilos.filtrosRotulo, 'Filtros'))

  const linha = criarElemento('div', estilos.filtros)
  const botoes = []

  for (const opcao of OPCOES_DE_FILTRO) {
    const botao = criarElemento('button', estilos.filtro, opcao.texto)
    botao.type = 'button'
    // aria-pressed diz se o filtro está ligado (o CSS usa isso para pintar o botão)
    botao.setAttribute('aria-pressed', 'false')
    botao.addEventListener('click', () => {
      filtros[opcao.campo] = !filtros[opcao.campo]
      botao.setAttribute('aria-pressed', String(filtros[opcao.campo]))
      aoMudar()
    })
    botoes.push({ botao, campo: opcao.campo })
    linha.appendChild(botao)
  }

  // Select de uma única geração (aplicada à geração do candidato)
  const select = criarElemento('select', estilos.geracao)
  select.setAttribute('aria-label', 'Geração do pokémon')
  select.add(new Option('Todas as gerações', '0'))
  for (const numero of GERACOES) {
    select.add(new Option('Geração ' + numero, String(numero)))
  }
  select.addEventListener('change', () => {
    filtros.geracao = Number(select.value)
    aoMudar()
  })
  linha.appendChild(select)

  cartao.appendChild(linha)

  function limpar() {
    filtros.semLendarios = false
    filtros.semMiticos = false
    filtros.semVariacoes = false
    filtros.geracao = 0
    for (const item of botoes) item.botao.setAttribute('aria-pressed', 'false')
    select.value = '0'
    aoMudar()
  }

  return { elemento: cartao, limpar }
}

// Aplica os filtros na lista inteira e devolve só os melhores.
// Sem nenhum filtro ligado, entram todos (regra decidida pelo grupo).
function aplicarFiltros(candidatos, filtros) {
  return candidatos
    .filter((pokemon) => !(filtros.semLendarios && pokemon.lendario))
    .filter((pokemon) => !(filtros.semMiticos && pokemon.mitico))
    .filter((pokemon) => !(filtros.semVariacoes && pokemon.variacao))
    .filter((pokemon) => filtros.geracao === 0 || pokemon.geracao === filtros.geracao)
    .slice(0, TOTAL_NA_LISTA)
}

// ---------- Lista dos melhores ----------
// Cada card é um link para o Detalhe (#/detalhe/{id})
function criarCartaoPokemon(pokemon) {
  const link = criarElemento('a', estilos.cartaoPokemon)
  link.href = '#/detalhe/' + pokemon.id

  const texto = criarElemento('div', estilos.pokemonTexto)
  texto.append(
    criarElemento('h3', estilos.pokemonNome, pokemon.nome),
    criarLinhaDeChips(pokemon.tipos.map((tipo) => criarChipTipo(tipo))),
  )

  link.append(
    criarImagem(pokemon.imagem, estilos.imagemPokemon),
    texto,
    criarElemento('span', estilos.total, 'Total ' + pokemon.total),
    criarElemento('span', estilos.seta, '›'),
  )

  const item = document.createElement('li')
  item.appendChild(link)
  return item
}

function criarLista(pokemons) {
  const lista = criarElemento('ul', estilos.lista)
  lista.append(...pokemons.map(criarCartaoPokemon))
  return lista
}

// ---------- Botão Favoritar no canto superior direito do cabeçalho ----------
function configurarBotaoFavoritarTopo(alvo, areaAvisoFavorito) {
  const botaoFavoritar = criarBotaoFavoritarTopo()

  function mostrarFavorito(favoritado) {
    botaoFavoritar.setAttribute('aria-pressed', String(favoritado))
    const texto = document.createElement('span')
    texto.textContent = favoritado ? 'Favoritado' : 'Favoritar'
    botaoFavoritar.replaceChildren(
      criarIcone(favoritado ? 'coracaoCheio' : 'coracao'),
      texto,
    )
  }

  mostrarFavorito(false)
  ehFavorito(alvo.id).then((estaSalvo) => {
    mostrarFavorito(estaSalvo)
  })

  botaoFavoritar.addEventListener('click', async () => {
    areaAvisoFavorito.replaceChildren()
    botaoFavoritar.disabled = true
    try {
      const ficouFavorito = await alternarFavorito(alvo)
      mostrarFavorito(ficouFavorito)
    } catch (erro) {
      const aviso = criarElemento('div', estilos.avisoErro, erro.message)
      aviso.setAttribute('role', 'alert')
      areaAvisoFavorito.replaceChildren(aviso)
    } finally {
      botaoFavoritar.disabled = false
    }
  })

  definirAcaoTopo(botaoFavoritar)
}

// ---------- Tela completa ----------
function desenharTela(app, dados) {
  const { alvo, efetividade, candidatos } = dados

  // Escolhas atuais dos filtros (0 em geracao = todas)
  const filtros = { semLendarios: false, semMiticos: false, semVariacoes: false, geracao: 0 }

  const tela = criarElemento('div', estilos.tela)
  const areaAvisoFavorito = criarElemento('div', '')
  const areaLista = criarElemento('div', estilos.areaLista)
  const filtrosTela = criarFiltros(filtros, atualizarLista)

  // Redesenha só a lista (a tela inteira não precisa ser refeita)
  function atualizarLista() {
    const melhores = aplicarFiltros(candidatos, filtros)

    // Nenhum passou pelos filtros: estado vazio com saída
    if (melhores.length === 0) {
      mostrarVazio(areaLista, {
        texto: 'Nenhum pokémon passa por esses filtros.',
        textoBotao: 'Limpar filtros',
        aoClicar: filtrosTela.limpar,
      })
      return
    }

    areaLista.replaceChildren(criarLista(melhores))

    // Menos de 5: mostra o que houver e avisa
    if (melhores.length < TOTAL_NA_LISTA) {
      const aviso =
        melhores.length === 1
          ? 'Só 1 pokémon passa por esses filtros.'
          : 'Só ' + melhores.length + ' pokémons passam por esses filtros.'
      areaLista.appendChild(criarElemento('p', estilos.nota, aviso))
    }
  }

  configurarBotaoFavoritarTopo(alvo, areaAvisoFavorito)

  tela.append(
    areaAvisoFavorito,
    criarCartaoAlvo(alvo),
    criarCartaoEfetivos(alvo, efetividade),
    filtrosTela.elemento,
    criarElemento('h2', estilos.tituloLista, TOTAL_NA_LISTA + ' melhores por status geral'),
    areaLista,
  )

  app.replaceChildren(tela)
  atualizarLista()
}

// Recebe o nome do pokémon pela rota: #/resultados/pokemon/{nome}
async function resultados(app, parametros) {
  async function carregar() {
    mostrarCarregando(app, 'Buscando resultados...')

    let resultado
    try {
      resultado = await buscarResultado(parametros.nome)
    } catch (erro) {
      mostrarEstadoDoErro(app, erro, carregar, {
        texto: 'Não encontramos esse pokémon.',
        textoBotao: 'Voltar ao início',
        aoClicar: () => {
          window.location.hash = '#/'
        },
      })
      return
    }

    desenharTela(app, resultado.dados)
    if (veioDoCacheOffline(resultado)) {
      app.prepend(criarAvisoOffline(resultado.salvoEm))
    }
  }

  carregar()
}

export default { url: '#/resultados/pokemon/:nome', label: '', pagina: resultados }
