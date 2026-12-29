import React, { useRef, useState } from 'react';
import {
  CloudDownload,
  CloudUpload,
  Download,
  FileArchive,
  Moon,
  ShieldCheck,
  Sun,
  Upload,
} from 'lucide-react';
import { useUI } from '../context/UIContext';
import { importFullVaultBundle } from '../db/vaultDb';
import {
  downloadJsonBackup,
  downloadObsidianMarkdownBundle,
} from '../services/exporters';
import {
  loadGitHubSyncConfig,
  pullVaultFromGitHub,
  pushVaultToGitHub,
  saveGitHubSyncConfig,
} from '../services/githubSync';
import { GitHubSyncConfig, VaultExportBundle } from '../types/vault';

export const SyncSettingsPage: React.FC = () => {
  const { theme, setTheme } = useUI();
  const [config, setConfig] = useState<GitHubSyncConfig>(() =>
    loadGitHubSyncConfig()
  );
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveConfig = () => {
    saveGitHubSyncConfig(config);
    setStatusMessage({
      type: 'ok',
      text: 'GitHub senkronizasyon ayarları yalnızca bu tarayıcının yerel deposuna (localStorage) kaydedildi.',
    });
  };

  const handlePush = async () => {
    try {
      setBusyAction('push');
      setStatusMessage(null);
      saveGitHubSyncConfig(config);
      const res = await pushVaultToGitHub(config);
      setConfig(loadGitHubSyncConfig());
      setStatusMessage({
        type: 'ok',
        text: `Arşiv GitHub deposuna gönderildi (Commit: ${res.commitSha} · ${new Date(
          res.syncedAt
        ).toLocaleTimeString('tr-TR')}).`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'GitHub gönderme hatası.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePull = async () => {
    try {
      setBusyAction('pull');
      setStatusMessage(null);
      saveGitHubSyncConfig(config);
      const res = await pullVaultFromGitHub(config);
      setConfig(loadGitHubSyncConfig());
      setStatusMessage({
        type: 'ok',
        text: `GitHub'dan çekildi: ${res.cardsCount} söküm kartı ve ${res.curriculumCount} müfredat kaydı birleştirildi.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'GitHub çekme hatası.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleJsonImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as VaultExportBundle;
      const res = await importFullVaultBundle(parsed);
      setStatusMessage({
        type: 'ok',
        text: `JSON yedeği başarıyla yüklendi (${res.cardsCount} kart, ${res.curriculumCount} müfredat eseri).`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text:
          err instanceof Error
            ? err.message
            : 'Geçersiz JSON yedek dosyası.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleObsidianExport = async () => {
    try {
      setBusyAction('obsidian');
      const count = await downloadObsidianMarkdownBundle();
      setStatusMessage({
        type: 'ok',
        text: `Obsidian Markdown paketi indirildi (${count} kart + Sentaks Antolojisi + YAML & [[WikiLink]] bağlantıları).`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Obsidian dışa aktarım hatası.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="max-w-4xl w-full mx-auto px-5 lg:px-8 py-8 space-y-8">
      <header className="border-b border-hairline pb-5">
        <span className="swiss-label text-vermilion">
          07 // SENKRONİZASYON, YEDEKLEME VE GÖRÜNÜM AYARLARI
        </span>
        <h1 className="editorial-heading text-4xl mt-1">
          3 Katmanlı Veri Sürekliliği Mimarisi
        </h1>
        <p className="text-xs text-ash mt-1">
          Sunucusuz sıfır-veri-kaybı mimarisi: 1) Dexie IndexedDB otomatik kayıt, 2) Özel GitHub veri deposu köprüsü, 3) Tek tıkla JSON ve Obsidian Markdown paketi.
        </p>
      </header>

      {statusMessage && (
        <div
          className={`border px-4 py-3 text-xs font-mono ${
            statusMessage.type === 'ok'
              ? 'border-celadon bg-celadon/10 text-celadon'
              : 'border-vermilion bg-vermilion/10 text-vermilion'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Tier 2: GitHub Repo Cloud Sync */}
      <section className="border border-hairline bg-elevated p-6 space-y-5">
        <div className="border-b border-hairline pb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="swiss-label text-vermilion">
              KATMAN 02 // GITHUB REPO BULUT SENKRONİZASYONU
            </span>
            <h2 className="editorial-heading text-2xl mt-0.5">
              Sunucusuz GitHub REST API Veri Köprüsü
            </h2>
          </div>
          {config.lastSyncedAt && (
            <span className="font-mono text-[11px] text-ash">
              SON SENKRON: {new Date(config.lastSyncedAt).toLocaleString('tr-TR')}
            </span>
          )}
        </div>

        <div className="border border-hairline bg-canvas p-3.5 flex items-start gap-2.5 text-xs text-ash">
          <ShieldCheck className="w-4 h-4 text-celadon shrink-0 mt-0.5" />
          <p>
            Kişisel Erişim Anahtarınız (Fine-grained PAT: <code className="font-mono text-ink">Contents: Read & Write</code>) hiçbir sunucuya veya kaynak koda yazılmaz; yalnızca tarayıcınızın yerel belleğinde tutulur. Uygulama açık bir GitHub Pages reposunda çalışırken verilerinizi ayrı bir <strong>özel (private)</strong> repoda saklayabilirsiniz.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="gh-pat-input" className="block swiss-label text-ash mb-1">
              GITHUB PERSONAL ACCESS TOKEN (PAT)
            </label>
            <input
              id="gh-pat-input"
              type="password"
              value={config.token}
              onChange={(e) => setConfig({ ...config, token: e.target.value })}
              placeholder="github_pat_... veya ghp_..."
              className="w-full editorial-input px-3 py-2 text-xs font-mono"
            />
          </div>

          <div>
            <label htmlFor="gh-repo-input" className="block swiss-label text-ash mb-1">
              HEDEF DEPO (KULLANICI/DEPO-ADI)
            </label>
            <input
              id="gh-repo-input"
              type="text"
              value={config.ownerRepo}
              onChange={(e) =>
                setConfig({ ...config, ownerRepo: e.target.value })
              }
              placeholder="ibrahimtunc0/mercek-ozel-arsiv"
              className="w-full editorial-input px-3 py-2 text-xs font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="gh-branch-input" className="block swiss-label text-ash mb-1">
                DAL (BRANCH)
              </label>
              <input
                id="gh-branch-input"
                type="text"
                value={config.branch}
                onChange={(e) => setConfig({ ...config, branch: e.target.value })}
                placeholder="main"
                className="w-full editorial-input px-3 py-2 text-xs font-mono"
              />
            </div>
            <div>
              <label htmlFor="gh-path-input" className="block swiss-label text-ash mb-1">
                DOSYA YOLU
              </label>
              <input
                id="gh-path-input"
                type="text"
                value={config.filePath}
                onChange={(e) =>
                  setConfig({ ...config, filePath: e.target.value })
                }
                placeholder="vault/mercek-vault.json"
                className="w-full editorial-input px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-hairline">
          <button
            type="button"
            onClick={handleSaveConfig}
            className="editorial-btn bg-canvas hover:bg-subtle px-3.5 py-2 font-mono text-xs text-ink"
          >
            Ayarları Tarayıcıya Kaydet
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="gh-pull-btn"
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handlePull()}
              className="editorial-btn bg-canvas hover:bg-subtle px-4 py-2 font-mono text-xs text-ink flex items-center gap-1.5 disabled:opacity-50"
            >
              <CloudDownload className="w-3.5 h-3.5 text-celadon" />
              <span>
                {busyAction === 'pull' ? 'ÇEKİLİYOR...' : "GitHub'dan Çek (Pull)"}
              </span>
            </button>

            <button
              id="gh-push-btn"
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handlePush()}
              className="editorial-btn bg-vermilion text-white border-vermilion hover:opacity-90 px-4 py-2 font-mono text-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>
                {busyAction === 'push' ? 'GÖNDERİLİYOR...' : "GitHub'a Gönder (Push)"}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Tier 3: 1-Click JSON Backup & Obsidian Markdown Bundle */}
      <section className="border border-hairline bg-elevated p-6 space-y-5">
        <div className="border-b border-hairline pb-3">
          <span className="swiss-label text-celadon">
            KATMAN 03 // TEK TIKLA YEDEK & OBSIDIAN MARKDOWN PAKETİ
          </span>
          <h2 className="editorial-heading text-2xl mt-0.5">
            Taşınabilir Arşiv Çıktıları
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-hairline bg-canvas p-4 flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-ink">Tam Arşiv JSON Yedeği</h3>
              <p className="text-xs text-ash mt-1">
                Tüm söküm kartları, müfredat ilerlemesi, sentaks pasajları ve zaman kodlarını tek dosyada indirir.
              </p>
            </div>
            <button
              id="export-json-btn"
              type="button"
              onClick={() => void downloadJsonBackup()}
              className="w-full editorial-btn bg-elevated hover:bg-subtle px-3 py-2 font-mono text-xs text-ink flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-vermilion" />
              <span>.JSON YEDEK İNDİR</span>
            </button>
          </div>

          <div className="border border-hairline bg-canvas p-4 flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-ink">JSON Yedeğinden Geri Yükle</h3>
              <p className="text-xs text-ash mt-1">
                Daha önce indirdiğiniz <code className="font-mono">.json</code> arşiv paketini mevcut veritabanıyla birleştirir.
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleJsonImport(e)}
              className="hidden"
            />
            <button
              id="import-json-btn"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full editorial-btn bg-elevated hover:bg-subtle px-3 py-2 font-mono text-xs text-ink flex items-center justify-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5 text-celadon" />
              <span>.JSON YEDEK YÜKLE</span>
            </button>
          </div>

          <div className="border border-hairline bg-canvas p-4 flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-ink">Obsidian Markdown Paketi</h3>
              <p className="text-xs text-ash mt-1">
                YAML üstverili ve <code className="font-mono">[[WikiLink]]</code> çapraz bağlantılı <code className="font-mono">.md</code> dosyalarından oluşan ZIP arşivi üretir.
              </p>
            </div>
            <button
              id="export-obsidian-btn"
              type="button"
              disabled={busyAction === 'obsidian'}
              onClick={() => void handleObsidianExport()}
              className="w-full editorial-btn bg-vermilion text-white border-vermilion hover:opacity-90 px-3 py-2 font-mono text-xs flex items-center justify-center gap-1.5"
            >
              <FileArchive className="w-3.5 h-3.5" />
              <span>OBSIDIAN .ZIP İNDİR</span>
            </button>
          </div>
        </div>
      </section>

      {/* Dual Editorial Theme Switcher */}
      <section className="border border-hairline bg-elevated p-6 space-y-4">
        <div className="border-b border-hairline pb-3">
          <span className="swiss-label text-ash">GÖRSEL OKUMA REJİMİ</span>
          <h2 className="editorial-heading text-2xl mt-0.5">
            Çift Tema: Karanlık Oda & Monografi Kâğıdı
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            id="settings-theme-darkroom"
            type="button"
            onClick={() => setTheme('darkroom')}
            className={`text-left p-4 border transition-colors ${
              theme === 'darkroom'
                ? 'border-vermilion bg-subtle'
                : 'border-hairline bg-canvas hover:bg-subtle/60'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold flex items-center gap-2">
                <Moon className="w-3.5 h-3.5 text-vermilion" />
                KARANLIK ODA (DARKROOM)
              </span>
              <span className="font-mono text-[10px] text-ash">#0D0D0C</span>
            </div>
            <p className="text-xs text-ash mt-1.5">
              Mat obsidyen zemin, gümüş-jelatin sıcak metin ve konstrüktivist vermilyon vurgu. Gece okuması ve film sökümü için varsayılan mod.
            </p>
          </button>

          <button
            id="settings-theme-monograph"
            type="button"
            onClick={() => setTheme('monograph')}
            className={`text-left p-4 border transition-colors ${
              theme === 'monograph'
                ? 'border-vermilion bg-subtle'
                : 'border-hairline bg-canvas hover:bg-subtle/60'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold flex items-center gap-2">
                <Sun className="w-3.5 h-3.5 text-vermilion" />
                MONOGRAFİ KÂĞIDI (PAPER)
              </span>
              <span className="font-mono text-[10px] text-ash">#F3EFE6</span>
            </div>
            <p className="text-xs text-ash mt-1.5">
              Kuşesiz kemik kâğıt dokusu, keskin matbaa mürekkebi ve ince cetvel çizgileri. Gündüz kuram ve edebiyat çalışması için.
            </p>
          </button>
        </div>
      </section>
    </div>
  );
};
