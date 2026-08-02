export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  image: string;
  content: string[];
};

/** Illustrations drawn by scripts/generate-agri-images.mjs. */
const img = (key: string) => `/products/agri/${key}.svg`;

export const blogPosts: BlogPost[] = [
  {
    slug: "brooding-day-old-chicks",
    title: "Brooding Day-Old Chicks: The First 21 Days Decide Everything",
    excerpt: "Most chick losses happen in the first three weeks, and almost all of them are avoidable. Here is the brooding routine we give every new customer.",
    category: "Poultry Guides",
    author: "DopeDuka Farm Team",
    date: "2026-07-15",
    readTime: "8 min read",
    image: img("day-old-chicks"),
    content: [
      "A batch of day-old chicks is the cheapest part of keeping poultry and the easiest part to ruin. Almost every farmer who loses birds loses them in the first twenty-one days, and almost every one of those losses comes down to three things: temperature, water and space.",
      "Set your brooder up the day before the chicks arrive, not the morning of. The litter should be dry wood shavings four to five centimetres deep, the guard ring should be circular so chicks cannot pile into a corner and suffocate, and the heat source should have been running long enough for the floor itself to be warm — not just the air.",
      "Start at 32 °C measured at chick height, and drop it about 3 °C each week until you reach room temperature at around week five. Do not trust the thermometer alone: read the birds. Chicks huddled tight under the lamp are cold. Chicks pressed against the walls of the guard are too hot. Chicks spread evenly, some eating, some sleeping, are exactly right.",
      "Water first, feed second. Dip a few beaks in the drinker as you unbox so the rest learn by copying them, and let them drink for an hour before you put out chick mash. Chicks that travelled are dehydrated, and feeding a dehydrated chick causes more problems than the hour of hunger ever would.",
      "Give one 5-litre drinker and one tube feeder per fifty birds, and move them slightly every day so the litter under them does not cake. Wet litter is where coccidiosis starts, and coccidiosis is the single most common reason a good batch turns into a bad one.",
      "Keep the batch closed. No visitors in the brooder, no borrowed equipment, no mixing with older birds. If you must move between two brooders, do the young ones first. Biosecurity is boring and it is the reason some farmers never see a disease outbreak in years of keeping birds.",
      "Count your birds every morning and write the number down. A flock that drops one or two a day for three days is telling you something a weekly headcount would have hidden until it was too late to act.",
    ],
  },
  {
    slug: "kienyeji-vs-broiler-vs-layers",
    title: "Kienyeji, Broilers or Layers: Which Birds Actually Pay?",
    excerpt: "Three completely different businesses wearing feathers. We break down the cash, the timelines and the risk of each so you can pick the one that suits you.",
    category: "Comparisons",
    author: "DopeDuka Farm Team",
    date: "2026-07-10",
    readTime: "10 min read",
    image: img("kienyeji-hen"),
    content: [
      "New farmers usually ask which bird is most profitable. It is the wrong question. Broilers, layers and improved kienyeji are three different businesses with different cash cycles, and the right one depends far more on your capital and your market than on the birds themselves.",
      "Broilers are the fastest cycle. You buy chicks, feed hard for six weeks, and sell at 1.8 – 2.2 kg. Money comes back quickly, which is why beginners like them, but the margin per bird is thin and feed is roughly seventy per cent of your cost. If feed prices move against you mid-cycle, that margin disappears. Broilers reward farmers who have a buyer lined up before the chicks arrive — a hotel, a butchery, an event.",
      "Layers are the slowest to start and the steadiest once running. You carry a pullet for eighteen weeks before she earns a shilling, then she lays through most of a year. A good Isa Brown will give you around 300 eggs a year. The trap is the eighteen weeks of pure cost: farmers who start layers without money set aside for that period end up selling the flock early at a loss. Point-of-lay pullets exist precisely to skip this, at a higher price per bird.",
      "Improved kienyeji sit in between, and for most smallholders they are the sensible starting point. They mature slower than broilers but far faster than traditional village chicken, they tolerate rougher conditions, they eat less concentrated feed, and both the meat and the eggs fetch a premium because customers seek them out by name.",
      "Run the numbers on feed before anything else. A broiler eats roughly 4 kg of feed to reach market weight. A layer eats about 8 kg to get to point of lay and then around 120 g a day. Multiply that by your batch size and today's feed price and you have your real capital requirement — which is usually two or three times what people budget.",
      "Our practical advice for a first batch: fifty improved kienyeji chicks. It is small enough that a mistake costs you a lesson rather than your savings, and big enough to be worth the labour. Scale on the second batch, once you know your own mortality rate rather than someone else's.",
    ],
  },
  {
    slug: "feeding-programme-chick-to-lay",
    title: "A Feeding Programme From Chick to Lay",
    excerpt: "Chick mash, growers mash, layers mash — what each stage is for, when to switch, and how much feed a batch really eats.",
    category: "Poultry Guides",
    author: "DopeDuka Farm Team",
    date: "2026-07-05",
    readTime: "7 min read",
    image: img("layers-mash"),
    content: [
      "Feed is the biggest line in any poultry budget, so getting the programme right is not a detail — it is most of the business. The three-stage system exists because a bird's protein and calcium needs change completely as it grows.",
      "Chick mash runs from day one to about week eight. It carries around 20% crude protein and usually a coccidiostat, because that is the window when coccidiosis does its damage. Do not stretch it with maize to save money: an underfed chick never catches up, and you pay for the shortcut in a smaller bird at the end.",
      "Growers mash covers weeks eight to eighteen. Protein drops to around 16% because the bird is now building frame rather than racing to grow. This is the stage farmers most often rush. A pullet moved to layers mash too early gets more calcium than her kidneys can handle; one left on growers mash too long comes into lay late and small.",
      "Layers mash starts at about eighteen weeks or when you see the first egg, whichever comes first. The distinguishing feature is calcium — roughly 3.5% — because a hen pulls calcium straight out of her own bones to build shells if the feed does not supply it. Thin shells and bent keel bones both trace back to switching late.",
      "Broilers follow a shorter, richer path: starter for the first three weeks, then a high-energy finisher to market weight. Do not feed layers mash to broilers, however cheap it looks. The calcium is wrong for them and it shows up as leg problems.",
      "Rough quantities for planning a batch of fifty improved kienyeji: about 100 kg of chick mash to week eight, about 300 kg of growers mash to week eighteen, then roughly 6 kg of layers mash per bird per year. Buy in whole bags rather than tins — the per-kilo difference over a year is substantial.",
      "Store feed off the floor on a pallet, away from the walls, in a dry room. Feed that absorbs moisture grows mould, and mouldy feed causes losses that look mysterious until you check the store. Use feed within three months of milling.",
    ],
  },
  {
    slug: "keeping-eggs-fresh",
    title: "How to Keep Eggs Fresh — From the Nest to the Kitchen",
    excerpt: "An egg is at its best the hour it is laid. Handling, not refrigeration, is what decides how much of that freshness reaches your customer.",
    category: "Handling & Storage",
    author: "DopeDuka Farm Team",
    date: "2026-06-28",
    readTime: "6 min read",
    image: img("egg-tray"),
    content: [
      "A fresh egg comes out of the hen with a natural coating called the bloom, which seals thousands of microscopic pores in the shell. Almost every mistake in egg handling amounts to damaging that coating.",
      "Collect at least twice a day, three times in hot weather. An egg left in the nest picks up warmth, dirt and cracks from other hens, and every hour on the litter is an hour of shelf life gone.",
      "Do not wash eggs unless you have to. Washing strips the bloom and actually shortens shelf life, and washing in cold water is worse still — it pulls water and bacteria inward through the pores. Brush off light dirt dry. If an egg is genuinely soiled, wash it in water warmer than the egg and use it that week rather than storing it.",
      "Store pointed end down. The air cell sits at the blunt end, and keeping it uppermost holds the yolk centred and away from the shell. Trays are designed for exactly this, which is why we pack that way.",
      "Below 20 °C and out of direct sun is enough for table eggs. A cool store room works; a refrigerator works better. What matters more than the exact temperature is that it stays steady — an egg that warms and cools repeatedly sweats, and condensation on the shell is an open door for bacteria.",
      "Hatching eggs are a different discipline entirely. Set them within seven days of laying, store them at 15 – 18 °C, turn them daily, and never refrigerate them. Every day past the first week costs you hatch rate.",
      "The float test still works: a fresh egg lies flat at the bottom of a glass of water, an older one stands on end, and one that floats should be thrown away. It is not a substitute for good handling, but it settles arguments.",
    ],
  },
  {
    slug: "starting-with-goats",
    title: "Starting With Goats: Meat, Dairy, or Both?",
    excerpt: "Galla, Toggenburg or the local flock you already have. What each one is actually for, and what it costs to keep.",
    category: "Livestock Guides",
    author: "DopeDuka Farm Team",
    date: "2026-06-20",
    readTime: "7 min read",
    image: img("goat"),
    content: [
      "Goats are the most forgiving livestock a smallholder can keep. They browse rather than graze, so they thrive on the scrub and hedges that would starve a cow, and they are small enough that losing one is a setback rather than a disaster. The question is not whether to keep them but which kind.",
      "Galla are the meat breed for dry areas. They are big-framed, they walk long distances to browse, they twin readily, and they hold condition through a dry spell that would flatten an exotic breed. A mature Galla reaches 30 – 35 kg live weight, which is the size butcheries and ceremonies ask for. If your market is meat, start here.",
      "Toggenburg and other dairy breeds are a different proposition. A good doe in milk gives two to three litres a day, which is real household income or real household nutrition, but she needs feeding to do it. Dairy goats want a concentrate ration and decent fodder on top of browse — you cannot get milk out of a hedge. Buy dairy stock only if you can commit to the feeding.",
      "The middle path, and the one most farmers actually take, is upgrading. Keep the local does you already have, buy one good Galla or Toggenburg buck, and improve the flock a generation at a time. A single buck serves twenty-five to thirty does, so the cost is spread thin, and you keep the hardiness of the local animals while adding size or milk.",
      "Whichever way you go, buy the buck from outside your own flock and keep him unrelated to your does. Inbreeding shows up within two generations as small kids, poor twinning and animals that never quite thrive, and by then it is expensive to undo.",
      "Budget for feeding through the dry season before you budget for animals. A goat eats roughly a bale of hay every three to four weeks when browse runs short, plus a mineral lick that costs very little and prevents a long list of deficiency problems. Farmers who skip the lick usually pay for it in poor coats, weak kids and does that fail to come on heat.",
      "Start small — four or five does and a shared or borrowed buck. Learn your own kidding rates and your own losses before you scale, because those numbers are what your business plan actually rests on.",
    ],
  },
  {
    slug: "quarantine-new-stock",
    title: "The First Two Weeks: Quarantine Done Properly",
    excerpt: "The cheapest disease control on any farm is a separate pen and a fortnight of patience. Here is how to bring new animals home without importing a problem.",
    category: "Livestock Guides",
    author: "DopeDuka Farm Team",
    date: "2026-06-15",
    readTime: "6 min read",
    image: img("sheep"),
    content: [
      "Almost every serious disease outbreak on a smallholding arrives on four legs or two, bought in good faith from someone else's farm. The animal looks healthy because it is healthy — it is simply carrying something its own flock has grown used to and yours has not.",
      "Quarantine is the answer, and it is unglamorous: a separate pen, out of nose-to-nose contact with your existing stock, for fourteen days. Fourteen days is long enough for most of what matters to show itself, and short enough that people will actually do it.",
      "Separate means separate. Sharing a fence line defeats the purpose, because animals will touch noses through it. Sharing water buckets, feed troughs or the same pair of gumboots defeats it too. Do your chores in the main flock first and the quarantine pen last, then wash before you go back.",
      "Watch for the obvious things daily: scouring, coughing, discharge from eyes or nose, lameness, and any animal that stands apart from the others or goes off feed. Write down what you see. A note that an animal ate poorly on day three is worth far more to a vet than a vague memory a fortnight later.",
      "Use the fortnight productively. Deworm on arrival and again if the record card suggests it, check and trim feet, and give any vaccination the animal is due. Introduce your own feed gradually across the first week — an abrupt change of ration causes scouring that looks alarming and is entirely self-inflicted.",
      "For poultry the same rule applies and is more often ignored. New birds go into a separate house for two weeks, never straight into the layer house. Chicks are a special case: they come from a hatchery, not another farm, and should go into a brooder that has been cleaned and rested rather than into a quarantine pen.",
      "Every animal we sell leaves with a health record showing what it has had and when. Bring that card home, keep it, and add to it. Two years later, when you are deciding which doe to breed and which to cull, that piece of paper will be the most useful thing you own.",
    ],
  },
];

export function findBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}
