/*
 * page-lint.js: the things about a page that are true or false, not matters
 * of taste.
 *
 * WHY THIS EXISTS.
 *
 * A review found five defects here that no check could see, because none of
 * them is a wrong value in a data file. They are a heading behind a fixed
 * bar, a favicon whose path data closes to the wrong x, a share card that
 * exists on four pages and not on the fifth, thirty six articles sharing one
 * tab title, and a sitemap nobody wrote. Every one is checkable, and none of
 * them was checked.
 *
 * WHAT IT DOES NOT DO. It does not open a browser, so it cannot tell you the
 * page looks right. `npm run serve` and a pair of eyes is still the answer to
 * that, as CLAUDE.md says. What this holds is the part that stays true
 * whatever the browser does.
 *
 * This file is part of the WebFPVSimulator landing page.
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or (at
 * your option) any later version.
 *
 * This program is distributed in the hope that it will be useful, but
 * WITHOUT ANY WARRANTY, without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU
 * General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import { createHash } from 'node:crypto';
import { readFile, readdir, access } from 'node:fs/promises';
import { dirname, join, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bake, OUT as STICKERS_OUT } from './stickers.js';
import { relativeImports } from './vendor.js';
import { BEGIN as VELOCITY_BEGIN, DATA as VELOCITY_DATA, block as velocityBlock, lastDay as velocityLastDay } from './velocity.js';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const rows = [];
let failed = 0;

function check(name, ok, detail) {
  rows.push([name, ok ? 'ok' : 'FAIL', detail]);
  if (!ok) {
    failed += 1;
  }
}

async function exists(rel) {
  try {
    await access(join(root, rel));
    return true;
  } catch (e) {
    return false;
  }
}

/* The film is film.html since 2026-11-25, when the owner had the front door
 * replaced by the page that is index.html now. `index` is still the film:
 * every numbered check below was written about it and holds it as before.
 * `front` is the new front page, and section 15 is the one about it. */
const index = await readFile(join(root, 'film.html'), 'utf8');
const front = await readFile(join(root, 'index.html'), 'utf8');
const frontCss = await readFile(join(root, 'front/front.css'), 'utf8');
const frontJs = await readFile(join(root, 'front/front.js'), 'utf8');
const frontLinks = await readFile(join(root, 'src/front-links.js'), 'utf8');
const supportBoot = await readFile(join(root, 'src/support-boot.js'), 'utf8');
const wiki = await readFile(join(root, 'wiki/index.html'), 'utf8');
const notes = await readFile(join(root, 'notes/index.html'), 'utf8');
const wikiJs = await readFile(join(root, 'src/wiki/wiki.js'), 'utf8');
const mainJs = await readFile(join(root, 'src/main.js'), 'utf8');
const pack = await readFile(join(root, 'stickers/index.html'), 'utf8');
const velocityJson = await readFile(join(root, VELOCITY_DATA), 'utf8');
const velocityShow = await readFile(join(root, 'notes/velocity.js'), 'utf8');
const velocityMake = await readFile(join(root, 'scripts/velocity.js'), 'utf8');
const velocityTests = await readFile(join(root, 'tests/velocity.test.js'), 'utf8');

/*
 * 1. ONE h1 A PAGE.
 *
 * Two h1 elements leave a document with no single heading a crawler or a
 * screen reader can name it by, and this page had the wordmark and the
 * closing shout both claiming it.
 */
{
  const n = (index.match(/<h1[\s>]/g) || []).length;
  check('film.html: exactly one h1', n === 1, `${n} in the markup`);
  /* The wiki's heading is the open article's title, so it is built rather
   * than written. The static markup must therefore have none, and wiki.js
   * must build exactly one. The page used to have neither: the article
   * opened at h2 with nothing above it. */
  const staticH1 = (wiki.match(/<h1[\s>]/g) || []).length;
  const builtH1 = (wikiJs.match(/el\('h1'/g) || []).length;
  check(
    'wiki/index.html: exactly one h1, built from the article title',
    staticH1 === 0 && builtH1 === 1,
    `${staticH1} in the markup, ${builtH1} built in wiki.js`,
  );
}

/*
 * 2. THE CLOSE RESERVES THE FIXED BAR'S HEIGHT.
 *
 * #close is min-height 100vh and centres its content, and a centred column
 * taller than its box overflows both ways. At the bottom of the page there
 * is no scroll left to recover the top with, so the film's last words were
 * drawn behind the nav: measured at 1440x900, headline top 24, nav bottom 66.
 * The padding has to be at least the bar, and the centring has to be safe.
 */
{
  const hasVar = /--nav-h:\s*\d+px/.test(index);
  const padded = /padding:\s*max\(clamp\([^)]*\),\s*calc\(var\(--nav-h\)/.test(index);
  const safe = /justify-content:\s*safe center/.test(index);
  check(
    'film.html: the close clears the fixed nav',
    hasVar && padded && safe,
    `--nav-h ${hasVar ? 'set' : 'MISSING'}, padding ${padded ? 'reserves it' : 'DOES NOT'}, centring ${safe ? 'safe' : 'unsafe, so overflow goes upward'}`,
  );
}

/*
 * 3. THE FIRST FRAME CARRIES THE HEADLINE.
 *
 * Act 1's copy opened at T > 0.04, about a screen of scroll, so the page as
 * it loaded was a dark stage and the word SCROLL. The page's whole claim was
 * off screen until scrollY passed a thousand pixels.
 */
{
  const gated = /setCopy\('assemble',\s*T\s*>\s*0/.test(mainJs);
  check(
    'src/main.js: act 1 copy is on screen at T = 0',
    !gated,
    gated ? 'the copy is still gated behind a scroll' : 'visible from the first frame',
  );
}

/*
 * 4. THE ICONS ARE THE FAMILY'S, NOT A DRAWING OF ONE.
 *
 * CLAUDE.md: the site icon is generated by the simulator's scripts/icons.js.
 * The wiki inlined a hand written data URI of four squares, and the fourth
 * path read M18 18h5v5H9z, closing back to x=9, so it drew a wedge fused to
 * its neighbour. A generated file cannot be wrong in that way.
 */
for (const [name, src] of [['index.html', front], ['film.html', index], ['wiki/index.html', wiki], ['stickers/index.html', pack]]) {
  const inlined = /rel="icon"[^>]*href="data:/.test(src);
  check(`${name}: icon is a file, not an inline drawing`, !inlined, inlined ? 'a data URI icon is hand drawn and can be, and was, malformed' : 'points at the generated icon');
}

/*
 * 5. EVERY PAGE RENDERS A CARD WHEN IT IS PASTED SOMEWHERE.
 */
for (const [name, src] of [['index.html', front], ['film.html', index], ['wiki/index.html', wiki], ['stickers/index.html', pack]]) {
  const need = ['rel="canonical"', 'og:title', 'og:description', 'og:image', 'twitter:card', 'name="description"'];
  const missing = need.filter((t) => !src.includes(t));
  check(`${name}: has a share card`, missing.length === 0, missing.length ? `missing ${missing.join(', ')}` : 'canonical, og and twitter all present');
}

/*
 * 5b. AND IT IS ONE CARD, AT ONE ADDRESS, THE SIZE THE PAGES SAY.
 *
 * og.jpg is the front door's first screen, drawn by scripts/og.js, and every
 * page here names it. A new card goes out under a new ?v=, because Facebook
 * and X keep a picture by its address, so the ways this goes wrong are a page
 * left on the old address, which goes on showing the old card; a description
 * of a picture that is no longer there, which is what the notes and the
 * stickers were carrying when the card became the manga page, each
 * describing a card older than the one it showed; and a file of one size or
 * kind behind tags that promise
 * another. film.html is the reference and the rest agree with it. The
 * wiki's articles are generated, so they are read as generated, all of them.
 * The front page, index.html, is not in this list: it has a card of its own,
 * front/og.jpg, which section 15 holds to the same rules.
 */
{
  /* A JPEG's size is in its start of frame, which follows whatever tables
   * the encoder put first, so walk the segments to it. */
  const jpegSize = (b) => {
    if (!b || b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) {
      return null;
    }
    for (let i = 2; i + 9 < b.length; i += 2 + b.readUInt16BE(i + 2)) {
      const m = b[i + 1];
      if (b[i] !== 0xff) {
        return null;
      }
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return `${b.readUInt16BE(i + 7)}x${b.readUInt16BE(i + 5)}`;
      }
    }
    return null;
  };
  const jpg = await readFile(join(root, 'og.jpg')).catch(() => null);
  const size = jpegSize(jpg);
  /* The address is the card's own: scripts/og.js writes the first eight of
   * its SHA-256 as the ?v=, so a card replaced any other way, or redrawn and
   * committed without its pages, is an address that names another picture. */
  const own = jpg ? `https://webfpv.org/og.jpg?v=${createHash('sha256').update(jpg).digest('hex').slice(0, 8)}` : null;
  const pages = [['film.html', index], ['wiki/index.html', wiki], ['notes/index.html', notes], ['stickers/index.html', pack]];
  for (const e of await readdir(join(root, 'wiki'), { withFileTypes: true })) {
    if (e.isDirectory() && await exists(`wiki/${e.name}/index.html`)) {
      pages.push([`wiki/${e.name}/index.html`, await readFile(join(root, 'wiki', e.name, 'index.html'), 'utf8')]);
    }
  }
  const tag = (src, key) => (new RegExp(`(?:property|name)="${key}" content="([^"]*)"`).exec(src) || [])[1];
  const want = { image: tag(index, 'og:image'), alt: tag(index, 'og:image:alt') };
  const odd = [];
  for (const [name, src] of pages) {
    const card = [tag(src, 'og:image'), tag(src, 'twitter:image')];
    const told = `${tag(src, 'og:image:width')}x${tag(src, 'og:image:height')}`;
    const alt = [tag(src, 'og:image:alt'), tag(src, 'twitter:image:alt')];
    if (card.some((c) => c !== want.image)) {
      odd.push(`${name} names ${[...new Set(card)].join(' and ')}`);
    } else if (tag(src, 'og:image:type') !== 'image/jpeg') {
      odd.push(`${name} calls it ${tag(src, 'og:image:type')}`);
    } else if (told !== size) {
      odd.push(`${name} says ${told}`);
    } else if (alt.some((a) => a !== want.alt)) {
      odd.push(`${name} describes another picture`);
    }
  }
  const address = want.image === own;
  check(
    'og.jpg is one card, named at one address, the size the pages say',
    size === '1200x630' && address && odd.length === 0,
    !size
      ? 'og.jpg is missing or not a JPEG: run node scripts/og.js'
      : size !== '1200x630'
        ? `og.jpg is ${size}, and a card is 1200x630`
        : !address
          ? `film.html names ${want.image} and the card is ${own}: run node scripts/og.js`
          : odd.length
            ? `${odd.length} of ${pages.length}: ${odd.slice(0, 3).join('; ')}`
            : `${size}, ${want.image.replace('https://webfpv.org/', '')} on all ${pages.length} pages`,
  );
}

/*
 * 6. EVERY ARTICLE IS ITS OWN ENTRY IN THE TAB STRIP AND THE BACK LIST.
 */
{
  const sets = wikiJs.includes('setDocumentTitle') && /document\.title\s*=\s*`\$\{page\.title\}/.test(wikiJs);
  const called = /this\.setDocumentTitle\(page\)/.test(wikiJs);
  check(
    'src/wiki/wiki.js: an article sets the document title',
    sets && called,
    sets && called ? 'title follows the open article' : 'all thirty six articles share one title',
  );
}

/*
 * 7. THE SITE IS DISCOVERABLE AT ALL.
 *
 * The Worker serves this repository at the root, so these two files govern
 * all six pages. Production's robots.txt was Cloudflare's injected stub with
 * no Sitemap line, and /sitemap.xml was a 404.
 */
{
  const hasRobots = await exists('robots.txt');
  const hasMap = await exists('sitemap.xml');
  check('robots.txt exists', hasRobots, hasRobots ? 'at the site root' : 'MISSING, so production serves Cloudflare\'s stub');
  check('sitemap.xml exists', hasMap, hasMap ? 'at the site root' : 'MISSING');
  if (hasRobots && hasMap) {
    const robots = await readFile(join(root, 'robots.txt'), 'utf8');
    const map = await readFile(join(root, 'sitemap.xml'), 'utf8');
    check('robots.txt names the sitemap', /^Sitemap:\s*https:\/\/\S+sitemap\.xml/m.test(robots), 'the line a crawler reads');
    /* Every page the family has, and no page it does not. A sitemap that
     * lists a 404 is worse than no sitemap. */
    const want = ['https://webfpv.org/', 'https://webfpv.org/sim/', 'https://webfpv.org/wiki/', 'https://webfpv.org/notes/', 'https://webfpv.org/stickers/', 'https://webfpv.org/board/'];
    const missing = want.filter((u) => !map.includes(`<loc>${u}</loc>`));
    check('sitemap lists every page of the family', missing.length === 0, missing.length ? `missing ${missing.join(', ')}` : `${want.length} pages plus the builder`);
    check('sitemap is well formed', /<\?xml/.test(map) && /sitemaps\.org\/schemas\/sitemap\/0\.9/.test(map), 'declaration and the real namespace URL');
  }
}

/*
 * 8. THE ORIGINS ARE STILL THE ONES config.js OWNS.
 *
 * CLAUDE.md: if a mount point moves, src/config.js is the file that changes.
 * A hard coded onrender.com address anywhere else is the failure mode that
 * rule exists to prevent, and it is invisible until someone renames a
 * service.
 */
{
  const files = { 'index.html': front, 'film.html': index, 'wiki/index.html': wiki, 'src/main.js': mainJs, 'src/front-links.js': frontLinks, 'front/front.js': frontJs };
  const bad = [];
  for (const [name, src] of Object.entries(files)) {
    if (/onrender\.com/.test(src)) {
      bad.push(name);
    }
  }
  check('no service hostname outside config.js', bad.length === 0, bad.length ? `${bad.join(', ')} name a Render host directly` : 'every origin comes from src/config.js');
}

/*
 * 9. NO EM DASH OR EN DASH ANYWHERE.
 *
 * CLAUDE.md is explicit, and the page's own separator is a middle dot. This
 * is the cheapest check in the file and it catches a real habit.
 */
{
  const bad = [];
  for (const [name, src] of [['index.html', front], ['front/front.css', frontCss], ['front/front.js', frontJs], ['src/front-links.js', frontLinks], ['film.html', index], ['wiki/index.html', wiki], ['notes/index.html', notes], ['stickers/index.html', pack], ['src/main.js', mainJs], ['src/wiki/wiki.js', wikiJs], [VELOCITY_DATA, velocityJson], ['notes/velocity.js', velocityShow], ['scripts/velocity.js', velocityMake], ['tests/velocity.test.js', velocityTests]]) {
    if (/[\u2013\u2014]/.test(src)) {
      bad.push(name);
    }
  }
  check('no en or em dashes', bad.length === 0, bad.length ? bad.join(', ') : 'the separator is &#183; as the house style says');
}

/*
 * 10. THE INVITATION IS STILL THE SHORTEST PATH INTO THE SIMULATOR.
 *
 * The card that offers a first visitor a flight is worth exactly as much as
 * it is reachable, and there are three ways to quietly break it. Building it
 * at run time, or moving its switch into a module, puts the front door
 * behind a CDN request for three.js. Dropping data-dest off its link leaves
 * a laptop serving all three repos pointing at production. And leaving the
 * hidden attribute off shows the card for a frame before the script has
 * decided whether it should be shown at all.
 */
{
  const hasCard = /id="invite"/.test(index);
  const hidden = /id="invite"[^>]*\shidden/.test(index);
  const targeted = /class="invite-fly"[^>]*data-dest="sim"/.test(index);
  /* Every script tag in the page. Three are modules: the titles' lettering,
   * which is its own so the boot screen's wordmark does not wait on three.js,
   * the supporters, and the film. The switch is none of them. */
  const modules = (index.match(/<script[^>]*type="module"/g) || []).length;
  /* Count executable scripts, not JSON-LD structured data */
  const allScripts = (index.match(/<script[^>]*>/g) || []).length;
  const jsonLd = (index.match(/<script[^>]*type="application\/ld\+json"/g) || []).length;
  const importMaps = (index.match(/<script[^>]*type="importmap"/g) || []).length;
  const executableScripts = allScripts - jsonLd - importMaps;
  check(
    'film.html: exactly 3 module scripts (the titles, support-boot and main)',
    hasCard && hidden && targeted && modules === 3 && executableScripts === 5,
    hasCard
      ? `${hidden ? 'hidden' : 'NOT hidden, so it flashes'}, ${targeted ? 'data-dest set' : 'NO data-dest, so local serving points at production'}, ${modules} module (the titles, support-boot.js, main.js), ${executableScripts - modules} plain, ${jsonLd} JSON-LD`
      : 'MISSING, so the only way in is a 12 px label in the corner',
  );
  check(
    'film.html: #supporters ships with hidden attribute',
    index.includes('id="supporters" hidden'),
    'supporters section must ship hidden, shown only after valid opted-in name',
  );
}

/*
 * 11. THE STICKERS ON THE GLASS ARE THE PACK'S, AND CURRENT.
 *
 * src/stickers-data.js is generated from stickers/index.html by
 * scripts/stickers.js, and the way that goes wrong is an edit to the pack
 * with no rerun behind it: the film keeps wearing last week's sticker while
 * the pack hands out this week's. bake() is the generator itself, so this is
 * the file as it would be written now against the file as it is.
 *
 * And the contract around the anchors. Every data-slap has to name a sticker
 * the pack has, or the anchor stays empty and nothing ever comes on; every
 * window has to run forwards; no two stickers may be in one spot at the same
 * time, and the three spots a phone folds into one band have to be disjoint
 * as a set, because on a phone they are the same place; and the reduced
 * motion contract has two halves here as everywhere else, the stylesheet and
 * the REDUCED branch in main.js, which have to agree or a visitor who asked
 * for less motion gets slapped anyway.
 */
{
  let fresh = false;
  let why = '';
  try {
    const want = await bake();
    const have = await readFile(join(root, STICKERS_OUT), 'utf8');
    fresh = want === have;
    why = fresh ? 'matches what scripts/stickers.js would write now' : `STALE: rerun node scripts/stickers.js`;
  } catch (e) {
    why = `bake failed: ${e.message}`;
  }
  check('src/stickers-data.js is current', fresh, why);

  const anchors = [...index.matchAll(/<a class="slap"[^>]*>/g)].map((m) => m[0]);
  /* A window is a number, or an act's name and a share of an act, which is
   * how main.js reads it (whenOf): the acts in markup order, then the tail. */
  const actAt = Object.fromEntries([...index.matchAll(/data-act="([a-z]+)"/g)].map((m, i) => [m[1], i]));
  actAt.tail = Object.keys(actAt).length;
  const when = (text) => {
    const m = /^\s*([a-z]+)\s*(?:([+-])\s*([\d.]+))?\s*$/.exec(text || '');
    if (m) {
      if (!(m[1] in actAt)) {
        return Number.NaN;
      }
      const k = m[3] ? Number.parseFloat(m[3]) : 0;
      return actAt[m[1]] + (m[2] === '-' ? -k : k);
    }
    return Number.parseFloat(text);
  };
  const names = [...pack.matchAll(/"name":\s*"([^"]+)"/g)].map((m) => m[1].toLowerCase().replace(/[^a-z0-9]+/g, '_'));
  const bad = [];
  for (const a of anchors) {
    const name = /data-slap="([^"]+)"/.exec(a);
    const on = when((/data-on="([^"]+)"/.exec(a) || [])[1]);
    const off = when((/data-off="([^"]+)"/.exec(a) || [])[1]);
    const spot = /data-spot="(tl|tr|r|br|l)"/.test(a);
    if (!name || !names.includes(name[1])) {
      bad.push(`${name ? name[1] : 'unnamed'}: not in the pack`);
    } else if (!(on >= 0 && off > on)) {
      bad.push(`${name[1]}: window ${on} to ${off}`);
    } else if (!spot) {
      bad.push(`${name[1]}: no spot the stylesheet places`);
    }
  }
  check(
    'film.html: every sticker names one the pack has, with a window and a spot',
    anchors.length > 0 && bad.length === 0,
    bad.length ? bad.join('; ') : `${anchors.length} stickers`,
  );

  /*
   * TWO STICKERS IN ONE SPOT IS ONE STICKER ON TOP OF ANOTHER, and on a
   * phone three of the spots are the same place, so the set of them has to
   * be disjoint too. Both are arithmetic on the windows, which is exactly
   * the kind of thing that is obvious until an act is retimed.
   */
  {
    const win = anchors.map((t) => ({
      name: (/data-slap="([^"]+)"/.exec(t) || [, '?'])[1],
      spot: (/data-spot="([^"]+)"/.exec(t) || [, '?'])[1],
      on: when((/data-on="([^"]+)"/.exec(t) || [])[1]),
      off: when((/data-off="([^"]+)"/.exec(t) || [])[1]),
    }));
    /* Each spot on a wide screen, then the three a phone folds together.
     * FOLDED is the media query's own list: if that changes, so does this. */
    const FOLDED = ['tl', 'r', 'br'];
    const groups = new Map();
    for (const w of win) {
      groups.set(w.spot, [...(groups.get(w.spot) || []), w]);
    }
    groups.set('the phone band', win.filter((w) => FOLDED.includes(w.spot)));
    const clashes = [];
    for (const [where, list] of groups) {
      const sorted = [...list].sort((a, b) => a.on - b.on);
      for (let i = 1; i < sorted.length; i += 1) {
        if (sorted[i].on < sorted[i - 1].off) {
          clashes.push(`${where}: ${sorted[i - 1].name} and ${sorted[i].name} overlap at T ${sorted[i].on}`);
        }
      }
    }
    check(
      'no two stickers share a spot, on a wide screen or in the phone band',
      clashes.length === 0,
      clashes.length ? clashes.join('; ') : `${groups.size - 1} spots plus the folded band`,
    );
    /* FOLDED above is this check's belief about the stylesheet, and a belief
     * is worth nothing unless it can be wrong: the rule that moves them all
     * to one place is the one declaring `right: 14px`, so read its selector
     * list and compare. Every other spot has to be the hidden one. */
    const at = index.indexOf('right: 14px');
    const selector = at > 0 ? index.slice(Math.max(0, at - 260), at) : '';
    const hiddenAt = index.indexOf('display: none; }', index.indexOf('#slaps'));
    const hiddenSel = hiddenAt > 0 ? index.slice(Math.max(0, hiddenAt - 160), hiddenAt) : '';
    const spots = [...new Set(win.map((w) => w.spot))];
    const foldsInCss = FOLDED.filter((f) => selector.includes(`data-spot="${f}"`));
    const hidesInCss = spots.filter((f) => !FOLDED.includes(f) && hiddenSel.includes(`data-spot="${f}"`));
    const shouldHide = spots.filter((f) => !FOLDED.includes(f));
    check(
      'the phone folds and hides the spots this check thinks it does',
      foldsInCss.length === FOLDED.length && hidesInCss.length === shouldHide.length,
      foldsInCss.length === FOLDED.length && hidesInCss.length === shouldHide.length
        ? `folds ${FOLDED.join(', ')}, hides ${shouldHide.join(', ')}`
        : `stylesheet folds ${foldsInCss.join(', ') || 'nothing'} and hides ${hidesInCss.join(', ') || 'nothing'}`,
    );
  }

  const cssHalf = /prefers-reduced-motion: reduce\)[\s\S]*\.slap[^{]*\{[^}]*transition:\s*none/.test(index);
  const cssAnim = /prefers-reduced-motion: reduce\)[\s\S]*\.slap\.on\s*\{[^}]*animation:\s*none/.test(index);
  const jsHalf = /const due = REDUCED \|\|/.test(mainJs);
  check(
    'stickers honour reduced motion in both places',
    cssHalf && cssAnim && jsHalf,
    `stylesheet ${cssHalf && cssAnim ? 'stills the slap and its animation' : `INCOMPLETE, transition ${cssHalf ? 'ok' : 'live'}, animation ${cssAnim ? 'ok' : 'LIVE'}`}, main.js ${jsHalf ? 'skips the wait' : 'STILL WAITS'}`,
  );

  /*
   * THE SLAP ITSELF. It is the thing the stickers are for, and it is one
   * @keyframes away from being a fade nobody notices: a rule that loses the
   * animation, or an animation with a fill mode, which would outrank the
   * hover for the life of the page.
   */
  {
    const frames = /@keyframes slap\s*\{([\s\S]*?)\n      \}/.exec(index);
    const used = /\.slap\.on\s*\{[^}]*animation:\s*slap\s+[\d.]+m?s;/.test(index);
    const noFill = used && !/animation:\s*slap\s+[\d.]+m?s\s+(both|forwards)/.test(index);
    const squash = frames ? /scale\(0\.9\d*\)/.test(frames[1]) : false;
    check(
      'the slap is an animation with an impact in it',
      Boolean(frames) && used && noFill && squash,
      `${frames ? 'keyframes present' : 'NO @keyframes slap'}, ${used ? 'used by .slap.on' : 'NOT USED'}, ${noFill ? 'no fill mode' : 'FILL MODE, so hover is dead'}, ${squash ? 'squashes on contact' : 'NO squash, so it is a zoom'}`,
    );
  }
}

/*
 * 12. THE SIMULATOR'S CODE IS A COPY, NOT AN EDIT.
 *
 * src/sim/ is the simulator's own code, copied by scripts/vendor.js and laid
 * out as the simulator lays itself out. The way that goes wrong is a fix
 * made here instead of there: the page and the simulator then disagree about
 * the thing the page exists to show, and the next recopy quietly undoes the
 * fix. The manifest holds a SHA-256 for every file as it was copied, so an
 * edit is a mismatch, a file the copy did not make is a stray, and an import
 * that points outside the copy is a hole a recopy would not fill. The assets
 * it copied to this repository's root, the wall art's atlas, are held to
 * their hashes the same way.
 */
{
  const SIM = join(root, 'src/sim');
  let manifest = null;
  try {
    manifest = JSON.parse(await readFile(join(SIM, 'MANIFEST.json'), 'utf8'));
  } catch (e) {
    manifest = null;
  }
  const walk = async (dir) => {
    const out = [];
    for (const e of await readdir(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) {
        out.push(...await walk(p));
      } else {
        out.push(relative(SIM, p).split('\\').join('/'));
      }
    }
    return out;
  };
  const edited = [];
  const strays = [];
  const holes = [];
  if (manifest) {
    const listed = manifest.files || {};
    for (const rel of await walk(SIM)) {
      if (rel === 'MANIFEST.json') {
        continue;
      }
      if (!(rel in listed)) {
        strays.push(rel);
        continue;
      }
      const buf = await readFile(join(SIM, rel));
      if (createHash('sha256').update(buf).digest('hex') !== listed[rel]) {
        edited.push(rel);
      }
      if (rel.endsWith('.js')) {
        for (const spec of relativeImports(buf.toString('utf8'))) {
          const to = posix.normalize(posix.join(posix.dirname(rel), spec));
          if (!(to in listed)) {
            holes.push(`${rel} -> ${spec}`);
          }
        }
      }
    }
    for (const rel of Object.keys(listed)) {
      if (!(await exists(join('src/sim', rel)))) {
        holes.push(`${rel} is in the manifest and not on disk`);
      }
    }
    for (const [rel, hash] of Object.entries(manifest.assets || {})) {
      if (!(await exists(rel))) {
        holes.push(`${rel} is in the manifest and not on disk`);
      } else if (createHash('sha256').update(await readFile(join(root, rel))).digest('hex') !== hash) {
        edited.push(rel);
      }
    }
  }
  check(
    'src/sim is the simulator\'s code, unedited',
    Boolean(manifest) && edited.length === 0 && strays.length === 0 && holes.length === 0,
    !manifest
      ? 'NO src/sim/MANIFEST.json: run node scripts/vendor.js ../WebFPVSimulator'
      : [
        edited.length ? `EDITED ${edited.join(', ')}` : '',
        strays.length ? `NOT A COPY ${strays.join(', ')}` : '',
        holes.length ? `UNRESOLVED ${holes.slice(0, 4).join(', ')}` : '',
      ].filter(Boolean).join('; ') || `${Object.keys(manifest.files).length} files and ${Object.keys(manifest.assets || {}).length} asset${Object.keys(manifest.assets || {}).length === 1 ? '' : 's'} as copied from ${String(manifest.commit).slice(0, 12)}`,
  );
}

/*
 * 13. THE YARD THE PAGE BUILDS IS THE MAP ITS LINKS OPEN.
 *
 * The freestyle chapter builds Hibari Yard Tandem from src/yard-data.js,
 * which scripts/bake-yard.js writes from the simulator's showpiece, and its
 * two links, fly it and open it in the builder, name the map on the board
 * by id, in src/config.js and in the markup. Three places say which map, so
 * this holds them to one: a regenerated yard with a new id and links that
 * still name the old one would build one map and send the visitor to
 * another. And the baked laps have to be laps: every car's samples cover
 * its period, and the tandem names two cars that are in the file.
 */
{
  const data = await readFile(join(root, 'src/yard-data.js'), 'utf8').catch(() => '');
  const config = await readFile(join(root, 'src/config.js'), 'utf8').catch(() => '');
  const docId = (/export const DOC = \{"schemaVersion":\d+,"id":"([^"]+)"/.exec(data) || [])[1];
  const configId = (/export const YARD_MAP_ID = '([^']+)'/.exec(config) || [])[1];
  const hrefs = [...index.matchAll(/data-dest="(yard|yardBuilder)"/g)].length;
  const named = [...index.matchAll(/mapshare=([a-z0-9-]+)[^"]*"[^>]*data-dest="(?:yard|yardBuilder)"/g)].map((m) => m[1]);
  const every = Number((/export const EVERY = (\d+);/.exec(data) || [])[1]);
  const cars = [...data.matchAll(/element: '([^']+)',\n\s+period: ([\d.]+),\n\s+length: [\d.]+,\n\s+x: \[([^\]]*)\]/g)]
    .map((m) => ({ element: m[1], period: Number(m[2]), samples: m[3].split(',').length }));
  const short = cars.filter((c) => !(c.samples * every >= c.period + 2 * every));
  const tandem = /export const TANDEM = \{ lead: '([^']+)', chase: '([^']+)'/.exec(data);
  const tandemIn = tandem && cars.some((c) => c.element === tandem[1]) && cars.some((c) => c.element === tandem[2]);
  const why = [];
  if (!docId) {
    why.push('src/yard-data.js has no DOC: run node scripts/bake-yard.js ../WebFPVSimulator > src/yard-data.js');
  } else if (configId !== docId) {
    why.push(`src/config.js links ${configId}, the yard is ${docId}`);
  }
  if (hrefs !== 2 || named.length !== 2 || named.some((n) => n !== docId)) {
    why.push(`the markup's two yard links name ${named.join(', ') || 'nothing'}`);
  }
  if (!cars.length || short.length) {
    why.push(cars.length ? `laps short of their period: ${short.map((c) => c.element).join(', ')}` : 'no laps');
  }
  if (!tandemIn) {
    why.push('the tandem names a car the file does not have');
  }
  check(
    'the yard, its links and its laps agree',
    why.length === 0,
    why.join('; ') || `${docId}, ${cars.length} laps at ${every} ms, tandem ${tandem[1]} and ${tandem[2]}`,
  );
}

/*
 * 14. THE VELOCITY GRAPH AT THE TOP OF THE PATCH NOTES IS CURRENT.
 *
 * The graph is a function of the three repositories' git history, written by
 * scripts/velocity.js into notes/velocity.json and into the block between two
 * comments in notes/index.html. Nothing in this file can read the other two
 * repositories, so it holds what it can. The page says what the JSON says,
 * to the byte, so a hand edit to the block or a JSON that was regenerated
 * without the page fails here. The JSON is whole, one number for every day of
 * every series. And the graph reaches the newest entry above it, so a patch
 * notes post that forgot the graph fails the day it is written, which is the
 * only day it is cheap to fix.
 */
{
  let data = null;
  try {
    data = JSON.parse(velocityJson);
  } catch (e) {
    check('notes/velocity.json is whole', false, `not JSON: ${e.message}`);
  }
  if (data) {
    const ids = data.repos.map((r) => r.id);
    const bad = [];
    for (const id of ids) {
      for (const key of ['lines', 'commits']) {
        const a = data[key][id];
        if (!Array.isArray(a) || a.length !== data.days || a.some((v) => !Number.isInteger(v) || v < 0)) {
          bad.push(`${key}.${id}`);
        }
      }
      if (!/^[0-9a-f]{8}$/.test(data.heads[id] || '')) {
        bad.push(`heads.${id}`);
      }
    }
    check('notes/velocity.json is whole', bad.length === 0, bad.length ? `wrong or missing: ${bad.join(', ')}` : `${ids.length} series of ${data.days} days, lines and commits`);

    const same = notes.includes(velocityBlock(data)) && notes.split(VELOCITY_BEGIN).length === 2;
    check(
      'notes/index.html shows the graph notes/velocity.json describes',
      same,
      same ? 'the block is what scripts/velocity.js writes from it' : 'STALE or edited by hand: run node scripts/velocity.js --check, then regenerate with the two checkouts',
    );

    const first = /<section id="(?!velocity")[a-z0-9]+">\s*<h2>(\d{1,2}) ([A-Z][a-z]+)/.exec(notes);
    const year = /<p class="kicker">[^<]*?(\d{4})<\/p>/.exec(notes);
    const month = first ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].indexOf(first[2]) + 1 : 0;
    const newest = first && year && month ? `${year[1]}-${String(month).padStart(2, '0')}-${first[1].padStart(2, '0')}` : null;
    const reaches = newest !== null && velocityLastDay(data) >= newest;
    check(
      'the velocity graph reaches the newest patch notes entry',
      reaches,
      newest === null
        ? 'could not read the newest entry\'s date from the page'
        : reaches
          ? `graph to ${velocityLastDay(data)}, newest entry ${newest}`
          : `graph ends ${velocityLastDay(data)} and the newest entry is ${newest}: git fetch in each of the three repositories, then node scripts/velocity.js ../WebFPVSimulator ../WebFPVSimulator-LeaderBoard`,
    );
  }
}

/*
 * 15. THE FRONT PAGE.
 *
 * index.html is static markup, a stylesheet and a small script in front/,
 * and two modules: the film's src/support-boot.js and src/front-links.js.
 * It replaced the film as the front door on 2026-11-25 and took over what
 * the film's first screen and footer were holding: the way into the
 * simulator, the partners' marks and their counts, the checkout links and
 * the card a payer comes back to. Each of those is a thing somebody is owed,
 * and each can be broken by an edit that looks like tidying, so each is held
 * here. What the page looks like is still `npm run serve` and a pair of eyes.
 */
{
  const tagOf = (src, key) => (new RegExp(`(?:property|name)="${key}" content="([^"]*)"`).exec(src) || [])[1];
  const anchors = [...front.matchAll(/<a\b[^>]*>/g)].map((m) => m[0]);
  const attr = (tag, name) => (new RegExp(`\\s${name}="([^"]*)"`).exec(tag) || [])[1];

  const h1 = (front.match(/<h1[\s>]/g) || []).length;
  check('index.html: exactly one h1', h1 === 1, `${h1} in the markup`);

  /* One address for the front door, and the film does not claim it. */
  const canon = (src) => (/<link rel="canonical" href="([^"]*)"/.exec(src) || [])[1];
  check(
    'the front door is index.html, and the film says it is film.html',
    canon(front) === 'https://webfpv.org/' && tagOf(front, 'og:url') === 'https://webfpv.org/'
      && canon(index) === 'https://webfpv.org/film.html' && tagOf(index, 'og:url') === 'https://webfpv.org/film.html',
    `index.html canonical ${canon(front)}, film.html canonical ${canon(index)}`,
  );

  /* The page's own card, by the rules of 5b: a 1200 by 630 JPEG, named at
   * the address that is its own hash, on every tag that names it. */
  {
    const jpg = await readFile(join(root, 'front/og.jpg')).catch(() => null);
    let size = null;
    if (jpg && jpg[0] === 0xff && jpg[1] === 0xd8) {
      for (let i = 2; i + 9 < jpg.length && jpg[i] === 0xff; i += 2 + jpg.readUInt16BE(i + 2)) {
        const m = jpg[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
          size = `${jpg.readUInt16BE(i + 7)}x${jpg.readUInt16BE(i + 5)}`;
          break;
        }
      }
    }
    const own = jpg ? `https://webfpv.org/front/og.jpg?v=${createHash('sha256').update(jpg).digest('hex').slice(0, 8)}` : null;
    const named = [tagOf(front, 'og:image'), tagOf(front, 'twitter:image'), (/"screenshot": "([^"]*)"/.exec(front) || [])[1]];
    const told = `${tagOf(front, 'og:image:width')}x${tagOf(front, 'og:image:height')}`;
    const alts = tagOf(front, 'og:image:alt') && tagOf(front, 'og:image:alt') === tagOf(front, 'twitter:image:alt');
    check(
      'front/og.jpg is the front page\'s card, at its own address, the size the page says',
      size === '1200x630' && told === size && named.every((n) => n === own) && tagOf(front, 'og:image:type') === 'image/jpeg' && Boolean(alts),
      !size
        ? 'front/og.jpg is missing or not a JPEG'
        : named.some((n) => n !== own)
          ? `the page names ${[...new Set(named)].join(' and ')} and the card is ${own}`
          : `${size}, ${String(own).replace('https://webfpv.org/', '')}`,
    );
  }

  /* Every file the page names is in the repository. A clip that 404s is a
   * grey box in the middle of the pitch. */
  {
    const refs = new Set();
    for (const m of front.matchAll(/\s(?:src|href|poster)="([^"#]+)"/g)) {
      if (!/^(?:[a-z]+:|\/\/)/.test(m[1])) {
        refs.add(m[1].split('?')[0]);
      }
    }
    for (const m of frontCss.matchAll(/url\(([^)]+)\)/g)) {
      refs.add(posix.join('front', m[1].replace(/['"]/g, '')));
    }
    const gone = [];
    for (const r of refs) {
      if (!(await exists(r.endsWith('/') ? `${r}index.html` : r))) {
        gone.push(r);
      }
    }
    check('index.html: every file it names exists', gone.length === 0, gone.length ? `MISSING ${gone.slice(0, 5).join(', ')}` : `${refs.size} files`);
  }

  /* The launch links are in the markup, pointing at production, and carry
   * data-dest so a loopback page goes to the local simulator and board. */
  {
    const out = anchors.filter((a) => /href="https:\/\/webfpv\.org\/(?:sim|board)\b/.test(a));
    const bare = out.filter((a) => !attr(a, 'data-dest'));
    const play = anchors.filter((a) => attr(a, 'data-dest') === 'sim').length;
    check(
      'index.html: every link into the simulator or the board is in the markup, with data-dest',
      out.length > 0 && bare.length === 0 && play >= 3,
      bare.length ? `NO data-dest on ${bare.map((a) => attr(a, 'href')).join(', ')}` : `${out.length} links, ${play} of them Play now`,
    );
  }

  /* The partners. The roster's are counted in both places, as the film's
   * strip and row were; KoneX Drone is not in the roster and must carry no
   * data-partner, because the board refuses a word it does not know; and
   * Betaflight's logo is not on this page (CLAUDE.md). */
  {
    const roster = await import('../src/sim/partners/roster.js');
    const marks = anchors.filter((a) => attr(a, 'data-partner'));
    const why = [];
    for (const slug of roster.PARTNER_SLUGS) {
      for (const place of ['landing_hero', 'landing_row']) {
        if (!marks.some((a) => attr(a, 'data-partner') === slug && attr(a, 'data-place') === place)) {
          why.push(`${slug} has no mark counted as ${place}`);
        }
      }
    }
    const strange = marks.filter((a) => !roster.PARTNER_SLUGS.includes(attr(a, 'data-partner')) || !['landing_hero', 'landing_row'].includes(attr(a, 'data-place')));
    if (strange.length) {
      why.push(`${strange.length} mark(s) the board would refuse`);
    }
    if (anchors.some((a) => /konexdrone/.test(a) && attr(a, 'data-partner'))) {
      why.push('KoneX Drone carries data-partner');
    }
    if (/<img[^>]*betaflight/i.test(front)) {
      why.push('a Betaflight picture is on the page');
    }
    if (/Betaflight[^.<]{0,60}\b(?:partner|sponsor|supporter)/i.test(front)) {
      why.push('Betaflight is called a partner');
    }
    check('index.html: the partners are the roster\'s, counted in the strip and the row', why.length === 0, why.join('; ') || `${marks.length} counted marks for ${roster.PARTNER_SLUGS.length} partners`);
  }

  /* Wishlist on Steam: the store page, tagged with the place, under Valve's
   * mark as the film draws it. */
  {
    const steam = anchors.filter((a) => /store\.steampowered\.com/.test(a));
    const untagged = steam.filter((a) => !/utm_source=landing&amp;utm_campaign=[a-z]+/.test(a));
    const mark = (src) => (/<symbol id="steam-mark"[^>]*><path d="([^"]+)"/.exec(src) || [])[1];
    check(
      'index.html: every Steam link is tagged with its place, under the film\'s Steam mark',
      steam.length >= 4 && untagged.length === 0 && Boolean(mark(front)) && mark(front) === mark(index),
      untagged.length ? `${untagged.length} untagged` : mark(front) !== mark(index) ? 'the mark differs from film.html\'s' : `${steam.length} links`,
    );
  }

  /* The scripts. Two plain and two modules, the cards ship hidden, and the
   * two modules import src/config.js at one address, because one module
   * under two addresses runs twice. src/front-links.js may carry a ?v=, and
   * does from the deploy that first changed it (2026-12-26). */
  {
    const modules = [...front.matchAll(/<script[^>]*type="module"[^>]*>/g)].map((m) => attr(m[0], 'src'));
    const all = (front.match(/<script[^>]*>/g) || []).length;
    const jsonLd = (front.match(/<script[^>]*type="application\/ld\+json"/g) || []).length;
    const filmBoot = (/<script type="module" src="(src\/support-boot\.js[^"]*)"/.exec(index) || [])[1];
    const configAt = (src) => (/from '\.\/(config\.js[^']*)'/.exec(src) || [])[1];
    const stamped = /href="front\/front\.css\?v=\w+"/.test(front) && /src="front\/front\.js\?v=\w+"/.test(front);
    const why = [];
    if (modules.length !== 2 || modules[0] !== filmBoot || !/^src\/front-links\.js(?:\?v=\w+)?$/.test(modules[1])) {
      why.push(`modules are ${modules.join(', ')}, and the film loads ${filmBoot}`);
    }
    if (all - jsonLd - modules.length !== 2) {
      why.push(`${all - jsonLd - modules.length} plain scripts`);
    }
    if (configAt(frontLinks) !== configAt(supportBoot)) {
      why.push(`src/front-links.js imports ${configAt(frontLinks)} and src/support-boot.js ${configAt(supportBoot)}`);
    }
    if (!stamped) {
      why.push('front.css or front.js has no ?v=');
    }
    if (!front.includes('id="supporters" hidden') || !/id="thanks" hidden/.test(front)) {
      why.push('#supporters or #thanks does not ship hidden');
    }
    check('index.html: its scripts, their addresses and what ships hidden', why.length === 0, why.join('; ') || '2 plain, 2 modules, config.js at one address');
  }
}

const w = Math.max(...rows.map((r) => r[0].length));
console.log('page-lint: the parts of the pages that are true or false\n');
for (const [name, status, detail] of rows) {
  console.log(`${status === 'ok' ? ' ok ' : 'FAIL'}  ${name.padEnd(w)}  ${detail}`);
}
console.log(`\n${rows.length - failed} of ${rows.length} checks clean`);
process.exit(failed === 0 ? 0 : 1);
