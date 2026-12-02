// Componente compartilhado: o "chip" colorido de um tipo (ex.: Água, Elétrico).
// Usado em Resultados, Detalhe e Favoritos. O visual está em chipTipo.module.css.
import estilos from './chipTipo.module.css'
import { TIPOS_EM_PT } from '../servicos/api.js'

// Multiplicador em texto, com vírgula: 4 -> '4×', 0.5 -> '0,5×'
export function formatarMultiplicador(multiplicador) {
  return String(multiplicador).replace('.', ',') + '×'
}

// Cria o chip de um tipo.
// - tipo: chave em inglês da PokéAPI (ex.: 'water'); o texto sai em PT-BR por TIPOS_EM_PT
// - multiplicador (opcional): quando vem, aparece antes do nome (ex.: '4× Elétrico')
export function criarChipTipo(tipo, multiplicador) {
  const chip = document.createElement('span')
  chip.className = estilos.chip

  // A cor vem do tokens.css (--tipo-water etc.); se o tipo não existir lá, usa um cinza
  chip.style.background = 'var(--tipo-' + tipo + ', var(--cor-texto-suave))'

  const nome = TIPOS_EM_PT[tipo] || tipo
  chip.textContent =
    multiplicador === undefined ? nome : formatarMultiplicador(multiplicador) + ' ' + nome

  // 4× (fraqueza dupla) ganha um anel para chamar atenção
  if (multiplicador >= 4) chip.classList.add(estilos.destaque)

  return chip
}
