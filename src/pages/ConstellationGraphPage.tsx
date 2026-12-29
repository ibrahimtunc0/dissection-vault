import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { AlertTriangle, ArrowUpRight, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { TRACK_META } from '../data/seedCurriculum';
import { db, isOrphanCard } from '../db/vaultDb';
import { TrackCode } from '../types/vault';

interface GraphNode {
  id: string;
  code: string;
  title: string;
  creator: string;
  track: TrackCode;
  hasCard: boolean;
  cardId?: string;
  isOrphan: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface GraphEdge {
  id: string;
  sourceId: string;
  targetId: string;
  kind: 'somutlama' | 'karsi-ates';
  note: string;
}

// Built-in canonical intellectual bridges shown when user enables reference constellation preview
const CANONICAL_PREVIEW_BRIDGES: Array<{
  source: string;
  target: string;
  kind: 'somutlama' | 'karsi-ates';
  note: string;
}> = [
  {
    source: 'kur-01',
    target: 'edb-09',
    kind: 'somutlama',
    note: 'Kalecki’nin işyeri disiplini tezi ↔ Orhan Kemal’in Murtaza bekçi vazife fetişizmi',
  },
  {
    source: 'kur-01',
    target: 'kur-22',
    kind: 'karsi-ates',
    note: 'Kalecki’nin siyasi tam istihdam engeli ↔ Tcherneva’nın MMT Kamu İstihdam Garantisi',
  },
  {
    source: 'kur-25',
    target: 'edb-12',
    kind: 'somutlama',
    note: 'Gramsci Pasif Devrim ↔ Lampedusa Leopar ("Her şeyin aynı kalması için değişmesi")',
  },
  {
    source: 'edb-02',
    target: 'edb-25',
    kind: 'karsi-ates',
    note: 'Brecht Önlem ↔ Koestler Gün Ortasında Karanlık',
  },
  {
    source: 'est-02',
    target: 'est-25',
    kind: 'karsi-ates',
    note: 'Tanizaki Gölgeye Övgü ↔ Koolhaas Junkspace',
  },
  {
    source: 'est-15',
    target: 'sin-03',
    kind: 'somutlama',
    note: 'Schrader Aşkın Üslup kıtlık araçları ↔ Bresson Yankesici el-bakış montajı',
  },
  {
    source: 'sin-09',
    target: 'sin-tr-06',
    kind: 'somutlama',
    note: 'Antonioni temps mort & mekânsal yabancılaşma ↔ NBC Uzak apartman eşiği',
  },
  {
    source: 'kur-08',
    target: 'sin-tr-13',
    kind: 'somutlama',
    note: 'Wright örgütsel otorite rantı ↔ Karaçelik Sarmaşık hacizli gemi hiyerarşisi',
  },
];

export const ConstellationGraphPage: React.FC = () => {
  const navigate = useNavigate();
  const curriculum = useLiveQuery(() => db.curriculum.toArray(), []) ?? [];
  const cards = useLiveQuery(() => db.cards.toArray(), []) ?? [];

  const [showCanonicalPreview, setShowCanonicalPreview] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const shouldUsePreview = cards.length === 0 || showCanonicalPreview;

  const { rawNodes, edges } = useMemo(() => {
    const currMap = new Map(curriculum.map((c) => [c.id, c]));
    const cardByKey = new Map(
      cards.map((c) => [c.curriculumId ?? c.id, c])
    );

    const nodeMap = new Map<string, Omit<GraphNode, 'x' | 'y' | 'vx' | 'vy'>>();
    const builtEdges: GraphEdge[] = [];

    const ensureNode = (key: string, fallbackCode?: string, fallbackTitle?: string, fallbackTrack?: TrackCode) => {
      if (nodeMap.has(key)) return;
      const card = cardByKey.get(key);
      const curr = currMap.get(key);
      if (card) {
        nodeMap.set(key, {
          id: key,
          code: card.code,
          title: card.title,
          creator: card.creator,
          track: card.track,
          hasCard: true,
          cardId: card.id,
          isOrphan: isOrphanCard(card),
        });
      } else if (curr) {
        nodeMap.set(key, {
          id: key,
          code: curr.code,
          title: curr.title,
          creator: curr.creator,
          track: curr.track,
          hasCard: false,
          isOrphan: false,
        });
      } else if (fallbackCode && fallbackTitle && fallbackTrack) {
        nodeMap.set(key, {
          id: key,
          code: fallbackCode,
          title: fallbackTitle,
          creator: '',
          track: fallbackTrack,
          hasCard: false,
          isOrphan: false,
        });
      }
    };

    // Add all user cards & their linked targets
    for (const card of cards) {
      const sourceKey = card.curriculumId ?? card.id;
      ensureNode(sourceKey);

      if (card.somutlamaLink?.targetId) {
        ensureNode(
          card.somutlamaLink.targetId,
          card.somutlamaLink.targetCode,
          card.somutlamaLink.targetTitle,
          card.somutlamaLink.targetTrack
        );
        builtEdges.push({
          id: `e-som-${sourceKey}-${card.somutlamaLink.targetId}`,
          sourceId: sourceKey,
          targetId: card.somutlamaLink.targetId,
          kind: 'somutlama',
          note: card.somutlamaLink.bridgeNote || 'Somutlama / Çapraz Bağ',
        });
      }

      if (card.karsiAtesLink?.targetId) {
        ensureNode(
          card.karsiAtesLink.targetId,
          card.karsiAtesLink.targetCode,
          card.karsiAtesLink.targetTitle,
          card.karsiAtesLink.targetTrack
        );
        builtEdges.push({
          id: `e-kar-${sourceKey}-${card.karsiAtesLink.targetId}`,
          sourceId: sourceKey,
          targetId: card.karsiAtesLink.targetId,
          kind: 'karsi-ates',
          note: card.karsiAtesLink.bridgeNote || 'Karşı-Ateş Bağı',
        });
      }
    }

    // Include canonical preview constellation if vault has 0 cards or toggle is active
    if (shouldUsePreview && curriculum.length > 0) {
      for (const b of CANONICAL_PREVIEW_BRIDGES) {
        ensureNode(b.source);
        ensureNode(b.target);
        if (nodeMap.has(b.source) && nodeMap.has(b.target)) {
          builtEdges.push({
            id: `preview-${b.source}-${b.target}`,
            sourceId: b.source,
            targetId: b.target,
            kind: b.kind,
            note: b.note,
          });
        }
      }
    }

    return {
      rawNodes: Array.from(nodeMap.values()),
      edges: builtEdges,
    };
  }, [curriculum, cards, shouldUsePreview]);

  // Force-directed relaxation simulation
  useEffect(() => {
    const W = 860;
    const H = 540;
    const initialized: GraphNode[] = rawNodes.map((n, idx) => {
      const angle = (idx / Math.max(1, rawNodes.length)) * Math.PI * 2;
      const radius = Math.min(W, H) * 0.32;
      return {
        ...n,
        x: W / 2 + Math.cos(angle) * radius,
        y: H / 2 + Math.sin(angle) * radius,
        vx: 0,
        vy: 0,
      };
    });

    // Run 120 synchronous relaxation steps for crisp deterministic initial layout
    for (let step = 0; step < 120; step++) {
      // Repulsion
      for (let i = 0; i < initialized.length; i++) {
        for (let j = i + 1; j < initialized.length; j++) {
          const a = initialized[i];
          const b = initialized[j];
          const dx = b.x - a.x || 0.1;
          const dy = b.y - a.y || 0.1;
          const distSq = Math.max(400, dx * dx + dy * dy);
          const force = 6500 / distSq;
          const dist = Math.sqrt(distSq);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          a.vx -= fx;
          a.vy -= fy;
          b.vx += fx;
          b.vy += fy;
        }
      }

      // Spring attraction along edges
      for (const edge of edges) {
        const s = initialized.find((n) => n.id === edge.sourceId);
        const t = initialized.find((n) => n.id === edge.targetId);
        if (!s || !t) continue;
        const dx = t.x - s.x;
        const dy = t.y - s.y;
        const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
        const targetDist = 165;
        const k = 0.035;
        const f = (dist - targetDist) * k;
        const fx = (dx / dist) * f;
        const fy = (dy / dist) * f;
        s.vx += fx;
        s.vy += fy;
        t.vx -= fx;
        t.vy -= fy;
      }

      // Center gravity & damping
      for (const n of initialized) {
        n.vx += (W / 2 - n.x) * 0.008;
        n.vy += (H / 2 - n.y) * 0.008;
        n.vx *= 0.78;
        n.vy *= 0.78;
        n.x = Math.max(75, Math.min(W - 75, n.x + n.vx));
        n.y = Math.max(55, Math.min(H - 55, n.y + n.vy));
      }
    }

    setNodes(initialized);
  }, [rawNodes, edges]);

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!draggingId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 860 / rect.width;
    const scaleY = 540 / rect.height;
    const x = Math.max(40, Math.min(820, (e.clientX - rect.left) * scaleX));
    const y = Math.max(40, Math.min(500, (e.clientY - rect.top) * scaleY));
    setNodes((prev) =>
      prev.map((n) => (n.id === draggingId ? { ...n, x, y } : n))
    );
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const orphanCards = cards.filter(isOrphanCard);

  return (
    <div className="max-w-6xl w-full mx-auto px-5 lg:px-8 py-8 space-y-6">
      <header className="border-b border-hairline pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="swiss-label text-vermilion">
            04 // ÇAPRAZ AĞ HARİTASI (TAKIMYILDIZ TOPOLOJİSİ)
          </span>
          <h1 className="editorial-heading text-4xl mt-1">
            Kuram, Edebiyat, Estetik ve Sinema Bağları
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {cards.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCanonicalPreview((v) => !v)}
              className={`editorial-btn px-3 py-1.5 font-mono text-xs ${
                showCanonicalPreview
                  ? 'border-vermilion text-vermilion'
                  : 'bg-elevated text-ash hover:text-ink'
              }`}
            >
              {showCanonicalPreview
                ? 'Örnek Kanon Köprülerini Gizle'
                : 'Örnek Kanon Köprülerini Göster'}
            </button>
          )}

          <div className="flex items-center border border-hairline bg-elevated">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
              className="p-2 text-ash hover:text-ink"
              title="Uzaklaş"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] px-2 text-ash">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
              className="p-2 text-ash hover:text-ink"
              title="Yakınlaş"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="p-2 border-l border-hairline text-ash hover:text-ink"
              title="Sıfırla"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Legend Strip */}
      <div className="border border-hairline bg-elevated px-4 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-4">
          {(['KUR', 'EDB', 'EST', 'SİN'] as TrackCode[]).map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <span
                className="inline-block w-2.5 h-2.5"
                style={{ backgroundColor: TRACK_META[t].colorHex }}
              />
              <span>{t === 'SİN' ? 'SİN / SİN-TR' : t}</span>
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-5 text-[11px]">
          <span className="flex items-center gap-2 text-celadon">
            <span className="inline-block w-6 h-0.5 bg-celadon" />
            Somutlama / Çapraz Bağ
          </span>
          <span className="flex items-center gap-2 text-vermilion">
            <span className="inline-block w-6 border-t-2 border-dashed border-vermilion" />
            Karşı-Ateş Bağı
          </span>
          <span className="flex items-center gap-1.5 text-amber">
            <AlertTriangle className="w-3.5 h-3.5" />
            Yetim Kart Halkası
          </span>
        </div>
      </div>

      {cards.length === 0 && (
        <div className="border border-amber/60 bg-amber/10 px-4 py-2.5 text-xs font-mono text-amber">
          Henüz arşivlenmiş kartınız olmadığı için örnek kanon takımyıldızı gösteriliyor. Herhangi bir düğüme tıklayarak doğrudan sökümünü başlatabilirsiniz.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
        {/* Interactive 2D SVG Canvas */}
        <div className="lg:col-span-3 border border-strong bg-elevated overflow-hidden relative">
          <svg
            ref={svgRef}
            viewBox="0 0 860 540"
            className="w-full h-[460px] lg:h-[540px] select-none cursor-grab active:cursor-grabbing"
            onMouseMove={handleSvgMouseMove}
            onMouseUp={() => setDraggingId(null)}
            onMouseLeave={() => setDraggingId(null)}
          >
            <g
              transform={`translate(${430 * (1 - zoom)}, ${
                270 * (1 - zoom)
              }) scale(${zoom})`}
            >
              {/* Edges */}
              {edges.map((edge) => {
                const s = nodes.find((n) => n.id === edge.sourceId);
                const t = nodes.find((n) => n.id === edge.targetId);
                if (!s || !t) return null;
                const isCounter = edge.kind === 'karsi-ates';
                return (
                  <g key={edge.id}>
                    <line
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
                      stroke={isCounter ? 'var(--accent-vermilion)' : 'var(--accent-celadon)'}
                      strokeWidth={isCounter ? 1.8 : 1.5}
                      strokeDasharray={isCounter ? '6 4' : undefined}
                      opacity={0.85}
                    />
                  </g>
                );
              })}

              {/* Nodes */}
              {nodes.map((node) => {
                const color = TRACK_META[node.track]?.colorHex ?? '#94A3B8';
                const isSelected = selectedNodeId === node.id;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setDraggingId(node.id);
                      setSelectedNodeId(node.id);
                    }}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer"
                  >
                    {/* Orphan warning outer halo */}
                    {node.isOrphan && (
                      <circle
                        r={19}
                        fill="none"
                        stroke="var(--accent-amber)"
                        strokeWidth={1.5}
                        strokeDasharray="3 3"
                      />
                    )}

                    {isSelected && (
                      <circle
                        r={16}
                        fill="none"
                        stroke="var(--text-primary)"
                        strokeWidth={1.2}
                      />
                    )}

                    <circle
                      r={node.hasCard ? 10 : 7.5}
                      fill={color}
                      stroke="var(--bg-canvas)"
                      strokeWidth={2}
                    />

                    <text
                      y={22}
                      textAnchor="middle"
                      fill="var(--text-primary)"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      [{node.code}]
                    </text>
                    <text
                      y={34}
                      textAnchor="middle"
                      fill="var(--text-secondary)"
                      fontSize="9.5"
                      fontFamily="Inter, sans-serif"
                    >
                      {node.title.length > 22
                        ? `${node.title.slice(0, 22)}…`
                        : node.title}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Right Inspector & Orphan List */}
        <aside className="space-y-4">
          <div className="border border-hairline bg-elevated p-4 space-y-3">
            <span className="swiss-label text-vermilion">DÜĞÜM İNCELEYİCİ</span>
            {selectedNode ? (
              <div className="space-y-3">
                <div>
                  <div className="font-mono text-xs text-vermilion font-semibold">
                    [{selectedNode.code}] · {selectedNode.track}
                  </div>
                  <h3 className="editorial-heading text-2xl mt-0.5">
                    {selectedNode.title}
                  </h3>
                  {selectedNode.creator && (
                    <p className="text-xs text-ash">{selectedNode.creator}</p>
                  )}
                </div>

                {selectedNode.isOrphan && (
                  <div className="border border-amber bg-amber/10 px-2.5 py-1.5 font-mono text-[11px] text-amber">
                    Yetim Kart (Bağlantı Eksik)
                  </div>
                )}

                <div className="space-y-1.5">
                  <span className="swiss-label text-ash">BAĞLI HATLAR</span>
                  {edges
                    .filter(
                      (e) =>
                        e.sourceId === selectedNode.id ||
                        e.targetId === selectedNode.id
                    )
                    .map((e) => (
                      <div
                        key={e.id}
                        className="border border-hairline bg-canvas p-2 text-xs space-y-0.5"
                      >
                        <span
                          className={`font-mono text-[10px] uppercase ${
                            e.kind === 'karsi-ates'
                              ? 'text-vermilion'
                              : 'text-celadon'
                          }`}
                        >
                          {e.kind === 'karsi-ates'
                            ? 'KARŞI-ATEŞ BAĞI'
                            : 'SOMUTLAMA BAĞI'}
                        </span>
                        <p className="text-ink/90">{e.note}</p>
                      </div>
                    ))}
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  {selectedNode.hasCard && selectedNode.cardId && (
                    <button
                      type="button"
                      onClick={() => navigate(`/arsiv/${selectedNode.cardId}`)}
                      className="w-full editorial-btn bg-canvas hover:bg-subtle px-3 py-2 font-mono text-xs text-ink flex items-center justify-between"
                    >
                      <span>Monografiyi Oku</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate(`/sokum/${selectedNode.id}`)}
                    className="w-full editorial-btn bg-vermilion text-white border-vermilion hover:opacity-90 px-3 py-2 font-mono text-xs flex items-center justify-between"
                  >
                    <span>
                      {selectedNode.hasCard ? 'Kartı & Bağları Düzenle' : 'Söküme Başla'}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-ash leading-relaxed">
                Bağlantı mekanizmasını görmek veya söküme geçmek için haritadaki herhangi bir düğüme tıklayın (düğümleri sürükleyerek yerleştirebilirsiniz).
              </p>
            )}
          </div>

          <div className="border border-hairline bg-elevated p-4 space-y-2.5">
            <span className="swiss-label text-amber">
              YETİM KART LİSTESİ ({orphanCards.length})
            </span>
            {orphanCards.length === 0 ? (
              <p className="text-xs text-ash">Bağlantısı eksik kart bulunmuyor.</p>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {orphanCards.map((c) => (
                  <Link
                    key={c.id}
                    to={`/sokum/${c.curriculumId ?? c.id}`}
                    className="block border border-hairline bg-canvas hover:border-amber px-2.5 py-2 text-xs"
                  >
                    <span className="font-mono text-vermilion mr-1">[{c.code}]</span>
                    <span className="text-ink">{c.title}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
