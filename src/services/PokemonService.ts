import axios from 'axios'
import type { Pokemon, PokemonListItem, PokemonListResponse } from '@/types/pokemon'

const API_URL = 'https://pokeapi.co/api/v2'
let pokemonIndexPromise: Promise<PokemonListItem[]> | null = null

const formatPokemonListItem = (entry: { name: string; url: string }): PokemonListItem => {
  const matches = entry.url.match(/\/pokemon\/(\d+)\/?$/)

  return {
    ...entry,
    id: matches ? Number(matches[1]) : 0,
  }
}

const pokemonCache = new Map<string | number, Promise<Pokemon>>()

export default {
  async getPokemonList(limit = 10, offset = 0): Promise<PokemonListResponse> {
    const response = await axios.get(`${API_URL}/pokemon`, {
      params: { limit, offset },
    })
    return {
      ...response.data,
      results: response.data.results.map(formatPokemonListItem),
    }
  },

  async getPokemon(idOrName: string | number): Promise<Pokemon> {
    const cacheKey = typeof idOrName === 'string' ? idOrName.toLowerCase() : idOrName

    if (!pokemonCache.has(cacheKey)) {
      pokemonCache.set(
        cacheKey,
        axios.get(`${API_URL}/pokemon/${idOrName}`).then((response) => response.data),
      )
    }

    return pokemonCache.get(cacheKey)!
  },

  async searchPokemon(query: string): Promise<Pokemon[]> {
    const normalizedQuery = query.trim().toLowerCase()

    if (!normalizedQuery) {
      return []
    }

    const pokemonIndex = await this.getPokemonIndex()
    const matches = pokemonIndex.filter((pokemon) => {
      return (
        pokemon.name.includes(normalizedQuery) ||
        pokemon.id.toString().includes(normalizedQuery)
      )
    })

    return Promise.all(matches.map((pokemon) => this.getPokemon(pokemon.id)))
  },

  async getPokemonIndex(): Promise<PokemonListItem[]> {
    if (!pokemonIndexPromise) {
      pokemonIndexPromise = axios
        .get(`${API_URL}/pokemon`, {
          params: { limit: 2000, offset: 0 },
        })
        .then((response) => response.data.results.map(formatPokemonListItem))
    }

    return pokemonIndexPromise
  },

  getPokemonImageUrl(id: number): string {
    return `https://assets.pokemon.com/assets/cms2/img/pokedex/full/${id.toString().padStart(3, '0')}.png`
  },
}
