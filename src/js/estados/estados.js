// Helper dos estados de tela (regra A3): carregando, erro, vazio e sem internet.
// Toda tela que busca dados usa estas funções, em vez de montar o HTML de cada estado.
// O visual está em css/estados.css.
//
// Todas recebem o "elemento" onde o estado aparece (ex.: o #app inteiro ou só uma seção)
// e trocam o conteúdo dele pelo cartão do estado.

// Cria um elemento com classe e texto. Usa textContent (e não innerHTML)
// para que nenhum texto vire HTML.
function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag)
  elemento.className = classe
  if (texto !== undefined) elemento.textContent = texto
  return elemento
}

// Monta o cartão comum aos quatro estados: título, texto e, se pedido, um botão.
// - papel: 'status' (aviso calmo) ou 'alert' (erro), para leitores de tela
// - botao: { texto, aoClicar } ou null
function criarCartao(classeExtra, papel, titulo, texto, botao) {
  const cartao = criarElemento('div', 'estado ' + classeExtra)
  cartao.setAttribute('role', papel)

  cartao.appendChild(criarElemento('h2', 'estado-titulo', titulo))
  cartao.appendChild(criarElemento('p', 'estado-texto', texto))

  if (botao) {
    const botaoElemento = criarElemento('button', 'estado-botao', botao.texto)
    botaoElemento.type = 'button'
    botaoElemento.addEventListener('click', botao.aoClicar)
    cartao.appendChild(botaoElemento)
  }

  return cartao
}

// Estado CARREGANDO: mostrar antes de começar a buscar.
function mostrarCarregando(elemento, texto = 'Carregando...') {
  elemento.replaceChildren(criarCartao('estado-carregando', 'status', texto, 'Só um instante.', null))
}

// Estado ERRO: a API respondeu mal ou demorou. Tem o botão "Tentar de novo".
function mostrarErro(elemento, aoTentarDeNovo, texto = 'Não foi possível carregar agora.') {
  elemento.replaceChildren(
    criarCartao('estado-erro', 'alert', 'Algo deu errado', texto, {
      texto: 'Tentar de novo',
      aoClicar: aoTentarDeNovo,
    }),
  )
}

// Estado SEM INTERNET: a rede falhou e não havia nada guardado para mostrar.
function mostrarSemInternet(elemento, aoTentarDeNovo) {
  elemento.replaceChildren(
    criarCartao(
      'estado-sem-internet',
      'alert',
      'Sem internet',
      'Verifique sua conexão e tente de novo.',
      { texto: 'Tentar de novo', aoClicar: aoTentarDeNovo },
    ),
  )
}

// Estado VAZIO: a busca deu certo, mas não tem nada para mostrar.
// opcoes (todas opcionais):
// - texto: mensagem explicando o vazio
// - textoBotao e aoClicar: botão de saída (ex.: "Limpar filtros" em Resultados)
function mostrarVazio(elemento, opcoes = {}) {
  const { texto = 'Nenhum resultado por aqui.', textoBotao, aoClicar } = opcoes

  // Só mostra o botão se a tela passou o texto e a ação dele
  const botao = textoBotao && aoClicar ? { texto: textoBotao, aoClicar } : null

  elemento.replaceChildren(criarCartao('estado-vazio', 'status', 'Nada encontrado', texto, botao))
}

// Escolhe o estado certo pelo erro.tipo que o api.js manda (ver docs/modelo-de-dados.md, seção 5):
//   'sem-internet' -> mostrarSemInternet
//   'vazio'        -> mostrarVazio (usa opcoesVazio, se a tela passar)
//   qualquer outro -> mostrarErro
// Assim a tela só precisa de uma linha dentro do catch.
function mostrarEstadoDoErro(elemento, erro, aoTentarDeNovo, opcoesVazio) {
  if (erro.tipo === 'sem-internet') {
    mostrarSemInternet(elemento, aoTentarDeNovo)
  } else if (erro.tipo === 'vazio') {
    mostrarVazio(elemento, opcoesVazio)
  } else {
    mostrarErro(elemento, aoTentarDeNovo)
  }
}

// Transforma o momento em que o dado foi guardado (milissegundos) em "14h32".
function formatarHora(salvoEm) {
  const data = new Date(salvoEm)
  const horas = String(data.getHours()).padStart(2, '0')
  const minutos = String(data.getMinutes()).padStart(2, '0')
  return horas + 'h' + minutos
}

// Faixa "Sem internet · dados de 14h32" (regra A4).
// Quem decide QUANDO mostrar é a tela, com a origem e o salvoEm que vêm do cache.js.
// Uso: app.prepend(criarAvisoOffline(salvoEm))
function criarAvisoOffline(salvoEm) {
  const aviso = criarElemento('div', 'aviso-offline', 'Sem internet · dados de ' + formatarHora(salvoEm))
  aviso.setAttribute('role', 'status')
  return aviso
}

export {
  mostrarCarregando,
  mostrarErro,
  mostrarSemInternet,
  mostrarVazio,
  mostrarEstadoDoErro,
  formatarHora,
  criarAvisoOffline,
}
