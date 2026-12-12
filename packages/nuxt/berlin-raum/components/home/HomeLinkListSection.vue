<template>
  <section class="xl:container py-14 md:py-20 px-4 sm:px-6">
    <BerlinHomeContainer>
      <h2 v-if="section.headline" class="home-section-title">
        {{ section.headline }}
      </h2>

      <p
        v-if="section.description"
        class="home-lead mt-5 max-w-[680px] whitespace-pre-line"
      >
        {{ section.description }}
      </p>

      <ul
        v-if="section.links?.length"
        class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-8"
      >
        <li v-for="link in section.links" :key="link.id">
          <NuxtLink
            :to="link.url"
            :target="isExternal(link.url) ? '_blank' : undefined"
            :external="isExternal(link.url)"
            class="flex items-center gap-3 h-14 px-7 rounded-full bg-very-bright-gray text-lg font-semibold text-black no-underline transition-colors hover:bg-black hover:text-white"
          >
            <UIcon
              v-if="link.icon"
              :name="`i-ph-${link.icon}`"
              class="size-5 shrink-0"
              aria-hidden="true"
            />
            {{ link.text }}
          </NuxtLink>
        </li>
      </ul>

      <div
        v-if="section.callToAction"
        class="flex flex-col items-end gap-3 border-t border-black/20 mt-8 pt-6"
      >
        <BerlinCallToAction
          :call-to-action="section.callToAction"
          variant="outline"
        />
        <p
          v-if="section.callToAction.hint"
          class="text-sm! font-normal! text-[#4C5D79] text-right"
        >
          {{ section.callToAction.hint }}
        </p>
      </div>
    </BerlinHomeContainer>
  </section>
</template>

<script setup lang="ts">
import type { BerlinHomepageLinkListSection } from '@depot/shared';

defineProps<{
  section: BerlinHomepageLinkListSection;
}>();

const isExternal = (url: string) => /^https?:\/\//.test(url);
</script>
