<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import PokemonCard from '@/components/PokemonCard.vue'
import PokemonDetail from '@/components/PokemonDetail.vue'
import PokemonService from '@/services/PokemonService'
import type { Pokemon } from '@/types/pokemon'

const pokemons = ref<Pokemon[]>([])
const searchResults = ref<Pokemon[]>([])
const loading = ref(true)
const error = ref('')
const offset = ref(0)
const limit = ref(10)
const hasMore = ref(true)
const selectedPokemon = ref<Pokemon | null>(null)
const showDetailModal = ref(false)
const searchQuery = ref('')
const selectedType = ref('')
const availableTypes = ref<string[]>([])
const sortBy = ref('id')
const sortOrder = ref('asc')
const activeSearchRequest = ref(0)
const loadMoreTrigger = ref<HTMLDivElement | null>(null)
let observer: IntersectionObserver | null = null

onMounted(async () => {
  await Promise.all([loadPokemons(), loadPokemonTypes()])
  setupInfiniteScroll()
})

onBeforeUnmount(() => {
  observer?.disconnect()
})

const loadPokemons = async () => {
  try {
    loading.value = true
    const response = await PokemonService.getPokemonList(limit.value, offset.value)

    const pokemonDetailsPromises = response.results.map(async (pokemon) => {
      return await PokemonService.getPokemon(pokemon.name)
    })

    const pokemonDetails = await Promise.all(pokemonDetailsPromises)
    pokemons.value = [...pokemons.value, ...pokemonDetails]

    offset.value += limit.value
    hasMore.value = !!response.next
    loading.value = false
  } catch (err) {
    console.error('Error loading Pokemon data:', err)
    error.value = 'Failed to load Pokemon data. Please try again.'
    loading.value = false
  }
}

const loadMore = async () => {
  if (hasMore.value && !loading.value) {
    await loadPokemons()
  }
}

const loadPokemonTypes = async () => {
  try {
    availableTypes.value = await PokemonService.getPokemonTypes()
  } catch (err) {
    console.error('Error loading Pokemon types:', err)
  }
}

const setupInfiniteScroll = () => {
  if (!loadMoreTrigger.value) {
    return
  }

  observer?.disconnect()
  observer = new IntersectionObserver(
    async (entries) => {
      const [entry] = entries

      if (!entry?.isIntersecting) {
        return
      }

      if (searchQuery.value.trim()) {
        return
      }

      if (selectedType.value) {
        return
      }

      await loadMore()
    },
    {
      rootMargin: '200px 0px',
    },
  )

  observer.observe(loadMoreTrigger.value)
}

const handlePokemonClick = (pokemon: Pokemon) => {
  selectedPokemon.value = pokemon
  showDetailModal.value = true
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedPokemon.value = null
}

const handlePrevious = async (id: number) => {
  try {
    loading.value = true
    const pokemon = await PokemonService.getPokemon(id)
    selectedPokemon.value = pokemon
    loading.value = false
  } catch (err) {
    console.error('Error loading previous Pokemon:', err)
    loading.value = false
  }
}

const handleNext = async (id: number) => {
  try {
    loading.value = true
    const pokemon = await PokemonService.getPokemon(id)
    selectedPokemon.value = pokemon
    loading.value = false
  } catch (err) {
    console.error('Error loading next Pokemon:', err)
    loading.value = false
  }
}

const visiblePokemons = computed(() => {
  return searchQuery.value.trim() || selectedType.value ? searchResults.value : pokemons.value
})

const filteredAndSortedPokemons = computed(() => {
  const filtered = [...visiblePokemons.value]

  filtered.sort((a, b) => {
    if (sortBy.value === 'id') {
      return sortOrder.value === 'asc' ? a.id - b.id : b.id - a.id
    }

    return sortOrder.value === 'asc'
      ? a.name.localeCompare(b.name)
      : b.name.localeCompare(a.name)
  })

  return filtered
})

const toggleSortOrder = () => {
  sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
}

const changeSortField = (field: 'id' | 'name') => {
  if (sortBy.value === field) {
    toggleSortOrder()
  } else {
    sortBy.value = field
    sortOrder.value = 'asc'
  }
}

const runSearch = async (query: string, typeFilter: string) => {
  const normalizedQuery = query.trim()
  const normalizedTypeFilter = typeFilter.trim()
  const requestId = activeSearchRequest.value + 1
  activeSearchRequest.value = requestId

  if (!normalizedQuery && !normalizedTypeFilter) {
    searchResults.value = []
    error.value = ''
    loading.value = false
    return
  }

  try {
    loading.value = true
    error.value = ''
    const results = await PokemonService.searchPokemon(normalizedQuery, normalizedTypeFilter)

    if (activeSearchRequest.value === requestId) {
      searchResults.value = results
    }
  } catch (err) {
    console.error('Error searching Pokemon data:', err)

    if (activeSearchRequest.value === requestId) {
      error.value = 'Failed to search Pokemon data. Please try again.'
      searchResults.value = []
    }
  } finally {
    if (activeSearchRequest.value === requestId) {
      loading.value = false
    }
  }
}

watch([searchQuery, selectedType], async ([query, typeFilter]) => {
  await runSearch(query, typeFilter)
})

watch(loadMoreTrigger, () => {
  setupInfiniteScroll()
})
</script>

<template>
  <div class="w-full px-4 sm:px-6 md:px-8 lg:px-12 py-6">
    <h1 class="text-center text-[#ee6b2f] text-4xl font-bold mb-6">Pokédex</h1>

    <div class="flex flex-col md:flex-row justify-center items-center mb-8 gap-4">
      <div class="w-full max-w-2xl mx-auto md:mx-0">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search by name or ID"
          class="w-full px-4 py-2.5 border-2 border-gray-200 rounded-md focus:outline-none focus:border-[#ee6b2f]"
        />
      </div>

      <div class="flex items-center gap-2 mt-2 md:mt-0">
        <select
          v-model="selectedType"
          class="px-4 py-2.5 border-2 border-gray-200 rounded-md bg-white focus:outline-none focus:border-[#ee6b2f] capitalize"
        >
          <option value="">All Types</option>
          <option v-for="type in availableTypes" :key="type" :value="type" class="capitalize">
            {{ type }}
          </option>
        </select>
      </div>

      <div class="flex items-center gap-2 mt-2 md:mt-0">
        <span class="text-sm font-medium">Sort by:</span>
        <button
          class="px-3 py-1.5 rounded-full text-sm font-medium"
          :class="{
            'bg-[#ee6b2f] text-white': sortBy === 'id',
            'bg-gray-200 text-gray-700': sortBy !== 'id',
          }"
          @click="changeSortField('id')"
        >
          ID {{ sortBy === 'id' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
        </button>
        <button
          class="px-3 py-1.5 rounded-full text-sm font-medium"
          :class="{
            'bg-[#ee6b2f] text-white': sortBy === 'name',
            'bg-gray-200 text-gray-700': sortBy !== 'name',
          }"
          @click="changeSortField('name')"
        >
          Name {{ sortBy === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
        </button>
      </div>
    </div>

    <div v-if="error" class="text-center py-4 text-red-600">
      {{ error }}
    </div>

    <div
      class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-6"
    >
      <PokemonCard
        v-for="pokemon in filteredAndSortedPokemons"
        :key="pokemon.id"
        :pokemon="pokemon"
        class="h-full"
        @click="handlePokemonClick(pokemon)"
      />
      <div v-if="loading && pokemons.length === 0" class="col-span-full text-center py-8">
        Loading Pokémon...
      </div>
      <div
        v-if="!loading && filteredAndSortedPokemons.length === 0"
        class="col-span-full text-center py-8"
      >
        No Pokémon found matching your search.
      </div>
    </div>
    <div
      v-if="hasMore && !searchQuery && !selectedType"
      ref="loadMoreTrigger"
      class="flex justify-center mt-8 py-4 text-sm text-gray-500"
    >
      {{ loading && pokemons.length > 0 ? 'Loading more Pokémon...' : 'Scroll for more Pokémon' }}
    </div>

    <div
      v-if="showDetailModal && selectedPokemon"
      class="fixed inset-0 z-10 flex justify-center items-center"
    >
      <div class="absolute inset-0 bg-black/50 cursor-pointer" @click="closeDetailModal"></div>
      <div class="relative w-[90%] max-w-4xl max-h-[90vh] z-20">
        <button
          class="absolute -top-4 -right-4 w-8 h-8 bg-[#ee6b2f] text-white border-0 rounded-full text-xl cursor-pointer z-30 flex justify-center items-center shadow-md"
          @click="closeDetailModal"
        >
          ×
        </button>
        <div class="w-full max-h-[90vh] overflow-y-auto">
          <PokemonDetail :pokemon="selectedPokemon" @previous="handlePrevious" @next="handleNext" />
        </div>
      </div>
    </div>
  </div>
</template>
