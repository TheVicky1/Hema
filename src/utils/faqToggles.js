export function toggleFaqState(openFaqs, index) {
  return openFaqs.has(index) ? new Set() : new Set([index]);
}

export function toggleAllFaqsState(openFaqs, faqCount) {
  return openFaqs.size === faqCount
    ? new Set()
    : new Set(Array.from({ length: faqCount }, (_, index) => index));
}
