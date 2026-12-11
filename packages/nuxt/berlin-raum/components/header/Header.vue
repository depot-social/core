<template>
  <header
    class="sticky top-0 z-20 w-full h-[70px] flex flex-wrap items-center justify-between px-4 sm:px-6 bg-white border-b border-default"
  >
    <NuxtLink :to="'/'">
      <div class="flex items-center gap-2.5">
        <svg
          class="flex w-6 h-6 lg:w-8 lg:h-8 aspect-square"
          aria-hidden="true"
        >
          <use href="/illustrations/raum.svg#fragment" />
        </svg>

        <span class="text-2lg font-normal">
          raum.<span class="font-semibold">engagiertes.berlin</span>
        </span>
      </div>
    </NuxtLink>

    <div class="flex items-center gap-6 ml-auto">
      <BerlinHeaderLogin v-if="isEnabled('login')" />
      <BerlinMenu />
    </div>
  </header>
</template>

<script setup lang="ts">
const { isEnabled } = useFeature();
</script>
