/**
 * The storefront category menu. Shared by the header mega-menu and the
 * standalone MegaMenu component so the two can never drift apart.
 *
 * Slugs that do not match a catalog category fall through to the keyword search
 * in app/(storefront)/categories/[slug]/page.tsx, which is why the
 * subcategories can be finer-grained than the categories themselves.
 */
export type NavSubItem = { name: string; slug: string };
export type NavMenuItem = { name: string; slug: string; subcategories: NavSubItem[] };

export const menuItems: NavMenuItem[] = [
  { name: "Chicks", slug: "chicks", subcategories: [
    { name: "Kienyeji Chicks", slug: "kienyeji-chicks" },
    { name: "Layer Chicks", slug: "layer-chicks" },
    { name: "Broiler Chicks", slug: "broiler-chicks" },
    { name: "One-Month Chicks", slug: "one-month-chicks" },
    { name: "Growers", slug: "growers" },
  ]},
  { name: "Chicken", slug: "chicken", subcategories: [
    { name: "Point-of-Lay Pullets", slug: "point-of-lay-pullets" },
    { name: "Kienyeji Hens", slug: "kienyeji-hens" },
    { name: "Cockerels", slug: "cockerels" },
    { name: "Live Broilers", slug: "live-broilers" },
    { name: "Dressed Chicken", slug: "dressed-chicken" },
  ]},
  { name: "Ducks & Turkeys", slug: "ducks-turkeys", subcategories: [
    { name: "Ducklings", slug: "ducklings" },
    { name: "Mature Ducks", slug: "mature-duck" },
    { name: "Muscovy Ducks", slug: "muscovy-duck" },
    { name: "Turkey Poults", slug: "turkey-poults" },
    { name: "Mature Turkeys", slug: "mature-turkey" },
    { name: "Quail", slug: "quail" },
  ]},
  { name: "Eggs", slug: "eggs", subcategories: [
    { name: "Kienyeji Eggs", slug: "kienyeji-eggs" },
    { name: "Grade A Eggs", slug: "grade-a-eggs" },
    { name: "Wholesale Crates", slug: "eggs-crate" },
    { name: "Hatching Eggs", slug: "fertilised-eggs" },
    { name: "Duck Eggs", slug: "duck-eggs" },
    { name: "Quail Eggs", slug: "quail-eggs" },
  ]},
  { name: "Goats", slug: "goats", subcategories: [
    { name: "Breeding Does", slug: "galla-goat-doe" },
    { name: "Dairy Goats", slug: "dairy-goat" },
    { name: "Breeding Bucks", slug: "billy-goat" },
    { name: "Weaned Kids", slug: "goat-kid" },
    { name: "Meat Goats", slug: "meat-goat" },
  ]},
  { name: "Sheep", slug: "sheep", subcategories: [
    { name: "Dorper Ewes", slug: "dorper-ewe" },
    { name: "Dorper Rams", slug: "dorper-ram" },
    { name: "Weaned Lambs", slug: "lamb-weaned" },
    { name: "Mature Sheep", slug: "mature-sheep" },
    { name: "Dressed Mutton", slug: "dressed-mutton" },
  ]},
  { name: "Rabbits", slug: "rabbits", subcategories: [
    { name: "Breeding Does", slug: "rabbit-breeding-doe" },
    { name: "Breeding Bucks", slug: "rabbit-buck" },
    { name: "Table Rabbits", slug: "rabbit-fryer" },
  ]},
  { name: "Animal Feeds", slug: "animal-feeds", subcategories: [
    { name: "Chick Mash", slug: "chick-mash" },
    { name: "Growers Mash", slug: "growers-mash" },
    { name: "Layers Mash", slug: "layers-mash" },
    { name: "Broiler Finisher", slug: "broiler-finisher" },
    { name: "Hay & Lucerne", slug: "hay" },
    { name: "Mineral Licks", slug: "mineral-lick" },
  ]},
  { name: "Farm Inputs", slug: "farm-inputs", subcategories: [
    { name: "Drinkers", slug: "drinker" },
    { name: "Feeders", slug: "feeder" },
  ]},
];
