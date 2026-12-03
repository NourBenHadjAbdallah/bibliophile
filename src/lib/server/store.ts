// Where the dashboard saves files.
//  - On your computer: straight into the project folder (src/content, public/uploads, …).
//  - Online: as commits to the GitHub repository (needs GITHUB_TOKEN + GITHUB_REPO), which makes
//    the host rebuild and publish the site automatically.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { env } from './env';

export interface Store {
  mode: 'files' | 'github';
  listDir(dir: string): Promise<string[]>;
  read(file: string): Promise<string | null>;
  write(file: string, content: string | Uint8Array, message: string): Promise<void>;
  remove(file: string, message: string): Promise<void>;
}

const ALLOWED_ROOTS = ['src/content/', 'src/data/', 'public/uploads/'];

/** Rejects any path outside the folders the dashboard is allowed to touch. */
function safe(rel: string): string {
  const norm = path.posix.normalize(rel.replace(/\\/g, '/'));
  if (norm.startsWith('..') || path.posix.isAbsolute(norm) || !ALLOWED_ROOTS.some((r) => norm.startsWith(r) || norm + '/' === r)) {
    throw new Error('path not allowed: ' + rel);
  }
  return norm;
}

class FileStore implements Store {
  mode = 'files' as const;
  root = process.cwd();
  abs(rel: string) { return path.join(this.root, safe(rel)); }
  async listDir(dir: string) {
    try { return (await fs.readdir(this.abs(dir))).sort(); } catch { return []; }
  }
  async read(file: string) {
    try { return await fs.readFile(this.abs(file), 'utf8'); } catch { return null; }
  }
  async write(file: string, content: string | Uint8Array) {
    const p = this.abs(file);
    await fs.mkdir(path.dirname(p), { recursive: true });
    await fs.writeFile(p, content);
  }
  async remove(file: string) { await fs.rm(this.abs(file), { force: true }); }
}

class GitHubStore implements Store {
  mode = 'github' as const;
  constructor(private token: string, private repo: string, private branch: string) {}
  private url(file: string) {
    const p = safe(file).split('/').map(encodeURIComponent).join('/');
    return `https://api.github.com/repos/${this.repo}/contents/${p}`;
  }
  private async gh(url: string, init: RequestInit = {}) {
    const res = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'bibliophiles-sousse-admin',
        ...(init.headers ?? {}),
      },
    });
    return res;
  }
  private async sha(file: string): Promise<string | undefined> {
    const res = await this.gh(`${this.url(file)}?ref=${encodeURIComponent(this.branch)}`);
    if (res.status === 404) return undefined;
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    return (await res.json()).sha;
  }
  async listDir(dir: string) {
    const res = await this.gh(`${this.url(dir)}?ref=${encodeURIComponent(this.branch)}`);
    if (res.status === 404) return [];
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const items = await res.json();
    return (Array.isArray(items) ? items : []).filter((i) => i.type === 'file').map((i) => i.name).sort();
  }
  async read(file: string) {
    const res = await this.gh(`${this.url(file)}?ref=${encodeURIComponent(this.branch)}`, {
      headers: { Accept: 'application/vnd.github.raw+json' },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    return await res.text();
  }
  async write(file: string, content: string | Uint8Array, message: string) {
    const bytes = typeof content === 'string' ? new TextEncoder().encode(content) : content;
    const res = await this.gh(this.url(file), {
      method: 'PUT',
      body: JSON.stringify({ message, content: Buffer.from(bytes).toString('base64'), branch: this.branch, sha: await this.sha(file) }),
    });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
  }
  async remove(file: string, message: string) {
    const sha = await this.sha(file);
    if (!sha) return;
    const res = await this.gh(this.url(file), { method: 'DELETE', body: JSON.stringify({ message, sha, branch: this.branch }) });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
  }
}

export function getStore(): Store {
  const token = env('GITHUB_TOKEN');
  const repo = env('GITHUB_REPO');
  if (token && repo) return new GitHubStore(token, repo, env('GITHUB_BRANCH') || 'main');
  return new FileStore();
}
