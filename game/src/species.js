// The twelve fish of Noon Bay. Zone = where a cast must land; bait tier
// shifts the odds toward rarer fish; price is coins per kilogram at market.
export const ZONES = ["shallows", "channel", "deep water"];

export const SPECIES = [
  { name: "Silver Sardine", rarity: "Common", zone: 0, kg: [0.2, 0.7], priceKg: 14, strength: 0.25, body: "#b9d6e2", accent: "#5b8fa8", pattern: "stripe" },
  { name: "Parrotfish", rarity: "Common", zone: 0, kg: [0.5, 1.6], priceKg: 18, strength: 0.35, body: "#37c8a3", accent: "#ff8a5c", pattern: "spots" },
  { name: "Striped Mackerel", rarity: "Common", zone: 1, kg: [0.6, 1.8], priceKg: 20, strength: 0.45, body: "#7fb6c9", accent: "#14586e", pattern: "stripe" },
  { name: "Coral Trout", rarity: "Uncommon", zone: 0, kg: [0.8, 2.4], priceKg: 26, strength: 0.5, body: "#ff7d6b", accent: "#ffe3b3", pattern: "spots" },
  { name: "Red Snapper", rarity: "Uncommon", zone: 1, kg: [1.0, 3.2], priceKg: 28, strength: 0.55, body: "#e8483f", accent: "#ffd166", pattern: "plain" },
  { name: "Emperor Fish", rarity: "Uncommon", zone: 1, kg: [1.2, 3.6], priceKg: 30, strength: 0.6, body: "#f4b942", accent: "#b3541e", pattern: "stripe" },
  { name: "Giant Trevally", rarity: "Rare", zone: 1, kg: [2.0, 6.0], priceKg: 34, strength: 0.8, body: "#8fa8b8", accent: "#2e4a5a", pattern: "plain" },
  { name: "Mahi-Mahi", rarity: "Rare", zone: 2, kg: [2.5, 7.5], priceKg: 38, strength: 0.85, body: "#57c84d", accent: "#ffd166", pattern: "spots" },
  { name: "Yellowfin Tuna", rarity: "Rare", zone: 2, kg: [3.0, 7.5], priceKg: 40, strength: 0.95, body: "#2e6fb7", accent: "#ffd166", pattern: "stripe" },
  { name: "Golden Pomfret", rarity: "Epic", zone: 2, kg: [1.5, 4.0], priceKg: 72, strength: 0.7, body: "#ffcf3f", accent: "#e07b1f", pattern: "plain" },
  { name: "Sailfish", rarity: "Epic", zone: 2, kg: [5.0, 10.0], priceKg: 46, strength: 1.15, body: "#3f7fd9", accent: "#9be7ff", pattern: "sail" },
  { name: "Sun King Koi", rarity: "Legendary", zone: 1, kg: [2.0, 5.0], priceKg: 120, strength: 0.9, body: "#fff6e0", accent: "#e8483f", pattern: "spots" },
];

export const BAITS = [
  { name: "Worm", cost: 0, rareBoost: 1 },
  { name: "Shrimp", cost: 15, rareBoost: 1.8 },
  { name: "Squid", cost: 40, rareBoost: 3.2 },
];

export const UPGRADES = [
  { key: "Q", name: "Carbon Rod", desc: "reel 35% faster", baseCost: 60 },
  { key: "W", name: "Braided Line", desc: "tension rises slower", baseCost: 50 },
  { key: "E", name: "Market Stall", desc: "+20% sale prices", baseCost: 80 },
];
