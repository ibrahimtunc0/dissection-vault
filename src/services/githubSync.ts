import {
  exportFullVaultBundle,
  importFullVaultBundle,
} from '../db/vaultDb';
import { GitHubSyncConfig, VaultExportBundle } from '../types/vault';

const STORAGE_KEY = 'mercek_github_sync_v1';

export function loadGitHubSyncConfig(): GitHubSyncConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        token: '',
        ownerRepo: '',
        branch: 'main',
        filePath: 'vault/mercek-vault.json',
      };
    }
    const parsed = JSON.parse(raw) as Partial<GitHubSyncConfig>;
    return {
      token: parsed.token ?? '',
      ownerRepo: parsed.ownerRepo ?? '',
      branch: parsed.branch || 'main',
      filePath: parsed.filePath || 'vault/mercek-vault.json',
      lastSyncedAt: parsed.lastSyncedAt,
    };
  } catch {
    return {
      token: '',
      ownerRepo: '',
      branch: 'main',
      filePath: 'vault/mercek-vault.json',
    };
  }
}

export function saveGitHubSyncConfig(config: GitHubSyncConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

function encodeUtf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary);
}

function decodeBase64ToUtf8(base64: string): string {
  const clean = base64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder('utf-8').decode(bytes);
}

function buildContentsUrl(config: GitHubSyncConfig): string {
  const [owner, repo] = config.ownerRepo.trim().split('/');
  if (!owner || !repo) {
    throw new Error('Hedef depo formatı "kullanici/depo-adi" şeklinde olmalıdır.');
  }
  const cleanPath = config.filePath.trim().replace(/^\/+/, '');
  if (!cleanPath) {
    throw new Error('Dosya yolu boş bırakılamaz (örn. vault/mercek-vault.json).');
  }
  return `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
    repo
  )}/contents/${cleanPath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/')}`;
}

export async function pushVaultToGitHub(config: GitHubSyncConfig): Promise<{
  commitSha: string;
  syncedAt: string;
}> {
  if (!config.token.trim()) {
    throw new Error('GitHub Kişisel Erişim Anahtarı (PAT) gerekli.');
  }
  const baseUrl = buildContentsUrl(config);
  const branch = config.branch.trim() || 'main';
  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.token.trim()}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  // 1. Check existing file SHA on target branch
  let existingSha: string | undefined;
  const getRes = await fetch(`${baseUrl}?ref=${encodeURIComponent(branch)}`, {
    method: 'GET',
    headers,
  });

  if (getRes.ok) {
    const meta = (await getRes.json()) as { sha?: string };
    existingSha = meta.sha;
  } else if (getRes.status !== 404) {
    const errText = await getRes.text();
    throw new Error(`GitHub okuma hatası (${getRes.status}): ${errText.slice(0, 180)}`);
  }

  // 2. Serialize vault & push
  const bundle = await exportFullVaultBundle();
  const jsonText = JSON.stringify(bundle, null, 2);
  const syncedAt = new Date().toISOString();

  const bodyPayload: Record<string, unknown> = {
    message: `mercek: arşiv senkronizasyonu (${syncedAt})`,
    content: encodeUtf8ToBase64(jsonText),
    branch,
  };
  if (existingSha) {
    bodyPayload.sha = existingSha;
  }

  const putRes = await fetch(baseUrl, {
    method: 'PUT',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(bodyPayload),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`GitHub yazma hatası (${putRes.status}): ${errText.slice(0, 220)}`);
  }

  const putData = (await putRes.json()) as { commit?: { sha?: string } };
  const updatedConfig: GitHubSyncConfig = { ...config, lastSyncedAt: syncedAt };
  saveGitHubSyncConfig(updatedConfig);

  return {
    commitSha: putData.commit?.sha?.slice(0, 7) ?? 'ok',
    syncedAt,
  };
}

export async function pullVaultFromGitHub(config: GitHubSyncConfig): Promise<{
  cardsCount: number;
  curriculumCount: number;
  syncedAt: string;
}> {
  if (!config.token.trim()) {
    throw new Error('GitHub Kişisel Erişim Anahtarı (PAT) gerekli.');
  }
  const baseUrl = buildContentsUrl(config);
  const branch = config.branch.trim() || 'main';

  const res = await fetch(`${baseUrl}?ref=${encodeURIComponent(branch)}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${config.token.trim()}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub çekme hatası (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = (await res.json()) as { content?: string; encoding?: string };
  if (!data.content) {
    throw new Error('GitHub üzerindeki dosyada içerik bulunamadı.');
  }

  const decoded = decodeBase64ToUtf8(data.content);
  const bundle = JSON.parse(decoded) as VaultExportBundle;
  const result = await importFullVaultBundle(bundle);
  const syncedAt = new Date().toISOString();
  saveGitHubSyncConfig({ ...config, lastSyncedAt: syncedAt });

  return {
    ...result,
    syncedAt,
  };
}
