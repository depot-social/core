<template>
  <section
    v-if="topics.length > 0"
    class="border-t border-gray-200 pt-14 md:pt-[72px] pb-16 md:pb-24"
  >
    <div class="xl:container px-4 sm:px-6">
      <h2
        class="mt-0! mb-0! text-[32px]! md:text-[40px]! font-bold! tracking-tight leading-tight!"
      >
        {{ $t('berlin_metaPage_moreTopics') }}
      </h2>

      <ul class="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="topic in topics" :key="topic.documentId">
          <NuxtLink
            :to="`/${topic.slug}`"
            class="group flex h-full flex-col rounded-[20px] border border-gray-200 bg-white p-7 transition-colors hover:border-black"
          >
            <UIcon
              :name="`i-ph-${topic.icon ?? 'file-text'}`"
              class="size-8"
              aria-hidden="true"
            />

            <h3 class="mt-6! mb-0! text-2lg! font-bold! leading-snug!">
              {{ topic.title }}
            </h3>

            <div
              v-if="topic.header?.subline?.trim()"
              class="mt-3 [&_p]:font-normal! [&_p]:leading-relaxed! [&_p]:text-gray-600 [&_p+p]:mt-2"
              v-html="sublineHtml(topic.header.subline)"
            />

            <div class="mt-auto pt-6">
              <BerlinMetaPageBadge v-if="topic.header?.badge" size="sm">
                {{ topic.header.badge }}
              </BerlinMetaPageBadge>

              <span
                class="flex items-center gap-2.5 text-[20px] font-bold"
                :class="topic.header?.badge && 'mt-6'"
              >
                {{ $t('berlin_metaPage_toTopic') }}
                <UIcon
                  name="i-ph-arrow-right"
                  class="size-5 transition-transform group-hover:translate-x-1"
                />
              </span>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { MetaPage } from '@depot/shared';
import { marked } from 'marked';

/**
 * "Weitere Themen": cards linking to other meta pages (except those flagged
 * with hideInTopics), using their icon, title, header subline and badge.
 */
const props = defineProps<{
  currentSlug: string;
}>();

const { find } = useStrapi();

const { data } = await useAsyncData('meta-page-topics', () =>
  find<MetaPage>('meta-pages', {
    fields: ['title', 'slug', 'icon'],
    filters: { hideInTopics: { $eq: false } },
    populate: { header: { fields: ['subline', 'badge'] } },
    sort: ['title:asc'],
    pagination: { pageSize: 100 },
  }).catch(() => null)
);

/** The subline is markdown. Links are unwrapped, the whole card is a link. */
const sublineHtml = (subline: string) =>
  marked(subline, { async: false, breaks: true }).replace(/<\/?a\b[^>]*>/g, '');

/** At most three cards, the current page excluded */
const MAX_TOPICS = 3;

const topics = computed(() =>
  ((data.value?.data ?? []) as MetaPage[])
    .filter((topic) => topic.slug !== props.currentSlug)
    .slice(0, MAX_TOPICS)
);
</script>
