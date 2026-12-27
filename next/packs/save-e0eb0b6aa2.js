
/* ==== altText.js ==== */
const ALT_MAX = 1500;

 
const TEXTURE_LOOKS = {
  clouds: 'drifting haze and smoke', bokeh: 'soft, out-of-focus orbs of light', astral: 'a field of stars and nebula',
  magicparticles: 'swirling trails of sparkling dust', embers: 'flying sparks and embers', snow: 'falling snow',
  aurora: 'hanging ribbons of silky light', aurorasky: 'an aurora: curtains of green and red light over a starry sky', moon: 'a large moon among clouds', landscape: 'a painted range of hills and mountains',
  flowfield: 'flowing ink lines that never cross', suminagashi: 'marbled rings of floating ink', grain: 'fine film grain',
  metalleaf: 'scattered flakes of metal leaf', flowers: 'lotus blossoms floating on water', feathers: 'feathers drifting across the page', corvids: 'black crow and raven feathers with an iridescent sheen', dappled: 'dappled shadows of leaves', windowlight: 'sunlight from a window falling across the page', lightleaks: 'warm light leaks', caustics: 'rippling pool light', brushstrokes: 'broad, expressive brushstrokes',
  halftone: 'a halftone dot screen', veins: 'a glowing network of lines and loops running through stone, sand, fibre or skin', circuit: 'a circuit board: chips and buses of copper traces, some lit with current', knotwork: 'interlaced Celtic knotwork, raised from the page', lichtenberg: 'branching Lichtenberg figures burned by electricity', growth: 'a ruffled, folding line grown like coral', plainnoise: 'soft, cloudy noise', stripes: 'plain stripes', polka: 'polka dots', checker: 'a checkerboard', softgradient: 'a smooth gradient', cells: 'rounded cells, like pebbles', rainstreaks: 'slanting streaks of hard rain', hatch: 'fine hatched pencil lines',
  cityscape: 'a city skyline at night, its windows lit, over water', guilloche: 'engraved rosettes, like those on a banknote',
  stainedglass: 'panes of stained glass held in lead', brokenglass: 'broken glass scattered on the page, its shards catching the light and casting bright caustics', dewwebs: 'spider webs beaded with dew, glinting in the light', underglass: 'a sheet of glass over the page, catching the light: a window\'s reflection, scratches, fingerprints and dust', sigils: 'scattered hand-drawn sigils', mathnoise: 'a pattern of small binary glyphs',
  summoning: 'a transmutation circle of rings, stars and glyphs', inkbleed: 'a mirrored ink blot, like a Rorschach test',
  crackedglaze: 'cracked and crazed ceramic glaze', crackle: 'a glaze crackled by cracks spreading across it', tessellate: 'a field of faceted triangles', cards: 'a card game in progress on a table (hands, a spread or a trick, sometimes coins, and often other things left there: a candle, a cup, a letter)',
  blackhole: 'a black hole ringed by a bright, swirling disc', pixelspace: 'space in pixel art: a nebula, stars and worlds in square pixels', webb: 'deep space in infrared: glowing dust and stars with six-pointed spikes', inkscroll: 'an ink-wash landscape on old paper: brushed mountains in mist, a red sun, cherry petals', windsea: 'a cel-shaded sea and sky: flat-lit clouds, white wind streams, foam on a receding sea', botline: 'flowers drawn in fine ink lines with a loose wash of colour', ditsy: 'a ditsy print: tiny flowers and sprigs of leaf scattered all over cloth', macro: 'a single flower close up against soft circles of out-of-focus light', meadow: 'a summer meadow of poppies and daisies under a high sky', petals: 'fallen flowers and scattered petals on a table', bouquets: 'a bouquet of flowers among leaves, seen from above', imprints: 'flowers printed on paper: cyanotype silhouettes, inked stamps, a crest or pressed blossoms', liminal: 'an empty corridor or room under fluorescent light, its far end lost in the dark', turing: 'organic spots and stripes, like animal skin or coral',
  chladni: 'sand gathered along the still lines of a vibrating plate', linen: 'woven linen cloth', coldpress: 'textured watercolor paper',
  spangle: 'crystalline metal spangle', crystal: 'faceted crystal', drapery: 'draped cloth', oldpaper: 'old, stained and folded paper', cupring: 'rings left by a cup',
  ash: 'charred paper, ash and embers', wax: 'pools of sealing wax', dunes: 'wind-rippled sand dunes', kintsugi: 'pottery mended with seams of gold',
  moss: 'moss growing on stone', water: 'rippling water', glassrain: 'raindrops running down a window', rainwater: 'rain falling on still water, rings spreading where the drops strike',
  skyring: 'a ring round a star in a field of stars, painted in flat blocks of land, sea and cloud, its near arc dark across the light', frost: 'feathery frost crystals',
  contour: 'a topographic map of contour lines', watercolour: 'soft washes of watercolor', athanor: 'a surface made in the Athanor node editor',
};

const BLEND_WORDS = {
  'source-over': 'laid over the page', 'screen': 'glowing over the page', 'lighten': 'glowing over the page', 'color-dodge': 'shining over the page',
  'multiply': 'printed into the page', 'darken': 'printed into the page', 'color-burn': 'burned into the page',
  'overlay': 'worked into the page', 'soft-light': 'softly worked into the page', 'hard-light': 'pressed into the page',
  'luminosity': 'laid over the page', 'color': 'tinting the page',
};

const EFFECT_NAMES = { outline: 'Outline', shadow: 'Drop Shadow', longshadow: 'Long Shadow', glow: 'Glow', letterpress: 'Letterpress', bevel: 'Bevel',
  chromatic: 'Chromatic Split', doublestrike: 'Double Strike', erosion: 'Erosion', bloom: 'Bloom', halo: 'Halo' };


const hsl = hex => {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(String(hex || '')); if(!m) return null;
  const r = parseInt(m[1], 16)/255, g = parseInt(m[2], 16)/255, b = parseInt(m[3], 16)/255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn)/2, d = mx - mn;
  if(d < 1e-6) return { h: 0, s: 0, l };
  const s = d/(1 - Math.abs(2*l - 1));
  let h = mx === r ? ((g - b)/d) % 6 : mx === g ? (b - r)/d + 2 : (r - g)/d + 4;
  h = (h*60 + 360) % 360;
  return { h, s, l };
};
const HUES = [[12, 'red'], [32, 'orange'], [46, 'amber'], [64, 'yellow'], [80, 'olive'], [150, 'green'], [178, 'teal'], [198, 'cyan'],
  [228, 'blue'], [255, 'indigo'], [285, 'violet'], [318, 'purple'], [342, 'magenta'], [361, 'red']];
 
function colourName(hex){
  const c = hsl(hex); if(!c) return '';
  const { h, s, l } = c;
  if(l < 0.07) return 'near-black';
  if(l > 0.95 && s < 0.5) return 'white';
  if(s < 0.12){
    const tone = l < 0.25 ? 'charcoal' : l < 0.45 ? 'dark gray' : l < 0.7 ? 'gray' : l < 0.88 ? 'light gray' : 'off-white';
    return s > 0.04 ? (h < 70 || h > 300 ? 'warm ' : 'cool ') + tone : tone;
  }
  let name = HUES.find(([lim]) => h < lim)[1];

  if((name === 'orange' || name === 'amber') && l < 0.35) name = 'brown';
  if(name === 'amber' && l >= 0.35 && l < 0.7 && s > 0.45) name = 'gold';
  if((name === 'red' || name === 'magenta') && l > 0.62) name = 'pink';
  if(name === 'orange' && l > 0.68) name = 'peach';
  if((name === 'orange' || name === 'amber') && s < 0.55 && l >= 0.45 && l <= 0.8) name = 'tan';
  if(name === 'purple' && l < 0.3) name = 'plum';
  if((name === 'orange' || name === 'amber' || name === 'yellow') && l > 0.82 && s < 0.6) name = 'cream';
  if(name === 'blue' && l < 0.25) name = 'navy';
  if(name === 'red' && l < 0.3) name = 'maroon';
  const light = l < 0.2 ? 'very dark ' : l < 0.35 ? 'deep ' : l > 0.85 ? 'very pale ' : l > 0.7 ? 'pale ' : '';
  const sat = s < 0.3 && !['brown', 'cream', 'plum', 'navy', 'maroon', 'tan', 'peach'].includes(name) ? 'muted ' : s > 0.85 && l > 0.35 && l < 0.7 ? 'vivid ' : '';
  return (light + sat + name).replace(/^very pale cream$/, 'cream').trim();
}
const unique = list => list.filter((x, i) => x && list.indexOf(x) === i);
const andList = list => list.length < 2 ? (list[0] || '') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
const amount = (v, min, max) => { const p = (v - min)/Math.max(1e-6, max - min); return p < 0.2 ? 'very low' : p < 0.4 ? 'low' : p < 0.6 ? 'medium' : p < 0.8 ? 'high' : 'very high'; };
 
function lightFrom(deg, tilt){
  if(tilt != null && tilt < 25) return 'from overhead';
  const dirs = ['above', 'the upper right', 'the right', 'the lower right', 'below', 'the lower left', 'the left', 'the upper left'];
  return 'from ' + dirs[Math.round((((+deg || 0) % 360) + 360) % 360/45) % 8];
}










function describeLook(L){
  const s = [];
  s.push('An image created with PoetryPress, an open source art tool.');

  const tc = unique((L.textColours || []).map(colourName));
  const bg = unique((L.background || []).map(colourName));

  const [fam, kind] = (() => { const f = String(L.font || '').split(' · '); return f.length > 1 ? [f.slice(1).join(' · '), f[0]] : [f[0] || '', ''] })();
  let t = 'The text is typeset in ' + (fam || 'a serif typeface') + (kind ? `, ${/^[AEIOU]/i.test(kind) ? 'an' : 'a'} ${kind} font` : '');
  if(tc.length) t += ', in ' + andList(tc);
  const fxN = unique((L.effects || []).map(e => EFFECT_NAMES[e]).filter(Boolean));
  if(fxN.length) t += `, with ${fxN.length > 1 ? andList(fxN) + ' effects' : (/^[AEIOU]/i.test(fxN[0]) ? 'an ' : 'a ') + fxN[0] + ' effect'}`;
  s.push(t + '.');
  if(bg.length) s.push(`It is set against ${/^[aeiou]/i.test(bg[0]) ? 'an' : 'a'} ${bg[0]} backdrop${bg.length > 1 ? ' shaded to ' + andList(bg.slice(1)) : ''}.`);

  const S = L.surface;
  if(S){
    const what = TEXTURE_LOOKS[S.type] || 'a texture';
    const strength = S.opacity < 35 ? 'faintly ' : S.opacity > 80 ? 'strongly ' : '';
    let u = `The surface texture is ${S.name}${S.reading ? ` (the ${S.reading} reading${S.element ? ', ' + S.element : ''})` : ''}: ${what}, ${strength}${BLEND_WORDS[S.blend] || 'laid over the page'}`;
    const hc = unique((S.hues || []).map(colourName)).filter(n => n !== 'white' && n !== 'near-black');
    if(hc.length) u += ', in ' + andList(hc);
    if(S.light) u += ', lit ' + lightFrom(S.light.deg, S.light.tilt);
    s.push(u + '.');
    const k = (S.knobs || []).filter(x => x && x.label && isFinite(x.value) && x.max > x.min).map(x => `${x.label.toLowerCase()} ${amount(x.value, x.min, x.max)}`);
    if(k.length) s.push('Its settings: ' + k.join(', ') + '.');
  }
  if(L.base) s.push(L.base.inText ? `The letters themselves are filled with a second surface: ${L.base.name}.` : `Beneath it, a second surface: ${L.base.name}.`);
  if(L.cut) s.push('The words are cut out of the surface, the page showing through the letters.');
  const frame = [];
  if(L.border) frame.push(`a ${L.border.stitch && L.border.stitch !== 'solid' ? L.border.stitch + ' ' : ''}border in ${colourName(L.border.colour) || 'a single colour'}`);
  if(L.box) frame.push('an inset panel behind the words');
  if(L.vignette) frame.push('darkened edges');
  if(frame.length) s.push('The page has ' + andList(frame) + '.');
  const desc = s.join(' ');






  const H_TEXT = '--- Image text ---', H_CREDIT = '--- Image credit ---', H_DESC = '--- Description ---';
  const credit = String(L.credit || '').trim();
  const tail = (credit ? `\n\n${H_CREDIT}\n${/^by\b/i.test(credit) ? credit : 'By ' + credit}${/[.!?]$/.test(credit) ? '' : '.'}` : '') + `\n\n${H_DESC}\n${desc}`;

  const lines = (L.poem || []).map(x => String(x).replace(/\s+$/, '').trim());
  const poem = lines.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
  const room = ALT_MAX - tail.length - H_TEXT.length - 2;
  let words = poem;
  if(words.length > room){
    words = room > 1 ? words.slice(0, Math.max(0, room - 1)) : '';
    const cut = Math.max(words.lastIndexOf('\n'), words.lastIndexOf(' '));
    if(cut > room*0.6) words = words.slice(0, cut);
    words = words ? words.trimEnd() + '…' : '';
  }
  const out = (words ? `${H_TEXT}\n${words}` : '') + tail;
  return out.replace(/^\n+/, '').slice(0, ALT_MAX);
}


/* ==== jpegMeta.js ==== */
const XMP_NS = 'http://ns.adobe.com/xap/1.0/\u0000';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

 
function xmpPacket(text){
  const t = esc(text);
  return `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>`
    + `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">`
    + `<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:Iptc4xmpCore="http://iptc.org/std/Iptc4xmpCore/1.0/xmlns/">`
    + `<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${t}</rdf:li></rdf:Alt></dc:description>`
    + `<Iptc4xmpCore:AltTextAccessibility><rdf:Alt><rdf:li xml:lang="x-default">${t}</rdf:li></rdf:Alt></Iptc4xmpCore:AltTextAccessibility>`
    + `</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
}

 
function insertXmp(bytes, text){
  if(!(bytes && bytes[0] === 0xFF && bytes[1] === 0xD8)) return bytes;
  const enc = new TextEncoder();
  let body = enc.encode(XMP_NS + xmpPacket(text));

  if(body.length > 65533 - 2){ let t = String(text); while(body.length > 65531 && t.length > 0){ t = t.slice(0, Math.floor(t.length*0.9)); body = enc.encode(XMP_NS + xmpPacket(t + '…')); } }
  const seg = new Uint8Array(4 + body.length);
  seg[0] = 0xFF; seg[1] = 0xE1; seg[2] = ((body.length + 2) >> 8) & 0xFF; seg[3] = (body.length + 2) & 0xFF; seg.set(body, 4);

  let at = 2;
  if(bytes[2] === 0xFF && bytes[3] === 0xE0) at = 4 + ((bytes[4] << 8) | bytes[5]);
  const out = new Uint8Array(bytes.length + seg.length);
  out.set(bytes.subarray(0, at), 0); out.set(seg, at); out.set(bytes.subarray(at), at + seg.length);
  return out;
}

 
function withAltText(dataURL, text){
  try {
    if(!text || !/^data:image\/jpeg;base64,/.test(dataURL)) return dataURL;
    const b64 = dataURL.slice(dataURL.indexOf(',') + 1), bin = atob(b64), bytes = new Uint8Array(bin.length);
    for(let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const out = insertXmp(bytes, text);
    let s = ''; for(let i = 0; i < out.length; i += 0x8000) s += String.fromCharCode.apply(null, out.subarray(i, i + 0x8000));
    return 'data:image/jpeg;base64,' + btoa(s);
  } catch(e){ return dataURL; }
}

packIn('save');
