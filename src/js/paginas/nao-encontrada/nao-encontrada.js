// Tela 404: aparece quando o hash não combina com nenhuma rota.
import estilos from './nao-encontrada.module.css'

async function naoEncontrada(app) {
  const cartao = document.createElement('section')
  cartao.className = estilos.cartao

  const codigo = document.createElement('p')
  codigo.className = estilos.codigo
  codigo.textContent = '404'

  const titulo = document.createElement('h1')
  titulo.textContent = 'Página não encontrada'

  const texto = document.createElement('p')
  texto.className = estilos.texto
  texto.textContent = 'Esse endereço não existe no app.'

  const link = document.createElement('a')
  link.href = '#/'
  link.className = estilos.botao
  link.textContent = 'Voltar para o início'

  cartao.append(codigo, titulo, texto, link)
  app.replaceChildren(cartao)
}

export default { url: '', label: '', pagina: naoEncontrada }
