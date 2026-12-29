/**
 * Anchor of the resource results that the search scrolls to after a search,
 * filter or page change.
 */
export const RESOURCES_ANCHOR_ID = 'resources';

/** Smoothly scrolls to the resource results anchor (client only). */
export const useScrollToResources = () => {
  /**
   * @param offset Height of everything fixed or sticky above the results
   *   (site header, sticky filter bar), so the anchor lands right below it.
   */
  const scrollToResources = async (offset = 0) => {
    if (!import.meta.client) return;

    // Let the results re-render and a pending route update settle first.
    await nextTick();
    requestAnimationFrame(() => {
      const el = document.getElementById(RESOURCES_ANCHOR_ID);
      if (!el) return;

      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  };

  return { scrollToResources };
};
