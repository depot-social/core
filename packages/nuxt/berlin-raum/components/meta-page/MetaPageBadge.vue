<template>
  <span
    class="inline-flex items-center rounded-full bg-very-bright-gray text-slate-500 leading-tight"
    :class="
      size === 'sm'
        ? 'px-3 py-1.5 text-[15px] font-normal'
        : 'px-4 py-2 text-base font-semibold'
    "
  >
    <slot />
  </span>
</template>

<script setup lang="ts">
/** Status pill, e.g. "Text vorhanden – juristische Prüfung offen" */
defineProps<{
  size?: 'sm' | 'md';
}>();
</script>
