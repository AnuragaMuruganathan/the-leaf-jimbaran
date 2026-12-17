export const BOOK = "https://theleafjimbaran.reserveonline.id/book/39";
export const WHATSAPP = "https://api.whatsapp.com/send?phone=6281138310030";
export const MAPS = "https://maps.app.goo.gl/mJ88A3Z27fYXxTdVA";
export const EMAIL = "reservations@theleafjimbaran.com";

export const NAV = [
  ["Resort", "resort"], ["Villas", "villas"], ["Dining", "dining"], ["Spa", "spa"],
  ["Experiences", "experiences"], ["Weddings", "weddings"], ["Offers", "offers"], ["Location", "location"],
] as const;

export const VILLAS = [
  { name: "The Leaf", type: "Deluxe room", specs: ["30 m²", "Sleeps 2", "Rain shower"], img: "deluxe", alt: "Deluxe room bed beneath a teal mural of Balinese dancers" },
  { name: "Spearmint", type: "One bedroom villa", specs: ["180 m²", "Sleeps 2 + 1", "Private pool"], img: "spear", alt: "Spearmint villa living room opening onto its garden" },
  { name: "Sage", type: "Two bedroom villa", specs: ["285 m²", "Sleeps 4 + 2", "Private pool"], img: "sage", alt: "Sage villa timber deck running beside a private lap pool" },
  { name: "Rosemary", type: "Three bedroom villa", specs: ["340 m²", "Sleeps 6 + 3", "Private pool"], img: "rosemary", alt: "Rosemary villa bedroom with merbau floor and carved timber ceiling" },
];

export const EXPERIENCES = [
  { name: "Floating breakfast", when: "In your villa pool", img: "floating", alt: "Guest in a villa pool with a floating breakfast tray" },
  { name: "Afternoon high tea", when: "Poolside or floating", img: "tea", alt: "Afternoon tea being poured in a villa kitchen" },
  { name: "Candlelight dinner", when: "Villa, main pool or rooftop", img: "candle", alt: "Dinner table for two by a pool, lit by candles and petals" },
  { name: "Jamu class", when: "Tuesday, 11 am", img: "jamu", alt: "Two guests making jamu at the Sattvic counter" },
  { name: "Cooking class", when: "Wednesday, 11 am", img: "cook", alt: "Chef leading a cooking class for guests" },
  { name: "Canang class", when: "Thursday, 11 am, free", img: "canang", alt: "Guest learning to make canang offerings in the garden" },
  { name: "Main pool", when: "Every day", img: "pool", alt: "Guests on teal bean bags beside the main pool" },
  { name: "Garden breakfast", when: "Main pool", img: "breakfast", alt: "Two guests sharing a floating breakfast in the main pool" },
];

export const PACKAGES = [
  { max: 10, name: "Intimate", venue: "Rosemary villa", img: "intimate", alt: "Couple walking down a garden path at the resort", items: ["Ceremony and toast", "One night in a pool villa"] },
  { max: 30, name: "Elegant", venue: "Cilantro Rooftop", img: "elegant", alt: "Round wedding table with tall white floral centrepiece", items: ["Ceremony, dinner optional", "One night in a pool villa"] },
  { max: 50, name: "Blissful", venue: "Cilantro Rooftop", img: "blissful", alt: "White floral welcome display beside the pool", items: ["Ceremony and 4-course dinner", "One night in a pool villa"] },
  { max: 80, name: "Full rooftop", venue: "Cilantro Rooftop", img: "wed", alt: "Rooftop wedding reception at sunset with garlands overhead", items: ["Exclusive use of the rooftop", "Menu and decoration planned with you"] },
];

export const OFFERS = [
  { name: "Nusantara Escape", text: "Two nights or more, two children stay free. Indonesian citizens and KITAS holders.", img: "breakfast", alt: "Floating breakfast in the main pool" },
  { name: "Stay 5, Pay 4", text: "Your fifth night is free.", img: "dusk", alt: "Villa pool and sun loungers at dusk" },
  { name: "Honeymoon Getaway", text: "Two nights, candlelight dinner and massages.", img: "spa2", alt: "Guest in a petal bath with a glass of wine" },
  { name: "All-Inclusive Getaway", text: "All meals, local drinks and activities.", img: "dish", alt: "Plates from the Sattvic kitchen" },
  { name: "Half Board Package", text: "Breakfast, plus lunch or dinner, every day.", img: "dinner", alt: "Dinner table beside a lit villa pool" },
];

export const PLACES = [
  ["Jimbaran Beach", 4], ["Airport", 12], ["Uluwatu Temple", 13], ["Seminyak", 13], ["Ubud", 42],
] as const;
