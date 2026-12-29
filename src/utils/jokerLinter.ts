// Real-time "Joker Sıfat Yasağı" Linter
// Detects lazy filler adjectives in Turkish (case-insensitive, Turkish locale aware, stem-matching)

export interface JokerStemRule {
  canonical: string;
  stems: string[];
}

export const BANNED_JOKER_RULES: JokerStemRule[] = [
  { canonical: 'etkileyici', stems: ['etkileyici'] },
  { canonical: 'katmanlı', stems: ['katmanlı', 'katmanli'] },
  { canonical: 'tekinsiz', stems: ['tekinsiz'] },
  { canonical: 'sürükleyici', stems: ['sürükleyici', 'surukleyici'] },
  { canonical: 'şiirsel', stems: ['şiirsel', 'siirsel'] },
  { canonical: 'sarsıcı', stems: ['sarsıcı', 'sarsici'] },
  { canonical: 'muhteşem', stems: ['muhteşem', 'muhtesem'] },
  { canonical: 'harika', stems: ['harika'] },
  { canonical: 'derinlikli', stems: ['derinlikli'] },
  { canonical: 'büyüleyici', stems: ['büyüleyici', 'buyuleyici'] },
  { canonical: 'atmosferik', stems: ['atmosferik'] },
];

export interface JokerMatch {
  canonical: string;
  matchedWord: string;
}

export const JOKER_GUARDRAIL_MESSAGE =
  'Joker sıfat tespit edildi — boş övgüyü silip bu etkiyi üreten sentaksı, kadrajı, kesmeyi veya kurumsal detayı yaz.';

export function detectJokerAdjectives(text: string): JokerMatch[] {
  if (!text || !text.trim()) return [];

  const normalized = text.toLocaleLowerCase('tr-TR');
  // Split into words preserving Turkish letters
  const tokens = normalized.match(/[a-zçğıöşüâîû]+/gi) ?? [];

  const matches: JokerMatch[] = [];
  const seenCanonicals = new Set<string>();

  for (const rawToken of tokens) {
    const token = rawToken.toLocaleLowerCase('tr-TR');
    for (const rule of BANNED_JOKER_RULES) {
      if (rule.stems.some((stem) => token.startsWith(stem))) {
        if (!seenCanonicals.has(rule.canonical)) {
          seenCanonicals.add(rule.canonical);
          matches.push({
            canonical: rule.canonical,
            matchedWord: rawToken,
          });
        }
      }
    }
  }

  return matches;
}

export function collectCardJokerViolations(texts: Array<string | undefined>): JokerMatch[] {
  const combined = texts.filter(Boolean).join(' ');
  return detectJokerAdjectives(combined);
}
