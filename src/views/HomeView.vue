<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import PokemonCard from '@/components/PokemonCard.vue'
import PokemonService from '@/services/PokemonService'
import type { Pokemon } from '@/types/pokemon'

const router = useRouter()

const pokemons = ref<Pokemon[]>([])
const searchResults = ref<Pokemon[]>([])
const loading = ref(true)
const error = ref('')
const offset = ref(0)
const limit = ref(10)
const hasMore = ref(true)
const searchQuery = ref('')
const selectedType = ref('')
const availableTypes = ref<string[]>([])
const sortBy = ref<'id' | 'name'>('id')
const sortOrder = ref<'asc' | 'desc'>('asc')
const activeSearchRequest = ref(0)
const loadMoreTrigger = ref<HTMLDivElement | null>(null)
let observer: IntersectionObserver | null = null

const loadPokemons = async () => {
  try {
    loading.value = true
    error.value = ''
    const response = await PokemonService.getPokemonList(limit.value, offset.value)
    const pokemonDetails = await Promise.all(
      response.results.map((pokemon) => PokemonService.getPokemon(pokemon.name)),
    )

    pokemons.value = [...pokemons.value, ...pokemonDetails]
    offset.value += limit.value
    hasMore.value = !!response.next
  } catch (err) {
    console.error('Error loading Pokemon data:', err)
    error.value = 'Failed to load Pokemon data. Please try again.'
  } finally {
    loading.value = false
  }
}

const loadPokemonTypes = async () => {
  try {
    availableTypes.value = await PokemonService.getPokemonTypes()
  } catch (err) {
    console.error('Error loading Pokemon types:', err)
  }
}

const loadMore = async () => {
  if (hasMore.value && !loading.value) {
    await loadPokemons()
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

      await loadMore()
    },
    {
      rootMargin: '200px 0px',
    },
  )

  observer.observe(loadMoreTrigger.value)
}

const visiblePokemons = computed(() =>
  searchQuery.value.trim() || selectedType.value ? searchResults.value : pokemons.value,
)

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

const changeSortField = (field: 'id' | 'name') => {
  if (sortBy.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    return
  }

  sortBy.value = field
  sortOrder.value = 'asc'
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

const handlePokemonClick = async (pokemon: Pokemon) => {
  await router.push({ name: 'pokemon-detail', params: { id: pokemon.id } })
}

watch([searchQuery, selectedType], async ([query, typeFilter]) => {
  await runSearch(query, typeFilter)
})

watch(loadMoreTrigger, () => {
  setupInfiniteScroll()
})

onMounted(async () => {
  await Promise.all([loadPokemons(), loadPokemonTypes()])
  setupInfiniteScroll()
})

onBeforeUnmount(() => {
  observer?.disconnect()
})
</script>

<template>
  <main class="w-full px-4 py-6 sm:px-6 md:px-8 lg:px-12">
    <div class="mx-auto max-w-7xl">
      <h1 class="mb-6 text-center text-4xl font-bold text-[#ee6b2f]">Pokédex</h1>

      <section class="mb-8 flex flex-col items-center justify-center gap-4 md:flex-row">
        <div class="w-full max-w-2xl">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by name or ID"
            class="w-full rounded-md border-2 border-gray-200 px-4 py-2.5 focus:border-[#ee6b2f] focus:outline-none"
          />
        </div>

        <div class="mt-2 flex items-center gap-2 md:mt-0">
          <select
            v-model="selectedType"
            class="rounded-md border-2 border-gray-200 bg-white px-4 py-2.5 capitalize focus:border-[#ee6b2f] focus:outline-none"
          >
            <option value="">All types</option>
            <option v-for="type in availableTypes" :key="type" :value="type" class="capitalize">
              {{ type }}
            </option>
          </select>
        </div>

        <div class="mt-2 flex items-center gap-2 md:mt-0">
          <span class="text-sm font-medium">Sort by:</span>
          <button
            class="rounded-full px-3 py-1.5 text-sm font-medium"
            :class="{
              'bg-[#ee6b2f] text-white': sortBy === 'id',
              'bg-gray-200 text-gray-700': sortBy !== 'id',
            }"
            @click="changeSortField('id')"
          >
            ID {{ sortBy === 'id' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
          </button>
          <button
            class="rounded-full px-3 py-1.5 text-sm font-medium"
            :class="{
              'bg-[#ee6b2f] text-white': sortBy === 'name',
              'bg-gray-200 text-gray-700': sortBy !== 'name',
            }"
            @click="changeSortField('name')"
          >
            Name {{ sortBy === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : '' }}
          </button>
        </div>
      </section>

      <div v-if="error" class="py-4 text-center text-red-600">
        {{ error }}
      </div>

      <section
        class="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
      >
        <PokemonCard
          v-for="pokemon in filteredAndSortedPokemons"
          :key="pokemon.id"
          :pokemon="pokemon"
          class="h-full"
          @click="handlePokemonClick(pokemon)"
        />

        <div
          v-if="loading && pokemons.length === 0"
          class="col-span-full py-8 text-center"
        >
          Loading Pokemon...
        </div>

        <div
          v-if="!loading && filteredAndSortedPokemons.length === 0"
          class="col-span-full py-8 text-center"
        >
          No Pokemon found matching your search.
        </div>
      </section>

      <div
        v-if="hasMore && !searchQuery"
        ref="loadMoreTrigger"
        class="mt-8 flex justify-center py-4 text-sm text-gray-500"
      >
        {{ loading && pokemons.length > 0 ? 'Loading more Pokémon...' : 'Scroll for more Pokémon' }}
      </div>
    </div>
  </main>
</template>
