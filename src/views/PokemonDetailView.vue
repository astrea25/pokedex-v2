<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PokemonDetail from '@/components/PokemonDetail.vue'
import PokemonService from '@/services/PokemonService'
import type { Pokemon, PokemonDetailData, PokemonSpecies } from '@/types/pokemon'
import { formatCategory, getPokemonImageUrl } from '@/utils/pokemon'
import { deriveWeaknesses } from '@/utils/weakness'

const route = useRoute()
const router = useRouter()

const pokemon = ref<PokemonDetailData | null>(null)
const loading = ref(true)
const error = ref('')

const pokemonId = computed(() => Number(route.params.id))
const isValidPokemonId = computed(() => Number.isInteger(pokemonId.value) && pokemonId.value > 0)

const getPokemonCategory = (species: PokemonSpecies): string => {
  const englishGenus = species.genera.find((entry) => entry.language.name === 'en')
  return englishGenus ? formatCategory(englishGenus.genus) : 'Unknown'
}

const buildPokemonDetail = (pokemonData: Pokemon, species: PokemonSpecies): PokemonDetailData => ({
  id: pokemonData.id,
  name: pokemonData.name,
  height: pokemonData.height,
  weight: pokemonData.weight,
  category: getPokemonCategory(species),
  imageUrl: getPokemonImageUrl(pokemonData.id),
  types: pokemonData.types,
  stats: pokemonData.stats,
  weaknesses: deriveWeaknesses(pokemonData.types.map((entry) => entry.type.name)),
})

const loadPokemon = async () => {
  if (!isValidPokemonId.value) {
    pokemon.value = null
    error.value = 'Please provide a valid Pokemon ID.'
    loading.value = false
    return
  }

  try {
    loading.value = true
    error.value = ''

    const [pokemonData, species] = await Promise.all([
      PokemonService.getPokemon(pokemonId.value),
      PokemonService.getPokemonSpecies(pokemonId.value),
    ])

    pokemon.value = buildPokemonDetail(pokemonData, species)
  } catch (err) {
    console.error('Error loading Pokemon detail:', err)
    pokemon.value = null
    error.value = 'Unable to load this Pokemon right now. Please try another entry.'
  } finally {
    loading.value = false
  }
}

const navigateToPokemon = async (id: number) => {
  await router.push({ name: 'pokemon-detail', params: { id } })
}

watch(
  () => route.params.id,
  async () => {
    await loadPokemon()
  },
  { immediate: true },
)
</script>

<template>
  <main class="min-h-screen bg-[radial-gradient(circle_at_top,#fff7ed,white_35%,#e2e8f0_100%)] px-4 py-8 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-6xl">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="text-sm font-semibold uppercase tracking-[0.35em] text-orange-500">
            Pokemon Detail
          </p>
          <h1 class="mt-2 text-3xl font-black text-slate-900">Detailed Pokemon Profile</h1>
        </div>

        <RouterLink
          :to="{ name: 'home' }"
          class="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold !text-black transition hover:border-orange-300 hover:!text-black"
        >
          Back to Pokedex
        </RouterLink>
      </div>

      <div v-if="loading" class="rounded-[2rem] border border-slate-200 bg-white p-10 text-center text-slate-600 shadow-lg shadow-slate-200/70">
        Loading Pokemon details...
      </div>

      <div
        v-else-if="error"
        class="rounded-[2rem] border border-red-200 bg-white p-10 text-center shadow-lg shadow-red-100"
      >
        <p class="text-lg font-semibold text-red-600">{{ error }}</p>
      </div>

      <PokemonDetail
        v-else-if="pokemon"
        :pokemon="pokemon"
        @previous="navigateToPokemon"
        @next="navigateToPokemon"
      />
    </div>
  </main>
</template>
