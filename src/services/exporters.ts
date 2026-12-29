import JSZip from 'jszip';
import { METHOD_CARDS } from '../data/methodCards';
import { db, exportFullVaultBundle, isOrphanCard } from '../db/vaultDb';
import { DissectionCard, SyntaxPassageRecord } from '../types/vault';
import { calculateSceneMetrics } from '../utils/timecode';

function sanitizeFileName(raw: string): string {
  return raw
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 110);
}

export function buildNoteWikiName(code: string, title: string): string {
  return sanitizeFileName(`[${code}] ${title}`);
}

export function renderCardToObsidianMarkdown(card: DissectionCard): string {
  const lines: string[] = [];
  const orphan = isOrphanCard(card);

  // YAML Frontmatter
  lines.push('---');
  lines.push(`id: "${card.id}"`);
  lines.push(`kod: "${card.code}"`);
  lines.push(`baslik: "${card.title.replace(/"/g, '\\"')}"`);
  lines.push(`yaratici: "${card.creator.replace(/"/g, '\\"')}"`);
  lines.push(`yil: "${card.year}"`);
  lines.push(`hat: "${card.track}"`);
  lines.push(`faz: ${card.phase}`);
  lines.push(`rol: "${card.role}"`);
  lines.push(`durum: "${card.cardStatus}"`);
  lines.push(`yetim_kart: ${orphan}`);
  if (card.theoryData?.epistemicStatus) {
    lines.push(`epistemik_statu: "${card.theoryData.epistemicStatus}"`);
  }
  if (card.recallSharpness) {
    lines.push(`sprezzatura_keskinlik: "${card.recallSharpness}"`);
  }
  lines.push(`guncellendi: "${card.updatedAt}"`);
  lines.push('tags:');
  lines.push(`  - mercek/${card.track.toLocaleLowerCase('tr-TR')}`);
  lines.push(`  - faz-${card.phase}`);
  if (orphan) lines.push('  - yetim-kart');
  lines.push('---');
  lines.push('');

  lines.push(`# [${card.code}] ${card.title}`);
  lines.push(`**${card.creator}** (${card.year}) · \`${card.extent}\` · *${card.areaTag}*`);
  lines.push('');

  // Cross-links with Obsidian [[WikiLinks]]
  lines.push('## Çapraz Bağlantılar');
  if (card.somutlamaLink) {
    const targetWiki = buildNoteWikiName(
      card.somutlamaLink.targetCode,
      card.somutlamaLink.targetTitle
    );
    lines.push(
      `- **Somutlama / Çapraz Bağ:** [[${targetWiki}]] — ${
        card.somutlamaLink.bridgeNote || 'Mekanizma köprüsü'
      }`
    );
  } else {
    lines.push('- **Somutlama / Çapraz Bağ:** *(Eksik — Yetim Bağ)*');
  }

  if (card.karsiAtesLink) {
    const targetWiki = buildNoteWikiName(
      card.karsiAtesLink.targetCode,
      card.karsiAtesLink.targetTitle
    );
    lines.push(
      `- **Karşı-Ateş Bağı:** [[${targetWiki}]] — ${
        card.karsiAtesLink.bridgeNote || 'Karşı-ateş gerilimi'
      }`
    );
  } else {
    lines.push('- **Karşı-Ateş Bağı:** *(Eksik — Yetim Bağ)*');
  }
  lines.push('');

  // Mode A: Theory
  if (card.theoryData) {
    const t = card.theoryData;
    lines.push('## 1. Ön-Kalibrasyon & Standart Açıklama');
    lines.push(`- **Hedeflenen Standart Açıklama:** ${t.standardExplanation || '—'}`);
    lines.push(`- **Açıklanamayan Somut Anomali:** ${t.targetAnomaly || '—'}`);
    lines.push('');

    lines.push('## 2. Çelikleştirilmiş Ana Tez (Steelman) & Kapsam');
    lines.push(`> ${t.steelmanThesis || '—'}`);
    lines.push('');
    lines.push(`- **Dönem:** ${t.scopePeriod || '—'}`);
    lines.push(`- **Coğrafya / Kurum:** ${t.scopeGeographyInstitution || '—'}`);
    lines.push(`- **Sınıf / Aktör Kapsamı:** ${t.scopeClassActor || '—'}`);
    lines.push(
      `- **Adil Temsil Onayı:** ${t.fairRepresentationCheck ? 'Evet (Onaylandı)' : 'Hayır'}`
    );
    lines.push('');

    lines.push('## 3. Nedensel Mekanizma Zinciri');
    t.causalNodes.forEach((node, idx) => {
      lines.push(`- **[${node.code}]** ${node.label || '(Tanımsız düğüm)'}`);
      const edge = t.causalEdges[idx];
      if (edge && t.causalNodes[idx + 1]) {
        lines.push(`  - \`↓ Mekanizma / Kısıt:\` *${edge.mechanism || '(Mekanizma girilmedi)'}*`);
      }
    });
    lines.push('');

    lines.push('## 4. Açık Öncüller & Zorunlu Gizli Öncül');
    lines.push(`- **Açık Öncüller:** ${t.openPremises || '—'}`);
    lines.push(`- **Gizli Öncül:** ${t.hiddenPremise || '—'}`);
    lines.push(`- **Mantıksal Zorunluluk Statüsü:** \`${t.hiddenPremiseMandatory || 'Seçilmedi'}\``);
    lines.push('');

    if (t.selectedMethodCardIds.length > 0) {
      lines.push('## 5. Seçilen Yöntem Kartları');
      for (const mId of t.selectedMethodCardIds) {
        const def = METHOD_CARDS.find((m) => m.id === mId);
        lines.push(`### [${mId}] ${def?.title ?? mId}`);
        if (t.methodCardNotes[mId]) {
          lines.push(t.methodCardNotes[mId]);
        }
      }
      lines.push('');
    }

    lines.push('## 6. Cephane & Ölçüm Disiplini');
    lines.push(`- **Somut Vaka / Veri:** ${t.empiricalAmmoCase || '—'}`);
    lines.push(`- **Ölçüm İhtiyat Notu:** ${t.measurementCaveat || '—'}`);
    lines.push('');

    lines.push('## 7. Öz-Çürütme & Güven Kalibrasyonu');
    lines.push(`- **En Güçlü Karşı-İtiraz:** ${t.strongestCounterObjection || '—'}`);
    lines.push(`- **Yanlışlama / Çöküş Verisi:** ${t.falsificationCriterion || '—'}`);
    lines.push(`- **Epistemik Statü:** **${t.epistemicStatus}**`);
    lines.push('');
  }

  // Mode B: Literary & Aesthetic
  if (card.literaryData) {
    const l = card.literaryData;
    lines.push('## Sol Kenar — Maddi Konum ve Kurumsal Röntgen');
    lines.push('### Beyan vs. Maddi Bağımlılık');
    lines.push(l.moralDeclarationVsMaterialBase || '—');
    lines.push('');
    lines.push('### Söylenemeyen Boşluk (Macherey Testi)');
    lines.push(l.machereyUnsaidGap || '—');
    lines.push('');

    lines.push('## Sağ Kenar — Biçim, Sentaks ve Yüzey Mekaniği');
    lines.push('### Teknik Alet Analizi');
    lines.push(l.technicalApparatus || '—');
    lines.push('');
    lines.push(`### Tek Sayfa Mikro-Söküm (Sayfa: ${l.microDissectionPage || '—'})`);
    lines.push(l.microDissectionAnalysis || '—');
    lines.push('');

    const activePassages = l.passages.filter((p) => p.text.trim());
    if (activePassages.length > 0) {
      lines.push('## Sentaks Antolojisi Kayıtları');
      activePassages.forEach((p, idx) => {
        lines.push(`### Pasaj ${idx + 1} (${p.pageOrSection || 'Sayfa belirtilmedi'})`);
        lines.push(`> ${p.text.replace(/\n/g, '\n> ')}`);
        lines.push('');
        lines.push(`- **Sentaks & Ritim Notu:** ${p.rhythmNote || '—'}`);
        lines.push('');
      });
    }
  }

  // Mode C: Cinema
  if (card.cinemaData) {
    const c = card.cinemaData;
    lines.push('## 5 Reji Parametresi');
    lines.push(`- **Biçimsel Omurga:** ${c.formalSpine || '—'}`);
    lines.push(
      `- **Kamera Yüksekliği, Mesafesi & İç Çerçeveleme / Blokaj:** ${
        c.cameraBlockingFraming || '—'
      }`
    );
    lines.push(`- **Kesme Noktası (Cut) ve Süre Basıncı:** ${c.cutAndDurationPressure || '—'}`);
    lines.push(
      `- **Ses-Görüntü Kontrpuanı & Kadraj Dışı Alan (Hors-Champ):** ${
        c.soundCounterpointHorsChamp || '—'
      }`
    );
    lines.push(
      `- **Duygusal Şantajdan Kaçış Hamlesi (Eksilti):** ${c.antiMelodramaEllipsis || '—'}`
    );
    lines.push('');

    const metrics = calculateSceneMetrics(c.labStartTime, c.labEndTime, c.muteCutCount);
    lines.push('## 20 Dakikalık Geri Sarma Laboratuvarı (Mute & Blind Test)');
    lines.push(`- **Kilit Sahne:** ${c.labSceneTitle || '—'} (\`${c.labStartTime} → ${c.labEndTime}\`)`);
    lines.push(`- **Toplam Kesme Sayısı:** ${c.muteCutCount}`);
    if (metrics.avgShotLength !== null) {
      lines.push(`- **Ortalama Plan Süresi (OPS):** ${metrics.avgShotLength.toFixed(1)} sn`);
    }
    lines.push(`- **Sessiz İzleme (Görsel Blokaj Geometrisi):** ${c.muteBlockingGeometry || '—'}`);
    lines.push(
      `- **Gözü Kapalı Dinleme (Akustik Katman Envanteri):** ${c.blindAcousticInventory || '—'}`
    );
    lines.push('');

    if (c.scratchpadChips.length > 0) {
      lines.push('## Kör Zaman Kodu Defteri');
      for (const chip of c.scratchpadChips) {
        lines.push(`- \`[${chip.formattedTimecode}]\` ${chip.note}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}

function renderSyntaxAnthologyIndex(passages: SyntaxPassageRecord[]): string {
  const lines: string[] = [
    '---',
    'baslik: "Mercek — Sentaks Antolojisi"',
    `guncellendi: "${new Date().toISOString()}"`,
    '---',
    '',
    '# Sentaks Antolojisi (El Yazısı / Klavye Kas Hafızası Kayıtları)',
    '',
  ];

  if (passages.length === 0) {
    lines.push('*Henüz kaydedilmiş pasaj bulunmuyor.*');
    return lines.join('\n');
  }

  for (const p of passages) {
    const noteLink = buildNoteWikiName(p.cardCode, p.workTitle);
    lines.push(`## [[${noteLink}]] — ${p.creator} (${p.pageOrSection || 's. ?'})`);
    lines.push(`> ${p.text.replace(/\n/g, '\n> ')}`);
    lines.push('');
    lines.push(`*Ritim ve Sentaks Notu:* ${p.rhythmNote || '—'}`);
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function downloadJsonBackup(): Promise<void> {
  const bundle = await exportFullVaultBundle();
  const stamp = new Date().toISOString().slice(0, 10);
  const blob = new Blob([JSON.stringify(bundle, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  triggerBlobDownload(blob, `mercek-vault-${stamp}.json`);
}

export async function downloadObsidianMarkdownBundle(): Promise<number> {
  const [cards, passages] = await Promise.all([
    db.cards.toArray(),
    db.syntaxPassages.toArray(),
  ]);

  const zip = new JSZip();
  const root = zip.folder('Mercek-Obsidian-Arsivi');
  if (!root) throw new Error('ZIP klasörü oluşturulamadı.');

  for (const card of cards) {
    const trackFolder = root.folder(card.track);
    const filename = `${buildNoteWikiName(card.code, card.title)}.md`;
    trackFolder?.file(filename, renderCardToObsidianMarkdown(card));
  }

  root.file('00-Sentaks-Antolojisi.md', renderSyntaxAnthologyIndex(passages));

  const indexLines = [
    '# MERCEK // SÖKÜM VE BİÇİM ARŞİVİ — DİZİN',
    '',
    `Toplam Söküm Kartı: **${cards.length}**`,
    `Toplam Sentaks Pasajı: **${passages.length}**`,
    '',
    '## Kartlar',
    ...cards.map(
      (c) =>
        `- [[${buildNoteWikiName(c.code, c.title)}]] — ${c.creator} (${c.cardStatus})`
    ),
  ];
  root.file('00-Mercek-Dizin.md', indexLines.join('\n'));

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const stamp = new Date().toISOString().slice(0, 10);
  triggerBlobDownload(zipBlob, `mercek-obsidian-paket-${stamp}.zip`);
  return cards.length;
}
