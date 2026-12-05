// Preserve the complete thought while keeping each visible utterance within 13 words.
const words = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined,{granularity:'word'}) : null;

function units(text) {
  if (!words) return text.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]|[^\s\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+|\s+/gu).map(s=>({segment:s,isWordLike:!/^\s+$/u.test(s)}));
  return words.segment(text);
}

export function speechPages(text) {
  const pages = [];
  const sentences = String(text || '').replace(/\s*[–—]\s*/gu,', ')
    .match(/[^.!?。！？\n]+(?:[.!?。！？]+[”’"']*)?|[.!?。！？]+/gu) || [];
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;
    let page = '', count = 0;
    for (const {segment,isWordLike} of units(sentence)) {
      if (isWordLike && count === 13) {
        pages.push(page.trim());
        page=''; count=0;
      }
      page+=segment;
      if (isWordLike) count++;
    }
    if (page.trim()) pages.push(page.trim());
  }
  return pages.length ? pages : ['What would you like to explore?'];
}
