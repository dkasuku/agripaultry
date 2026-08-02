import type { Category, Product, InventoryItem, Sale, Stats } from "@/lib/api/types";

/** Original illustrations drawn by scripts/generate-agri-images.mjs. */
const image = (key: string) => `/products/agri/${key}.svg`;

export const fallbackCategories: Category[] = [
  { id: "chicks", name: "Chicks", slug: "chicks", is_active: true },
  { id: "chicken", name: "Chicken", slug: "chicken", is_active: true },
  { id: "ducks-turkeys", name: "Ducks & Turkeys", slug: "ducks-turkeys", is_active: true },
  { id: "eggs", name: "Eggs", slug: "eggs", is_active: true },
  { id: "goats", name: "Goats", slug: "goats", is_active: true },
  { id: "sheep", name: "Sheep", slug: "sheep", is_active: true },
  { id: "rabbits", name: "Rabbits", slug: "rabbits", is_active: true },
  { id: "animal-feeds", name: "Animal Feeds", slug: "animal-feeds", is_active: true },
  { id: "farm-inputs", name: "Farm Inputs", slug: "farm-inputs", is_active: true },
];

/**
 * `product_type: "rental"` marks stock that is booked ahead rather than kept on
 * hand — day-old chicks leave with a hatch date, breeding stock is selected to
 * order, and wholesale lots are assembled for a confirmed collection day.
 * Everything else is in the runs or the cold room today.
 */
export const fallbackProducts: Product[] = [
  // ── Chicks ─────────────────────────────────────────────────────────────────
  { id: "kienyeji-chicks-day-old", name: "Improved Kienyeji Day-Old Chicks", price: 130, sales_price: 120, currency: "KES", categories: ["Chicks"], stock: 900, product_type: "rental", rental_terms: "Booked per batch of 50 · collect on the hatch date", description: "Vaccinated improved kienyeji day-old chicks from a KEBS-certified hatchery. Hardy, fast-maturing and suited to both free-range and deep-litter systems.", images: [image("kienyeji-chicks")] },
  { id: "layer-chicks-day-old", name: "Layer Day-Old Chicks (Isa Brown)", price: 160, sales_price: 145, currency: "KES", categories: ["Chicks"], stock: 700, product_type: "rental", rental_terms: "Booked per batch of 50 · collect on the hatch date", description: "Isa Brown layer chicks bred for high egg output — up to 320 eggs a year per bird with good feeding and lighting.", images: [image("day-old-chicks")] },
  { id: "broiler-chicks-day-old", name: "Broiler Day-Old Chicks", price: 110, sales_price: 99, currency: "KES", categories: ["Chicks"], stock: 1200, product_type: "rental", rental_terms: "Booked per batch of 100 · collect on the hatch date", description: "Fast-growing broiler chicks ready for market in six weeks. Marek's vaccinated and delivered in ventilated chick boxes.", images: [image("broiler-chicks")] },
  { id: "kienyeji-chicks-one-month", name: "One-Month-Old Kienyeji Chicks", price: 320, sales_price: 295, currency: "KES", categories: ["Chicks"], stock: 380, description: "Brooded for four weeks and fully vaccinated, so you skip the delicate stage. Sold per bird, minimum ten.", images: [image("kienyeji-chicks")] },
  { id: "growers-two-month", name: "Two-Month-Old Kienyeji Growers", price: 550, sales_price: 520, currency: "KES", categories: ["Chicks", "Chicken"], stock: 210, description: "Strong growers past the risky brooding weeks — a shortcut to point of lay for anyone starting out.", images: [image("growers")] },

  // ── Chicken ────────────────────────────────────────────────────────────────
  { id: "point-of-lay-pullets", name: "Point-of-Lay Pullets (18 Weeks)", price: 1250, sales_price: 1150, currency: "KES", categories: ["Chicken"], stock: 160, description: "Isa Brown pullets at 18 weeks, laying within a fortnight of arrival. Dewormed, vaccinated and ready for the laying house.", images: [image("layer-hen")] },
  { id: "mature-kienyeji-hen", name: "Mature Kienyeji Hen (Live)", price: 1400, sales_price: 1300, currency: "KES", categories: ["Chicken"], stock: 95, description: "Free-range kienyeji hens raised on grain and greens. Sold live, weighed at collection.", images: [image("kienyeji-hen")] },
  { id: "kienyeji-cockerel", name: "Kienyeji Cockerel (Live)", price: 1600, sales_price: 1500, currency: "KES", categories: ["Chicken"], stock: 60, description: "Well-built cockerels for breeding stock or the pot. Free-range reared, 5 – 6 months old.", images: [image("cockerel")] },
  { id: "live-broiler", name: "Live Broiler (1.8 – 2.2 kg)", price: 900, sales_price: 850, currency: "KES", categories: ["Chicken"], stock: 240, description: "Market-weight broilers reared without growth hormones. Slaughter and dressing available on request.", images: [image("broiler")] },
  { id: "dressed-chicken-broiler", name: "Dressed Broiler Chicken (Whole)", price: 780, sales_price: 720, currency: "KES", categories: ["Chicken"], stock: 130, description: "Cleaned, chilled and vacuum-packed whole broiler. Slaughtered the same morning it is delivered.", images: [image("dressed-chicken")] },
  { id: "dressed-kienyeji", name: "Dressed Kienyeji Chicken (Whole)", price: 1350, sales_price: 1250, currency: "KES", categories: ["Chicken"], stock: 70, description: "Whole dressed kienyeji chicken — firmer meat and deeper flavour than commercial birds.", images: [image("dressed-kienyeji")] },
  { id: "broiler-bulk-lot", name: "Broiler Wholesale Lot (20 Birds)", price: 16000, sales_price: 15000, currency: "KES", categories: ["Chicken"], stock: 40, product_type: "rental", rental_terms: "Assembled to order · 48 hours notice for hotels and butcheries", description: "Wholesale lot of twenty market-weight broilers for hotels, butcheries and events. Dressed on request at no extra cost.", images: [image("broiler")] },

  // ── Ducks & Turkeys ────────────────────────────────────────────────────────
  { id: "ducklings", name: "Day-Old Ducklings (Pekin)", price: 220, sales_price: 200, currency: "KES", categories: ["Ducks & Turkeys"], stock: 300, product_type: "rental", rental_terms: "Booked per batch of 25 · collect on the hatch date", description: "Pekin ducklings that grow fast on very little concentrated feed and forage happily on a wet patch of ground.", images: [image("ducklings")] },
  { id: "mature-duck", name: "Mature Duck (Live)", price: 1300, sales_price: 1200, currency: "KES", categories: ["Ducks & Turkeys"], stock: 85, description: "Full-grown table ducks, free-range reared. Hardier than chicken and rarely troubled by the same diseases.", images: [image("duck")] },
  { id: "muscovy-duck", name: "Muscovy Duck (Live)", price: 1600, sales_price: 1500, currency: "KES", categories: ["Ducks & Turkeys"], stock: 50, description: "Large Muscovy ducks — leaner meat, excellent brooders, and the best foragers on the farm.", images: [image("muscovy-duck")] },
  { id: "turkey-poults", name: "Turkey Poults (4 Weeks)", price: 850, sales_price: 790, currency: "KES", categories: ["Ducks & Turkeys"], stock: 140, product_type: "rental", rental_terms: "Booked per batch of 10 · reared to 4 weeks before collection", description: "Poults carried through the fragile first month, so you take them home past the hardest stage of turkey rearing.", images: [image("turkey-poults")] },
  { id: "mature-turkey", name: "Mature Turkey (Live, 6 – 9 kg)", price: 5500, sales_price: 5200, currency: "KES", categories: ["Ducks & Turkeys"], stock: 40, description: "Grown table turkeys for festive season and events. Weighed live at collection, dressing available.", images: [image("turkey")] },
  { id: "quail-birds", name: "Laying Quail (Pair)", price: 900, sales_price: 850, currency: "KES", categories: ["Ducks & Turkeys"], stock: 70, description: "Point-of-lay quail sold in pairs. They start laying at six weeks and need very little space.", images: [image("quail")] },

  // ── Eggs ───────────────────────────────────────────────────────────────────
  { id: "eggs-tray-kienyeji", name: "Kienyeji Eggs — Tray of 30", price: 620, sales_price: 580, currency: "KES", categories: ["Eggs"], stock: 240, description: "Free-range kienyeji eggs with deep golden yolks, collected daily from our own layers in Juja.", images: [image("egg-tray")] },
  { id: "eggs-tray-layer", name: "Grade A Eggs — Tray of 30", price: 480, sales_price: 450, currency: "KES", categories: ["Eggs"], stock: 420, description: "Clean, uniform Grade A table eggs candled and graded before packing.", images: [image("egg-tray-white")] },
  { id: "eggs-crate", name: "Eggs — Full Crate (12 Trays)", price: 5400, sales_price: 5100, currency: "KES", categories: ["Eggs"], stock: 85, product_type: "rental", rental_terms: "Wholesale crate · packed to order for shops and bakeries", description: "Full crate of 360 Grade A eggs at wholesale rates — the standard order for kiosks, bakeries and hotels.", images: [image("egg-crate")] },
  { id: "fertilised-eggs", name: "Fertilised Hatching Eggs (Kienyeji)", price: 45, sales_price: 40, currency: "KES", categories: ["Eggs"], stock: 600, product_type: "rental", rental_terms: "Booked per 50 · collected within 5 days of laying", description: "Fresh fertilised kienyeji eggs for incubation, with hatch rates above 80% when set within a week.", images: [image("fertilised-eggs")] },
  { id: "duck-eggs", name: "Duck Eggs — Tray of 30", price: 900, sales_price: 850, currency: "KES", categories: ["Eggs"], stock: 90, description: "Large duck eggs with rich yolks — a baker's favourite for the lift they give a sponge.", images: [image("egg-tray")] },
  { id: "quail-eggs", name: "Quail Eggs — Pack of 30", price: 900, sales_price: 840, currency: "KES", categories: ["Eggs"], stock: 55, description: "Speckled quail eggs, prized for their nutrient density. Packed in protective moulded trays.", images: [image("quail-eggs")] },

  // ── Goats ──────────────────────────────────────────────────────────────────
  { id: "galla-goat-doe", name: "Galla Doe (Breeding, 12 Months)", price: 14000, sales_price: 13000, currency: "KES", categories: ["Goats"], stock: 24, product_type: "rental", rental_terms: "Selected to order · viewing arranged before collection", description: "Galla does from a closed flock — the standard meat breed for dry areas, with good twinning and steady growth.", images: [image("goat")] },
  { id: "dairy-goat-toggenburg", name: "Toggenburg Dairy Doe (In Milk)", price: 32000, sales_price: 30000, currency: "KES", categories: ["Goats"], stock: 12, product_type: "rental", rental_terms: "Selected to order · milk records shared before purchase", description: "Toggenburg does in milk, giving 2 – 3 litres a day on good fodder. Sold with service and kidding records.", images: [image("dairy-goat")] },
  { id: "goat-kid", name: "Weaned Goat Kid (3 Months)", price: 6500, sales_price: 6000, currency: "KES", categories: ["Goats"], stock: 45, description: "Weaned, dewormed kids ready to grow out on browse and a little dairy meal.", images: [image("goat-kid")] },
  { id: "billy-goat", name: "Breeding Buck (Galla, 18 Months)", price: 24000, sales_price: 22000, currency: "KES", categories: ["Goats"], stock: 10, product_type: "rental", rental_terms: "Selected to order · pedigree and health record provided", description: "Proven Galla bucks for upgrading a local flock. Big frame, clean legs, and unrelated to our does.", images: [image("billy-goat")] },
  { id: "mature-goat-meat-weight", name: "Mature Meat Goat (Live, 30 – 35 kg)", price: 15000, sales_price: 14000, currency: "KES", categories: ["Goats"], stock: 35, description: "Grown meat goats for ceremonies, butcheries and events. Weighed live before collection.", images: [image("goat")] },
  { id: "dressed-goat", name: "Dressed Goat Carcass (Whole)", price: 13500, sales_price: 12500, currency: "KES", categories: ["Goats"], stock: 18, product_type: "rental", rental_terms: "Slaughtered to order · 24 hours notice, delivered chilled", description: "Whole dressed goat, slaughtered to order and delivered chilled. Cut to your specification at no extra charge.", images: [image("goat-meat")] },

  // ── Sheep ──────────────────────────────────────────────────────────────────
  { id: "dorper-ewe", name: "Dorper Ewe (Breeding, 12 Months)", price: 16000, sales_price: 15000, currency: "KES", categories: ["Sheep"], stock: 22, product_type: "rental", rental_terms: "Selected to order · viewing arranged before collection", description: "Dorper ewes that put on weight quickly, lamb easily and shed their wool — no shearing needed in this climate.", images: [image("ewe")] },
  { id: "dorper-ram", name: "Dorper Ram (Breeding, 18 Months)", price: 30000, sales_price: 28000, currency: "KES", categories: ["Sheep"], stock: 8, product_type: "rental", rental_terms: "Selected to order · pedigree and health record provided", description: "Heavy-framed Dorper rams for upgrading a red Maasai or local flock. One ram serves about thirty ewes.", images: [image("ram")] },
  { id: "lamb-weaned", name: "Weaned Lamb (3 Months)", price: 7500, sales_price: 7000, currency: "KES", categories: ["Sheep"], stock: 40, description: "Weaned, vaccinated lambs ready to grow out on pasture and hay.", images: [image("lamb")] },
  { id: "mature-sheep", name: "Mature Sheep (Live, 35 – 45 kg)", price: 17000, sales_price: 16000, currency: "KES", categories: ["Sheep"], stock: 30, description: "Finished sheep for ceremonies and butcheries. Weighed live at collection.", images: [image("sheep")] },
  { id: "dressed-mutton", name: "Dressed Mutton Carcass (Whole)", price: 15500, sales_price: 14500, currency: "KES", categories: ["Sheep"], stock: 15, product_type: "rental", rental_terms: "Slaughtered to order · 24 hours notice, delivered chilled", description: "Whole dressed sheep, slaughtered to order and delivered chilled. Butchered to your cut list on request.", images: [image("mutton")] },

  // ── Rabbits ────────────────────────────────────────────────────────────────
  { id: "rabbit-breeding-doe", name: "New Zealand White Doe (Breeding)", price: 3500, sales_price: 3200, currency: "KES", categories: ["Rabbits"], stock: 40, description: "Proven New Zealand White does — six litters a year, eight kits a litter, on very little feed.", images: [image("rabbit")] },
  { id: "rabbit-buck", name: "Breeding Buck (California)", price: 4000, sales_price: 3700, currency: "KES", categories: ["Rabbits"], stock: 20, description: "California bucks kept unrelated to our does, so you can build a flock without inbreeding.", images: [image("rabbit")] },
  { id: "rabbit-fryer", name: "Table Rabbit (Live, 2.5 kg)", price: 2200, sales_price: 2000, currency: "KES", categories: ["Rabbits"], stock: 60, description: "Grown fryers at market weight. Lean white meat with the lowest feed cost per kilo on the farm.", images: [image("rabbit")] },

  // ── Animal Feeds ───────────────────────────────────────────────────────────
  { id: "chick-mash-20kg", name: "Chick Mash 20 kg", price: 1600, sales_price: 1500, currency: "KES", categories: ["Animal Feeds"], stock: 140, description: "Starter mash for the first eight weeks — 20% crude protein, with coccidiostat included.", images: [image("chick-mash")] },
  { id: "growers-mash-50kg", name: "Growers Mash 50 kg", price: 3400, sales_price: 3200, currency: "KES", categories: ["Animal Feeds"], stock: 90, description: "Balanced grower ration for birds between eight and eighteen weeks.", images: [image("growers-mash")] },
  { id: "layers-mash-50kg", name: "Layers Mash 50 kg", price: 3600, sales_price: 3400, currency: "KES", categories: ["Animal Feeds"], stock: 110, description: "Calcium-rich layers ration formulated to hold peak lay and keep shells hard.", images: [image("layers-mash")] },
  { id: "broiler-finisher-50kg", name: "Broiler Finisher 50 kg", price: 3800, sales_price: 3600, currency: "KES", categories: ["Animal Feeds"], stock: 100, description: "High-energy finisher that carries broilers to market weight in the last three weeks.", images: [image("broiler-feed")] },
  { id: "dairy-meal-goats-70kg", name: "Goat & Sheep Dairy Meal 70 kg", price: 3200, sales_price: 3000, currency: "KES", categories: ["Animal Feeds"], stock: 80, description: "Concentrate for milking does and finishing lambs, fed alongside browse and hay.", images: [image("dairy-meal")] },
  { id: "hay-bale", name: "Boma Rhodes Hay Bale", price: 400, sales_price: 350, currency: "KES", categories: ["Animal Feeds"], stock: 300, description: "Well-cured Boma Rhodes bales, cut at flowering so the protein is still in the leaf.", images: [image("hay")] },
  { id: "lucerne-bale", name: "Lucerne Hay Bale", price: 900, sales_price: 850, currency: "KES", categories: ["Animal Feeds"], stock: 120, description: "High-protein lucerne for milking does and growing lambs. Feed as a supplement, not the whole ration.", images: [image("lucerne")] },
  { id: "mineral-lick", name: "Mineral Lick Block 5 kg", price: 750, sales_price: 690, currency: "KES", categories: ["Animal Feeds", "Farm Inputs"], stock: 150, description: "Free-access mineral block covering the calcium, phosphorus and trace elements browse leaves short.", images: [image("mineral-lick")] },

  // ── Farm Inputs ────────────────────────────────────────────────────────────
  { id: "chick-drinker-5l", name: "Poultry Drinker 5 L", price: 650, sales_price: 590, currency: "KES", categories: ["Farm Inputs"], stock: 130, description: "Food-grade vacuum drinker that refills itself and keeps litter dry. Serves about fifty birds.", images: [image("drinker")] },
  { id: "chick-feeder-tube", name: "Tube Feeder 10 kg", price: 890, sales_price: 820, currency: "KES", categories: ["Farm Inputs"], stock: 110, description: "Hanging tube feeder with an anti-scratch lip that cuts feed spillage sharply.", images: [image("feeder")] },
];

export function findFallbackProduct(id: string) {
  return fallbackProducts.find((product) => product.id === id);
}

export const fallbackInventory: InventoryItem[] = fallbackProducts.map((p) => ({
  id: p.id,
  name: p.name,
  sku: p.sku || p.id.toUpperCase().replace(/-/g, "-"),
  stock: p.stock ?? 0,
  low_stock_threshold: 5,
  status: (p.stock ?? 0) === 0 ? "out_of_stock" : (p.stock ?? 0) <= 5 ? "low_stock" : "in_stock",
  is_low: (p.stock ?? 0) <= 5,
  price: p.price,
  sales_price: p.sales_price,
}));

export const fallbackSales: Sale[] = [
  {
    id: "sale-001",
    receipt_no: "RCP-2026-0001",
    total: 5100,
    subtotal: 5100,
    tax: 0,
    discount: 0,
    payment_method: "M-Pesa",
    customer_name: "John Mwangi",
    customer_phone: "+254 712 345 678",
    status: "completed",
    created_at: new Date(Date.now() - 86400000).toISOString(),
    items: [{ product_id: "eggs-crate", product_name: "Eggs — Full Crate (12 Trays)", quantity: 1, unit_price: 5100, total: 5100 }],
  },
  {
    id: "sale-002",
    receipt_no: "RCP-2026-0002",
    total: 3400,
    subtotal: 3400,
    tax: 0,
    discount: 0,
    payment_method: "Cash",
    customer_name: "Sarah Wanjiru",
    customer_phone: "+254 722 987 654",
    status: "completed",
    created_at: new Date(Date.now() - 172800000).toISOString(),
    items: [{ product_id: "layers-mash-50kg", product_name: "Layers Mash 50 kg", quantity: 1, unit_price: 3400, total: 3400 }],
  },
  {
    id: "sale-003",
    receipt_no: "RCP-2026-0003",
    total: 4950,
    subtotal: 4950,
    tax: 0,
    discount: 0,
    payment_method: "M-Pesa",
    customer_name: "Peter Kamau",
    customer_phone: "+254 733 456 123",
    status: "completed",
    created_at: new Date(Date.now() - 259200000).toISOString(),
    items: [{ product_id: "broiler-chicks-day-old", product_name: "Broiler Day-Old Chicks", quantity: 50, unit_price: 99, total: 4950 }],
  },
  {
    id: "sale-004",
    receipt_no: "RCP-2026-0004",
    total: 14000,
    subtotal: 14000,
    tax: 0,
    discount: 0,
    payment_method: "M-Pesa",
    customer_name: "Grace Achieng",
    customer_phone: "+254 700 111 222",
    status: "completed",
    created_at: new Date(Date.now() - 3600000).toISOString(),
    items: [{ product_id: "mature-goat-meat-weight", product_name: "Mature Meat Goat (Live, 30 – 35 kg)", quantity: 1, unit_price: 14000, total: 14000 }],
  },
  {
    id: "sale-005",
    receipt_no: "RCP-2026-0005",
    total: 580,
    subtotal: 580,
    tax: 0,
    discount: 0,
    payment_method: "Cash",
    customer_name: "Walk-in customer",
    customer_phone: null,
    status: "completed",
    created_at: new Date().toISOString(),
    items: [{ product_id: "eggs-tray-kienyeji", product_name: "Kienyeji Eggs — Tray of 30", quantity: 1, unit_price: 580, total: 580 }],
  },
];

export interface Discount {
  id: string;
  name: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  active: boolean;
  uses: number;
  max_uses?: number | null;
  expires_at?: string | null;
}

export const fallbackDiscounts: Discount[] = [
  { id: "discount-1", name: "New Farmer Welcome", code: "WELCOME10", type: "percentage", value: 10, active: true, uses: 24, max_uses: 100, expires_at: null },
  { id: "discount-2", name: "Chick Batch Booking", code: "CHICKS500", type: "fixed", value: 500, active: true, uses: 12, max_uses: 50, expires_at: null },
  { id: "discount-3", name: "Butchery & Hotel Wholesale", code: "WHOLESALE15", type: "percentage", value: 15, active: true, uses: 38, max_uses: null, expires_at: null },
  { id: "discount-4", name: "Feed Season Offer", code: "FEEDS1000", type: "fixed", value: 1000, active: false, uses: 60, max_uses: 100, expires_at: null },
  { id: "discount-5", name: "Breeding Stock Deal", code: "BREEDER20", type: "percentage", value: 20, active: true, uses: 5, max_uses: 200, expires_at: null },
];

export const fallbackStats: Stats = {
  total_products: fallbackProducts.length,
  total_categories: fallbackCategories.length,
  low_stock: fallbackInventory.filter((i) => i.is_low && i.stock > 0).length,
  out_of_stock: fallbackInventory.filter((i) => i.stock === 0).length,
  total_sales: fallbackSales.length,
  revenue: fallbackSales.reduce((sum, s) => sum + s.total, 0),
  today_sales: fallbackSales.filter((s) => new Date(s.created_at).toDateString() === new Date().toDateString()).length,
  today_revenue: fallbackSales.filter((s) => new Date(s.created_at).toDateString() === new Date().toDateString()).reduce((sum, s) => sum + s.total, 0),
};
