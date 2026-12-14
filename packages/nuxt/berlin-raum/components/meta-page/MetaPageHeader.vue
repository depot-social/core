<template>
  <header
    class="pt-12 pb-12 md:pt-[70px] md:pb-14"
    :class="!backgroundColor && 'bg-very-bright-gray'"
    :style="backgroundColor ? { backgroundColor } : undefined"
  >
    <div class="xl:container px-4 sm:px-6">
      <h1
        class="font-bold! tracking-tight leading-none! text-[42px]! sm:text-[56px]! md:text-[72px]! whitespace-pre-line"
      >
        {{ header?.headline || fallbackHeadline }}
      </h1>

      <div
        v-if="sublineHtml"
        class="mt-6 md:mt-8 max-w-3xl [&_p]:text-lg! md:[&_p]:text-2xl! [&_p]:font-normal! [&_p]:leading-snug! [&_p]:text-balance [&_p+p]:mt-4 [&_a]:underline"
        v-html="sublineHtml"
      />

      <BerlinMetaPageBadge v-if="header?.badge" class="mt-6 md:mt-8">
        {{ header.badge }}
      </BerlinMetaPageBadge>

      <div v-if="header?.callToAction" class="mt-8 md:mt-10">
        <BerlinEditorialPageCallToAction
          :call-to-action="header.callToAction"
          size="lg"
        />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { MetaPageHeader } from '@depot/shared';
import { marked } from 'marked';

const props = defineProps<{
  header?: MetaPageHeader | null;
  /** Used when the header has no headline, e.g. the page title */
  fallbackHeadline: string;
}>();

const sublineHtml = computed(() =>
  props.header?.subline?.trim()
    ? marked(props.header.subline, { async: false, breaks: true })
    : ''
);

const backgroundColor = computed(() => props.header?.backgroundColor?.hex);
</script>
