<script setup lang="ts">
import { computed } from 'vue'
import type { Pokemon } from '@/types/pokemon'
import { formatDisplayName, formatPokemonId, getTypeColor } from '@/utils/pokemon'

const props = defineProps({
  pokemon: {
    type: Object as () => Pokemon,
    required: true,
  },
})

defineEmits(['click'])

const formattedId = computed(() => formatPokemonId(props.pokemon.id))
const capitalizedName = computed(() => formatDisplayName(props.pokemon.name))
</script>

<template>
  <div
    class="bg-white rounded shadow hover:shadow-md cursor-pointer h-full flex flex-col overflow-hidden transition-shadow duration-200"
    @click="$emit('click')"
  >
    <div class="bg-gray-100 p-4 flex justify-center items-center min-h-[160px]">
      <img
        :src="`https://assets.pokemon.com/assets/cms2/img/pokedex/full/${formattedId}.png`"
        :alt="pokemon.name"
        class="w-[125px] h-[125px] object-contain"
      />
    </div>
    <div class="p-3">
      <p class="text-gray-500 text-sm m-0 mb-0.5">#{{ formattedId }}</p>
      <h3 class="my-0.5 mb-2.5 text-lg font-semibold">{{ capitalizedName }}</h3>
      <div class="flex gap-1 flex-wrap">
        <span
          v-for="type in pokemon.types"
          :key="type.type.name"
          class="px-2.5 py-0.5 rounded-full text-xs text-white capitalize"
          :style="{ backgroundColor: getTypeColor(type.type.name) }"
        >
          {{ type.type.name }}
        </span>
      </div>
    </div>
  </div>
</template>
