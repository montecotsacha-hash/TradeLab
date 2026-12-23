import { describe, expect, it } from 'vitest';
import { fetchLatestRelease } from './appUpdate';

describe('Dernière release GitHub', () => {
  it('lit l’API latest puis retombe sur la liste des releases', async () => {
    const calls: string[] = [];
    const fakeFetch = (async (url: string | URL | Request) => {
      calls.push(String(url));
      if (String(url).endsWith('/latest')) {
        return new Response('indisponible', { status: 404 });
      }
      return new Response(JSON.stringify([{ tag_name: 'v2.0.0' }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as unknown as typeof fetch;

    const release = await fetchLatestRelease(fakeFetch);

    expect(release.tag_name).toBe('v2.0.0');
    expect(calls).toHaveLength(2);
    expect(calls[0]).toContain('/releases/latest');
    expect(calls[1]).toContain('/releases?per_page=1');
  });
});
