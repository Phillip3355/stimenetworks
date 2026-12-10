/**
 * Crisp 16x16 pixel-grid SVG icons inspired by Chunkbase Seed Map & Minecraft structures.
 * Returned as pure static SVG markup (zero user input interpolation — XSS-safe).
 */
const GLYPH_SVGS: Record<string, string> = {
  // Classic Minecraft house roof + doorway
  village:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M8 2L2 7h2v7h8V7h2L8 2z" fill="currentColor"/><rect x="7" y="9" width="2" height="5" fill="#04070a"/></svg>',
  // Fortified Terralith village (battlement + house)
  fortified_village:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M2 3h2v2h2V3h4v2h2V3h2v11H2V3z" fill="currentColor"/><rect x="6" y="8" width="4" height="6" fill="#04070a"/></svg>',
  // Woodland Mansion (wide double-gable dark oak manor)
  mansion:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M1 7l3-3 4 2 4-2 3 3v7H1V7z" fill="currentColor"/><rect x="3" y="8" width="2" height="2" fill="#04070a"/><rect x="11" y="8" width="2" height="2" fill="#04070a"/><rect x="7" y="10" width="2" height="4" fill="#04070a"/></svg>',
  // Ocean Monument (stepped prismarine temple)
  monument:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M5 3h6v2h2v3h2v6H1V8h2V5h2V3z" fill="currentColor"/><rect x="6" y="9" width="4" height="5" fill="#04070a"/></svg>',
  // Ancient City (central sculk portal arch)
  ancient_city:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M2 3h12v10H2V3zm2 2v6h8V5H4z" fill="currentColor"/><rect x="6" y="7" width="4" height="2" fill="currentColor"/></svg>',
  // Trial Chambers (copper grate + keyhole)
  trial_chambers:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><rect x="2" y="2" width="12" height="12" fill="currentColor"/><rect x="4" y="4" width="3" height="3" fill="#04070a"/><rect x="9" y="4" width="3" height="3" fill="#04070a"/><rect x="4" y="9" width="3" height="3" fill="#04070a"/><rect x="9" y="9" width="3" height="3" fill="#04070a"/></svg>',
  // Stronghold (Eye of Ender)
  stronghold:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M1 8c2-4 5-5 7-5s5 1 7 5c-2 4-5 5-7 5s-5-1-7-5z" fill="currentColor"/><rect x="6" y="5" width="4" height="6" fill="#04070a"/><rect x="7" y="6" width="2" height="4" fill="#18c4c3"/></svg>',
  // Pillager / Desert Outpost (watchtower)
  outpost:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M3 2h10v3h-2v9H5V5H3V2z" fill="currentColor"/><rect x="7" y="6" width="2" height="3" fill="#04070a"/></svg>',
  // Desert / Jungle Pyramid
  pyramid:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M7 3h2v2h2v2h2v3h2v3H1v-3h2V7h2V5h2V3z" fill="currentColor"/><rect x="7" y="9" width="2" height="4" fill="#04070a"/></svg>',
  // Witch / Glacial Hut
  hut:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M2 6h12v2h-2v6H4V8H2V6zm3-3h6v3H5V3z" fill="currentColor"/><rect x="7" y="9" width="2" height="5" fill="#04070a"/></svg>',
  // Igloo dome
  igloo:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M5 4h6v2h2v2h1v5H2V8h1V6h2V4z" fill="currentColor"/><rect x="6" y="9" width="4" height="4" fill="#04070a"/></svg>',
  // Shipwreck hull + sail
  shipwreck:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M7 2h2v7H7V2zm2 1h4v4H9V3zM2 10h12l-2 4H4l-2-4z" fill="currentColor"/></svg>',
  // Ocean / Trail Ruins / Rubble
  ruins:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M2 5h3v9H2V5zm5-2h3v11H7V3zm5 5h2v6h-2V8z" fill="currentColor"/></svg>',
  // Buried Treasure (classic Chunkbase red X!)
  treasure:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M3 2h3l2 3 2-3h3v2l-3 4 3 4v2h-3l-2-3-2 3H3v-2l3-4-3-4V2z" fill="currentColor"/></svg>',
  // Mineshaft (rail / tunnel frame)
  mineshaft:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M3 2h2v12H3V2zm8 0h2v12h-2V2zM2 4h12v2H2V4zm0 4h12v2H2V8zm0 4h12v2H2v-2z" fill="currentColor"/></svg>',
  // Ruined Portal (broken obsidian frame + glowing core)
  portal:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M3 2h7v2H5v8h6V7h2v7H3V2z" fill="currentColor"/><rect x="6" y="5" width="4" height="6" fill="#e879f9" opacity="0.8"/></svg>',
  // Terralith Spire / Mage Tower
  tower:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M7 1h2v3h2v10H5V4h2V1z" fill="currentColor"/><rect x="7" y="6" width="2" height="3" fill="#04070a"/></svg>',
  // Terralith Abandoned Camp (tent)
  camp:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M8 3L2 13h12L8 3z" fill="currentColor"/><path d="M8 8l-2 5h4L8 8z" fill="#04070a"/></svg>',
  // Terralith Underground Facility (shaft + gear square)
  underground:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M2 2h12v4H2V2zm2 5h8v7H4V7z" fill="currentColor"/><rect x="6" y="9" width="4" height="3" fill="#04070a"/></svg>',
  // Nether Fortress (brick tower)
  fortress:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M2 2h3v3h2V2h2v3h2V2h3v12H2V2z" fill="currentColor"/><rect x="6" y="9" width="4" height="5" fill="#04070a"/></svg>',
  // Bastion Remnant (piglin snout emblem)
  bastion:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><rect x="2" y="3" width="12" height="10" fill="currentColor"/><rect x="4" y="6" width="2" height="4" fill="#04070a"/><rect x="10" y="6" width="2" height="4" fill="#04070a"/></svg>',
  // Nether Fossil (ribs)
  fossil:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M7 2h2v12H7V2zM3 4h10v2H3V4zm1 4h8v2H4V8zm1 4h6v2H5v-2z" fill="currentColor"/></svg>',
  // End City (purpur spire)
  end_city:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M4 2h8v4h-2v8H6V6H4V2z" fill="currentColor"/><rect x="7" y="4" width="2" height="2" fill="#04070a"/><rect x="7" y="9" width="2" height="3" fill="#04070a"/></svg>',
  // Monster Spawner (iron cage bars + glowing mob flame core)
  spawner:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M2 2h12v12H2V2zm2 2v8h8V4H4z" fill="currentColor"/><path d="M7 2h2v12H7V2zM2 7h12v2H2V7z" fill="currentColor" opacity="0.72"/><rect x="6" y="6" width="4" height="4" fill="#fb923c"/><rect x="7" y="7" width="2" height="2" fill="#fef08a"/></svg>',
  // Amethyst Geode (crystal cluster inside dark shell)
  amethyst_geode:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M7 1h2v3h2v2h2v5h-2v2H5v-2H3V6h2V4h2V1z" fill="currentColor"/><path d="M7 3h2v3h2v4H5V6h2V3z" fill="#e9d5ff"/><rect x="7" y="5" width="2" height="4" fill="#ffffff"/></svg>',
  generic:
    '<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path d="M8 2l6 6-6 6-6-6 6-6z" fill="currentColor"/></svg>',
};

export function getStructureGlyphSvg(glyph: string): string {
  return GLYPH_SVGS[glyph] ?? GLYPH_SVGS.generic;
}
