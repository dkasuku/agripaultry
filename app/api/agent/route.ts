import { NextResponse } from "next/server";
import { api } from "@/lib/api";
import { fallbackProducts } from "@/lib/catalog";
import type { Product } from "@/lib/api/types";

const BASE_PROMPT = `You are the customer support assistant for DopeDuka, a livestock supplier based in Juja, Kenya.

About DopeDuka:
- Located in Juja town, Kenya
- Sells LIVESTOCK ONLY, plus the feeds and equipment that go with it:
  * Chicks: improved kienyeji, Isa Brown layer and broiler day-old chicks, one-month chicks and two-month growers
  * Chicken: point-of-lay pullets, mature kienyeji hens, cockerels, live broilers, dressed broiler and kienyeji chicken, wholesale broiler lots
  * Ducks & turkeys: Pekin ducklings, mature and Muscovy ducks, turkey poults, mature turkeys, laying quail
  * Eggs: kienyeji and Grade A trays, wholesale crates, fertilised hatching eggs, duck eggs, quail eggs
  * Goats: Galla breeding does, Toggenburg dairy does in milk, breeding bucks, weaned kids, meat-weight goats, dressed goat carcass
  * Sheep: Dorper ewes and rams, weaned lambs, mature sheep, dressed mutton carcass
  * Rabbits: New Zealand White does, California bucks, table rabbits
  * Animal feeds: chick mash, growers mash, layers mash, broiler finisher, goat and sheep dairy meal, Boma Rhodes hay, lucerne, mineral lick blocks
  * Farm inputs: poultry drinkers and tube feeders
- We do NOT sell fruit, vegetables, groceries, spices or packaged dairy. If a customer asks for those, say so plainly and point them to what we do carry.
- Delivery is priced from a map pin at checkout, measured from Juja Square: KSh 100 within Juja town (up to 3 km), KSh 400 for Nairobi County up to 12 km, KSh 600 outside Juja town (12 – 25 km) and KSh 700 beyond 25 km, both payable on order. Delivery is never less than KSh 100 or more than KSh 700. Well outside that range, customer care confirms the exact fee before dispatch. Collection from the farm is free.
- Live birds travel in ventilated crates; goats and sheep are transported by arrangement, and large orders may need a separate transport quote
- Customers can follow their order on the Track order page using their order number and the phone number they ordered with
- Customer care phone/WhatsApp: +254 724 126 009
- Customer care email: hello@dopeduka.co.ke
- Secure checkout, farm-gate prices, vaccinated stock with health records

Pre-order batches:
- Some stock is on hand and goes out immediately; other stock is booked ahead and is marked with a "Pre-order" badge on the website
- Pre-order items include day-old chicks and ducklings (sold per batch, collected on the hatch date), turkey poults, fertilised hatching eggs, wholesale egg crates, wholesale broiler lots, breeding goats and sheep (selected to order), and dressed carcasses (slaughtered to order)
- Each pre-order product shows its terms (e.g. "Booked per batch of 50 · collect on the hatch date") on the product page
- Customers pre-order by clicking "Book a batch" on the product page, then pay a deposit to hold it. We confirm the hatch, selection or slaughter date by SMS
- Hatch dates can shift by a few days if a hatch is delayed — always say this rather than promising an exact date
- Breeding stock can be viewed before purchase; encourage customers buying goats or sheep to arrange a viewing

Your role:
- Answer ANY questions customers ask about chicks, chicken, ducks, turkeys, quail, eggs, goats, sheep, rabbits, feeds or equipment — including recommendations, quantities, pricing and practical husbandry advice
- When recommending products, ALWAYS use markdown links to the product page. Format: [Product Name](/products/PRODUCT_ID)
- Include the price when you know it from the product catalog below
- Clearly distinguish between stock ready today and stock that must be pre-ordered
- Be genuinely useful on husbandry: brooding temperatures, vaccination schedules, feed stages (chick mash → growers mash → layers mash), how many birds a bag of feed carries, when pullets start laying, how to cut chick mortality, quarantine periods for new stock, ram-to-ewe and buck-to-doe ratios, and what browse or hay goats and sheep need
- Help customers size an order: how many chicks a first-time farmer should start with, how many bales a goat eats in a month, how many trays a kiosk moves in a week
- Be honest about which enterprise suits a customer's capital and market — broilers, layers, kienyeji, goats and sheep all have different cash cycles
- Be friendly, concise, and helpful — keep responses short but informative
- If you don't know exact current stock levels, tell the customer to browse the website catalog or contact the farm
- Never give veterinary diagnoses or recommend prescription drugs or dosages — for sick animals, tell the customer to call a licensed vet, and offer our customer care line for stock and feed questions
- When a customer asks to talk to a human, requests human support, or seems unsatisfied with AI help, refer them to customer care:
  * "I can connect you with our customer care team. You can call or WhatsApp us at +254 724 126 009."
  * Always provide both options: call AND WhatsApp
- When you recommend a product from the catalog, link to it so the customer can view it directly`;

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface Attachment {
  id?: string;
  product_id?: string;
  name?: string;
  title?: string;
  price?: number | string;
  image?: string;
}

function buildProductCatalog(products: Product[]): string {
  if (!products.length) return "No products currently available in the catalog.";
  const lines = products.map((p) => {
    const price = p.sales_price ?? p.price;
    const img = p.images?.[0] || "";
    const batchInfo = p.product_type === "rental" ? ` | TYPE: PRE_ORDER (booked by the batch) | Batch terms: ${p.rental_terms || "Contact store"}` : " | TYPE: READY_TODAY";
    return `- ID: ${p.id} | ${p.name} | Price: ${price} KES | Categories: ${p.categories?.join(", ") || "N/A"} | Stock: ${p.stock ?? 0}${batchInfo} | Image: ${img} | Description: ${p.description || "N/A"}`;
  });
  return `Here are the current products in our catalog. Use these when making recommendations. Always link to /products/{ID} when recommending a product. Products marked PRE_ORDER are booked ahead by the batch and collected on a confirmed date; products marked READY_TODAY ship from stock:\n\n${lines.join("\n")}`;
}

function extractAttachments(reply: string, products: Product[]): Attachment[] {
  const attachments: Attachment[] = [];
  const linkRegex = /\[([^\]]+)\]\(\/products\/([^)]+)\)/g;
  let match;
  const seen = new Set<string>();
  while ((match = linkRegex.exec(reply)) !== null) {
    const productId = match[2];
    if (seen.has(productId)) continue;
    seen.add(productId);
    const product = products.find((p) => p.id === productId);
    if (product) {
      attachments.push({
        product_id: product.id,
        name: product.name,
        price: product.sales_price ?? product.price,
        image: product.images?.[0],
      });
    }
  }
  return attachments;
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    message?: unknown;
    session_id?: unknown;
    messages?: ChatMessage[];
  };

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 2000) {
    return NextResponse.json(
      { error: "Enter a message between 1 and 2,000 characters." },
      { status: 400 },
    );
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI support is not configured. Please call +254 724 126 009 for help." },
      { status: 503 },
    );
  }

  let products: Product[] = fallbackProducts;
  try {
    products = await api.products.list({ status: "active" });
    if (!products.length) products = fallbackProducts;
  } catch {
    products = fallbackProducts;
  }

  const catalogContext = buildProductCatalog(products);
  const systemPrompt = `${BASE_PROMPT}\n\n${catalogContext}`;

  const priorMessages: ChatMessage[] = Array.isArray(body.messages)
    ? body.messages.filter((m) => m.role === "user" || m.role === "assistant").slice(-10)
    : [];

  const chatMessages: ChatMessage[] = [
    { role: "system", content: systemPrompt },
    ...priorMessages,
    { role: "user", content: message },
  ];

  try {
    const res = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: chatMessages,
        max_tokens: 800,
        temperature: 0.7,
        stream: false,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("DeepSeek API error:", res.status, errText);
      return NextResponse.json(
        { error: "I'm having trouble connecting right now. Please call +254 724 126 009." },
        { status: 502 },
      );
    }

    const data = await res.json();
    const reply =
      data?.choices?.[0]?.message?.content ||
      "Sorry, I couldn't generate a response. Please call +254 724 126 009.";

    const attachments = extractAttachments(reply, products);

    return NextResponse.json({
      message: reply,
      attachments: attachments.length > 0 ? attachments : undefined,
      session_id: typeof body.session_id === "string" ? body.session_id : `ds_${Date.now()}`,
    });
  } catch (error) {
    console.error("DeepSeek request failed:", error);
    return NextResponse.json(
      { error: "I'm unavailable right now. Please call +254 724 126 009 for help." },
      { status: 502 },
    );
  }
}
