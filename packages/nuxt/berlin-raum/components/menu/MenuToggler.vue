<template>
  <!-- Rebuilt from engagiertes.berlin (.nav-toggler) -->
  <button
    type="button"
    class="flex items-center -me-2.5 cursor-pointer"
    :aria-label="open ? $t('navigation_close') : $t('navigation_open')"
  >
    <span class="relative block h-[30px] w-[44px]" aria-hidden="true">
      <span
        :class="[
          'nav-toggler-line',
          open ? 'nav-toggler-line--cross rotate-135' : 'top-[5px]',
        ]"
      />
      <span :class="['nav-toggler-line top-[11px]', open && 'opacity-0']" />
      <span :class="['nav-toggler-line top-[17px]', open && 'opacity-0']" />
      <span
        :class="[
          'nav-toggler-line',
          open ? 'nav-toggler-line--cross -rotate-135' : 'top-[23px]',
        ]"
      />
    </span>
  </button>
</template>

<script setup lang="ts">
/**
 * Hamburger toggle with four lines: when open, the outer ones turn into an X,
 * the inner ones fade out. Used as the trigger of the menu drawer, which
 * passes its own attributes (aria-expanded, click handler) to the button.
 */
defineProps<{
  open: boolean;
}>();
</script>

<style scoped>
@reference '../../assets/css/main.css';

.nav-toggler-line {
  @apply absolute right-[10px] h-0.5 w-6 bg-[#121212] transition-all duration-250 ease-in-out motion-reduce:transition-none;
}

/* Outer lines when open: centered, full width, shortened, rotated via class */
.nav-toggler-line--cross {
  @apply top-[14px] right-0 w-full scale-x-[0.65];
}
</style>
