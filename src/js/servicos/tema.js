// tema.js — alterna entre tema claro e tema escuro usando data-tema no <html>.
// Salva a escolha no localStorage (chave 'tema', sem colidir com 'cache:' ou 'favoritos').

const CHAVE_TEMA = 'tema'

function lerTemaSalvo() {
  try {
    return localStorage.getItem(CHAVE_TEMA) === 'escuro' ? 'escuro' : 'claro'
  } catch {
    return 'claro'
  }
}

function aplicarTema(tema) {
  if (tema === 'escuro') {
    document.documentElement.dataset.tema = 'escuro'
  } else {
    delete document.documentElement.dataset.tema
  }
}

// Aplica o tema salvo assim que o app abre
export function iniciarTema() {
  const tema = lerTemaSalvo()
  aplicarTema(tema)
  return tema
}

export function obterTema() {
  return document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro'
}

// Troca entre claro e escuro, salva e devolve o novo tema
export function alternarTema() {
  const proximo = obterTema() === 'escuro' ? 'claro' : 'escuro'
  aplicarTema(proximo)
  try {
    localStorage.setItem(CHAVE_TEMA, proximo)
  } catch {
    // Se o armazenamento estiver bloqueado, o tema ainda vale nesta sessão
  }
  return proximo
}
