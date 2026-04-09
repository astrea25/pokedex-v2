<script setup lang="ts">
import { computed } from 'vue'
import type { PokemonDetailData } from '@/types/pokemon'
import { formatDisplayName, formatPokemonId, getTypeColor } from '@/utils/pokemon'

const props = defineProps<{
  pokemon: PokemonDetailData
}>()

const emit = defineEmits<{
  previous: [id: number]
  next: [id: number]
}>()

const formattedId = computed(() => formatPokemonId(props.pokemon.id))
const displayName = computed(() => formatDisplayName(props.pokemon.name))

const navigateToPrevious = () => {
  if (props.pokemon.id > 1) {
    emit('previous', props.pokemon.id - 1)
  }
}

const navigateToNext = () => {
  emit('next', props.pokemon.id + 1)
}
</script>

<template>
  <div class="rounded-[2rem] border border-slate-200 bg-white/95 p-6 shadow-lg shadow-slate-200/70">
    <div class="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 md:flex-row md:items-end md:justify-between">
      <div>
        <p class="mb-2 text-sm font-semibold uppercase tracking-[0.35em] text-slate-400">
          Pokedex Entry
        </p>
        <h1 class="text-4xl font-black text-slate-900">{{ displayName }}</h1>
      </div>
      <p class="text-3xl font-semibold text-slate-400">#{{ formattedId }}</p>
    </div>

    <div class="grid gap-6 lg:grid-cols-[minmax(260px,320px)_1fr]">
      <div class="rounded-[1.5rem] p-6">
        <img
          :src="pokemon.imageUrl"
          :alt="pokemon.name"
          class="mx-auto h-[260px] w-full object-contain"
        />
      </div>

      <div class="grid gap-6">
        <section class="rounded-[1.5rem] bg-slate-50 p-5">
          <h2 class="mb-4 text-lg font-bold text-slate-900">Profile</h2>
          <div class="grid gap-4 sm:grid-cols-3">
            <div>
              <p class="text-sm text-slate-500">Category</p>
              <p class="text-lg font-semibold text-slate-900">{{ pokemon.category }}</p>
            </div>
            <div>
              <p class="text-sm text-slate-500">Height</p>
              <p class="text-lg font-semibold text-slate-900">{{ pokemon.height / 10 }} m</p>
            </div>
            <div>
              <p class="text-sm text-slate-500">Weight</p>
              <p class="text-lg font-semibold text-slate-900">{{ pokemon.weight / 10 }} kg</p>
            </div>
          </div>
        </section>

        <section class="grid gap-6 md:grid-cols-2">
          <div class="rounded-[1.5rem] bg-slate-50 p-5">
            <h2 class="mb-4 text-lg font-bold text-slate-900">Types</h2>
            <div class="flex flex-wrap gap-3">
              <span
                v-for="type in pokemon.types"
                :key="type.type.name"
                class="rounded-full px-4 py-2 text-sm font-semibold capitalize text-white"
                :style="{ backgroundColor: getTypeColor(type.type.name) }"
              >
                {{ type.type.name }}
              </span>
            </div>
          </div>

          <div class="rounded-[1.5rem] bg-slate-50 p-5">
            <h2 class="mb-4 text-lg font-bold text-slate-900">Weaknesses</h2>
            <div class="flex flex-wrap gap-3">
              <span
                v-for="weakness in pokemon.weaknesses"
                :key="weakness"
                class="rounded-full px-4 py-2 text-sm font-semibold capitalize text-white"
                :style="{ backgroundColor: getTypeColor(weakness) }"
              >
                {{ weakness }}
              </span>
            </div>
          </div>
        </section>

        <section class="rounded-[1.5rem] bg-slate-50 p-5">
          <h2 class="mb-4 text-lg font-bold text-slate-900">Stats</h2>
          <div class="grid gap-3">
            <div
              v-for="stat in pokemon.stats"
              :key="stat.stat.name"
              class="grid items-center gap-3 sm:grid-cols-[120px_1fr_48px]"
            >
              <span class="text-sm font-semibold text-slate-700">
                {{ formatDisplayName(stat.stat.name) }}
              </span>
              <div class="h-3 overflow-hidden rounded-full bg-slate-200">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-orange-400 to-amber-400"
                  :style="{ width: `${Math.min(stat.base_stat, 100)}%` }"
                />
              </div>
              <span class="text-right text-sm font-bold text-slate-900">{{ stat.base_stat }}</span>
            </div>
          </div>
        </section>
      </div>
    </div>

    <div class="mt-6 flex justify-between gap-4 border-t border-slate-200 pt-5">
      <button
        class="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        :disabled="pokemon.id <= 1"
        @click="navigateToPrevious"
      >
        Previous
      </button>
      <button
        class="rounded-full bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
        @click="navigateToNext"
      >
        Next
      </button>
    </div>
  </div>
</template>
