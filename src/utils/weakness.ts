const TYPE_WEAKNESS_CHART: Record<string, string[]> = {
  normal: ['fighting'],
  fire: ['water', 'ground', 'rock'],
  water: ['electric', 'grass'],
  electric: ['ground'],
  grass: ['fire', 'ice', 'poison', 'flying', 'bug'],
  ice: ['fire', 'fighting', 'rock', 'steel'],
  fighting: ['flying', 'psychic', 'fairy'],
  poison: ['ground', 'psychic'],
  ground: ['water', 'grass', 'ice'],
  flying: ['electric', 'ice', 'rock'],
  psychic: ['bug', 'ghost', 'dark'],
  bug: ['fire', 'flying', 'rock'],
  rock: ['water', 'grass', 'fighting', 'ground', 'steel'],
  ghost: ['ghost', 'dark'],
  dragon: ['ice', 'dragon', 'fairy'],
  dark: ['fighting', 'bug', 'fairy'],
  steel: ['fire', 'fighting', 'ground'],
  fairy: ['poison', 'steel'],
}

const TYPE_ORDER = Object.keys(TYPE_WEAKNESS_CHART)

export const deriveWeaknesses = (types: string[]): string[] => {
  const weaknessSet = new Set<string>()

  types.forEach((type) => {
    ;(TYPE_WEAKNESS_CHART[type] || []).forEach((weakness) => {
      weaknessSet.add(weakness)
    })
  })

  return TYPE_ORDER.filter((type) => weaknessSet.has(type))
}
