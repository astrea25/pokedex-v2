import axios from 'axios'
import type { Pokemon, PokemonListItem, PokemonListResponse, PokemonSpecies } from '@/types/pokemon'
import { getPokemonImageUrl, matchesPokemonQuery } from '@/utils/pokemon'

const API_URL = 'https://pokeapi.co/api/v2'
let pokemonIndexPromise: Promise<PokemonListItem[]> | null = null
let pokemonTypesPromise: Promise<string[]> | null = null
const typePokemonIndexCache = new Map<string, Promise<PokemonListItem[]>>()
const pokemonSpeciesCache = new Map<number, Promise<PokemonSpecies>>()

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

  async getPokemonSpecies(id: number): Promise<PokemonSpecies> {
    if (!pokemonSpeciesCache.has(id)) {
      pokemonSpeciesCache.set(
        id,
        axios.get(`${API_URL}/pokemon-species/${id}`).then((response) => response.data),
      )
    }

    return pokemonSpeciesCache.get(id)!
  },

  async searchPokemon(query: string, typeFilter = ''): Promise<Pokemon[]> {
    const normalizedQuery = query.trim().toLowerCase()
    const normalizedTypeFilter = typeFilter.trim().toLowerCase()

    if (!normalizedQuery && !normalizedTypeFilter) {
      return []
    }

    const pokemonIndex = normalizedTypeFilter
      ? await this.getPokemonIndexByType(normalizedTypeFilter)
      : await this.getPokemonIndex()

    const matches = pokemonIndex.filter((pokemon) => {
      return matchesPokemonQuery(pokemon, normalizedQuery)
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

  async getPokemonTypes(): Promise<string[]> {
    if (!pokemonTypesPromise) {
      pokemonTypesPromise = axios
        .get(`${API_URL}/type`)
        .then((response) =>
          response.data.results
            .map((type: { name: string }) => type.name)
            .filter((type: string) => type !== 'unknown' && type !== 'shadow'),
        )
    }

    return pokemonTypesPromise
  },

  async getPokemonIndexByType(type: string): Promise<PokemonListItem[]> {
    if (!typePokemonIndexCache.has(type)) {
      typePokemonIndexCache.set(
        type,
        axios.get(`${API_URL}/type/${type}`).then((response) =>
          response.data.pokemon.map(
            (entry: { pokemon: { name: string; url: string } }) => formatPokemonListItem(entry.pokemon),
          ),
        ),
      )
    }

    return typePokemonIndexCache.get(type)!
  },

  getPokemonImageUrl(id: number): string {
    return getPokemonImageUrl(id)
  },
}
