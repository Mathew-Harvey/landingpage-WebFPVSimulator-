/*
 * config.js: where the other two pages live, and nothing else.
 *
 * This page is a static site of its own, so it cannot reach the simulator
 * or the board with a relative path. Those origins are typed here, once,
 * and everything else in the page asks this file. The routing behind them
 * lives in the simulator's edge/router.js and is written up in its DEPLOY.md;
 * if a mount point moves, this is the file that changes.
 *
 * Local development is detected rather than configured. Serving all three
 * repos on a laptop gives you the simulator on 8000 and the board on 3100,
 * which are the defaults the simulator's own src/share/board.js uses, so a
 * landing page opened from 127.0.0.1 points at the local pair without a
 * build flag or an environment variable, because a static site has neither.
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

import { PARTNER_SLUGS } from './sim/partners/roster.js';

/*
 * These are mount points on webfpv.org, not Render hostnames, and the trailing
 * path is the point. A Cloudflare Worker owns webfpv.org and hands /sim to the
 * simulator's Render static site and /board to the board's Render service,
 * taking the prefix off on the way. So the two services are still where they
 * always were; this page just stops naming them out loud, and a visitor who
 * clicks through stays on one domain from the front door to a lap time.
 *
 * Everything downstream treats these as a PREFIX and concatenates, which is
 * why a path on the end is safe here: `${sim}/?map=field` and
 * `${sim}/src/trackbuilder/index.html` both come out right.
 */
export const PRODUCTION_SIM_ORIGIN = 'https://webfpv.org/sim';
export const PRODUCTION_BOARD_ORIGIN = 'https://webfpv.org/board';

export const LOCAL_SIM_ORIGIN = 'http://127.0.0.1:8000';
export const LOCAL_BOARD_ORIGIN = 'http://127.0.0.1:3100';

export const REPOS = {
  sim: 'https://github.com/Mathew-Harvey/WebFPVSimulator',
  board: 'https://github.com/Mathew-Harvey/WebFPVSimulator-LeaderBoard',
};

/*
 * The public Patreon page, and the hover line. The same two strings are
 * set in the simulator's src/share/patreon.js and the board's public/app.js.
 * Points to the membership page with ref=landing to present the $3 tier as the first option.
 */
export const PATREON_URL = 'https://www.patreon.com/cw/webfpv/membership?ref=landing';

export const PATREON_NOTE = 'Support WebFPV on Patreon. Memberships start at $3 USD a month.';

/*
 * Stripe tip link for one-off contributions: a buy.stripe.com Payment Link
 * with the amount fixed at US$5, so the visitor lands on a page that says
 * what they are paying rather than an empty amount box (the old Stripe
 * donate link let the customer choose, and about 30 checkouts
 * opened from it in a week were not paid). Tagged with utm_source=landing
 * for attribution.
 *
 * The two hardcoded hrefs in index.html (the header's data-tip and the
 * footer's) carry the same address, and tests/support.test.js holds them
 * equal to this constant, so a page whose film never loads still tips.
 */
export const TIP_URL = 'https://buy.stripe.com/5kQ5kDfUWench1Eagc8so0o?utm_source=landing';

export const TIP_NOTE = 'Buy Mat a battery. One-time $5 USD tip.';

export function bindPatreonLinks(root = document) {
  for (const a of root.querySelectorAll('[data-patreon]')) {
    a.title = PATREON_NOTE;
    a.setAttribute('aria-label', PATREON_NOTE);
    if (PATREON_URL) {
      a.href = PATREON_URL;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      delete a.dataset.patreonPending;
      continue;
    }
    a.href = '#';
    a.removeAttribute('target');
    a.dataset.patreonPending = '1';
    a.addEventListener('click', (event) => {
      event.preventDefault();
    });
  }
}

export function bindTipLinks(root = document) {
  for (const a of root.querySelectorAll('[data-tip]')) {
    a.title = TIP_NOTE;
    a.setAttribute('aria-label', TIP_NOTE);
    if (TIP_URL) {
      a.href = TIP_URL;
      /* Same tab: a new tab from an in-app browser (Instagram, YouTube) often
         opens blank or blocked, and a payer who cannot get back never pays. */
      a.removeAttribute('target');
      a.rel = 'noopener';
      delete a.dataset.tipPending;
      continue;
    }
    a.href = '#';
    a.removeAttribute('target');
    a.dataset.tipPending = '1';
    a.addEventListener('click', (event) => {
      event.preventDefault();
    });
  }
}

function isLocal() {
  const h = window.location.hostname;
  return h === 'localhost' || h === '127.0.0.1' || h === '' || h === '[::1]';
}

export function simOrigin() {
  return isLocal() ? LOCAL_SIM_ORIGIN : PRODUCTION_SIM_ORIGIN;
}

export function boardOrigin() {
  return isLocal() ? LOCAL_BOARD_ORIGIN : PRODUCTION_BOARD_ORIGIN;
}

/*
 * The destinations, in the order the page argues for them: fly something,
 * fly the small one, then build something, then compare. The track builder is a
 * page inside the simulator's static site rather than a service of its
 * own, which is why its path is spelled out; `map=field` is the simulator's
 * built in MultiGP circuit and is what a first visit should land on.
 *
 * IDS AND ADDRESSES ONLY. No titles, no wording, no accents.
 *
 * There used to be a full copy of every card in here, and the page has not
 * read it since the launch links moved into the static markup: index.html
 * is what a visitor sees. So it was three paragraphs of unreachable prose
 * quietly disagreeing with the three the page actually renders, which is
 * how one of them ended up still recommending a keyboard after the others
 * had stopped. The words live in the HTML. This file knows where things
 * are, and that is all it knows.
 */
/*
 * The freestyle chapter's map, Hibari Yard Tandem: the simulator's
 * src/maps/built/showpiece.js, published on the board under its own fixed
 * id, which is this. src/yard-data.js is baked from the same document and
 * the page lint holds the two to the same id.
 */
export const YARD_MAP_ID = 'trk-1b4a7d7a';

export function destinations() {
  const sim = simOrigin();
  const board = boardOrigin();
  const from = encodeURIComponent(board);
  return [
    { id: 'sim', href: `${sim}/?map=field` },
    /* The freestyle city, which the page now spends a whole act flying. A
     * visitor who has just watched a quad go down a shopping street should
     * not have to land on a race field to find it, so the city act carries
     * its own link and this is the address behind it. Same simulator, same
     * origin, different map. */
    { id: 'city', href: `${sim}/?map=city` },
    /*
     * The whoop, and the two parameters are doing different jobs.
     *
     * `map=custom` is the designed track world, which is the only world a
     * RaceGOW room can be: the simulator builds a shed rather than a paddock
     * when the seated aircraft's class is micro. `craft=whoop65` is what
     * makes it micro, and it is read by the simulator's own Ui before
     * anything asks the board for a course, so a cold visit adopts the most
     * flown WHOOP track rather than the most flown five inch one and lands
     * with the right aircraft under it.
     *
     * Without the craft parameter this link is a five inch on a race field,
     * which is card 01. With it, it is the other half of the product.
     */
    { id: 'whoop', href: `${sim}/?map=custom&craft=whoop65` },
    { id: 'builder', href: `${sim}/src/trackbuilder/index.html` },
    /* The World, in early access since 2026-12-26: the globe, where a
     * visitor picks a town or searches an address and flies it. Its own page
     * beside the simulator's, so a local page opens the local globe. */
    { id: 'world', href: `${sim}/world.html` },
    /*
     * The map the freestyle chapter builds and flies, the board's own two
     * links for a published map (its public/app.js mapFlyHref and
     * mapRemixHref): fly it from its pads on the five inch, or open it on
     * the builder's map canvas. `board` says where the simulator fetches it
     * from, so a local page fetches from the local board.
     */
    { id: 'yard', href: `${sim}/?map=built&mapshare=${YARD_MAP_ID}&board=${from}&craft=5inch&fly=1` },
    { id: 'yardBuilder', href: `${sim}/src/trackbuilder/index.html?mapshare=${YARD_MAP_ID}&board=${from}&mode=freestyle` },
    { id: 'board', href: `${board}/` },
    /* The board's partners page, and each partner's card on it: every
     * partner mark on this page links there, never to the partner (the
     * simulator's src/partners/roster.js, copied into ./sim/partners/, says
     * who they are). */
    { id: 'partners', href: `${board}/partners` },
    ...PARTNER_SLUGS.map((slug) => ({ id: `partners-${slug}`, href: `${board}/partners#${slug}` })),
  ];
}
