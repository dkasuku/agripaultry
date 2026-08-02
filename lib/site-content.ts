import { promises as fs } from "fs";
import path from "path";

const CONTENT_FILE = path.join(process.cwd(), "lib", "site-content.json");

export interface SiteContent {
  deliveryBanner: { text: string; helpText: string; enabled: boolean };
  heroSection: { badge: string; title: string; subtitle: string; ctaPrimary: string; ctaSecondary: string; enabled: boolean; imageUrl?: string };
  promoCards: { id: string; title: string; detail: string; tone: string; category: string; enabled: boolean; imageUrl?: string }[];
  motionBanner: { id: string; title: string; subtitle: string; enabled: boolean }[];
  headerNav: { id: string; label: string; href: string; enabled: boolean }[];
  footer: { description: string; shopWithConfidence: string; phone: string; email: string };
  sectionTags: { id: string; label: string; heading: string; subheading: string; enabled: boolean }[];
  logoUrl?: string;
}

const DEFAULT_CONTENT: SiteContent = {
  deliveryBanner: { text: "Livestock delivery from KSh 100 around Juja town", helpText: "Need help? Call +254 724 126 009", enabled: true },
  heroSection: { badge: "The DopeDuka Promise", title: "From the farm, to your door.", subtitle: "Vaccinated day-old chicks, chicken, ducks, turkeys, goats, sheep and rabbits — with the feeds and equipment to keep them, from farms around Juja.", ctaPrimary: "Shop livestock", ctaSecondary: "Browse the farm", enabled: true },
  promoCards: [
    { id: "promo-1", title: "Start your flock", detail: "Day-old chicks & point-of-lay", tone: "from-[#5c3a0e] to-[#d99b2b]", category: "Chicks", enabled: true },
    { id: "promo-2", title: "Goats & sheep", detail: "Breeding stock and meat weight", tone: "from-[#0c2a1c] to-[#147243]", category: "Goats", enabled: true },
  ],
  motionBanner: [
    { id: "mb-1", title: "SAME-DAY DELIVERY", subtitle: "Penned and dispatched today", enabled: true },
    { id: "mb-2", title: "FARM-GATE PRICES", subtitle: "No middleman markup", enabled: true },
    { id: "mb-3", title: "SUPPORT 24/7", subtitle: "Talk to a real farmer", enabled: true },
    { id: "mb-4", title: "VACCINATED STOCK", subtitle: "Certified hatcheries only", enabled: true },
  ],
  headerNav: [
    { id: "nav-home", label: "Home", href: "/", enabled: true },
    { id: "nav-blog", label: "Farm Journal", href: "/blog", enabled: true },
  ],
  footer: { description: "Vaccinated poultry, goats, sheep and rabbits — with the feeds and equipment to raise them — for farmers across Kenya.", shopWithConfidence: "Secure checkout · Vaccinated stock · Health records provided", phone: "+254 724 126 009", email: "hello@dopeduka.co.ke" },
  sectionTags: [
    { id: "tag-featured", label: "Featured Products", heading: "Fresh on the farm", subheading: "Picked for you", enabled: true },
    { id: "tag-brands", label: "Farm Showcase", heading: "Straight from the boma", subheading: "Shop by farm line", enabled: true },
    { id: "tag-categories", label: "Category Grid", heading: "Start with a category", subheading: "Explore by need", enabled: true },
    { id: "tag-catalog", label: "Product Catalog", heading: "Available now", subheading: "On the farm today", enabled: true },
  ],
};

export async function getSiteContent(): Promise<SiteContent> {
  try {
    const raw = await fs.readFile(CONTENT_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_CONTENT, ...parsed };
  } catch {
    return DEFAULT_CONTENT;
  }
}
