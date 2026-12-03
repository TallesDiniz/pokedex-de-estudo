// ============================================================
// favoritos.js — salva e lê os pokémons favoritos no aparelho
// usando o plugin nativo @capacitor/preferences (Frente C — Talles).
// Cards #26 (3.4) e #27 (3.5).
//
// Observação sobre permissão (para a documentação):
// O Preferences usa armazenamento interno privado do aplicativo
// (SharedPreferences no Android e localStorage no navegador),
// então NÃO pede permissão ao usuário.
// Se a gravação falhar (ex.: armazenamento cheio ou bloqueado),
// o erro é tratado sem perder a lista que já estava salva.
// ============================================================

import { Preferences } from '@capacitor/preferences'

// Chave única dos favoritos (não usa prefixo 'cache:', para nunca colidir com o cache.js)
const CHAVE_FAVORITOS = 'favoritos'

// Monta o resumo salvo nos favoritos (só o necessário para exibir offline)
export function resumirPokemon(pokemon) {
  return {
    id: Number(pokemon.id),
    nome: pokemon.nome,
    tipos: Array.isArray(pokemon.tipos) ? [...pokemon.tipos] : [],
    imagem: pokemon.imagem || null,
    total: Number(pokemon.total) || 0,
  }
}

// Lê a lista completa de favoritos do aparelho (assíncrono).
// Se não houver nada salvo ou o conteúdo estiver inválido, devolve [].
export async function listarFavoritos() {
  try {
    const { value } = await Preferences.get({ key: CHAVE_FAVORITOS })
    if (!value) return []

    const lista = JSON.parse(value)
    return Array.isArray(lista) ? lista : []
  } catch {
    return []
  }
}

// Salva a nova lista no Preferences.
// Card #27: se a gravação falhar, a lista antiga continua intacta no aparelho
// e lançamos um erro claro para a tela avisar o usuário.
async function salvarLista(lista) {
  try {
    await Preferences.set({
      key: CHAVE_FAVORITOS,
      value: JSON.stringify(lista),
    })
  } catch {
    throw new Error('Não foi possível salvar os favoritos no aparelho. A lista anterior foi mantida.')
  }
}

// Verifica se um pokémon (pelo id) já está salvo nos favoritos
export async function ehFavorito(id) {
  const lista = await listarFavoritos()
  return lista.some((item) => item.id === Number(id))
}

// Alterna o pokémon nos favoritos (salva se não estava; remove se já estava).
// Devolve true se ficou favoritado, false se foi removido.
export async function alternarFavorito(pokemon) {
  const id = Number(pokemon.id)
  const listaAtual = await listarFavoritos()
  const jaExiste = listaAtual.some((item) => item.id === id)

  const novaLista = jaExiste
    ? listaAtual.filter((item) => item.id !== id)
    : [resumirPokemon(pokemon), ...listaAtual]

  await salvarLista(novaLista)
  return !jaExiste
}

// Remove um favorito pelo id (usado direto na tela Favoritos).
// Devolve a nova lista salva.
export async function removerFavorito(id) {
  const idNumero = Number(id)
  const listaAtual = await listarFavoritos()
  const novaLista = listaAtual.filter((item) => item.id !== idNumero)

  await salvarLista(novaLista)
  return novaLista
}
