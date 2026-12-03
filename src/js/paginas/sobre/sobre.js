// Tela Sobre (#/sobre): segue o layout do Figma (6:172) —
// título "Sobre" apenas no cabeçalho vermelho, card do app com faixa cinza de atualização
// e card limpo da equipe. Não busca dados na API. Card #22 (2.11) — Frente C (Talles).
import estilos from './sobre.module.css'
import { formatarHora } from '../../estados/estados.js'
import { criarIcone } from '../../componentes/icones.js'
import { obterTema, alternarTema } from '../../servicos/tema.js'

function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag)
  elemento.className = classe
  if (texto !== undefined) elemento.textContent = texto
  return elemento
}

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

  // Card Sobre o App (com faixa cinza de última atualização no rodapé, igual ao Figma)
  const cartaoApp = criarElemento('section', estilos.cartao)
  const corpo = criarElemento('div', estilos.corpo)

  const linkApi = criarElemento('a', estilos.link, 'Dados: PokéAPI (pokeapi.co)')
  linkApi.href = 'https://pokeapi.co/'
  linkApi.target = '_blank'
  linkApi.rel = 'noopener noreferrer'

  corpo.append(
    criarElemento('h2', '', 'Pokédex de estudo'),
    criarElemento(
      'p',
      estilos.texto,
      'App de estudo para descobrir tipos efetivos e os 5 melhores pokémons por status geral. Pergunta do app: “Qual pokémon vence esse tipo?”.',
    ),
    linkApi,
  )

  const ultima = obterUltimaAtualizacao()
  const textoAtualizacao = ultima
    ? 'Última atualização: ' + formatarDataHora(ultima)
    : 'Última atualização: nenhuma busca salva ainda'

  cartaoApp.append(corpo, criarElemento('div', estilos.rodape, textoAtualizacao))

  // Card de aparência (tema claro / escuro)
  const cartaoTema = criarElemento('section', estilos.cartaoTema)
  const infoTema = criarElemento('div', estilos.infoTema)
  const statusTema = criarElemento('p', estilos.texto, '')
  infoTema.append(criarElemento('h2', '', 'Aparência'), statusTema)

  const botaoTema = criarElemento('button', estilos.botaoTema)
  botaoTema.type = 'button'

  function atualizarBotaoTema() {
    const escuro = obterTema() === 'escuro'
    statusTema.textContent = escuro ? 'Tema escuro ativado' : 'Tema claro ativado'
    const rotulo = document.createElement('span')
    rotulo.textContent = escuro ? 'Tema claro' : 'Tema escuro'
    botaoTema.replaceChildren(criarIcone(escuro ? 'sol' : 'lua'), rotulo)
  }

  atualizarBotaoTema()
  botaoTema.addEventListener('click', () => {
    alternarTema()
    atualizarBotaoTema()
    // Atualiza também o ícone do cabeçalho
    window.dispatchEvent(new Event('hashchange'))
  })

  cartaoTema.append(infoTema, botaoTema)

  // Card Equipe (mesma estrutura compacta do Figma)
  const cartaoEquipe = criarElemento('section', estilos.cartaoEquipe)
  cartaoEquipe.append(
    criarElemento('p', estilos.rotuloEquipe, 'Equipe · FATEC Mogi das Cruzes · Prof. Rodrigo Faustino'),
    criarElemento('p', estilos.membro, 'Talles Diniz — Base, rotas, favoritos e APK'),
    criarElemento('p', estilos.membro, 'Paulo Gustavo Lisboa — API, conversão, efetividade e cache'),
    criarElemento('p', estilos.membro, 'João Pedro do Carmo — Layout, tokens, estados e telas'),
  )

  tela.append(cartaoApp, cartaoTema, cartaoEquipe)
  app.replaceChildren(tela)
}

export default { url: '#/sobre', label: 'Sobre', pagina: sobre }
