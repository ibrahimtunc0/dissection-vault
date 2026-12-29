import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  BookMarked,
  CheckSquare,
  Plus,
  Trash2,
} from 'lucide-react';
import { METHOD_CARDS } from '../../data/methodCards';
import { EpistemicStatus, TheoryModePayload } from '../../types/vault';

interface TheoryWizardProps {
  data: TheoryModePayload;
  onChange: (next: TheoryModePayload) => void;
}

const EPISTEMIC_OPTIONS: EpistemicStatus[] = [
  'Gösterildi',
  'Destekleniyor',
  'Olası',
  'Belirsiz',
  'Reddedildi',
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const TheoryWizard: React.FC<TheoryWizardProps> = ({ data, onChange }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const update = <K extends keyof TheoryModePayload>(
    key: K,
    value: TheoryModePayload[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  // Dynamic Causal Chain (A -> B -> C -> D) handlers
  const handleNodeLabelChange = (index: number, label: string) => {
    const nextNodes = data.causalNodes.map((n, i) =>
      i === index ? { ...n, label } : n
    );
    update('causalNodes', nextNodes);
  };

  const handleEdgeMechanismChange = (edgeIndex: number, mechanism: string) => {
    const nextEdges = [...data.causalEdges];
    if (nextEdges[edgeIndex]) {
      nextEdges[edgeIndex] = { ...nextEdges[edgeIndex], mechanism };
    }
    update('causalEdges', nextEdges);
  };

  const handleAddCausalNode = () => {
    if (data.causalNodes.length >= 8) return;
    const nextIdx = data.causalNodes.length;
    const code = ALPHABET[nextIdx] ?? `N${nextIdx + 1}`;
    const newNode = {
      id: `node-${code.toLowerCase()}-${Date.now()}`,
      code,
      label: '',
    };
    const prevNode = data.causalNodes[data.causalNodes.length - 1];
    const nextNodes = [...data.causalNodes, newNode];
    const nextEdges = prevNode
      ? [
          ...data.causalEdges,
          { fromId: prevNode.id, toId: newNode.id, mechanism: '' },
        ]
      : data.causalEdges;

    onChange({
      ...data,
      causalNodes: nextNodes,
      causalEdges: nextEdges,
    });
  };

  const handleRemoveCausalNode = (index: number) => {
    if (data.causalNodes.length <= 2) return;
    const filtered = data.causalNodes
      .filter((_, i) => i !== index)
      .map((n, idx) => ({ ...n, code: ALPHABET[idx] ?? `N${idx + 1}` }));

    const rebuiltEdges = [];
    for (let i = 0; i < filtered.length - 1; i++) {
      const existing = data.causalEdges[i >= index ? i + 1 : i] ?? data.causalEdges[i];
      rebuiltEdges.push({
        fromId: filtered[i].id,
        toId: filtered[i + 1].id,
        mechanism: existing?.mechanism ?? '',
      });
    }

    onChange({
      ...data,
      causalNodes: filtered,
      causalEdges: rebuiltEdges,
    });
  };

  const toggleMethodCard = (cardId: string) => {
    const exists = data.selectedMethodCardIds.includes(cardId);
    if (exists) {
      update(
        'selectedMethodCardIds',
        data.selectedMethodCardIds.filter((id) => id !== cardId)
      );
      return;
    }
    if (data.selectedMethodCardIds.length >= 2) {
      return;
    }
    update('selectedMethodCardIds', [...data.selectedMethodCardIds, cardId]);
  };

  const updateMethodNote = (cardId: string, note: string) => {
    update('methodCardNotes', {
      ...data.methodCardNotes,
      [cardId]: note,
    });
  };

  return (
    <div className="space-y-8">
      {/* 1. Ön-Kalibrasyon & Standart Açıklama */}
      <section className="border border-hairline bg-elevated p-5 space-y-4">
        <div className="border-b border-hairline pb-3">
          <span className="swiss-label text-vermilion">ADIM 01 // ÖN-KALİBRASYON</span>
          <h3 className="editorial-heading text-2xl mt-0.5">
            Standart Açıklama ve Hedeflenen Anomali
          </h3>
          <p className="text-xs text-ash mt-1">
            “Bu metin hangi yaygın/standart açıklamayı hedef alıyor ve o standart açıklama hangi somut anomaliyi açıklamakta yetersiz kalıyor?”
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="kur-standard-exp" className="block text-xs font-semibold text-ink">
              Hedeflenen Yaygın / Ortodoks Açıklama
            </label>
            <textarea
              id="kur-standard-exp"
              rows={4}
              value={data.standardExplanation}
              onChange={(e) => update('standardExplanation', e.target.value)}
              placeholder="Örn: Kapitalistlerin durgunluk dönemlerinde kamu harcamasıyla yaratılacak tam istihdamı kârları artıracağı için destekleyeceği yönündeki Keynesyen iyimserlik..."
              className="w-full editorial-input px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="kur-target-anomaly" className="block text-xs font-semibold text-ink">
              Standart Açıklamanın Çöktüğü Somut Anomali
            </label>
            <textarea
              id="kur-target-anomaly"
              rows={4}
              value={data.targetAnomaly}
              onChange={(e) => update('targetAnomaly', e.target.value)}
              placeholder="Örn: Yüksek kârlılığa rağmen sanayi patronlarının sürekli tam istihdam politikalarına ve kamu yatırımına karşı sert siyasi blok kurması..."
              className="w-full editorial-input px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* 2. Çelikleştirilmiş Ana Tez (Steelman) & Kapsam */}
      <section className="border border-hairline bg-elevated p-5 space-y-4">
        <div className="border-b border-hairline pb-3">
          <span className="swiss-label text-vermilion">ADIM 02 // ÇELİKLEŞTİRME (STEELMAN)</span>
          <h3 className="editorial-heading text-2xl mt-0.5">
            Karikatürsüz Ana Tez ve Geçerlilik Kapsamı
          </h3>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="kur-steelman" className="block text-xs font-semibold text-ink">
            Tek Cümlelik En Güçlü Ana Tez
          </label>
          <textarea
            id="kur-steelman"
            rows={3}
            value={data.steelmanThesis}
            onChange={(e) => update('steelmanThesis', e.target.value)}
            placeholder="Yazarın iddiasını sloganlaştırmadan, nedensel yüklemiyle birlikte tek bir keskin cümlede kurun..."
            className="w-full editorial-input px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label htmlFor="kur-scope-period" className="block swiss-label text-ash mb-1">
              DÖNEM KAPSAMI
            </label>
            <input
              id="kur-scope-period"
              type="text"
              value={data.scopePeriod}
              onChange={(e) => update('scopePeriod', e.target.value)}
              placeholder="Örn: 1930–1973 Fordist-Keynesyen çevrim"
              className="w-full editorial-input px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="kur-scope-geo" className="block swiss-label text-ash mb-1">
              COĞRAFYA / KURUM KAPSAMI
            </label>
            <input
              id="kur-scope-geo"
              type="text"
              value={data.scopeGeographyInstitution}
              onChange={(e) => update('scopeGeographyInstitution', e.target.value)}
              placeholder="Örn: İleri kapitalist parlamenter demokrasiler"
              className="w-full editorial-input px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="kur-scope-actor" className="block swiss-label text-ash mb-1">
              SINIF / AKTÖR KAPSAMI
            </label>
            <input
              id="kur-scope-actor"
              type="text"
              value={data.scopeClassActor}
              onChange={(e) => update('scopeClassActor', e.target.value)}
              placeholder="Örn: Büyük sanayi sermayesi, rantiye ve sendikalı emek"
              className="w-full editorial-input px-3 py-2 text-xs"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
          <input
            id="kur-fair-rep-check"
            type="checkbox"
            checked={data.fairRepresentationCheck}
            onChange={(e) => update('fairRepresentationCheck', e.target.checked)}
            className="accent-[#D94E34] w-4 h-4"
          />
          <span className="text-xs text-ink font-medium">
            Muhatap bu formülasyonu kendi tezinin adil temsili olarak kabul eder mi?
          </span>
        </label>
      </section>

      {/* 3. İnteraktif Nedensel Mekanizma Zinciri (A -> B -> C Builder) */}
      <section className="border border-hairline bg-elevated p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-3">
          <div>
            <span className="swiss-label text-vermilion">
              ADIM 03 // İNTERAKTİF MEKANİZMA ZİNCİRİ (A → B → C)
            </span>
            <h3 className="editorial-heading text-2xl mt-0.5">
              Nedensel Zincir ve Kurumsal Filtre Haritası
            </h3>
          </div>
          <button
            id="kur-add-node-btn"
            type="button"
            onClick={handleAddCausalNode}
            disabled={data.causalNodes.length >= 8}
            className="editorial-btn bg-canvas hover:bg-subtle px-3 py-1.5 text-xs font-mono flex items-center gap-1.5 text-ink disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5 text-vermilion" />
            <span>HALKA EKLE ({ALPHABET[data.causalNodes.length] ?? '+'})</span>
          </button>
        </div>

        {/* Anti-functionalism warning banner */}
        <div className="border border-amber/70 bg-amber/10 px-3.5 py-2.5 flex items-start gap-2.5 text-xs">
          <AlertTriangle className="w-4 h-4 text-amber shrink-0 mt-0.5" />
          <p className="text-ink leading-relaxed">
            <strong className="font-mono text-amber uppercase mr-1.5">
              Kaba İşlevselcilik Yasağı:
            </strong>
            Sonuçtan sebep türetme; aktörü bu hamleye zorlayan kurumsal kısıtı adlandır.
          </p>
        </div>

        {/* Live Monospace Topology Preview */}
        <div className="bg-canvas border border-hairline p-3 overflow-x-auto">
          <div className="flex items-center gap-2 font-mono text-xs whitespace-nowrap">
            {data.causalNodes.map((node, idx) => (
              <React.Fragment key={node.id}>
                <span className="px-2 py-1 border border-strong bg-elevated text-ink">
                  <strong className="text-vermilion mr-1">[{node.code}]</strong>
                  {node.label ? node.label.slice(0, 32) : '...'}
                </span>
                {idx < data.causalNodes.length - 1 && (
                  <span className="flex items-center gap-1 text-ash">
                    <span>—(</span>
                    <span className="text-celadon">
                      {data.causalEdges[idx]?.mechanism
                        ? data.causalEdges[idx].mechanism.slice(0, 24)
                        : 'mekanizma?'}
                    </span>
                    <span>)</span>
                    <ArrowRight className="w-3.5 h-3.5 text-vermilion" />
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Interactive Node & Arrow Inputs */}
        <div className="space-y-3">
          {data.causalNodes.map((node, idx) => (
            <React.Fragment key={node.id}>
              <div className="bg-canvas border border-hairline p-3.5 flex items-start gap-3">
                <div className="w-8 h-8 border border-vermilion text-vermilion font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                  {node.code}
                </div>
                <div className="flex-1">
                  <label
                    htmlFor={`causal-node-${idx}`}
                    className="block swiss-label text-ash mb-1"
                  >
                    DÜĞÜM {node.code} — YAPISAL DURUM VEYA SONUÇ
                  </label>
                  <input
                    id={`causal-node-${idx}`}
                    type="text"
                    value={node.label}
                    onChange={(e) => handleNodeLabelChange(idx, e.target.value)}
                    placeholder={
                      idx === 0
                        ? 'Başlangıç koşulu / şok (Örn: Kamu harcamasıyla sürekli tam istihdam)'
                        : 'Üretilen kurumsal durum / çıktı...'
                    }
                    className="w-full editorial-input px-3 py-2 text-xs"
                  />
                </div>
                {data.causalNodes.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveCausalNode(idx)}
                    className="text-ash hover:text-vermilion p-1.5 mt-4"
                    title="Düğümü Sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {idx < data.causalNodes.length - 1 && (
                <div className="pl-6 flex items-center gap-3">
                  <div className="flex flex-col items-center text-vermilion shrink-0">
                    <div className="w-px h-2 bg-vermilion" />
                    <ArrowDown className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 border-l-2 border-vermilion bg-subtle/60 px-3 py-2">
                    <label
                      htmlFor={`causal-edge-${idx}`}
                      className="block font-mono text-[10px] uppercase tracking-wider text-vermilion mb-1"
                    >
                      OK ETİKETİ ({node.code} → {data.causalNodes[idx + 1].code}): MEKANİZMA / KURUMSAL FİLTRE / TEŞVİK *
                    </label>
                    <input
                      id={`causal-edge-${idx}`}
                      type="text"
                      value={data.causalEdges[idx]?.mechanism ?? ''}
                      onChange={(e) => handleEdgeMechanismChange(idx, e.target.value)}
                      placeholder="Bu geçişi zorlayan somut kurumsal kısıt, bilanço baskısı veya yaptırım ne?"
                      className="w-full editorial-input px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* 4. Açık Öncüller vs. Zorunlu Gizli Öncül */}
      <section className="border border-hairline bg-elevated p-5 space-y-4">
        <div className="border-b border-hairline pb-3">
          <span className="swiss-label text-vermilion">ADIM 04 // ÖNCÜL DENETİMİ</span>
          <h3 className="editorial-heading text-2xl mt-0.5">
            Açık Öncüller ve Zorunlu Gizli Öncül
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="kur-open-premises" className="block text-xs font-semibold text-ink">
              Metnin Açıkça Beyan Ettiği Öncüller
            </label>
            <textarea
              id="kur-open-premises"
              rows={4}
              value={data.openPremises}
              onChange={(e) => update('openPremises', e.target.value)}
              placeholder="Yazarın kanıt veya kalkış noktası olarak açıkça masaya koyduğu öncüller..."
              className="w-full editorial-input px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="kur-hidden-premise" className="block text-xs font-semibold text-ink">
              Metnin Söylemeden Yaslandığı Gizli Öncül
            </label>
            <textarea
              id="kur-hidden-premise"
              rows={4}
              value={data.hiddenPremise}
              onChange={(e) => update('hiddenPremise', e.target.value)}
              placeholder="Hangi yazılmamış varsayım çekilirse yukarıdaki nedensel zincir kopar?"
              className="w-full editorial-input px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="bg-canvas border border-hairline p-3.5 space-y-2">
          <span className="block text-xs font-medium text-ink">
            Mantıksal Zorunluluk Denetimi: Bu gizli öncül sonucun çıkması için mantıksal olarak ZORUNLU mu, yoksa yalnızca olası bir varsayım mı?
          </span>
          <div className="flex flex-wrap gap-2">
            {(['Zorunlu', 'Olası Varsayım'] as const).map((opt) => (
              <button
                key={opt}
                id={`kur-hidden-toggle-${opt === 'Zorunlu' ? 'mandatory' : 'optional'}`}
                type="button"
                onClick={() => update('hiddenPremiseMandatory', opt)}
                className={`editorial-btn px-3 py-1.5 font-mono text-xs ${
                  data.hiddenPremiseMandatory === opt
                    ? 'bg-vermilion text-white border-vermilion'
                    : 'bg-elevated text-ash hover:text-ink'
                }`}
              >
                {opt === 'Zorunlu'
                  ? '■ MANTIKSAL OLARAK ZORUNLU KOŞUL'
                  : '□ YALNIZCA OLASI BİR VARSAYIM'}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Yöntem Kartı Seçici (Max 2 Method Cards Drawer) */}
      <section className="border border-hairline bg-elevated p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-3">
          <div>
            <span className="swiss-label text-vermilion">
              ADIM 05 // YÖNTEM KARTI SEÇİCİ (EN FAZLA 2 KART)
            </span>
            <h3 className="editorial-heading text-2xl mt-0.5">
              Analitik Operasyon ve Denetim Soruları
            </h3>
          </div>
          <button
            id="kur-method-drawer-btn"
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="editorial-btn bg-canvas hover:bg-subtle px-3.5 py-2 text-xs font-mono flex items-center gap-2 text-ink"
          >
            <BookMarked className="w-3.5 h-3.5 text-vermilion" />
            <span>
              {drawerOpen ? 'ÇEKMECEYİ KAPAT' : '10 YÖNTEM KARTI ÇEKMECESİ'} (
              {data.selectedMethodCardIds.length}/2)
            </span>
          </button>
        </div>

        {drawerOpen && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-canvas border border-strong p-3.5">
            {METHOD_CARDS.map((mc) => {
              const selected = data.selectedMethodCardIds.includes(mc.id);
              const disabled = !selected && data.selectedMethodCardIds.length >= 2;
              return (
                <button
                  key={mc.id}
                  id={`method-card-option-${mc.id}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleMethodCard(mc.id)}
                  className={`text-left p-3 border transition-colors ${
                    selected
                      ? 'border-vermilion bg-vermilion/10'
                      : 'border-hairline bg-elevated hover:bg-subtle disabled:opacity-40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-vermilion font-semibold">
                      [{mc.id}] {mc.title}
                    </span>
                    {selected && <CheckSquare className="w-3.5 h-3.5 text-vermilion" />}
                  </div>
                  <p className="text-xs text-ash mt-1 leading-snug">{mc.shortDesc}</p>
                </button>
              );
            })}
          </div>
        )}

        {data.selectedMethodCardIds.length === 0 ? (
          <p className="text-xs font-mono text-ash">
            Çekmeceden en fazla 2 yöntem kartı seçerek operasyonel denetim sorularını forma çağırın.
          </p>
        ) : (
          <div className="space-y-4">
            {data.selectedMethodCardIds.map((mId) => {
              const def = METHOD_CARDS.find((m) => m.id === mId);
              if (!def) return null;
              return (
                <div
                  key={mId}
                  className="bg-canvas border border-strong p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs text-vermilion font-semibold">
                        [{def.id}] {def.title}
                      </span>
                      <p className="text-xs text-amber mt-0.5">
                        Tuzak Uyarısı: {def.trapWarning}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleMethodCard(mId)}
                      className="font-mono text-[10px] text-ash hover:text-vermilion uppercase"
                    >
                      KALDIR
                    </button>
                  </div>

                  <ul className="space-y-1.5 pl-4 list-disc text-xs text-ink/90">
                    {def.controlQuestions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ul>

                  <textarea
                    rows={3}
                    value={data.methodCardNotes[mId] ?? ''}
                    onChange={(e) => updateMethodNote(mId, e.target.value)}
                    placeholder={`${def.title} denetim sorularına metin üzerinden yanıtınız...`}
                    className="w-full editorial-input px-3 py-2 text-xs"
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. Cephane (Somut Vaka / Veri & Ölçüm Disiplini) */}
      <section className="border border-hairline bg-elevated p-5 space-y-4">
        <div className="border-b border-hairline pb-3">
          <span className="swiss-label text-vermilion">ADIM 06 // AMPİRİK CEPHANE</span>
          <h3 className="editorial-heading text-2xl mt-0.5">
            Somut Vaka / Veri ve Ölçüm İhtiyatı
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="kur-ammo" className="block text-xs font-semibold text-ink">
              Tarihsel Vaka, Yasa, Bütçe Kuralı veya Ampirik Gösterge
            </label>
            <textarea
              id="kur-ammo"
              rows={3}
              value={data.empiricalAmmoCase}
              onChange={(e) => update('empiricalAmmoCase', e.target.value)}
              placeholder="Soyut tartışmada masaya vurulacak somut tarihsel örnek, istatistik serisi veya kurumsal madde..."
              className="w-full editorial-input px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="kur-caveat" className="block text-xs font-semibold text-ink">
              Ölçüm Disiplini & Veri İhtiyat Notu
            </label>
            <textarea
              id="kur-caveat"
              rows={3}
              value={data.measurementCaveat}
              onChange={(e) => update('measurementCaveat', e.target.value)}
              placeholder="Kullanılan gösterge neyi ölçüyor, neyi gizliyor? (Örn: GSYH muhasebesi, resmi işsizlik tanımı, deflatör seçimi)..."
              className="w-full editorial-input px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* 7. Öz-Çürütme & Güven Kalibrasyonu */}
      <section className="border border-hairline bg-elevated p-5 space-y-4">
        <div className="border-b border-hairline pb-3">
          <span className="swiss-label text-vermilion">ADIM 07 // ÖZ-ÇÜRÜTME & KALİBRASYON</span>
          <h3 className="editorial-heading text-2xl mt-0.5">
            Yanlışlanabilirlik Eşiği ve Epistemik Statü
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="kur-counter" className="block text-xs font-semibold text-ink">
              Bu Teze Yöneltilebilecek En Güçlü Karşı-İtiraz
            </label>
            <textarea
              id="kur-counter"
              rows={3}
              value={data.strongestCounterObjection}
              onChange={(e) => update('strongestCounterObjection', e.target.value)}
              placeholder="Tezin en savunmasız eklem yerine yapılabilecek en ciddi metodolojik veya tarihsel itiraz..."
              className="w-full editorial-input px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="kur-falsify" className="block text-xs font-semibold text-ink">
              Çöküş / Zayıflama Verisi (Yanlışlama Koşulu)
            </label>
            <textarea
              id="kur-falsify"
              rows={3}
              value={data.falsificationCriterion}
              onChange={(e) => update('falsificationCriterion', e.target.value)}
              placeholder="Hangi somut ampirik veri veya karşılaştırmalı vaka gelirse bu tez zayıflar ya da çöker?"
              className="w-full editorial-input px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="pt-1">
          <span className="block swiss-label text-ash mb-2">EPİSTEMİK STATÜ SEÇİCİ</span>
          <div className="flex flex-wrap gap-2">
            {EPISTEMIC_OPTIONS.map((status) => (
              <button
                key={status}
                id={`epistemic-btn-${status}`}
                type="button"
                onClick={() => update('epistemicStatus', status)}
                className={`editorial-btn px-3.5 py-1.5 font-mono text-xs ${
                  data.epistemicStatus === status
                    ? 'bg-vermilion text-white border-vermilion'
                    : 'bg-canvas text-ash hover:text-ink'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
