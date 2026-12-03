// Tela Detalhe (#/detalhe/{id}): imagem, tipos, status base, total e
// fraquezas/resistências/imunidades. O id vem do endereço, então F5 funciona.
// O CSS desta tela está em detalhe.module.css.
import estilos from './detalhe.module.css'
import { pokemonComCache, veioDoCacheOffline } from '../../servicos/cache.js'
import { buscarEfetividade } from '../../servicos/efetividade.js'
import { ehFavorito, alternarFavorito } from '../../servicos/favoritos.js'
import { criarIcone } from '../../componentes/icones.js'
import { definirAcaoTopo, criarBotaoFavoritarTopo } from '../../navbar/navbar.js'
import { criarChipTipo, formatarMultiplicador } from '../../componentes/chipTipo.js'
import {
  mostrarCarregando,
  mostrarEstadoDoErro,
  mostrarVazio,
  criarAvisoOffline,
} from '../../estados/estados.js'

// Os seis status, na ordem da tela (campo = nome no nosso modelo)
const STATS = [
  { campo: 'hp', rotulo: 'HP' },
  { campo: 'ataque', rotulo: 'Ataque' },
  { campo: 'defesa', rotulo: 'Defesa' },
  { campo: 'ataqueEspecial', rotulo: 'Atq. Esp.' },
  { campo: 'defesaEspecial', rotulo: 'Def. Esp.' },
  { campo: 'velocidade', rotulo: 'Velocidade' },
]

// Valor que enche a barra por inteiro (poucos pokémons passam de 200)
const STAT_CHEIO = 200

// A partir deste valor a barra fica verde (stat alto)
const STAT_ALTO = 100

// As faixas de fraquezas/resistências/imunidades, na ordem da tela
const FAIXAS = [
  { lista: 'fraquezas', multiplicador: 4, rotulo: 'Fraqueza' },
  { lista: 'fraquezas', multiplicador: 2, rotulo: 'Fraqueza' },
  { lista: 'resistencias', multiplicador: 0.5, rotulo: 'Resistência' },
  { lista: 'resistencias', multiplicador: 0.25, rotulo: 'Resistência' },
  { lista: 'imunidades', multiplicador: 0, rotulo: 'Imunidade' },
]

// Cria um elemento com classe e texto. textContent (e não innerHTML) para
// que nenhum texto vindo de fora vire HTML.
function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag)
  elemento.className = classe
  if (texto !== undefined) elemento.textContent = texto
  return elemento
}

function irParaInicio() {
  window.location.hash = '#/'
}

// Volta para a tela anterior (ex.: Resultados). Se o app foi aberto direto
// nesta tela (F5, link), não há anterior e vai para o Início.
function voltar() {
  if (window.history.length > 1) {
    window.history.back()
  } else {
    irParaInicio()
  }
}

// ---------- Botão Favoritar no canto superior direito do cabeçalho (cards #26 e #27) ----------
function configurarBotaoFavoritarTopo(pokemon, areaAvisoFavorito) {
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

  // Lê do Preferences ao abrir a tela (operação assíncrona)
  ehFavorito(pokemon.id).then((estaSalvo) => {
    mostrarFavorito(estaSalvo)
  })

  botaoFavoritar.addEventListener('click', async () => {
    areaAvisoFavorito.replaceChildren()
    botaoFavoritar.disabled = true
    try {
      const ficouFavorito = await alternarFavorito(pokemon)
      mostrarFavorito(ficouFavorito)
    } catch (erro) {
      // Card #27: falha na gravação avisa na tela sem perder a lista salva
      const aviso = criarElemento('div', estilos.avisoErro, erro.message)
      aviso.setAttribute('role', 'alert')
      areaAvisoFavorito.replaceChildren(aviso)
    } finally {
      botaoFavoritar.disabled = false
    }
  })

  definirAcaoTopo(botaoFavoritar)
}

// ---------- Card principal: imagem, nome, número e tipos ----------
function criarCartaoPrincipal(pokemon) {
  const cartao = criarElemento('section', estilos.cartao + ' ' + estilos.cartaoPrincipal)

  const quadro = criarElemento('div', estilos.quadroImagem)
  if (pokemon.imagem) {
    const imagem = document.createElement('img')
    imagem.src = pokemon.imagem
    imagem.alt = 'Imagem de ' + pokemon.nome
    imagem.className = estilos.imagem
    // Se a imagem não carregar (ex.: sem internet), troca pelo "?"
    imagem.addEventListener('error', () =>
      imagem.replaceWith(criarElemento('span', estilos.semImagem, '?')),
    )
    quadro.appendChild(imagem)
  } else {
    quadro.appendChild(criarElemento('span', estilos.semImagem, '?'))
  }

  const titulo = criarElemento('div', estilos.titulo)
  titulo.append(
    criarElemento('h1', estilos.nome, pokemon.nome),
    criarElemento('span', estilos.numero, '#' + pokemon.id),
  )

  const tipos = criarElemento('div', estilos.chips)
  tipos.append(...pokemon.tipos.map((tipo) => criarChipTipo(tipo)))

  cartao.append(quadro, titulo, tipos)
  return cartao
}

// ---------- Card do status base: barras e total ----------
function criarLinhaDeStat(rotulo, valor) {
  const linha = criarElemento('div', estilos.stat)

  const trilha = criarElemento('div', estilos.trilha)
  const barra = criarElemento('div', estilos.barra)
  if (valor >= STAT_ALTO) barra.classList.add(estilos.barraAlta)
  // A largura é a única coisa calculada em JS: o valor em % da escala (no máximo 100%)
  barra.style.width = Math.min(100, (valor / STAT_CHEIO) * 100) + '%'
  trilha.appendChild(barra)

  linha.append(
    criarElemento('span', estilos.statRotulo, rotulo),
    criarElemento('span', estilos.statValor, String(valor)),
    trilha,
  )
  return linha
}

function criarCartaoStats(pokemon) {
  const cartao = criarElemento('section', estilos.cartao)
  cartao.appendChild(criarElemento('h2', estilos.tituloSecao, 'Status base'))

  const lista = criarElemento('div', estilos.stats)
  lista.append(...STATS.map((stat) => criarLinhaDeStat(stat.rotulo, pokemon.stats[stat.campo])))
  cartao.appendChild(lista)

  const total = criarElemento('div', estilos.total)
  total.append(
    criarElemento('span', estilos.totalRotulo, 'Total'),
    criarElemento('span', estilos.totalValor, String(pokemon.total)),
  )
  cartao.appendChild(total)

  return cartao
}

// ---------- Card das fraquezas, resistências e imunidades ----------
// Esta seção busca os dados por conta própria: se falhar, só ela mostra o erro
// e o resto do pokémon continua na tela.
function criarFaixas(efetividade) {
  const container = criarElemento('div', estilos.faixas)

  for (const faixa of FAIXAS) {
    const itens = efetividade[faixa.lista].filter(
      (item) => item.multiplicador === faixa.multiplicador,
    )
    if (itens.length === 0) continue

    const linha = criarElemento('div', estilos.faixa)
    const chips = criarElemento('div', estilos.chips)
    chips.append(...itens.map((item) => criarChipTipo(item.tipo)))

    linha.append(
      criarElemento(
        'span',
        estilos.faixaRotulo,
        faixa.rotulo + ' ' + formatarMultiplicador(faixa.multiplicador),
      ),
      chips,
    )
    container.appendChild(linha)
  }

  // Nenhuma faixa preenchida (todos os tipos com dano normal)
  if (!container.hasChildNodes()) {
    container.appendChild(
      criarElemento('p', estilos.nota, 'Sem fraquezas, resistências nem imunidades.'),
    )
  }
  return container
}

function criarCartaoEfetividade(pokemon) {
  const cartao = criarElemento('section', estilos.cartao)
  cartao.appendChild(criarElemento('h2', estilos.tituloSecao, 'Fraquezas e resistências'))

  const area = criarElemento('div', estilos.area)
  cartao.appendChild(area)

  async function carregarEfetividade() {
    mostrarCarregando(area, 'Calculando fraquezas...')

    let efetividade
    try {
      efetividade = await buscarEfetividade(pokemon.tipos)
    } catch (erro) {
      mostrarEstadoDoErro(area, erro, carregarEfetividade)
      return
    }

    area.replaceChildren(criarFaixas(efetividade))
  }

  carregarEfetividade()
  return cartao
}

// ---------- Tela completa ----------
function desenharTela(app, pokemon) {
  const tela = criarElemento('div', estilos.tela)
  const areaAvisoFavorito = criarElemento('div', '')
  configurarBotaoFavoritarTopo(pokemon, areaAvisoFavorito)
  tela.append(
    areaAvisoFavorito,
    criarCartaoPrincipal(pokemon),
    criarCartaoStats(pokemon),
    criarCartaoEfetividade(pokemon),
  )
  app.replaceChildren(tela)
}

// Recebe o id do pokémon pela rota: #/detalhe/{id}
async function detalhe(app, parametros) {
  const textoNaoEncontrado = {
    texto: 'Não encontramos esse pokémon.',
    textoBotao: 'Voltar ao início',
    aoClicar: irParaInicio,
  }

  // O id precisa ser um número inteiro positivo (ex.: #/detalhe/abc não é)
  const id = Number(parametros.id)
  if (!Number.isInteger(id) || id < 1) {
    mostrarVazio(app, textoNaoEncontrado)
    return
  }

  async function carregar() {
    mostrarCarregando(app, 'Carregando pokémon...')

    let resultado
    try {
      resultado = await pokemonComCache(id)
    } catch (erro) {
      mostrarEstadoDoErro(app, erro, carregar, textoNaoEncontrado)
      return
    }

    desenharTela(app, resultado.dados)
    if (veioDoCacheOffline(resultado)) {
      app.prepend(criarAvisoOffline(resultado.salvoEm))
    }
  }

  carregar()
}

export default { url: '#/detalhe/:id', label: '', pagina: detalhe }
