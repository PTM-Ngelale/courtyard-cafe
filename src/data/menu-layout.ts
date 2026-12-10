/**
 * How the menu is arranged on the site: food into tabs, drinks in serving
 * order, and the dishes the home page previews. Shared by the home page and
 * /menu so both always show the same prices, which come from NanoTek Commerce
 * (see live-menu.ts).
 */
import type { MenuSection } from '@/components/MenuTabs';
import { drinkOrder, foodSections, type MenuGroup, type MenuItem } from './menu';
import { getMenuGroups } from './live-menu';

// Food groups arranged into the site's tabs; anything unassigned joins the last tab so no dish disappears.
function arrangeFood(foodGroups: MenuGroup[]): MenuSection[] {
  const byTitle = new Map(foodGroups.map((g) => [g.title, g]));
  const sections = foodSections.map((s) => ({
    id: s.id,
    label: s.label,
    groups: s.groups.flatMap((t) => {
      const g = byTitle.get(t);
      byTitle.delete(t);
      return g ? [g] : [];
    }),
  }));
  sections[sections.length - 1].groups.push(...byTitle.values());
  return sections.filter((s) => s.groups.length > 0);
}

const arrangeDrinks = (drinkGroups: MenuGroup[]) =>
  [...drinkGroups].sort((a, b) => (drinkOrder.indexOf(a.title) + 1 || 99) - (drinkOrder.indexOf(b.title) + 1 || 99));

type PhotoName = 'breakfast' | 'wings' | 'springrolls' | 'milkshake';

export interface Favourite {
  photo: PhotoName;
  alt: string;
  name: string;
  blurb: string;
  /** Naira, as written on the menu ("15,000"). */
  price: string;
  /** The dish comes in sizes; `price` is the smallest. */
  from?: boolean;
}

/** The home page's preview: dishes we have real photos of, priced from the menu. */
const FAVOURITE_DISHES: (Omit<Favourite, 'price'> & { group: string; dish: string; desc?: string })[] = [
  {
    photo: 'breakfast',
    alt: 'Full English breakfast',
    name: 'Full English Breakfast',
    blurb: 'Eggs your way, bacon, mushrooms, beans and toast. Served all day.',
    group: 'All-day breakfast',
    dish: 'Full English Breakfast',
  },
  {
    photo: 'wings',
    alt: 'Honey-glazed chicken wings',
    name: 'Chicken Wings',
    blurb: 'Original, peppered, honey-glazed or buffalo. 5 or 10 pieces.',
    group: 'Proteins & extras',
    dish: 'Chicken Wings',
    desc: 'Regular pack, 5 pcs',
    from: true,
  },
  {
    photo: 'springrolls',
    alt: 'Spring rolls and samosas with pepper dip',
    name: 'Courtyard Platter',
    blurb: 'Spring rolls, samosas, kebabs, peppered goat meat and fries. Made for sharing.',
    group: 'Sharing platters',
    dish: 'Courtyard Platter',
  },
  {
    photo: 'milkshake',
    alt: 'Strawberry milkshake',
    name: 'Strawberry Milkshake',
    blurb: 'Thick and cold, in a tall glass.',
    group: 'Milkshakes',
    dish: 'Strawberry',
  },
];

/** A dish that's off the menu (switched off in Commerce) simply drops out of the preview. */
function favourites(groups: MenuGroup[]): Favourite[] {
  return FAVOURITE_DISHES.flatMap(({ group, dish, desc, ...f }) => {
    const item: MenuItem | undefined = groups
      .find((g) => g.title === group)
      ?.items.find((i) => i.n === dish && (desc === undefined || i.d === desc));
    return item ? [{ ...f, price: item.p }] : [];
  });
}

export async function getMenuLayout() {
  const { food, drinks } = await getMenuGroups();
  return {
    sections: arrangeFood(food),
    drinks: arrangeDrinks(drinks),
    favourites: favourites([...food, ...drinks]),
  };
}
