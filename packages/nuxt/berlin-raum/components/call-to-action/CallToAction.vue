<template>
  <!-- Plain text link, e.g. "Alle Räume" next to a button -->
  <NuxtLink
    v-if="variant === 'link'"
    :to="to"
    :target="isExternal ? '_blank' : undefined"
    :external="isExternal"
    class="text-lg font-semibold leading-none text-black underline underline-offset-[6px] decoration-2 hover:no-underline"
  >
    {{ callToAction.text }}
  </NuxtLink>

  <BaseButton
    v-else
    rounded
    :to="to"
    :target="isExternal ? '_blank' : undefined"
    :variant="variant"
    :trailing-icon="trailingIcon"
    :ui="{ trailingIcon: 'size-4' }"
    class="h-12 py-0 px-6 text-lg gap-2.5"
    :class="variant === 'outline' && 'bg-transparent'"
  >
    {{ callToAction.text }}
  </BaseButton>
</template>

<script setup lang="ts">
import type { EditorialPageCallToAction } from '@depot/shared';

const props = withDefaults(
  defineProps<{
    callToAction: Pick<EditorialPageCallToAction, 'text' | 'url' | 'icon'>;
    variant?: 'solid' | 'outline' | 'link';
  }>(),
  { variant: 'solid' }
);

const url = computed(() => props.callToAction.url.trim());

const isExternal = computed(() => /^https?:\/\//.test(url.value));
const isAnchor = computed(() => url.value.startsWith('#'));

// Anchor links (e.g. "#raeume") must stay relative to the current page
const to = computed(() => url.value);

/**
 * An icon chosen in Strapi (Phosphor) wins. Otherwise the icon follows the
 * link target, like on engagiertes.berlin:
 * anchor → arrow down, external → external link, internal → arrow right
 */
const trailingIcon = computed(() => {
  if (props.callToAction.icon) return `i-ph-${props.callToAction.icon}`;
  if (isAnchor.value) return 'i-lucide-arrow-down';
  if (isExternal.value) return 'i-lucide-external-link';
  if (url.value.startsWith('mailto:')) return 'i-lucide-mail';
  return 'i-lucide-arrow-right';
});
</script>
