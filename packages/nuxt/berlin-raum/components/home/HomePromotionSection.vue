<template>
  <div
    class="bg-[#EDE3DB]"
    :style="backgroundColor ? { backgroundColor } : undefined"
  >
    <section class="xl:container py-14 md:py-20">
      <BerlinHomeContainer>
        <div class="grid md:grid-cols-2 items-center gap-10">
          <div>
            <h2 class="home-title mt-0! mb-0 whitespace-pre-line">
              {{ section.headline }}
            </h2>

            <p
              v-if="section.description"
              class="home-lead mt-6 md:mt-8 max-w-[430px] whitespace-pre-line"
            >
              {{ section.description }}
            </p>

            <BerlinCallToAction
              v-if="section.callToAction"
              :call-to-action="section.callToAction"
              variant="outline"
              class="mt-6"
            />
          </div>

          <figure
            v-if="section.image"
            class="justify-self-center w-[220px] sm:w-[280px] lg:w-[360px]"
          >
            <img
              v-if="isSvg"
              :src="useStrapiMedia(section.image.url)"
              :alt="section.image.alternativeText ?? ''"
              class="w-full h-auto"
            />
            <NuxtImg
              v-else
              :src="section.image.url"
              :alt="section.image.alternativeText ?? ''"
              width="720"
              class="w-full h-auto"
            />
          </figure>
        </div>
      </BerlinHomeContainer>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { BerlinHomepagePromotionSection } from '@depot/shared';

const props = defineProps<{
  section: BerlinHomepagePromotionSection;
}>();

const backgroundColor = computed(() => props.section.backgroundColor?.hex);

const isSvg = computed(() => props.section.image?.mime === 'image/svg+xml');
</script>
