export interface ProductItem {
  id: string;
  code: string;
  price: string;
  numericPrice: number;
  category: string;
  categories?: string[];
  image: string;
  images?: string[];
  description?: string;
  dimensions?: string;
  relatedProducts?: string[];
  inStock?: boolean;
  visible?: boolean;
  featured?: boolean;
  sortOrder?: number;
}

export const CATEGORIES = [
  "All Collections",
  "Home Decor",
  "Festive Items",
  "New Arrivals",
  "Candle Wear",
  "Gift Boxes",
  "Photo Frames",
];

export const CATEGORY_MAP: Record<string, string> = {
  "Sterling-Dipped Brass": "Home Decor",
  "Antique Brass": "Home Decor",
  "Mother-of-Pearl & Onyx": "Gift Boxes",
  "Sanctum Luminaria": "Festive Items",
  "Sterling & Silverplate": "Home Decor",
  "Antiqued Accents": "Home Decor",
  "Mother-of-Pearl & Inlay": "Gift Boxes",
  "Sanctum & Sacred Decor": "Festive Items",
};

export function getParentCategory(category: string): string {
  return CATEGORY_MAP[category] || category;
}

export function matchesCategory(
  productOrCategory: string | ProductItem,
  selectedCategory: string
): boolean {
  if (!selectedCategory || selectedCategory === "All Collections") return true;
  const target = selectedCategory.trim().toLowerCase();

  if (typeof productOrCategory === "string") {
    if (productOrCategory.trim().toLowerCase() === target) return true;
    const mapped = CATEGORY_MAP[productOrCategory];
    if (mapped && mapped.toLowerCase() === target) return true;
    return false;
  }

  const p = productOrCategory;
  if (p.category && p.category.trim().toLowerCase() === target) return true;
  if (p.categories && p.categories.some((c) => c.trim().toLowerCase() === target)) return true;
  const mapped = CATEGORY_MAP[p.category];
  if (mapped && mapped.toLowerCase() === target) return true;
  return false;
}

export const PRODUCTS: ProductItem[] = [
  {
    "id": "cmx5yihhe0000jx07sbh9f32o",
    "code": "JMJ-9009",
    "price": "₹7,200",
    "numericPrice": 7200,
    "category": "New Arrivals",
    "categories": [
      "Home Decor",
      "New Arrivals",
      "Gift Boxes",
      "Festive Items"
    ],
    "image": "/api/products/JMJ-9009/image",
    "images": [],
    "description": "",
    "featured": false,
    "sortOrder": -8
  },
  {
    "id": "cmx5ylrrf0003jx0762708ovv",
    "code": "JMJ-1012",
    "price": "₹4,200",
    "numericPrice": 4200,
    "category": "New Arrivals",
    "categories": [
      "Home Decor",
      "Candle Wear",
      "New Arrivals",
      "Gift Boxes"
    ],
    "image": "/api/products/JMJ-1012/image",
    "images": [],
    "description": "",
    "featured": false,
    "sortOrder": 1
  },
  {
    "id": "cmwgh764v0000l208xb1ocfh9",
    "code": "JG-LFSET-0006-C",
    "price": "₹3,700",
    "numericPrice": 3700,
    "category": "Candle Wear",
    "categories": [
      "Home Decor",
      "Candle Wear"
    ],
    "image": "/api/products/JG-LFSET-0006-C/image",
    "images": [],
    "description": "An artisanal pillar candle holder blending a rustic, mottled stone texture with a contemporary metallic accent band. Ideal for elevating festive tablescapes and everyday modern interiors with a warm, inviting glow.",
    "featured": false,
    "sortOrder": 1
  },
  {
    "id": "cmx5ymqm70004jx07l9wxo7lj",
    "code": "JMJ-1013",
    "price": "₹4,500",
    "numericPrice": 4500,
    "category": "New Arrivals",
    "categories": [
      "Home Decor",
      "New Arrivals"
    ],
    "image": "/api/products/JMJ-1013/image",
    "images": [],
    "description": "",
    "featured": false,
    "sortOrder": 2
  },
  {
    "id": "cmx5yks080002jx077op3xu0t",
    "code": "JMJ-1011",
    "price": "₹4,500",
    "numericPrice": 4500,
    "category": "New Arrivals",
    "categories": [
      "Home Decor",
      "New Arrivals",
      "Gift Boxes",
      "Festive Items",
      "Candle Wear"
    ],
    "image": "/api/products/JMJ-1011/image",
    "images": [],
    "description": "",
    "featured": false,
    "sortOrder": 2
  },
  {
    "id": "cmvkyyg790002v6cwgpao4697",
    "code": "JGM-0105",
    "price": "₹12,500",
    "numericPrice": 12500,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuCJctgP-2izCHGcZFhaOMVjvnKEkNkMC0bRK7EIbN7KJwGnNzfmOe_s9sW_5zWns3-rweL9Wgu9_ARfAEbkVi37NC3irDnz2GFyB5RgZtYjKIDg_Rqy9ZsEOX3e5u9ODNVKuCzUbGJsEOGsl7YN54OfQNJwqTESPCOvTV0ptIJihmB5J97iwm5okkTEC-LKevNFSe6tNRI8P4oUjFirSxtoiYiuJcgBmoRraDIThhZOienUMp8OmBDi4DU58ROzDxKy6w",
    "images": [],
    "description": "Cold-chiselled dual ram statuettes coated in oil-rubbed antique bronze lacquer, symbolizing resilience and majesty.",
    "featured": false,
    "sortOrder": 2
  },
  {
    "id": "cmwghgpr40009l208zx1umhej",
    "code": "JG-CANDLE-HOLDER-0097-I",
    "price": "₹5,100",
    "numericPrice": 5100,
    "category": "Candle Wear",
    "categories": [
      "Home Decor",
      "Candle Wear"
    ],
    "image": "/api/products/JG-CANDLE-HOLDER-0097-I/image",
    "images": [],
    "description": "A tall, elegant pillar candle holder pairing a deeply textured, dark mottled-marble column with refined metallic accents at the crown and base. Designed to add striking height and a warm, ambient glow to contemporary dining tables, sideboards, and festive settings.",
    "featured": false,
    "sortOrder": 3
  },
  {
    "id": "cmvkyyg7h0003v6cwmq21ggl7",
    "code": "JGM-0053",
    "price": "₹8,400",
    "numericPrice": 8400,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuBjwFsxUDaeppa7-xv1k5jULrSF2OhRD4T2Y8s_2bH1IHFxQ0VyV8j0AsjuqBAzgGQcTooHf7xRqNCsjmgl4ibX6TJVXWrVfSfVxXyXmXP0jjTUQlew16PG2Ymd5higpC_SXYynzGMWNhyBCdHJLKPj5yTlt5UfH5lxiRUjD3Y2rQSh6SI5TdhDNmfFvwe_3QzCgSD_9x6pLojI04dRx6RRD1o-wUMBRQNIWnUN_vni1fzGiYAGQ9QBl39V7IMNjm6yiA",
    "images": [],
    "description": "Opulent presentation casket inlaid with natural iridescence mother-of-pearl lapidary and filigree brass trim.",
    "featured": true,
    "sortOrder": 3
  },
  {
    "id": "cmwghezk50007l208z3p7r22l",
    "code": "JG-CANDLE-HOLDER-0099",
    "price": "₹5,400",
    "numericPrice": 5400,
    "category": "Candle Wear",
    "categories": [
      "Home Decor",
      "Candle Wear"
    ],
    "image": "/api/products/JG-CANDLE-HOLDER-0099/image",
    "images": [],
    "description": "A statement pillar candle holder pairing a dark, richly veined stone column with a polished metallic chalice top and matching square base. Ideal for adding dramatic contrast and a warm, ambient glow to modern consoles, dining tables, and festive centerpieces.",
    "featured": false,
    "sortOrder": 4
  },
  {
    "id": "cmvkyyg7s0005v6cwstkry7b2",
    "code": "JGM-0084",
    "price": "₹18,500",
    "numericPrice": 18500,
    "category": "Festive Items",
    "categories": [
      "Festive Items",
      "Home Decor"
    ],
    "image": "https://lh3.googleusercontent.com/aida-public/AB6AXuCuytQCglDLRCOEWKN3wrOz2nUqBIenGwIbZUsRakZqT2qWEzNuCsLw2jYdsuVJNDvr3hj1Wt0XcDUMXNAbpCE4CqDKRChStGQfK5ChUcurMlbC_nAy2jLV-CQ7vRUbzxQqR7ZsBQdD8nd-m4o6XU2fXcj6v-gmwxj4nncQ4YbgJ16lkx6K_MUf5hccx_op9EWgInVnBzuPaXHpTKTtxPwAvzmSPz4nRh6UpGuRsFoYF7Ny_Y53Y1cRMzYy9cuKgK__tw",
    "images": [],
    "description": "Sacred sanctum vessel engraved with eight form Ashtalakshmi iconography and high-luster tarnish micro-lacquer.",
    "featured": false,
    "sortOrder": 4
  },
  {
    "id": "cmwghdj230006l208ffw610gy",
    "code": "JG-CANDLE-HOLDER-0097",
    "price": "₹4,400",
    "numericPrice": 4400,
    "category": "Candle Wear",
    "categories": [
      "Home Decor",
      "Candle Wear"
    ],
    "image": "/api/products/JG-CANDLE-HOLDER-0097/image",
    "images": [],
    "description": "A striking, tall pillar candle holder crafted with alternating tiers of rustic stone texture and polished metallic bands, anchored on a solid square base. Designed to command attention on dining tables, consoles, or entryways, it brings sculptural height and a warm, ambient glow to contemporary and festive interiors.",
    "featured": false,
    "sortOrder": 5
  },
  {
    "id": "cmvkyyg7w0006v6cwp5p4rqd0",
    "code": "JGM-0091",
    "price": "₹4,600",
    "numericPrice": 4600,
    "category": "Gift Boxes",
    "categories": [
      "Home Decor",
      "Gift Boxes",
      "Festive Items"
    ],
    "image": "/catalog/JGM-0091.png",
    "images": [],
    "description": "Bold columnar candle pillar stand combining brutalist geometry with the warm sheen of brushed brass.",
    "featured": false,
    "sortOrder": 5
  },
  {
    "id": "cmwghbvlx0005l208jzbyrr5t",
    "code": "G-LFSET-0007-C",
    "price": "₹2,299",
    "numericPrice": 2299,
    "category": "Candle Wear",
    "categories": [
      "Home Decor",
      "Candle Wear"
    ],
    "image": "/api/products/G-LFSET-0007-C/image",
    "images": [],
    "description": "An artisanal pillar candle holder blending a rustic, mottled stone texture with a contemporary metallic accent band. Ideal for elevating festive tablescapes and everyday modern interiors with a warm, inviting glow.",
    "featured": false,
    "sortOrder": 6
  },
  {
    "id": "cmvkyyg830007v6cwaggixlco",
    "code": "JGM-0034",
    "price": "₹3,900",
    "numericPrice": 3900,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0034.png",
    "images": [],
    "description": "Refined dual-height candleholders with weighted circular bases, elevating dinner tables with understated grace.",
    "featured": false,
    "sortOrder": 6
  },
  {
    "id": "cmwghb2gn0004l208bu5cz65k",
    "code": "JG-LFSET-0006-A",
    "price": "₹2,299",
    "numericPrice": 2299,
    "category": "Candle Wear",
    "categories": [
      "Home Decor",
      "Candle Wear"
    ],
    "image": "/api/products/JG-LFSET-0006-A/image",
    "images": [],
    "description": "An artisanal pillar candle holder blending a rustic, mottled stone texture with a contemporary metallic accent band. Ideal for elevating festive tablescapes and everyday modern interiors with a warm, inviting glow.",
    "featured": false,
    "sortOrder": 7
  },
  {
    "id": "cmvqmyj030000v6jsljadd1ib",
    "code": "JG-LFSET-0009-I",
    "price": "₹2,999",
    "numericPrice": 2999,
    "category": "New Arrivals",
    "categories": [
      "Home Decor",
      "New Arrivals"
    ],
    "image": "/catalog/JG-LFSET-0009-I.png",
    "images": [],
    "description": "Artisanal metal lantern designed with intricate geometric cutouts and a warm metallic finish, casting evocative luminous patterns across living spaces.",
    "featured": false,
    "sortOrder": 7
  },
  {
    "id": "cmwgh9rm20003l208deetuueh",
    "code": "JG-LFSET-0007-B",
    "price": "₹4,299",
    "numericPrice": 4299,
    "category": "Candle Wear",
    "categories": [
      "Home Decor",
      "Candle Wear"
    ],
    "image": "/api/products/JG-LFSET-0007-B/image",
    "images": [],
    "description": "An artisanal pillar candle holder blending a rustic, mottled stone texture with a contemporary metallic accent band. Ideal for elevating festive tablescapes and everyday modern interiors with a warm, inviting glow.",
    "featured": false,
    "sortOrder": 8
  },
  {
    "id": "cmvqmyj0e0001v6js20qtzkrg",
    "code": "JG-LFSET-0009-H",
    "price": "₹5,299",
    "numericPrice": 5299,
    "category": "New Arrivals",
    "categories": [
      "Home Decor",
      "New Arrivals"
    ],
    "image": "/catalog/JG-LFSET-0009-H.png",
    "images": [],
    "description": "Gracefully styled ambient lantern featuring delicate openwork mesh motifs, engineered for atmospheric candlelight dinners and celebratory evenings.",
    "featured": false,
    "sortOrder": 8
  },
  {
    "id": "cmwgh90y60002l208g3jkxxqw",
    "code": "JG-LFSET-0006-B",
    "price": "₹2,499",
    "numericPrice": 2499,
    "category": "Candle Wear",
    "categories": [
      "Home Decor",
      "Candle Wear"
    ],
    "image": "/api/products/JG-LFSET-0006-B/image",
    "images": [],
    "description": "An artisanal pillar candle holder blending a rustic, mottled stone texture with a contemporary metallic accent band. Ideal for elevating festive tablescapes and everyday modern interiors with a warm, inviting glow.",
    "featured": false,
    "sortOrder": 9
  },
  {
    "id": "cmvqmyj0n0002v6js3sy1w6mz",
    "code": "JG-LFSET-0009-G",
    "price": "₹4,999",
    "numericPrice": 4999,
    "category": "New Arrivals",
    "categories": [
      "Home Decor",
      "New Arrivals"
    ],
    "image": "/catalog/JG-LFSET-0009-G.png",
    "images": [],
    "description": "Statement cylindrical metal lantern featuring delicate perforated motifs that radiate enchanting light across interior corridors and verandas.",
    "featured": false,
    "sortOrder": 9
  },
  {
    "id": "cmx5yjca60001jx07s82egszo",
    "code": "JMJ-9010",
    "price": "₹11,000",
    "numericPrice": 11000,
    "category": "New Arrivals",
    "categories": [
      "Home Decor",
      "New Arrivals",
      "Gift Boxes",
      "Festive Items"
    ],
    "image": "/api/products/JMJ-9010/image",
    "images": [],
    "description": "",
    "featured": false,
    "sortOrder": 10
  },
  {
    "id": "cmvqmyj0v0003v6jszimabkm0",
    "code": "JG-GIFTBOX-0369-WHITE",
    "price": "₹3,200",
    "numericPrice": 3200,
    "category": "Photo Frames",
    "categories": [
      "Photo Frames",
      "Home Decor"
    ],
    "image": "/catalog/JG-GIFTBOX-0369 White.png",
    "images": [],
    "description": "Exquisite white gift box detailed with intricate filigree borders and gold metallic accents, crafted for celebratory hampers and wedding gifting.",
    "featured": false,
    "sortOrder": 10
  },
  {
    "id": "cmwgh807a0001l2088oflvgzz",
    "code": "JG-LFSET-0007-C",
    "price": "₹3,700",
    "numericPrice": 3700,
    "category": "Candle Wear",
    "categories": [
      "Home Decor",
      "Candle Wear"
    ],
    "image": "/api/products/JG-LFSET-0007-C/image",
    "images": [],
    "description": "An artisanal pillar candle holder blending a rustic, mottled stone texture with a contemporary metallic accent band. Ideal for elevating festive tablescapes and everyday modern interiors with a warm, inviting glow.",
    "featured": false,
    "sortOrder": 11
  },
  {
    "id": "cmvqmyj150004v6jsflrie4sj",
    "code": "JG-GIFTBOX-0369-GOLD",
    "price": "₹3,200",
    "numericPrice": 3200,
    "category": "Photo Frames",
    "categories": [
      "Photo Frames",
      "Home Decor"
    ],
    "image": "/catalog/JG-GIFTBOX-0369 Gold.png",
    "images": [],
    "description": "Opulent celebration gift box adorned with radiant gold sheen and ceremonial ornamentation, reflecting pure festive grandeur.",
    "featured": false,
    "sortOrder": 11
  },
  {
    "id": "cmvqmyj1c0005v6jsij4zzhbt",
    "code": "JG-GIFTBOX-0375",
    "price": "₹2,599",
    "numericPrice": 2599,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JG-GIFTBOX-0375 Orange.png",
    "images": [],
    "description": "Vibrant festive presentation box adorned in auspicious saffron orange, ideal for gourmet sweets, dry fruits, and festive gifting.",
    "featured": false,
    "sortOrder": 12
  },
  {
    "id": "cmvqmyj1m0006v6js6jkfnpt5",
    "code": "JG-GIFTBOX-0371-ORANGE",
    "price": "₹5,100",
    "numericPrice": 5100,
    "category": "Festive Items",
    "categories": [
      "Festive Items"
    ],
    "image": "/catalog/JG-GIFTBOX-0371 Orange.png",
    "images": [],
    "description": "Spacious luxury trunk gift box in rich celebratory orange with bespoke vintage latch hardware and compartmentalized interior.",
    "featured": false,
    "sortOrder": 13
  },
  {
    "id": "cmvqmyj1v0007v6js5ff99wmx",
    "code": "JG-GIFTBOX-0371-WHITE",
    "price": "₹5,100",
    "numericPrice": 5100,
    "category": "Festive Items",
    "categories": [
      "Festive Items"
    ],
    "image": "/catalog/JG-GIFTBOX-0371 White.png",
    "images": [],
    "description": "Stately ivory keepsake gift trunk tailored for grand festive hampers, bespoke luxury sets, and corporate gifting.",
    "featured": false,
    "sortOrder": 14
  },
  {
    "id": "cmvqmyj200008v6jsjtmmqli1",
    "code": "JG-GIFTBOX-0276",
    "price": "₹999",
    "numericPrice": 999,
    "category": "New Arrivals",
    "categories": [
      "Home Decor",
      "New Arrivals"
    ],
    "image": "/catalog/JG-GIFTBOX-0276.png",
    "images": [],
    "description": "Charming compact gift box handcrafted with artisanal detailing, perfect for wedding favors, silver coins, and delicate keepsakes.",
    "featured": false,
    "sortOrder": 15
  },
  {
    "id": "cmvqmyj250009v6jsxuk2g3ho",
    "code": "JG-GIFTBOX-0384-WHITE",
    "price": "₹2,499",
    "numericPrice": 2499,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JG-GIFTBOX-0384 White.png",
    "images": [],
    "description": "Classic ivory confectionery gift box featuring clean geometric lines, embossed gold details, and festive presentation.",
    "featured": false,
    "sortOrder": 16
  },
  {
    "id": "cmvqmyj2a000av6js6cibot49",
    "code": "JG-GIFTBOX-0384-PINK",
    "price": "₹2,499",
    "numericPrice": 2499,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JG-GIFTBOX-0384 Pink.png",
    "images": [],
    "description": "Soft pastel pink gift box with romantic floral borders, designed for bridal showers, weddings, and auspicious ceremonies.",
    "featured": false,
    "sortOrder": 17
  },
  {
    "id": "cmvqmyj2e000bv6jsve3p82tr",
    "code": "JG-GIFTBOX-0384-ORANGE",
    "price": "₹2,499",
    "numericPrice": 2499,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JG-GIFTBOX-0384 Orange.png",
    "images": [],
    "description": "Sunburst orange gift box radiating festive cheer, ideal for dry fruits, ceremonial mithai, and festival tokens.",
    "featured": false,
    "sortOrder": 18
  },
  {
    "id": "cmvqmyj2j000cv6jsx8ajiy9s",
    "code": "JG-1011",
    "price": "₹2,450",
    "numericPrice": 2450,
    "category": "Candle Wear",
    "categories": [
      "Home Decor",
      "Candle Wear",
      "Festive Items"
    ],
    "image": "/catalog/JG-1011.png",
    "images": [],
    "description": "Graceful traditional floating flower bowl designed for rose petals and tea lights at entryways and prayer alcoves.",
    "featured": false,
    "sortOrder": 19
  },
  {
    "id": "cmvqmyj2p000dv6jsr9q6lglg",
    "code": "JG-GIFTBOX-0383-PINK",
    "price": "₹5,399",
    "numericPrice": 5399,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JG-GIFTBOX-0383 Pink.png",
    "images": [],
    "description": "Sumptuous multi-tier pink velvet keepsake box with handcrafted brass ornamentation and royal interior finishing.",
    "featured": false,
    "sortOrder": 20
  },
  {
    "id": "cmvqmyj2v000ev6js53bspmkb",
    "code": "JG-GIFTBOX-0383-WHITE",
    "price": "₹5,399",
    "numericPrice": 5399,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JG-GIFTBOX-0383 White.png",
    "images": [],
    "description": "Regal pearl-white keepsake trunk with antique gold hardware, plush interior lining, and luxury presentation charm.",
    "featured": false,
    "sortOrder": 21
  },
  {
    "id": "cmvqmyj32000fv6jsizww473i",
    "code": "JG-1012",
    "price": "₹1,600",
    "numericPrice": 1600,
    "category": "Candle Wear",
    "categories": [
      "Candle Wear",
      "Home Decor"
    ],
    "image": "/catalog/JG-1012.png",
    "images": [],
    "description": "Sleek metallic candle stand crafted with a balanced silhouette for intimate table settings, consoles, and mantle displays.",
    "featured": false,
    "sortOrder": 22
  },
  {
    "id": "cmvqmyj38000gv6js6c31qgsr",
    "code": "JG-1013",
    "price": "₹12,000",
    "numericPrice": 12000,
    "category": "Candle Wear",
    "categories": [
      "Candle Wear",
      "Home Decor"
    ],
    "image": "/catalog/JG-1013.png",
    "images": [],
    "description": "Monumental 10-inch designer hurricane pillar featuring thick clarity glass and majestic solid brass casting.",
    "featured": false,
    "sortOrder": 23
  },
  {
    "id": "cmvqmyj3f000hv6jsxx9ai2kk",
    "code": "JG-1014",
    "price": "₹12,000",
    "numericPrice": 12000,
    "category": "Candle Wear",
    "categories": [
      "Candle Wear",
      "Home Decor"
    ],
    "image": "/catalog/JG-1014.png",
    "images": [],
    "description": "Sculptural ceremonial candle centerpiece crafted with architectural precision for grand dining environments and halls.",
    "featured": false,
    "sortOrder": 24
  },
  {
    "id": "cmvqmyj3k000iv6jsac58npqd",
    "code": "JG-1015",
    "price": "₹5,600",
    "numericPrice": 5600,
    "category": "Home Decor",
    "categories": [
      "Home Decor",
      "Festive Items"
    ],
    "image": "/catalog/JG-1015.png",
    "images": [],
    "description": "Hand-hammered fluted bowl with scalloped perimeter, ideal for floating blossoms and floating tea-lights.",
    "featured": false,
    "sortOrder": 25
  },
  {
    "id": "cmvqmyj3r000jv6jsxl1o6eke",
    "code": "JGM-0046-SILVER-PLATED",
    "price": "₹9,100",
    "numericPrice": 9100,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0046 Silver Plated.png",
    "images": [],
    "description": "Grand ceremonial centerpiece urli coated in electro-plated sterling silver with regal handles and mirror polish.",
    "featured": false,
    "sortOrder": 26
  },
  {
    "id": "cmvqmyj3w000kv6jsqg7o8z5x",
    "code": "JGM-0046-COPPER-PLATED",
    "price": "₹9,100",
    "numericPrice": 9100,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0046 Copper Plated.png",
    "images": [],
    "description": "Warm-toned statement pedestal bowl finished in high-polish rose copper plating for grand welcoming spaces.",
    "featured": false,
    "sortOrder": 27
  },
  {
    "id": "cmvqmyj41000lv6jsedxlrnqv",
    "code": "JGM-0834",
    "price": "₹3,200",
    "numericPrice": 3200,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0834 Brass Plated.png",
    "images": [],
    "description": "Versatile decorative vanity and serving platter featuring sculpted rim detailing and durable brass plating.",
    "featured": true,
    "sortOrder": 28
  },
  {
    "id": "cmvqmyj46000mv6js16pr7x8w",
    "code": "JG-1018",
    "price": "₹3,600",
    "numericPrice": 3600,
    "category": "Photo Frames",
    "categories": [
      "Home Decor",
      "Photo Frames",
      "Festive Items"
    ],
    "image": "/catalog/JG-1018.png",
    "images": [],
    "description": "Deluxe serving set designed with polished brass accents, blending functional hospitality with timeless luxury.",
    "featured": false,
    "sortOrder": 29
  },
  {
    "id": "cmvqmyj4a000nv6js8q77ipgz",
    "code": "JG-GIFTBOX-0834",
    "price": "₹3,299",
    "numericPrice": 3299,
    "category": "Home Decor",
    "categories": [
      "Home Decor",
      "New Arrivals"
    ],
    "image": "/catalog/JG-GIFTBOX-0834.png",
    "images": [],
    "description": "Hand-finished decorative gift casket with embossed metallic foil and velvet-lined compartments.",
    "featured": false,
    "sortOrder": 30
  },
  {
    "id": "cmvqmyj4e000ov6jse1yon3ou",
    "code": "JG-002",
    "price": "₹4,000",
    "numericPrice": 4000,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JG-002.png",
    "images": [],
    "description": "Modernist decorative accent piece designed with clean lines and warm brushed gold surface reflections.",
    "featured": false,
    "sortOrder": 31
  },
  {
    "id": "cmvqmyj4k000pv6jsgaar2dw9",
    "code": "JGM-0032",
    "price": "₹8,000",
    "numericPrice": 8000,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0032.png",
    "images": [],
    "description": "Paired ornamental art sculptures featuring flowing organic forms, curated as a distinguished tabletop focal point.",
    "featured": false,
    "sortOrder": 32
  },
  {
    "id": "cmvqmyj4o000qv6jspfxg4q1t",
    "code": "JGM-0064",
    "price": "₹2,550",
    "numericPrice": 2550,
    "category": "Candle Wear",
    "categories": [
      "Home Decor",
      "Candle Wear"
    ],
    "image": "/catalog/JGM-0064.png",
    "images": [],
    "description": "Compact sculpted decor piece finished in antiqued bronze, adding character to bookshelves and credenzas.",
    "featured": false,
    "sortOrder": 33
  },
  {
    "id": "cmvqmyj4s000rv6jsp2q0gxc5",
    "code": "JGM-007-PEACH",
    "price": "₹2,600",
    "numericPrice": 2600,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-007 Peach.png",
    "images": [],
    "description": "Enamelled blossom bowl in soothing peach pastel with gleaming gold trim for delicate floral accents.",
    "featured": false,
    "sortOrder": 34
  },
  {
    "id": "cmvqmyj55000sv6jskfujr5t2",
    "code": "JGM-0097",
    "price": "₹4,300",
    "numericPrice": 4300,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0097.png",
    "images": [],
    "description": "Striking geometric flower vessel sculpted with faceted angles that catch the light from every perspective.",
    "featured": false,
    "sortOrder": 35
  },
  {
    "id": "cmvqmyj5a000tv6jsz5f7y81x",
    "code": "JGM-0072",
    "price": "₹3,900",
    "numericPrice": 3900,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0072.png",
    "images": [],
    "description": "Richly ornamented photo frame with intricate openwork scrolls, preserving cherished memories in heirloom style.",
    "featured": false,
    "sortOrder": 36
  },
  {
    "id": "cmvqmyj5e000uv6jsb7ry8wx2",
    "code": "JGM-0082-PINK",
    "price": "₹2,350",
    "numericPrice": 2350,
    "category": "Photo Frames",
    "categories": [
      "Photo Frames",
      "Home Decor"
    ],
    "image": "/catalog/JGM-0082 Pink.png",
    "images": [],
    "description": "Dainty enamel tabletop picture frame in powdered rose blush accented with beaded brass border.",
    "featured": false,
    "sortOrder": 37
  },
  {
    "id": "cmvqmyj5i000vv6js9wftcvt3",
    "code": "JGM-0081-WHITE",
    "price": "₹2,350",
    "numericPrice": 2350,
    "category": "Festive Items",
    "categories": [
      "Festive Items",
      "Home Decor"
    ],
    "image": "/catalog/JGM-0081 White.png",
    "images": [],
    "description": "Ivory enamel photo frame framed in classic gold wire beading, suited for bridal portraits and bedside displays.",
    "featured": false,
    "sortOrder": 38
  },
  {
    "id": "cmvqmyj5n000wv6jsv2b06rvh",
    "code": "JGM-0028",
    "price": "₹2,550",
    "numericPrice": 2550,
    "category": "Festive Items",
    "categories": [
      "Home Decor",
      "Festive Items"
    ],
    "image": "/catalog/JGM-0028.png",
    "images": [],
    "description": "Distinctive portrait frame detailed with subtle equestrian relief engravings and a warm aged brass luster.",
    "featured": false,
    "sortOrder": 39
  },
  {
    "id": "cmvqmyj5s000xv6jsmuk2vjtk",
    "code": "JGM-0029",
    "price": "₹6,800",
    "numericPrice": 6800,
    "category": "Photo Frames",
    "categories": [
      "Photo Frames",
      "Home Decor"
    ],
    "image": "/catalog/JGM-0029.png",
    "images": [],
    "description": "Heavyweight double-moulded photo frame featuring high-relief heraldic accents and polished gold finish.",
    "featured": false,
    "sortOrder": 40
  },
  {
    "id": "cmvqmyj5w000yv6js8mkqsc4z",
    "code": "JGM-0036",
    "price": "₹6,800",
    "numericPrice": 6800,
    "category": "Photo Frames",
    "categories": [
      "Photo Frames",
      "Home Decor"
    ],
    "image": "/catalog/JGM-0036.png",
    "images": [],
    "description": "Dramatic sunburst ray picture frame inspired by Deco opulence, making any portrait an art exhibition piece.",
    "featured": false,
    "sortOrder": 41
  },
  {
    "id": "cmvqmyj61000zv6jsraty46aq",
    "code": "JGM-0077",
    "price": "₹9,100",
    "numericPrice": 9100,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0077.png",
    "images": [],
    "description": "Statement gallery-grade photo frame adorned with intricately engraved foliage motifs and triple-dipped gilding.",
    "featured": false,
    "sortOrder": 42
  },
  {
    "id": "cmvqmyj660010v6js5d5z6f6k",
    "code": "JGM-0010-SILVER",
    "price": "₹7,100",
    "numericPrice": 7100,
    "category": "Home Decor",
    "categories": [
      "Home Decor",
      "Festive Items"
    ],
    "image": "/catalog/JGM-0010 Silver Finish.png",
    "images": [],
    "description": "Gleaming silver-finished centerpiece bowl reflecting ambient light with crystalline clarity.",
    "featured": false,
    "sortOrder": 43
  },
  {
    "id": "cmvqmyj690011v6jsmqvao0i4",
    "code": "JGM-0011-BRASS",
    "price": "₹6,100",
    "numericPrice": 6100,
    "category": "Home Decor",
    "categories": [
      "Home Decor",
      "Festive Items"
    ],
    "image": "/catalog/JGM-0011 Brass Finish.png",
    "images": [],
    "description": "Warm spun brass decor basin with hand-burnished rim, welcoming good fortune and serenity.",
    "featured": false,
    "sortOrder": 44
  },
  {
    "id": "cmvqmyj6i0012v6js536gl0c3",
    "code": "JGM-0093",
    "price": "₹999",
    "numericPrice": 999,
    "category": "Candle Wear",
    "categories": [
      "Candle Wear",
      "Home Decor"
    ],
    "image": "/catalog/JGM-0093.png",
    "images": [],
    "description": "Minimalist tea-light cup crafted for versatile cluster arrangements or delicate accent placement.",
    "featured": false,
    "sortOrder": 45
  },
  {
    "id": "cmvqmyj6m0013v6jszsw5czyi",
    "code": "JGM-0075",
    "price": "₹6,300",
    "numericPrice": 6300,
    "category": "Home Decor",
    "categories": [
      "Home Decor",
      "Festive Items"
    ],
    "image": "/catalog/JGM-0075.png",
    "images": [],
    "description": "Sculpted blooming lotus bowl with layered petal fluting, ideal for floating candles and jasmine blossoms.",
    "featured": false,
    "sortOrder": 46
  },
  {
    "id": "cmvqmyj6q0014v6jsrlxagwve",
    "code": "JGM-0094",
    "price": "₹6,300",
    "numericPrice": 6300,
    "category": "Home Decor",
    "categories": [
      "Home Decor",
      "Festive Items"
    ],
    "image": "/catalog/JGM-0094.png",
    "images": [],
    "description": "Contemporary wide-rim vessel engineered for dramatic floral floating arrangements in reception foyers.",
    "featured": false,
    "sortOrder": 47
  },
  {
    "id": "cmvqmyj6u0015v6js2s7k19di",
    "code": "JGM-0010-SET",
    "price": "₹7,000",
    "numericPrice": 7000,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0010 Set Of Two.png",
    "images": [],
    "description": "Graduated pair of hand-turned metal bowls designed for balanced symmetrical entry styling.",
    "featured": false,
    "sortOrder": 48
  },
  {
    "id": "cmvqmyj6y0016v6jsk3ynd9nd",
    "code": "JGM-0037",
    "price": "₹1,790",
    "numericPrice": 1790,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0037.png",
    "images": [],
    "description": "Textured organic leaf-form dish perfect for rings, keys, or dry aromatics on dressing consoles.",
    "featured": false,
    "sortOrder": 49
  },
  {
    "id": "cmvqmyj730017v6js8sycih49",
    "code": "JGM-GIFTCANDLE-328",
    "price": "₹1,899",
    "numericPrice": 1899,
    "category": "Candle Wear",
    "categories": [
      "Candle Wear",
      "Home Decor"
    ],
    "image": "/catalog/JGM-GIFTCANDLE-328.png",
    "images": [],
    "description": "Fragrant soy-wax candle poured into an ornamental embossed vessel with a custom metal snuffer lid.",
    "featured": false,
    "sortOrder": 50
  },
  {
    "id": "cmvqmyj770018v6jsvw5whsd7",
    "code": "JGM-GIFTCANDLE-333",
    "price": "₹1,499",
    "numericPrice": 1499,
    "category": "Candle Wear",
    "categories": [
      "Candle Wear",
      "Home Decor"
    ],
    "image": "/catalog/JGM-GIFTCANDLE-333.png",
    "images": [],
    "description": "Aromatherapeutic artisanal candle infused with woody oriental notes, presented in a reusable keepsake container.",
    "featured": false,
    "sortOrder": 51
  },
  {
    "id": "cmvqmyj7c0019v6jsof2m8nhy",
    "code": "JGM-GIFTCANDLE-332",
    "price": "₹1,899",
    "numericPrice": 1899,
    "category": "Candle Wear",
    "categories": [
      "Candle Wear",
      "Home Decor"
    ],
    "image": "/catalog/JGM-GIFTCANDLE-332.png",
    "images": [],
    "description": "Hand-poured luxury botanical wax candle with long burn time, casting soothing fragrance and gentle warmth.",
    "featured": false,
    "sortOrder": 52
  },
  {
    "id": "cmvqmyj7g001av6jstzju2pxn",
    "code": "JG-1016",
    "price": "₹16,000",
    "numericPrice": 16000,
    "category": "Home Decor",
    "categories": [
      "Home Decor",
      "New Arrivals"
    ],
    "image": "/catalog/JG-1016.png",
    "images": [],
    "description": "Magnificent heavy brass urli bowl crowned with intricately sculpted royal horse head handles.",
    "featured": false,
    "sortOrder": 53
  },
  {
    "id": "cmvqmyj7l001bv6js4mf7woxh",
    "code": "JG-1017",
    "price": "₹8,100",
    "numericPrice": 8100,
    "category": "Home Decor",
    "categories": [
      "Home Decor",
      "Festive Items"
    ],
    "image": "/catalog/JG-1017.png",
    "images": [],
    "description": "12-inch hand-sculpted brass urli with regal equine ornamentation, ideal for opulent floral immersions.",
    "featured": false,
    "sortOrder": 54
  },
  {
    "id": "cmvqmyj7p001cv6jsnga3trzv",
    "code": "JGM-002",
    "price": "₹7,500",
    "numericPrice": 7500,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-002.png",
    "images": [],
    "description": "Timeless handcrafted floating basin with flared rim and ceremonial engraving, a cornerstone of traditional decor.",
    "featured": true,
    "sortOrder": 55
  },
  {
    "id": "cmvqmyj7t001dv6jsdcq3zs2a",
    "code": "JGM-0026-A",
    "price": "₹2,050",
    "numericPrice": 2050,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0026-1.png",
    "images": [],
    "description": "Hand-hammered decorative goblet with artisanal dimple textures and lustrous golden finish.",
    "featured": false,
    "sortOrder": 56
  },
  {
    "id": "cmvqmyj80001ev6js7wxg2q6f",
    "code": "JGM-0027",
    "price": "₹2,350",
    "numericPrice": 2350,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0027.png",
    "images": [],
    "description": "Gracefully proportioned fluted decorative chalice, ideal for dry floral accents or dining display.",
    "featured": false,
    "sortOrder": 57
  },
  {
    "id": "cmvqmyj84001fv6jsrxsbzlko",
    "code": "JGM-0026-B",
    "price": "₹2,050",
    "numericPrice": 2050,
    "category": "Home Decor",
    "categories": [
      "Home Decor",
      "New Arrivals",
      "Candle Wear"
    ],
    "image": "/catalog/JGM-0026-2.png",
    "images": [],
    "description": "Handcrafted brass pedestal accent offering timeless elegance to tablescapes and console styling.",
    "featured": false,
    "sortOrder": 58
  },
  {
    "id": "cmvqmyj9d001pv6jso98q4dgg",
    "code": "JGM-0030",
    "price": "₹7,100",
    "numericPrice": 7100,
    "category": "Home Decor",
    "categories": [
      "Home Decor",
      "Festive Items"
    ],
    "image": "/catalog/JGM-0030.png",
    "images": [],
    "description": "Grand ceremonial centerpiece urli featuring handcrafted equine side handles and polished antique brass finish.",
    "featured": true,
    "sortOrder": 59
  },
  {
    "id": "cmvqmyj9h001qv6jscwgmjp8g",
    "code": "JGM-0076-I",
    "price": "₹6,300",
    "numericPrice": 6300,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0076 10 Inch Brass Finish - I.png",
    "images": [],
    "description": "10-inch solid hand-cast brass urli with sculpted royal equine handles, designed for floating floral displays.",
    "featured": true,
    "sortOrder": 60
  },
  {
    "id": "cmvqmyj9m001rv6jsb4r5hss6",
    "code": "JGM-0076-II",
    "price": "₹7,000",
    "numericPrice": 7000,
    "category": "Home Decor",
    "categories": [
      "Home Decor"
    ],
    "image": "/catalog/JGM-0076 10 Inch Brass Finish - II.png",
    "images": [],
    "description": "High-depth 10-inch brass urli with ornate equine repoussé craftsmanship and mirror-polished surface.",
    "featured": true,
    "sortOrder": 61
  }
];
