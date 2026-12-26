import { COMMERCE_API, type MenuItem as CommerceItem } from '@/lib/commerce';
import { drinkGroups, drinkOrder, foodGroups, type MenuGroup, type MenuItem } from './menu';

/**
 * The menu as the site shows it, with NanoTek Commerce as the source of truth
 * for what's on it: names, descriptions, prices and which dishes are available
 * (a dish switched off in Commerce's Catalog disappears here; a new one appears
 * in its category). `menu.ts` only decorates: the ★ 🌿 🌶 marks, group notes,
 * and which categories are drinks. If Commerce can't be reached, the menu in
 * `menu.ts` is shown as it is, so the page never breaks.
 *
 * Pages using this refresh from Commerce every few minutes (REVALIDATE_SECONDS).
 */

export const REVALIDATE_SECONDS = 300;

const key = (group: string, name: string, description?: string | null) =>
  `${group}|${name}|${description ?? ''}`.toLowerCase();

const staticGroups = [...foodGroups, ...drinkGroups];
const decoration = new Map<string, MenuItem>(
  staticGroups.flatMap((g) => g.items.map((i) => [key(g.title, i.n, i.d), i] as const)),
);
const notes = new Map(staticGroups.map((g) => [g.title, g.note]));
const drinkTitles = new Set([...drinkGroups.map((g) => g.title), ...drinkOrder]);

/** "15,000": naira as the printed menu writes it. */
const naira = (kobo: number) => Math.round(kobo / 100).toLocaleString('en-NG');

function fromCommerce(items: CommerceItem[]): MenuGroup[] {
  const groups: MenuGroup[] = [];
  for (const item of items) {
    const title = item.category || 'More';
    let group = groups.find((g) => g.title === title);
    if (!group) {
      group = { title, note: notes.get(title), items: [] };
      groups.push(group);
    }
    const mark = decoration.get(key(title, item.name, item.description))?.mark;
    group.items.push({
      n: item.name,
      ...(item.description ? { d: item.description } : {}),
      p: naira(item.price_kobo),
      ...(mark ? { mark } : {}),
    });
  }
  return groups;
}

export async function getMenuGroups(): Promise<{ food: MenuGroup[]; drinks: MenuGroup[]; live: boolean }> {
  try {
    const res = await fetch(`${COMMERCE_API}/menu`, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) throw new Error(`Commerce menu returned ${res.status}`);
    const { items } = (await res.json()) as { items: CommerceItem[] };
    if (!Array.isArray(items) || items.length === 0) throw new Error('Commerce menu is empty');
    const groups = fromCommerce(items);
    return {
      food: groups.filter((g) => !drinkTitles.has(g.title)),
      drinks: groups.filter((g) => drinkTitles.has(g.title)),
      live: true,
    };
  } catch (err) {
    console.error('Showing the built-in menu; Commerce menu unavailable:', err);
    return { food: foodGroups, drinks: drinkGroups, live: false };
  }
}
