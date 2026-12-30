import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

// Keep Commander parsing and the response mapping in the test, but never call the API.
function cli(args: string[], response: unknown): string {
  const stub = `globalThis.fetch = async () => Response.json(${JSON.stringify(response)});`;
  const preload = `data:text/javascript,${encodeURIComponent(stub)}`;
  const argv = ['--import', 'tsx', '--import', preload, 'src/cli.ts', ...args];
  return execFileSync(process.execPath, argv, {
    encoding: 'utf8',
  });
}

describe('CLI output', () => {
  it('prints suggestion values as a JSON array or one per line', () => {
    const response = { suggestions: [{ value: 'incident' }, { value: 'incident rules' }] };
    expect(JSON.parse(cli(['suggest', 'incid', '--json'], response))).toEqual(['incident', 'incident rules']);
    expect(cli(['suggest', 'incid'], response).trim().split(/\r?\n/)).toEqual(['incident', 'incident rules']);
  });

  it('outputs an empty array when there are no suggestions', () => {
    expect(JSON.parse(cli(['suggest', 'none', '--json'], { suggestions: [] }))).toEqual([]);
  });

  it('preserves locale fields and numeric counts without printing the table', () => {
    const contentLocales = [{ lang: 'fr-FR', label: 'Français', count: 12345 }];
    expect(JSON.parse(cli(['locales', '--json'], { contentLocales }))).toEqual(contentLocales);
    expect(cli(['locales'], { contentLocales })).toMatch(/^Lang\s+Label\s+Articles/);
  });
});
