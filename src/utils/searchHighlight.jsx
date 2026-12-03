import { useEffect } from 'react';

export function normalizeForSearch(value = '') {
  return value
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function findMatchRanges(text, query) {
  const cleanQuery = normalizeForSearch(query).trim();
  if (!cleanQuery || !text) return [];

  // Construire la chaîne normalisée tout en conservant la correspondance d'index vers le texte original
  let normalized = '';
  const origIndices = [];
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const stripped = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    for (let j = 0; j < stripped.length; j += 1) {
      normalized += stripped[j];
      origIndices.push(i);
    }
  }

  const ranges = [];
  let start = 0;
  while (start < normalized.length) {
    const idx = normalized.indexOf(cleanQuery, start);
    if (idx === -1) break;
    const origStart = origIndices[idx];
    const origEnd = origIndices[idx + cleanQuery.length - 1] + 1;
    ranges.push([origStart, origEnd]);
    start = idx + cleanQuery.length;
  }
  return ranges;
}

export function HighlightText({ text, query }) {
  if (!text) return null;
  const trimmed = (query || '').trim();
  if (!trimmed) return text;

  const ranges = findMatchRanges(text, trimmed);
  if (ranges.length === 0) return text;

  const parts = [];
  let cursor = 0;
  ranges.forEach(([start, end], idx) => {
    if (start > cursor) {
      parts.push(text.slice(cursor, start));
    }
    parts.push(
      <mark
        key={idx}
        data-search-match="true"
        className="bg-yellow-300 text-slate-900 px-1 rounded font-semibold ring-2 ring-yellow-400/60"
      >
        {text.slice(start, end)}
      </mark>
    );
    cursor = end;
  });

  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }

  return <>{parts}</>;
}

export function useSearchAutoScroll(query, dependencyKey = '') {
  useEffect(() => {
    const trimmed = (query || '').trim();
    if (!trimmed) return undefined;

    const timer = setTimeout(() => {
      const target = document.querySelector('[data-search-match="true"]');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [query, dependencyKey]);
}

export function extractSnippet(text = '', query = '', radius = 75) {
  const cleanText = text.replace(/\s+/g, ' ').trim();
  if (!cleanText) return '';
  const ranges = findMatchRanges(cleanText, query);
  if (ranges.length === 0) {
    return cleanText.length > radius * 2 ? `${cleanText.slice(0, radius * 2)}…` : cleanText;
  }
  const [matchStart, matchEnd] = ranges[0];
  const from = Math.max(0, matchStart - radius);
  const to = Math.min(cleanText.length, matchEnd + radius);
  const prefix = from > 0 ? '…' : '';
  const suffix = to < cleanText.length ? '…' : '';
  return `${prefix}${cleanText.slice(from, to)}${suffix}`;
}
