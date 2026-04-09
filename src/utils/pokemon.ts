const TYPE_COLORS: Record<string, string> = {
  normal: '#A8A878',
  fighting: '#C03028',
  flying: '#A890F0',
  poison: '#A040A0',
  ground: '#E0C068',
  rock: '#B8A038',
  bug: '#A8B820',
  ghost: '#705898',
  steel: '#B8B8D0',
  fire: '#F08030',
  water: '#6890F0',
  grass: '#78C850',
  electric: '#F8D030',
  psychic: '#F85888',
  ice: '#98D8D8',
  dragon: '#7038F8',
  dark: '#705848',
  fairy: '#EE99AC',
  unknown: '#68A090',
  shadow: '#604E82',
}

export const formatPokemonId = (id: number): string => id.toString().padStart(3, '0')

export const getPokemonImageUrl = (id: number): string =>
  `https://assets.pokemon.com/assets/cms2/img/pokedex/full/${formatPokemonId(id)}.png`

export const formatDisplayName = (value: string): string =>
  value
    .split(/[-\s]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(' ')

export const formatCategory = (value: string): string => value.replace(/\s*Pokémon$/i, '').trim()

export const getTypeColor = (type: string): string => TYPE_COLORS[type] || '#777777'

export const matchesPokemonQuery = (
  pokemon: { id: number; name: string },
  query: string,
): boolean => {
  const normalizedQuery = query.trim().toLowerCase()

  if (!normalizedQuery) {
    return true
  }

  return (
    pokemon.name.toLowerCase().includes(normalizedQuery) ||
    pokemon.id.toString().includes(normalizedQuery)
  )
}
