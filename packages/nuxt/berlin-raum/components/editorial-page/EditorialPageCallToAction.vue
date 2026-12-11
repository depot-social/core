<template>
  <div>
    <BaseButton
      rounded
      :to="callToAction.url"
      :target="isExternal ? '_blank' : undefined"
      :trailing-icon="trailingIcon"
      :size="size === 'lg' ? 'xl' : undefined"
      class="w-auto max-w-full text-left text-pretty"
      :class="
        size === 'lg'
          ? 'px-7 py-3.5 text-lg/[1.3] font-semibold'
          : 'leading-[1.3]'
      "
    >
      {{ callToAction.text }}
    </BaseButton>

    <p v-if="callToAction.hint" class="editorial-page-caption mt-3">
      {{ callToAction.hint }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { EditorialPageCallToAction } from '@depot/shared';

const props = defineProps<{
  callToAction: EditorialPageCallToAction;
  /** `lg` is the large intro button on meta pages */
  size?: 'md' | 'lg';
}>();

const isExternal = computed(() => /^https?:\/\//.test(props.callToAction.url));

/** Icon chosen in Strapi wins, external links fall back to an "open in new tab" arrow */
const trailingIcon = computed(() => {
  if (props.callToAction.icon) return `i-ph-${props.callToAction.icon}`;
  if (isExternal.value) return 'i-ph-arrow-up-right';

  return undefined;
});
</script>
