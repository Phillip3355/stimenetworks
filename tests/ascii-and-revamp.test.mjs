import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  ASCII_CHARSETS,
  ASCII_PRESETS,
  SCENE_COUNT,
  computeAdaptiveGrid,
  computeMorphPhase,
  getSceneIndex,
  safeZoneIndex,
} from '../app/components/ascii/asciiConfig.mjs';
import { normalizeReportSlug } from '../app/shared/inputPolicy.mjs';
import { serverGroupSlots } from '../app/shared/siteContent.mjs';

test('ASCII adaptive grid scales cleanly for desktop, tablet, mobile, and stepped-down devices', () => {
  const desktop = computeAdaptiveGrid(
    { width: 1440, height: 900, devicePixelRatio: 2, hardwareConcurrency: 8, deviceMemory: 8, qualityStep: 0 },
    ASCII_PRESETS.hero,
  );
  const mobile = computeAdaptiveGrid(
    { width: 390, height: 844, devicePixelRatio: 3, hardwareConcurrency: 4, deviceMemory: 4, qualityStep: 0 },
    ASCII_PRESETS.hero,
  );
  const throttled = computeAdaptiveGrid(
    { width: 1440, height: 900, devicePixelRatio: 2, hardwareConcurrency: 2, deviceMemory: 2, qualityStep: 2 },
    ASCII_PRESETS.hero,
  );

  assert.ok(desktop.cols > mobile.cols);
  assert.ok(mobile.dpr <= 1.25);
  assert.ok(desktop.dpr <= 2);
  assert.ok(throttled.cellHeight > desktop.cellHeight);
  assert.ok(throttled.dpr <= 1.25);
});

test('ASCII morph schedule holds forms calmly and dissolves smoothly between scenes', () => {
  const hold = computeMorphPhase(1.0, 'hero-morph', 0);
  assert.equal(hold.fromScene, 0);
  assert.equal(hold.toScene, 1);
  assert.equal(hold.blend, 0);
  assert.equal(hold.dissolve, 0);

  const midMorph = computeMorphPhase(7.5 * 0.82, 'hero-morph', 0);
  assert.equal(midMorph.fromScene, 0);
  assert.equal(midMorph.toScene, 1);
  assert.ok(midMorph.blend > 0.3 && midMorph.blend < 0.7);
  assert.ok(midMorph.dissolve > 0.8);

  const scrolled = computeMorphPhase(0, 'hero-morph', 1.0);
  assert.ok(scrolled.fromScene >= 1 && scrolled.fromScene < SCENE_COUNT);

  const locked = computeMorphPhase(22.0, 'voxel', 1.0);
  assert.deepEqual(locked, { fromScene: getSceneIndex('voxel'), toScene: getSceneIndex('voxel'), blend: 0, dissolve: 0 });
  assert.equal(SCENE_COUNT, 6);
  assert.equal(getSceneIndex('blocks'), 5);
  assert.equal(safeZoneIndex('left'), 1);
  assert.ok(ASCII_CHARSETS.sculptural.length >= 10);
});

test('homepage Servers section defines exactly two slots (Legacy + New Server ???) with dedicated routes', async () => {
  assert.equal(serverGroupSlots.length, 2);
  assert.deepEqual(
    serverGroupSlots.map((slot) => ({ id: slot.id, href: slot.href })),
    [
      { id: 'stime-legacy', href: '/stime-legacy' },
      { id: 'new-server', href: '/new-server' },
    ],
  );
  const newServerSlot = serverGroupSlots.find((slot) => slot.id === 'new-server');
  assert.equal(newServerSlot.summaryKo, '???');
  assert.equal(newServerSlot.summaryEn, '???');
  for (const section of newServerSlot.sections) {
    assert.equal(section.stateKo, '???');
    assert.equal(section.stateEn, '???');
  }
  for (const slot of serverGroupSlots) {
    assert.deepEqual(
      slot.sections.map((section) => section.id),
      ['overview', 'rules', 'connection'],
    );
    assert.equal(normalizeReportSlug(slot.slug), null, `${slot.slug} must be reserved against report slug collisions`);
  }

  const homeSource = await readFile(new URL('../app/page.tsx', import.meta.url), 'utf8');
  assert.match(homeSource, /<Hero \/>/);
  assert.match(homeSource, /<HomeServers \/>/);
  assert.match(homeSource, /<HomeTechnology \/>/);
  assert.match(homeSource, /<HomeAbout \/>/);
  assert.match(homeSource, /<HomeNews \{\.\.\.news\} \/>/);
});
