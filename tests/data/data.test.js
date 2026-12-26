import { filterRecords, present, toCsv } from '../../src/lib/adminRecords';
import { describe, it, expect } from 'vitest';
import { SIDEBAR_NAV_ITEMS, isTypingTarget } from '../../src/data/navigation';
import { COLOR_THEMES, getColorThemeOption } from '../../src/data/colorThemes';
import { BACKGROUND_PATTERNS, getBackgroundPatternOption } from '../../src/data/backgroundPatterns';
import * as persolContent from '../../src/data/persolContent';
import { t } from '../../src/lib/lang';
import fa from '../../src/lang/fa.json';
import en from '../../src/lang/en.json';

describe('navigation data', () => {
  it('exposes the full sidebar with unique ids, labels, icons and shortcuts', () => {
    expect(SIDEBAR_NAV_ITEMS.length).toBeGreaterThanOrEqual(8);
    const ids = SIDEBAR_NAV_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of SIDEBAR_NAV_ITEMS) {
      expect(t('fa', `content.nav.${item.id}.label`)).toMatch(/[\u0600-\u06FF]/);
      expect(t('en', `content.nav.${item.id}.label`)).not.toContain('content.');
      expect(item.icon).toBeTruthy();
      expect(item.shortcutKey).toBeTruthy();
      expect(item.code).toBeTruthy();
    }
  });

  it('detects typing targets correctly', () => {
    const input = document.createElement('input');
    const textarea = document.createElement('textarea');
    const select = document.createElement('select');
    const div = document.createElement('div');
    const editable = document.createElement('div');
    editable.setAttribute('contenteditable', 'true');

    expect(isTypingTarget(input)).toBe(true);
    expect(isTypingTarget(textarea)).toBe(true);
    expect(isTypingTarget(select)).toBe(true);
    expect(isTypingTarget(editable)).toBe(true);
    expect(isTypingTarget(div)).toBe(false);
    expect(isTypingTarget(null)).toBe(false);

    div.appendChild(input);
    expect(isTypingTarget(div)).toBe(false);
  });
});

describe('color themes', () => {
  it('defines multiple themes with required ids', () => {
    expect(COLOR_THEMES.length).toBeGreaterThanOrEqual(2);
    for (const theme of COLOR_THEMES) {
      expect(theme.id).toBeTruthy();
    }
    const ids = COLOR_THEMES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('finds a theme by id and falls back to the first for unknown ids', () => {
    expect(getColorThemeOption(COLOR_THEMES[0].id).id).toBe(COLOR_THEMES[0].id);
    expect(getColorThemeOption('does-not-exist')).toBe(COLOR_THEMES[0]);
  });
});

describe('background patterns', () => {
  it('defines patterns and falls back to the first for unknown ids', () => {
    expect(BACKGROUND_PATTERNS.length).toBeGreaterThanOrEqual(2);
    expect(getBackgroundPatternOption(BACKGROUND_PATTERNS[0].id).id).toBe(
      BACKGROUND_PATTERNS[0].id
    );
    expect(getBackgroundPatternOption('nope')).toBe(BACKGROUND_PATTERNS[0]);
  });
});

describe('persol content', () => {
  const expectedExports = [
    'AI_ADVANTAGES_14',
    'AI_AGENT_BENEFITS',
    'AI_IMPLEMENTATION_STEPS',
    'BI_FEATURES',
    'BLOG_POSTS',
    'CORE_VALUES',
    'MAIN_SERVICES',
    'PERSOL_CLIENTS',
    'PERSOL_METRICS',
    'PERSOL_PROJECTS',
  ];

  it.each(expectedExports)('exports a non-empty array: %s', (key) => {
    const value = persolContent[key];
    expect(Array.isArray(value)).toBe(true);
    expect(value.length).toBeGreaterThan(0);
  });

  it('keeps blog posts well-formed with both languages', () => {
    for (const post of persolContent.BLOG_POSTS) {
      expect(post.id).toBeTruthy();
      expect(t('fa', `content.posts.${post.id}.title`)).toMatch(/[\u0600-\u06FF]/);
    }
  });
});

describe('language catalogs', () => {
  const paths = (node, prefix = '') =>
    Object.entries(node).flatMap(([key, value]) =>
      value && typeof value === 'object' ? paths(value, `${prefix}${key}.`) : [`${prefix}${key}`]
    );

  it('keeps Persian and English keys identical', () => {
    expect(paths(fa).sort()).toEqual(paths(en).sort());
  });
});

describe('admin records', () => {
  const row = { id: 1, created_at: '2020-01-01 10:00:00', name: '=HYPERLINK("x")', phone: '09123456789', details: 'علي', handled: 0 };
  const all = { query: '', kind: '', range: 'all', state: 'all' };

  it('searches across Persian digits and letter variants', () => {
    const records = [present(row, 'fa')];
    expect(filterRecords(records, { ...all, query: '۰۹۱۲ علی' })).toHaveLength(1);
    expect(filterRecords(records, { ...all, range: 'today' })).toHaveLength(0);
    expect(filterRecords(records, { ...all, state: 'handled' })).toHaveLength(0);
  });

  it('exports text that a spreadsheet cannot run as a formula', () => {
    const csv = toCsv([present(row, 'en')], 'en');
    expect(csv).toContain('"\'=HYPERLINK(""x"")"');
    expect(csv).toContain('"\t09123456789"');
  });
});
