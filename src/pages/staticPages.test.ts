import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { ROUTES } from '../data/routes';
import { renderStaticPages } from './staticPages';

const pages = renderStaticPages();

describe('靜態說明頁', () => {
  it('每條路線都有介紹與車站', () => {
    for (const route of ROUTES) expect(pages['lines.html']).toContain(`<section id="${route.id}"`);
    expect(pages['lines.html']).toContain('<td>R28</td><td>淡水</td>');
    expect(pages['lines.html']).not.toContain('undefined');
  });

  it('站內連結都指向存在的頁面', () => {
    for (const html of Object.values(pages)) {
      for (const [, href] of html.matchAll(/href="([a-z]+\.html)"/g)) expect(pages).toHaveProperty([href]);
    }
  });

  it('sitemap 收錄每一頁', () => {
    const sitemap = readFileSync('public/sitemap.xml', 'utf8');
    for (const file of Object.keys(pages)) expect(sitemap).toContain(`/MRTTRACKER/${file}<`);
  });
});
