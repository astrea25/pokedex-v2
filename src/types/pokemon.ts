export interface Pokemon {
  id: number
  name: string
  height: number
  weight: number
  types: PokemonType[]
  stats: PokemonStat[]
  sprites: {
    other: {
      'official-artwork': {
        front_default: string
      }
    }
  }
}

export interface PokemonType {
  slot: number
  type: {
    name: string
    url: string
  }
}

export interface PokemonStat {
  base_stat: number
  effort: number
  stat: {
    name: string
    url: string
  }
}

export interface PokemonListResponse {
  count: number
  next: string | null
  previous: string | null
  results: PokemonListItem[]
}

export interface PokemonListItem {
  id: number
  name: string
  url: string
}

export interface PokemonSpecies {
  genera: PokemonSpeciesGenus[]
}

export interface PokemonSpeciesGenus {
  genus: string
  language: {
    name: string
    url: string
  }
}

export interface PokemonDetailData {
  id: number
  name: string
  height: number
  weight: number
  category: string
  imageUrl: string
  types: PokemonType[]
  stats: PokemonStat[]
  weaknesses: string[]
}
