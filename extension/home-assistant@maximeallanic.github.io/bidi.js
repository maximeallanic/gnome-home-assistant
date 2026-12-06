// Text that comes from Home Assistant (entity names, states, task titles) is put next to other text, sometimes of
// another direction. Wrapped in a first-strong isolate, it keeps its own direction and does not reorder its
// neighbours (an Arabic name followed by " · 70%" would otherwise swap the two). Only invisible marks are added.
const FSI = '⁨', PDI = '⁩';

export function isolate(text) {
    return text ? `${FSI}${text}${PDI}` : '';
}
