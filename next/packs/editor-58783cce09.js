
/* ==== chains.js ==== */



/* ==== athanorWikiParts.js ==== */
const retiredRingPart = (outs, more, line, about) => ({ line, about,
  ins: Object.fromEntries(['over', 'look toward', 'look up', 'zoom', 'sun height', 'sun from', 'land hue', 'sky hue', 'light hue', 'second light hue'].map(k => [k, k === 'over' ? 'The picture beneath.' : 'Kept so an old wire finds its port.'])),
  outs: Object.fromEntries(outs.map(k => [k, k === 'picture' ? 'The picture.' : 'Kept so an old wire finds its port.'])),
  set: Object.fromEntries(['band', 'walls', 'altitude', 'landforms', 'world', 'life', 'works', 'air', 'look', 'lift', 'daylight', 'hour', 'variant', 'weather', ...more].map(k => [k, 'Kept so an old wire finds its port.'])),
  tips: ['For a new graph, use Ring in the Sky or Land of Shapes instead.'], see: ['part:ringsky', 'part:shapeland'] });
const WIKI_PARTS = {

  knob: {
    line: 'One of the 8 surface sliders on the page, as a number: wire it into a setting to move that setting from the page.',
    about: 'A Knob is how a graph gets controls. When your surface is used on the page, the eight sliders under Surface become your Knobs: whatever a Knob is wired into moves when its slider moves. Its Name becomes that slider’s label, and its Default is where the slider starts. Its Kind decides what the slider is: a plain slider; Steps, a few marks it locks to (Filter Forge’s IntSlider), named or numbered; an Angle, read in degrees, marked every 45° and turned on a small dial beside the slider (drag round it; 0° is up); or a Switch, off or on. The Surface’s menu has Order of the sliders, to move them.',
    outs: { value: 'The slider’s position as a number from 0 (far left) to 1 (far right); for Steps, only its marks; for a Switch, 0 or 1. Wire it into a setting’s ⚙ port.' },
    set: { slot: 'Which of the eight sliders this Knob is. Two Knobs on the same slider move together.', name: 'The label the slider shows on the page.', def: 'Where the slider sits when the surface is first chosen (0–100).',
      kind: 'What the slider is: a plain slider, Steps (marks it locks to), an Angle (read in degrees, with a dial beside it to turn) or a Switch (off or on).', steps: 'For Steps: how many marks.', names: 'For Steps or a Switch: the marks’ names, separated by commas (empty: numbers, or Off and On).' },
    tips: ['Wire one Knob into two settings to move them together; give each wire its own range (see Wire ranges) so they move by different amounts.', 'A Knob of 3 Steps named “Calm, Restless, Storm” into a Perlin Noise’s Roughness: three moods, one slider.'],
    see: ['controls', 'ranges', 'part:number'],
  },
  hue: {
    line: 'Brings one of the surface’s hue pickers (up to six) into the graph as a color.',
    about: 'The page has two hue pickers under Surface (Light Hue and Dark Hue). A Hue part hands the chosen color to the graph, so the person using your surface can recolor it without opening the Athanor.',
    outs: { colour: 'The color chosen in that picker.' },
    set: { slot: 'Which picker: 1 (usually the light hue) or 2 (the dark hue).', name: 'The picker’s label on the page.' },
    tips: ['Wire two Hues into a Tint or Color Ramp: the page then colors your gray map.'],
    see: ['controls', 'color', 'part:tint'],
  },
  glowhue: {
    line: 'Brings the surface’s Glow Hue into the graph: a color for light that seems to come from inside the surface.',
    about: 'Glow is light a surface gives off rather than reflects: a candle inside wax, embers in a burn. The Glow Hue picker is black by default, which means no glow. Blend it in with Screen through a mask, so it only appears where you want it, and black stays harmless.',
    outs: { colour: 'The Glow Hue (black when switched off).' },
    see: ['blendmodes', 'masks'],
  },
  curvectl: {
    line: 'A curve you draw on the page, under Surface: wire it where a curve goes to shape the surface by hand.',
    about: 'A Curve Control is a Knob for curves (Filter Forge’s Curve control). When your graph is the page’s surface, each Curve Control that reaches the Surface becomes a small pad under the sliders, named for it, where the curve is drawn by hand: drag a point to move it, tap or click the empty pad to add one, and double-click, double-tap or hold a point to take it away. The curve runs smoothly through every point and never bulges past them. ↺ puts back the Default. In the Athanor, and wherever the graph is not the page’s surface, the Default is used.',
    outs: { curve: 'The curve, from 0 at the left to 1 at the right. Wire it into Tone Curve to remap a picture’s tones, into Profile to shape a map, or anywhere a curve goes.' },
    set: { slot: 'Which of the two curve pads under Surface this is. Two Curve Controls on the same pad draw the same curve.', name: 'The name the pad shows on the page.',
      points: 'The curve before anyone draws it: points as x,y pairs from 0 to 100, separated by semicolons (0,0;100,100 is a straight rise).' },
    tips: ['Wire a Curve Control into Tone Curve after your picture, then shape its tones on the page as you would in a photo editor.'],
    see: ['curve', 'part:tonecurve', 'part:curve', 'controls'],
  },
  camdial: {
    line: 'The page’s camera dial as three numbers: its turn, how low it looks (View), and its zoom.',
    about: 'The camera dial sits beside the light dial for a surface that has a camera (Ruby: so the light dial is the light’s alone). Its handle is where the camera stands: round the dial, its turn; drawn out from the middle, how low it looks. The slider under it (or a wheel, or a pinch) zooms. Wire Turn, View and Zoom into the same settings of every part that sees the scene (Wood, Ground Coordinates and Discharge all take them), so the whole picture moves as one camera.',
    outs: { turn: 'The turn as a number: 0 at the top of the dial, going clockwise round to 1.', view: 'How low the camera looks: 0 at the dial’s middle, 1 at its rim.', zoom: 'The zoom: 0 at 25%, 1 at 400% (give the setting it drives the range 25–400).' },
    tips: ['Wire all three into Wood, Ground Coordinates and Discharge, with their ranges set to 0–360, 0–100 and 25–400.'],
    see: ['part:dial', 'part:groundview', 'part:discharge'],
  },
  dial: {
    line: 'Brings the page’s light dial into the graph: the light’s direction, its height, and the way it travels.',
    about: 'The light dial on the page sets where light comes from: its handle is the light, as if you dragged a lamp round the page, and shadows fall the other way (🜚’s spike on the dial points where they fall). Lighting parts read it on their own; the Light Dial part lets you use it for anything else — the direction rain falls, where a crack starts, which way a current flows.',
    outs: { direction: 'The dial’s angle as a number: 0 at the top, going clockwise round to 1.', height: 'How low the light is: 0 straight overhead (the handle in the dial’s middle), 1 at the rim, up to 1.3 past it.', way: 'The way the light travels, away from the handle, as an angle counted from the right (0 to 1), as Motion Blur, Smudge and Rotate count theirs. Direction is counted from the top: wired into those, it turns them a quarter turn off the light.' },
    tips: ['Wire Way into a Motion Blur’s Angle: the streaks run along the light, and turn with the dial.', 'Wire Way into a Smudge’s Which Way: things trail away from the light.'],
    see: ['heights', 'part:material'],
  },
  seed: {
    line: 'Brings the page’s seed into the graph as a number, to shift patterns whenever the seed changes.',
    about: 'Every random part already follows the page’s seed. The Seed part is for the cases where you want the seed to move an ordinary setting too, or to shift a part’s pattern through its seed input.',
    outs: { seed: 'The seed as a number from 0 to 1.' },
    see: ['seeds', 'part:random'],
  },
  page: {
    line: 'Gives every point its position on the page: across (x), down (y), and distance from the center.',
    about: 'Three gray maps that simply describe the page: X runs black at the left edge to white at the right, Y black at the top to white at the bottom, and Radius black at the center to white at the corners. They are the raw material for gradients, and a quick way to make any setting change across the page.',
    outs: { x: '0 at the left edge, 1 at the right.', y: '0 at the top, 1 at the bottom.', radius: '0 at the center, rising toward the corners.' },
    tips: ['Wire X into a Blur’s Radius ⚙ in a new graph: the blur grows from left to right.'],
    see: ['mapping', 'part:gradient'],
  },
  colour: {
    line: 'A fixed color, typed as a hex code (such as #C0392B).',
    about: 'Use a Color when a part needs a color that should not change with the page: the ink of a map, the lead of a window. Hex codes are the web’s way of writing a color: # followed by red, green and blue, each from 00 to FF.',
    outs: { colour: 'The color.' },
    set: { hex: 'The color as a hex code: #RRGGBB, or the short #RGB.' },
    see: ['color', 'part:hue'],
  },
  backdrop: {
    line: 'Brings the page’s backdrop into the graph as a picture: its color, or its gradient’s colors from top to bottom.',
    about: 'The backdrop is the color or gradient set under Materia, behind everything else. A surface made of it belongs to the page: change the backdrop and the surface changes with it. Circuit Board draws its board this way. In the Athanor’s own previews, where there is no page, it shows a board’s dark green.',
    outs: { picture: 'The backdrop: one color, or the gradient’s colors laid from the top of the page to the bottom.' },
    tips: ['Lay marks over it with Blend, and keep its opacity high: what shows through is the page itself.'],
    see: ['part:accent', 'part:blend', 'picture'],
  },
  accent: {
    line: 'Brings one of the page’s two accent colors (the Opposition or Conjunction Hue, under Thoughtforms) into the graph.',
    about: 'Accents are the colors the poem uses for highlighted words. Building a surface from them makes it match the text automatically.',
    outs: { colour: 'The accent color.' },
    set: { slot: 'Accent 1 or Accent 2.', name: 'A name for your own reference.' },
    see: ['color', 'part:ink'],
  },
  ink: {
    line: 'Brings the poem’s ink, the color its words are written in, into the graph.',
    about: 'The ink is the text color set under Inscription (with a gradient, its first color). A surface built from it changes when the ink does: marks drawn in the poem’s own color, or a ground kept apart from it. In the Athanor’s own previews, where there is no poem, it is the default pale ink.',
    outs: { colour: 'The ink’s color.' },
    set: { name: 'A name for your own reference.' },
    tips: ['Wire it into Tint as the light hue, over a faint gray map: the surface is written in the poem’s own ink, and stays in key when the ink changes.',
      'Under busy words, Protect the Text (under Text Effects, beside Text Clearing) measures the page and clears the surface just enough.'],
    see: ['color', 'part:accent', 'part:hue'],
  },
  number: {
    line: 'A number you set by hand, from 0 to 1, to wire into a setting’s ⚙ port.',
    about: 'A Number is a fixed value. It is useful when one value should feed several settings at once, or when a setting needs a value outside its own slider’s reach through a wire range.',
    outs: { value: 'The number, 0 to 1 (the slider shows it as 0–100).' },
    set: { value: 'The value.' },
    see: ['number', 'ranges'],
  },
  random: {
    line: 'A number picked at random between two limits, new every time the page’s seed changes.',
    about: 'Wire a Random Number into any ⚙ port and that setting becomes part of the dice roll: each new seed picks a new value, always between Lowest and Highest.',
    outs: { value: 'The chosen number, 0 to 1.' },
    set: { lo: 'The smallest value it may pick.', hi: 'The largest value it may pick.' },
    see: ['seeds'],
  },
  poem: {
    line: 'Hands the graph the poem’s layout: where the words, lines, stanzas, rhymes and punctuation sit on the page.',
    about: 'The Poem lets a surface know where the text is, so it can react to it: quiet down near the words, ripple outward from them, grow toward them. The maps update as the poem is edited. Two numbers say how the surface is being used: Aware is 1 while its Text Aware box is ticked (untick it and the surface is handed no words at all, as if the page had none), In the Letters is 1 when the surface is the second one, blended into the letters with Shape Aware ticked, so a graph can shape itself to the words it fills instead of keeping clear of them; and Round the Words is 1 when Shape Aware is ticked on a surface drawn on the page, asking it to give way round the words. Under Shape Aware, the page’s Shape Strength also sets how far the surface keeps clear: the Words and Rhymes masks spread by the Padding times the strength, and the Distance reads farther near the words by the same measure, so a margin taken from it (a Threshold or Levels on the Distance) shrinks with the slider, and at 0% nothing is kept clear. With Shape Aware off, the graph keeps its own margin.',
    outs: { words: 'White where words are, black elsewhere (a text mask).', distance: '0 right at the words, rising to 1 far away from them. The most useful output: feed it to a Mix’s Amount to fade a texture near the text.', lines: 'Each line of the poem in its own shade of gray.', stanzas: 'Each stanza in its own shade of gray.', rhymes: 'White on lines that rhyme (marked ~A, ~B… in the poem).', aware: 'A number: 1 while the surface is Text Aware, 0 when it is not.', 'in the letters': 'A number: as strong as Shape Strength while the surface fills the letters (Blend with Text, Shape Aware; 1 at full strength), else 0. Into a Map Switch or a Mix’s Amount, it chooses what the graph does inside the words.', 'round the words': 'A number: as strong as Shape Strength while Shape Aware is ticked on a surface drawn on the page (it should give way round the words; 1 at full strength), else 0. Multiply it by The Poem’s Distance, flipped, to clear a margin round the lines only then, and only as far as the slider says.',
      punctuation: 'A soft round glow on each punctuation mark, white at the mark and fading out (the Punctuation setting picks which marks). Into a Scatter’s Where, marks are thrown from the poem’s commas and full stops.' },
    set: { padding: 'How far the Words mask spreads beyond the letters.', softness: 'How soft the mask’s edges are.', reach: 'How far Distance travels before it reaches 1.', rhyme: 'Every rhyme, or only lines with one rhyme letter.',
      marks: 'Which punctuation glows: every mark, the stops (. ! ? …), the pauses (, ; :), the dashes, or the quotes and brackets.', glow: 'How far each mark’s glow reaches, in line heights (100: about three quarters of a line).' },
    tips: ['Distance → Invert → a Mix’s Amount: the texture fades away around the poem.', 'Punctuation into a Scatter’s Where: sparks thrown from every comma (Starters › Punctuation Particles).', 'In the Letters into a Mix’s Amount, between a fine pattern and a coarse one: fine when the surface fills the words, coarse when it lies behind them.'],
    see: ['poem', 'masks'],
  },

  group: {
    line: 'Several parts made one, with a graph of their own inside (Open shows it). Each Group Input and Knob inside is one of its inputs, and each result wired to the Group Result inside is one of its outputs.',
    about: 'A Group keeps a piece of a graph together under one name, so a large graph reads as a few big steps. Choose parts and make them a group from a part’s menu; open it to change what is inside, close it to come back, or Ungroup it to take the parts back out. A group draws exactly what its parts drew loose, and counts every part inside it toward the limit.',
    set: { name: 'The group’s name, shown on its face.', repeats: 'Above 1, the group is a loop: it runs that many times, its first result fed back into its first input each time.' },
    see: ['groups'],
  },
  loopiter: {
    line: 'Inside a group that repeats: which pass this is, from 0 on the first to 1 on the last (0 when the group runs once).',
    about: 'A group with Repeats above 1 runs its insides again and again. Iteration tells each pass where it is in the run, so a setting can change from pass to pass: wire it into a ⚙ to make each pass a little bigger, darker or more turned than the last.',
    outs: { iteration: 'The pass, 0 to 1.' },
    see: ['groups'],
  },
  groupin: {
    line: 'Inside a group: one of the group’s inputs. Whatever is wired into that port of the group comes out here; unwired, it gives its Default (0 to 1).',
    about: 'Each Group Input inside a group is a port on the group, named after it. Making a group adds one for every wire that came in from outside. A Knob inside a group is an input too: wired, the wire takes its place; unwired, it is still its slider on the page.',
    outs: { input: 'Whatever reaches the group’s port: a map, a picture, a color or a number.' },
    set: { name: 'The port’s name, on the group’s face.', def: 'What it gives when nothing is wired to the group’s port.' },
    see: ['groups'],
  },
  groupout: {
    line: 'Inside a group: what the group gives. Each result wired here is one of the group’s outputs, in order.',
    about: 'Every group has one Group Result. Making a group wires to it everything that went out to the rest of the graph. The group has as many outputs as the last result wired here.',
    ins: { result: 'The group’s first output.', 'result 2': 'Its second.', 'result 3': 'Its third.', 'result 4': 'Its fourth.' },
    see: ['groups'],
  },
  note: {
    line: 'A text note on the graph, for explaining what a group of parts does. It takes and makes nothing.',
    about: 'Notes are for people, not for the picture. Write why a graph is built the way it is, so that you (or whoever you share it with) can follow it later.',
    set: { text: 'The note.' },
  },


  noise: {
    line: 'Soft, cloudy value noise: the simplest random pattern, as a gray map.',
    about: 'Value noise scatters random grays on a grid and blends smoothly between them. Several layers of it are stacked, each finer and fainter than the last (octaves), which gives the cloudy look. It is the starting point for clouds, stains, variation and anything that should feel uneven.',
    ins: { seed: 'A number that shifts the pattern (normally left empty: the page’s seed is used).' },
    outs: { field: 'The noise, black to white.' },
    set: { scale: 'How many blobs fit across the page: higher values give more, smaller clouds. A map on its ⚙ changes the size across the page.', octaves: 'How many finer layers are added on top. 1 is very soft; 6 is detailed and grainy.', variation: 'Picks another pattern with the same settings.' },
    tips: ['Into a Levels part to turn soft clouds into crisper blotches.', 'Into a Warp’s By input to make anything wobble.', 'Wire a Gradient into Scale’s ⚙: big clouds on one side of the page, fine grain on the other.'],
    see: ['graymap', 'part:perlin', 'seeds', 'mapping'],
  },
  perlin: {
    line: 'Perlin noise: smooth hills and valleys of gray, with as much fine detail as you ask for.',
    about: 'Perlin noise is the classic noise of computer graphics, invented by Ken Perlin for the film Tron. Like value noise it stacks layers (octaves), but each layer is made of smooth slopes rather than blobs, so it looks more natural: marble, terrain, smoke, skin.',
    ins: { seed: 'A number that shifts the pattern (normally left empty).' },
    outs: { field: 'The noise, black to white.' },
    set: { scale: 'How many of the largest hills fit across the page: higher is finer. A map on its ⚙ changes the size across the page.', details: 'The number of layers (octaves). More layers add finer detail.', rough: 'How strong each finer layer is compared with the one before. Low is smooth; high is rough and gritty.', contrast: 'Pushes the result toward black and white.', variation: 'Picks another pattern with the same settings.' },
    tips: ['Use it as a height map in the Light Engine for a rough stone.', 'Wire it into a Warp’s By input at a low Strength for a natural wobble.'],
    see: ['part:noise', 'heights'],
  },
  cells: {
    line: 'Cellular (Voronoi) noise: the page divided into cells around scattered points, like cobbles, scales or a sponge.',
    about: 'Cells scatters points across the page and gives every spot on the page to its nearest point. The result is a pattern of cells, like soap bubbles, cracked mud, stones or a giraffe’s coat. It hands on three different maps of the same cells.',
    ins: { seed: 'A number that shifts the points (normally left empty).' },
    outs: { distance: 'Dark at each cell’s center, lighter toward its edge: domes, when inverted.', edges: 'Bright along the borders between cells: the cracks.', id: 'A different flat gray for each cell: use it to give each cell its own color or height.', stones: 'Each cell a rounded stone, highest in its middle, with a gap between it and the next (Filter Forge’s Stones).' },
    set: { scale: 'How many cells across the page.', jitter: 'How far the points stray from a regular grid. 0 gives a perfect grid of squares.', variation: 'Picks another pattern.', gap: 'How wide the gaps between the stones are.' },
    tips: ['Id into a Color Ramp for a mosaic; Edges into Threshold → Invert for lead between them.', 'Stones into the Light Engine’s height: cobbles, or a riverbed.'],
    see: ['part:threshold', 'part:invert'],
  },
  waves: {
    line: 'Parallel stripes of light and dark (a sine wave), optionally bent by another map.',
    about: 'Waves fills the page with smooth, evenly spaced stripes. On their own they are simple, but bent by noise (the Warp input) they become wood grain, agate bands or ripples, and two at right angles make a weave.',
    ins: { warp: 'A gray map that bends the stripes. Lighter areas push the stripes further.' },
    outs: { field: 'The stripes.' },
    set: { freq: 'How many stripes cross the page.', angle: 'Which way the stripes run.' },
    tips: ['Perlin Noise into Warp, then Threshold: wood grain.'],
    see: ['part:threshold', 'part:warp'],
  },
  gradient: {
    line: 'A smooth ramp from black to white: straight, round or square.',
    about: 'Gradients are the simplest generated maps, and very useful as masks: fade a texture out toward one side, or toward the edges.',
    outs: { field: 'The gradient.' },
    set: { shape: 'Linear (side to side), radial (from the center out), or rectangular (toward the edges).', angle: 'Which way a linear gradient runs.' },
    see: ['part:profile', 'masks'],
  },
  shape: {
    line: 'A mask in a simple shape: a circle, ring, square, diamond, star or vignette.',
    about: 'Shape Mask draws one white shape on black. Use it to keep an effect inside an area, or to frame a texture.',
    outs: { mask: 'White inside the shape, black outside.' },
    set: { form: 'Which shape.', size: 'How big it is.', soft: 'How blurred its edge is.', x: 'Where its center is, left to right.', y: 'Where its center is, top to bottom.' },
    see: ['masks'],
  },
  grid: {
    line: 'A regular pattern: checkerboard, grid lines, dots in rows or in a honeycomb, diamonds, or stripes.',
    about: 'Grid & Dots makes the geometric patterns that are hard to get from noise. Each one can be turned, and its line or dot size can be driven by a map: a gray map on the size makes a halftone.',
    outs: { pattern: 'The pattern, white on black.' },
    set: { kind: 'Which pattern.', cells: 'How many repeats across the page.', weight: 'How thick the lines or how large the dots are.', angle: 'Turns the whole pattern.', soft: 'Softens the edges.' },
    tips: ['Dots, with a Perlin Noise wired into Line or Dot Size in a new graph: a halftone.'],
    see: ['part:screen', 'mapping'],
  },
  border: {
    line: 'A frame-shaped mask from the page’s edges: white at the edge, fading to black inward.',
    about: 'Border Mask makes it easy to keep an effect to the margins (frost, burns, aging) or away from them. A gray map in Roughen breaks up its inner edge so it creeps in unevenly.',
    ins: { roughen: 'A gray map (noise) that makes the inner edge ragged.' },
    outs: { frame: 'The frame mask.' },
    set: { shape: 'Square, rounded or oval from the page’s edges; or Inset Box, from the page’s inset box (its offset and corners), so the frame fills what lies outside the box.', width: 'How far the frame reaches in from the edge.', soft: 'How gradually it fades.', rough: 'How strongly Roughen breaks up the edge.' },
    see: ['masks', 'part:insetbox'],
  },
  insetbox: {
    line: 'The page’s inset box as masks: white inside it, a rise in from its edge, and its line. With the box off, the page’s own edges.',
    about: 'Inset Box brings the box you set in Materia into the graph, so a surface can know where the box is: light only inside it, a glow along its edge, a stitch along its line. It follows the box’s offset, thickness and rounded corners as you change them.',
    outs: { inside: 'White inside the box, black outside.', edge: 'Inside the box, rising from 0 at its edge to 1 an Edge Width in: a bevel, or a fade.', line: 'The box’s line itself, as wide as its thickness.' },
    set: { width: 'How far in the Edge output rises.', soft: 'Softens the Inside mask’s edge.' },
    tips: ['Inside as the mask of a Blend: a texture only inside the box.', 'Edge into the Light Engine’s height: the box’s inside raised like a tray.'],
    see: ['part:border', 'masks', 'poem'],
  },
  spectrum: {
    line: 'A rainbow: every hue in turn, across the page, from the center, around it, or along any gray map.',
    about: 'Spectrum is a color generator. Laid along a gray map (the last shape), every gray becomes a hue, so noise turns into oil-on-water colors.',
    ins: { along: 'The gray map that picks the hue at each point (for "along a map").' },
    outs: { picture: 'The rainbow.' },
    set: { shape: 'Linear, radial, around the center, or along a map.', angle: 'Direction of a linear spectrum.', repeat: 'How many times the rainbow repeats.', sat: 'How vivid the colors are.', light: 'How light the colors are.' },
    see: ['part:lookup', 'picture'],
  },
  ellipse: {
    line: 'An ellipse, or rings of them like orbits, filled or drawn as lines; also how far out from its center each point is, and how far around.',
    about: 'Ellipse draws one ellipse, sized against the page’s short side, squashed by Height and turned by Turn. Rings repeats it inward, each ring smaller, like the orbits of a planet’s moons: drawn as lines when Line Width is above 0, or as bands filled in turn when it is 0. Its two other outputs are made for building with: Distance is a gradient shaped like the ellipse, and Around runs once round its center, so a Lookup or a Gradient Map can place things along the orbits.',
    outs: { shape: 'The ellipse or its rings, white on black.', distance: 'Black at the center, white at the outermost ring and beyond: a gradient shaped like the ellipse.', around: 'How far around the center each point is: black to white once round, starting on the right.' },
    set: { size: 'How wide it is, against the page’s short side (100: half of it).', height: 'Its height as a share of its width: 100 is a circle.', angle: 'How far it is turned.', x: 'Its center, left to right.', y: 'Its center, top to bottom.', rings: 'How many rings, nested inward.', line: 'The width of each ring’s line; 0 fills the shape (or its bands, in turn).', soft: 'How soft its edges are.' },
    tips: ['Rings at 7, Line Width at 4, Height at 35: the orbits of a little system, seen from the side.', 'Around into a Spectrum set to "along a map": color that turns with the orbit.'],
    see: ['part:polygon', 'part:shape', 'part:lookup'],
  },
  polygon: {
    line: 'A regular polygon or a star, or rings of them, filled or drawn as lines; also a bevel that rises to its center, and how far around each point is.',
    about: 'Polygon draws a regular shape of 3 to 12 sides, its first corner pointing up. Star pulls every other corner in, so a pentagon becomes a five-pointed star. Rings nests smaller copies inside, as lines or as bands filled in turn. Bevel is a height map: each side a flat slope rising to the center, the way a cut gem or a roof is; the Light Engine lights it as faceted.',
    outs: { shape: 'The polygon or its rings, white on black.', bevel: 'Heights: white at the center, falling flat to black at the edge.', around: 'How far around the center each point is: black to white once round.' },
    set: { sides: 'How many sides (3 to 12).', star: 'Pulls every other corner in: 0 a polygon, higher a sharper star.', size: 'How large it is, against the page’s short side (100: corners at half of it).', angle: 'How far it is turned.', x: 'Its center, left to right.', y: 'Its center, top to bottom.', rings: 'How many rings, nested inward.', line: 'The width of each ring’s line; 0 fills the shape (or its bands, in turn).', soft: 'How soft its edges are.' },
    tips: ['Bevel into the Light Engine’s height: a faceted gem that the dial lights face by face.', 'Sides 6, Star 50, Rings 4, Line Width 3: a hexagram seal.'],
    see: ['part:ellipse', 'part:shape', 'heights'],
  },
  mesh: {
    line: 'Scattered points joined into triangles (a Delaunay mesh): its lines, its points, and each triangle a flat gray of its own.',
    about: 'Triangle Mesh scatters points and joins them the way Boris Delaunay described: into triangles none of whose circles holds another point, so the triangles are as close to even as the points allow. Evenness spreads the points out (each is the best of several tries, the farthest from the others). Thin Out drops the longest lines first, until only near neighbors are joined: a constellation. Where decides where the points may land. Facets gives every triangle its own gray, for a low-polygon look.',
    ins: { where: 'Where points may land: only on light areas (empty: anywhere).' },
    outs: { lines: 'The lines between the points.', points: 'The points as dots.', facets: 'Each triangle a flat gray of its own.' },
    set: { count: 'How many points.', even: 'How evenly they are spread: clumped at random at 0, evenly apart at 100.', prune: 'Drops the longest lines first: every line at 0, only the shortest near 100.', line: 'The width of the lines.', dot: 'The size of the points.', variation: 'Another scattering.' },
    tips: ['Thin Out at 60 and Point Size at 30: a constellation. Wire a Perlin Noise into Where and the stars gather into a band.', 'Facets into a Gradient Map: a low-polygon picture.'],
    see: ['part:cells', 'part:scatter', 'masks'],
  },
  blocks: {
    line: 'Rectangles of random gray laid at several sizes over each other; their outlines alone are a circuitry of lines (Filter Forge’s Techno).',
    about: 'Blocks lays rectangles on a grid, one to three cells wide and tall, each a random gray, then does it again at half the size, and again: the layers are mixed, the large ones strongest. The result is a blocky noise, like a city seen from above or a corrupted image. Its second output is only the rectangles’ outlines: crossing lines at every size, the look Filter Forge calls Techno.',
    outs: { blocks: 'The rectangles, mixed across their sizes.', outlines: 'Only their outlines, lighter for the larger ones.' },
    set: { scale: 'How many cells fit across the page at the largest size.', octaves: 'How many sizes, each half the last.', fill: 'How many rectangles each size lays.', line: 'The width of the outlines.', variation: 'Other rectangles.' },
    tips: ['Outlines into the Light Engine’s height at a low Relief: an engraved circuit plate.', 'Blocks into a Posterize at 4 steps: a city map.'],
    see: ['part:traces', 'part:bricks', 'part:pixelate'],
  },
  pavement: {
    line: 'Paving stones laid in rows, each row its own height and each stone its own width, a little out of true, with joints between: for paths, walls and flagstones.',
    about: 'Pavements lays stones the way a path is laid: in rows across the page, each row a little taller or shorter than the last, each stone a little wider or narrower, its corners pushed off square by Irregularity. The joints between them are Joint Width wide, and Roundness wears the corners. Its Bevel output rises from 0 at each stone’s edge to 1 a Bevel Width in, ready for the Light Engine as heights.',
    outs: { stones: 'The stones, white, on black joints.', bevel: 'Each stone rising from its edge: heights for lighting.', 'each stone': 'A different gray per stone, to color or vary them.' },
    set: { rows: 'How many rows fit down the page.', irreg: 'How far rows, stones and corners stray from regular.', gap: 'The width of the joints.', round: 'How worn round the corners are.', bevel: 'How far in from the edge the bevel rises.', angle: 'Turns the whole pavement.', variation: 'Other stones.' },
    tips: ['Bevel into the Light Engine’s height, Each Stone through a Gradient Map into its picture: a lit flagstone path.', 'Rows at 3 and Irregularity at 90: crazy paving.'],
    see: ['part:bricks', 'part:cells', 'heights'],
  },
  pyramids: {
    line: 'A grid of pyramids, cones or domes, each of its own height, at one or more sizes: heights for studs, rivets and tiles.',
    about: 'Pyramids fills each cell of a grid with a pyramid whose four faces rise to a point. Roundness turns them into cones (at 50) and domes (at 100); Height Variety makes some lower than others. With more octaves, smaller pyramids are added on top, each size half the last. It is made to be a height map: the Light Engine lights it as studs, rivets or a quilted surface.',
    outs: { heights: 'The heights, black at each cell’s edge.', cells: 'Each cell of the largest size a flat gray of its own.' },
    set: { scale: 'How many cells fit across the page.', octaves: 'How many sizes laid on each other.', round: 'Pyramids at 0, cones at 50, domes at 100.', vary: 'How much their heights differ.', variation: 'Other heights.' },
    tips: ['Into the Light Engine’s height with Roundness at 100: a sheet of rivets.', 'Cells into a Gradient Map, Heights into the Light Engine: tiles each glazed its own color.'],
    see: ['heights', 'part:material', 'part:bricks'],
  },
  noisegrad: {
    line: 'Colors a gray map with a gradient of many stops between two colors, each stop straying from the line between them, so the colors drift.',
    about: 'A Gradient Map with two colors goes straight from one to the other. Noise Gradient lays many stops between them and moves each a little off that line, in hue, in saturation and in lightness, by the seed: the colors drift the way they do in a nebula, a marbled endpaper or an old dye. Smoothness decides whether the stops blend or sit in bands.',
    ins: { field: 'The gray map to color (empty: left to right across the page).', 'color a': 'The color black takes (empty: Color A below).', 'color b': 'The color white takes (empty: Color B below).' },
    outs: { picture: 'The colored map.' },
    set: { stops: 'How many colors along the way.', drift: 'How far each strays from the line between A and B: a plain gradient at 0.', smooth: 'Bands at 0; each color blending into the next at 100.', ca: 'Color A, used when nothing is wired.', cb: 'Color B, used when nothing is wired.', variation: 'Another drift.' },
    tips: ['Perlin Noise in, two dark blues and violets for A and B, Drift at 60: a nebula.'],
    see: ['part:gradmap', 'part:spectrum', 'color'],
  },
  splithsb: {
    line: 'Splits a picture into three gray maps: its hue (around the color wheel), its saturation and its brightness.',
    about: 'Hue, saturation and brightness are another way to describe a color: which color it is (red, then yellow, green, cyan, blue, magenta and back to red, as the map goes from black to white), how strong it is (gray at 0), and how bright (black at 0). Split a picture this way to work on one of them alone, then put it back together with Merge HSB.',
    ins: { picture: 'The picture to split.' },
    outs: { hue: 'Its hue: black and white are both red, the colors between in order around the wheel.', saturation: 'How strong its color is: black is gray.', brightness: 'How bright it is: its strongest channel.' },
    tips: ['Hue through a Levels and back through Merge HSB: shift every color at once without touching the light.'],
    see: ['part:mergehsb', 'part:hsv', 'color'],
  },
  mergehsb: {
    line: 'Makes a picture from three gray maps: a hue, a saturation and a brightness (an empty one is red, full, bright).',
    about: 'Merge HSB builds colors from three maps: the hue picks the color around the wheel, the saturation how strong, the brightness how light. An input left empty takes its fullest value, so a Gradient wired into Hue alone gives a rainbow.',
    ins: { hue: 'Which color, around the wheel (empty: red).', saturation: 'How strong (empty: full).', brightness: 'How bright (empty: full).' },
    outs: { picture: 'The colors.' },
    tips: ['A Perlin Noise into Hue and a Cells Id into Brightness: a stained mosaic in every color.'],
    see: ['part:splithsb', 'part:spectrum', 'color'],
  },
  splitlab: {
    line: 'Splits a picture into lightness as the eye sees it (CIE Lab) and two color axes, green to red and blue to yellow.',
    about: 'CIE Lab describes color the way the eye weighs it: Lightness is how light a color looks (a yellow looks lighter than a blue of the same strength), and two axes hold the color itself: green to red, and blue to yellow, each gray in the middle. Working on Lightness alone sharpens or evens a picture without shifting its colors.',
    ins: { picture: 'The picture to split.' },
    outs: { lightness: 'How light each point looks.', 'green–red': 'Green below the middle gray, red above it.', 'blue–yellow': 'Blue below the middle gray, yellow above it.' },
    tips: ['Lightness through Sharpen and back through Merge Lab: crisper, with no color fringes.'],
    see: ['part:mergelab', 'part:split', 'color'],
  },
  mergelab: {
    line: 'Makes a picture from a lightness and two color axes (CIE Lab); an empty axis is neutral gray.',
    about: 'Merge Lab is the other half of Split Lab: a lightness, a green-to-red axis and a blue-to-yellow axis back into a picture. Leave both color axes empty for a gray picture with the eye’s own lightness.',
    ins: { lightness: 'How light (empty: middle).', 'green–red': 'Green to red (empty: neither).', 'blue–yellow': 'Blue to yellow (empty: neither).' },
    outs: { picture: 'The picture.' },
    tips: ['Wire the same noise into both color axes, one through Invert: colors that swing between two complements.'],
    see: ['part:splitlab', 'part:merge'],
  },
  median: {
    line: 'Gives each point the middle value of those around it: specks and scratches vanish while edges stay sharp. Other percentiles darken or lighten.',
    about: 'Where Blur averages a point’s neighbors (and so softens edges), Median takes the one in the middle when they are put in order, so a lone speck is outvoted and disappears while an edge, where half the neighbors are each side, stays where it was. Percentile picks another place in that order: at 0 the darkest neighbor (dark areas grow), at 100 the lightest. It works on each color of a picture.',
    ins: { picture: 'The picture (or gray map).' },
    outs: { picture: 'The filtered picture.' },
    set: { radius: 'How far around each point it looks.', rank: 'Which neighbor it takes, darkest (0) to lightest (100); 50 is the median.' },
    tips: ['On a Scatter of dots, Median at a small radius cleans away the smallest specks and leaves the rest.', 'Percentile at 10: dark cracks thicken, as old varnish does.'],
    see: ['part:blur', 'part:grow'],
  },
  mapswitch: {
    line: 'A gray map chooses, point by point, which of up to four pictures shows: the darkest band shows A, the lightest the last one wired.',
    about: 'Map Switch divides the map’s grays into as many bands as there are pictures wired in: with three, the darkest third of the map shows A, the middle third B, the lightest C. Softness blends neighbors where one band meets the next. Mix blends two pictures by a map; Map Switch chooses among several.',
    ins: { by: 'The gray map that chooses.', a: 'The picture for the darkest band.', b: 'The next.', c: 'The next.', d: 'The picture for the lightest band.' },
    outs: { picture: 'The pictures, each where the map chose it.' },
    set: { soft: 'How wide the blend is where one band meets the next.' },
    tips: ['Terrain into By, with sand, grass, rock and snow pictures in A to D: a map colored by height.'],
    see: ['part:mix', 'part:switch', 'masks'],
  },
  flip: {
    line: 'Turns a picture over, left to right or top to bottom, as a mirror shows it.',
    about: 'Flip reverses a picture: left to right, top to bottom, or both (the same as turning it half around). Mirror is different: it folds the picture so one half repeats the other.',
    ins: { picture: 'The picture.' },
    outs: { picture: 'The flipped picture.' },
    set: { axis: 'Left to right, top to bottom, or both.' },
    tips: ['Mix a picture with its own flip at 50: a soft symmetry.'],
    see: ['part:mirror', 'part:transform'],
  },
  rotate: {
    line: 'Turns a picture about a center anywhere on the page, by any angle; past its edges it repeats, mirrors or stretches.',
    about: 'Rotate turns a whole picture, like turning a sheet of paper under a pin. The pin is the center: the page’s middle at 50 and 50, or anywhere else. Where the turned picture no longer covers the page, Past the Edges decides what shows: the picture repeating as tiles, mirrored at each edge so its seams match, or its edge pixels stretched outward. It reads between pixels, so a turn of a fraction of a degree is smooth. (Tile & Rotate also turns, but only gray maps, about the middle, always repeating.)',
    ins: { picture: 'The picture to turn.' },
    outs: { picture: 'The turned picture.' },
    set: { angle: 'How far to turn it, clockwise, in degrees.', cx: 'Where the pin is, across the page (0 the left edge, 100 the right).', cy: 'Where the pin is, down the page (0 the top, 100 the bottom).', edges: 'What shows past the picture’s edges: it repeats, it is mirrored, or its edge is stretched.' },
    tips: ['Wire the Light Dial’s Direction into Angle (with a range of 0 to 360) and the picture turns with the dial.'],
    see: ['part:scale', 'part:flip', 'part:transform'],
  },
  scale: {
    line: 'Makes a picture larger or smaller about a center anywhere on the page, wider or taller by Stretch; past its edges it repeats, mirrors or stretches.',
    about: 'Scale magnifies or shrinks a whole picture about a center: at 200 everything is twice as large and the center stays where it was; at 50 it is half as large and the picture repeats (or mirrors, or stretches its edges, as Past the Edges says) to fill the page. Stretch makes it wider (above 0) or taller (below 0) without changing its overall size, for long streaks from a round noise.',
    ins: { picture: 'The picture to scale.' },
    outs: { picture: 'The scaled picture.' },
    set: { scale: 'How large: 100 as it is, 200 twice as large, 50 half.', stretch: 'Wider (to 100) or taller (to −100), keeping its overall size.', cx: 'The center across the page (0 the left edge, 100 the right).', cy: 'The center down the page (0 the top, 100 the bottom).', edges: 'What shows past the picture’s edges: it repeats, it is mirrored, or its edge is stretched.' },
    tips: ['A noise through Scale with Stretch at 90: wood grain, brushed metal, rain streaks.'],
    see: ['part:rotate', 'part:transform', 'part:perspective'],
  },
  perspective: {
    line: 'Lays a picture flat on the ground and looks at it at a slant: it shrinks toward the top of the page and repeats to the horizon.',
    about: 'Perspective treats the picture as a floor seen from a standing height: the bottom of the page is near and shows the picture at its own size; toward the top the floor recedes, so the picture grows smaller and repeats, the way tiles do across a hall. Tilt is how slanted the view is; Scale sizes the floor.',
    ins: { picture: 'The picture to lay down.' },
    outs: { picture: 'The floor, in perspective.' },
    set: { tilt: 'How slanted the view: flat on at 0, toward the horizon at 95.', scale: 'How large the picture is on the floor.' },
    tips: ['Grid & Dots (checker) through Perspective: a tiled floor running away from you.'],
    see: ['part:transform', 'part:lookup'],
  },
  turing: {
    line: 'An older reaction–diffusion part (spots, coral, mazes), kept for graphs that use it. New graphs: use Turing Pattern.',
    about: 'Kept so older graphs still draw the same. Turing Pattern does the same job better.',
    ins: { seed: 'A gray map to start the pattern from. Empty, it starts from scattered random spots.' },
    outs: { field: 'The grown pattern as a gray map.' },
    set: { pattern: 'Which pattern grows: spots, coral, maze, worms or holes.', scale: 'How large the marks are.' },
    see: ['part:grayscott'],
  },
  grayscott: {
    line: 'A pattern that grows by itself, like a leopard’s spots or coral (reaction–diffusion).',
    about: 'Alan Turing proposed that animal markings come from two chemicals spreading and reacting. This part simulates that (the Gray–Scott model): small changes to the chemistry give spots, stripes, mazes, coral or holes. With Shape Aware ticked on the page, the second chemical dies where the poem is, so the pattern grows up to the lines and lies along their edges; filling the letters, it is finer.',
    outs: { pattern: 'The grown pattern.' },
    set: { pattern: 'Slides from spots through coral, maze and worms to holes.', growth: 'How long the simulation runs. Low values are still forming.', scale: 'How large the marks are.', variant: 'Another pattern from the same seed.' },
    tips: ['Into a Light Engine’s Height to raise the marks.'],
    see: ['heights'],
  },
  terrain: {
    line: 'Heights for an imagined landscape: hills, valleys and a few sharp ridges.',
    about: 'Terrain is a height map: light is high ground, dark is low. It is meant to be lit (Light Engine) or drawn as a map (Contour Lines). With Shape Aware ticked on the page, the land under the poem’s lines is levelled to one height, so contours run round the words as round a plateau; filling the letters, it is finer.',
    outs: { height: 'The land, as heights.' },
    set: { scale: 'Zooms the land in or out.', crests: 'How sharp the ridgelines are.', variant: 'Another landscape from the same seed.' },
    see: ['heights', 'part:contours'],
  },
  forms: {
    line: 'A few large, soft shapes, as a tone for drawing parts (such as Hatching) to follow.',
    about: 'Soft Forms gives a rough composition: where a drawing should be dark and where light.',
    outs: { tone: 'The shapes, as a gray map.' },
    set: { count: 'How many shapes.', size: 'How large they are.', noise: 'How irregular their outlines are.' },
    see: ['part:hatching'],
  },
  smoke: {
    line: 'Smoke in a still room: layers of haze and rising wisps, as a density map.',
    about: 'Smoke makes a density map: white where the air is thick. On its own it looks like haze; through a Light Shaft it glows where light passes through it.',
    outs: { density: 'How thick the smoke is.' },
    set: { lift: 'How far the wisps rise.', drag: 'How much they smear sideways.' },
    see: ['part:shaft'],
  },
  bricks: {
    line: 'A brick wall: heights for each brick, the mortar between them, and a different gray for each brick.',
    about: 'Bricks generates a brick pattern with several outputs to build from: a beveled height map to light, a mask of the mortar, and a random gray per brick for color variation. A curve can shape the bevel.',
    ins: { bevel: 'A curve that shapes the brick’s edge, from the mortar up to its face.' },
    outs: { bricks: 'Heights, beveled at the edges.', mortar: 'White where the mortar is.', 'each brick': 'A flat random gray for each brick.' },
    set: { rows: 'Rows of bricks.', ratio: 'How long each brick is compared with its height.', mortar: 'How wide the mortar lines are.', stagger: 'How far each row is shifted.', bevel: 'How wide the bevel is.', vary: 'How much brick sizes vary.' },
    see: ['curve', 'heights'],
  },
  panes: {
    line: 'The layout of a stained-glass window: panes, lead lines, and an optional window outline.',
    about: 'Panes lays out glass and lead and hands Glass everything it needs to render them. It can also frame the panes in a window shape. With Shape Aware ticked on the page, the poem is set in pale clear glass with a heavier came round it, so no lead crosses the words; filling the letters, the panes are smaller.',
    outs: { lead: 'White where the lead is.', edge: 'Distance from the lead (for doming each pane).', pane: 'A different gray per pane.', palette: 'Which color slot each pane uses.', window: 'The window’s outline.', joints: 'Where lead lines meet.' },
    set: { size: 'Average pane size.', leading: 'How wide the lead is.', shape: 'Random shards, lattice, rose window or grid.', variety: 'Mixes big panes with small.', frame: 'None, a lancet arch, an arcade or a round window.' },
    see: ['part:glass'],
  },
  cracks: {
    line: 'Cracks spreading across a surface, the way glaze crackles: long first cracks, shorter later ones.',
    about: 'Each crack runs until it meets another; then a new one starts from an existing crack at a right angle (Jared Tarbell’s Substrate). The result has the hierarchy of real crackle.',
    ins: { 'impact at': 'Where the cracks start when From One Point is high (wire the Light Dial here).' },
    outs: { height: 'Heights for lighting.', glaze: 'Where the glaze is.', grime: 'Dirt in the cracks.', fine: 'The finest cracks.' },
    set: { scale: 'Size of the crack pattern.', count: 'How many cracks.', spread: 'How strongly they burst from one point.', wander: 'How much each crack meanders.', age: 'Chips the glaze away along the cracks.', variant: 'Another pattern.' },
    see: ['part:glaze'],
  },
  brushwork: {
    line: 'How thickly glaze or paint was laid on: streaks, runs and pools, as a gray map.',
    outs: { thickness: 'Thickness: lighter is thicker.' },
    set: { streaks: 'Brush streaks.', runs: 'Drips running down.', pools: 'Pooling in places.' },
    see: ['part:glaze'],
  },
  canvasweave: {
    line: 'The weave of painting canvas, as a height map.',
    about: 'Mixed a little into a painting’s heights, it lets the cloth show through thin paint.',
    outs: { heights: 'The weave as heights.' },
    set: { pitch: 'Thread size.' },
    see: ['part:oilpaint', 'heights'],
  },
  grain: {
    line: 'Film grain, from silver halide through paper and film to digital sensor noise.',
    about: 'Grain is centered on middle gray, so it can be blended over anything (Overlay or Soft Light) without darkening or lightening it overall.',
    outs: { grain: 'The grain, around middle gray.' },
    set: { size: 'Grain size.', contrast: 'How strong it is.', kind: 'Slides between silver, film, paper and digital.' },
    see: ['blendmodes'],
  },


  levels: {
    line: 'Sets a gray map’s black point, white point and midtones, as in a photo editor’s Levels.',
    about: 'Levels is the most useful adjustment there is. Everything darker than the Black Point becomes black, everything lighter than the White Point becomes white, and the rest is stretched between them. Gamma brightens or darkens the middle grays without touching the ends.',
    ins: { field: 'The gray map to adjust.' },
    outs: { field: 'The adjusted map.' },
    set: { lo: 'The black point: grays below it turn black. Raise it for more contrast in the darks.', hi: 'The white point: grays above it turn white.', gamma: 'Midtones: below 50 darkens them, above 50 lightens them.' },
    tips: ['Bring the two points close together for a near-threshold, hard-edged look.'],
    see: ['part:threshold', 'part:maprange'],
  },
  threshold: {
    line: 'Turns a gray map into black and white at a cutoff: a mask with a clean edge.',
    about: 'Everything lighter than the cutoff becomes white, everything darker becomes black. It is how soft noise becomes hard shapes, and how smooth waves become stripes.',
    ins: { field: 'The gray map.' },
    outs: { mask: 'The black-and-white result.' },
    set: { at: 'The cutoff gray. Lower gives more white.', soft: 'Blurs the edge, from razor-sharp to soft.' },
    see: ['masks', 'part:levels'],
  },
  blur: {
    line: 'Softens a gray map: each point becomes the average of the area around it.',
    ins: { field: 'The gray map to blur.' },
    outs: { field: 'The blurred map.' },
    set: { radius: 'How wide the blur is. A gray map on its ⚙ sets it point by point: sharp where the map is dark, soft where it is light.' },
    tips: ['Blur a height map a little before lighting it: edges become rounded instead of stepped.', 'Wire a Gradient into Radius’s ⚙ for a focus fall-off: sharp on one side of the page, soft on the other.'],
    see: ['part:motionblur', 'mapping'],
  },
  smudge: {
    line: 'Smears the picture one way, as a finger drags wet paint: each point takes on what lies behind it along the stroke.',
    about: 'Smudge drags color along a direction. Unlike Motion Blur, which smears both ways evenly, a smudge carries what is behind each point forward, the nearest most strongly, so edges trail off in one direction. A map in Which Way gives each point its own direction (0 to 1 around the circle), so a smudge can follow a flow. Length and Strength take a map point by point.',
    ins: { picture: 'The picture to smudge.', 'which way': 'Each point’s direction, around the circle: overrides Direction.' },
    outs: { picture: 'The smudged picture.' },
    set: { angle: 'Which way the smear runs.', length: 'How far each point reaches back.', strength: 'How much of the smear replaces the picture.', trail: 'How long the smear lingers: low, a short drag; high, a long fading trail.' },
    tips: ['A Perlin Noise in Which Way: paint stirred in swirls.', 'Length by a Gradient: a smear that grows across the page.'],
    see: ['part:motionblur', 'mapping'],
  },
  multiblend: {
    line: 'Lays up to four layers over a base at once, in one blend mode, each at its own strength.',
    about: 'Multiblend is four Blends in one part: each layer is laid over what lies beneath it in turn, all in the same mode, each at its own opacity. A map on a layer’s ⚙ sets its strength point by point, so it works as that layer’s mask.',
    ins: { base: 'What the layers are laid over.', 'layer 1': 'The first layer, nearest the base.', 'layer 2': 'The second.', 'layer 3': 'The third.', 'layer 4': 'The fourth, on top.' },
    outs: { picture: 'The layers combined.' },
    set: { mode: 'The blend mode for every layer.', op1: 'Layer 1’s strength (a map: its mask).', op2: 'Layer 2’s strength.', op3: 'Layer 3’s strength.', op4: 'Layer 4’s strength.' },
    see: ['part:blend', 'blendmodes', 'masks'],
  },
  motionblur: {
    line: 'Smears a gray map along one direction, like a moving camera.',
    ins: { field: 'The gray map.' },
    outs: { field: 'The smeared map.' },
    set: { length: 'How far it smears (a map on its ⚙: a different length at every point).', angle: 'Which way (a map on its ⚙: each point its own way).' },
    tips: ['On noise: rain, brushed metal or fibers.', 'Wire the Light Dial’s Direction into Angle.', 'Wire a Perlin Noise into Angle’s ⚙: the smear swirls like brushed hair.'],
    see: ['part:blur', 'mapping'],
  },
  warp: {
    line: 'Pushes a gray map around, guided by a second map: anything becomes wobbly or wavy.',
    about: 'Warp moves each point of the first map by an amount read from the second. Smooth noise gives gentle waves; fine noise gives a ragged, broken edge.',
    ins: { field: 'The map to distort.', by: 'The map that says how far to push each point.' },
    outs: { field: 'The distorted map.' },
    set: { amount: 'How far points move.' },
    see: ['part:displace'],
  },
  invert: {
    line: 'Swaps black and white: light becomes dark and dark becomes light.',
    ins: { field: 'The gray map.' },
    outs: { field: 'The inverted map.' },
    tips: ['Cells › Distance is dark in the middle: invert it for domes.'],
  },
  posterize: {
    line: 'Reduces a gray map to a few flat steps, like a screenprint.',
    ins: { field: 'The gray map.' }, outs: { field: 'The stepped map.' },
    set: { steps: 'How many levels of gray remain.', dither: 'Pixel art’s dither: where two steps meet they interleave in a pattern instead of a hard line. A little only touches the seams; more spreads it.', cell: 'How big each dither cell is. Give it the same number as a Pixelate’s Cell Size and the pattern sits on its pixels.', pattern: 'Ordered (a 4×4 Bayer pattern, the classic), Checker (half and half, the hand-placed look), or Scattered (a cell at random, for dust).' },
    tips: ['Pixelate, then Posterize with Dither on the same cell size, then a Gradient Map: a pixel artist’s banded, dithered ramp from any noise.'],
    see: ['part:tonecurve', 'part:pixelate'],
  },
  transform: {
    line: 'Scales and rotates a gray map, repeating it past its edges.',
    ins: { field: 'The map.' }, outs: { field: 'The transformed map.' },
    set: { scale: 'Zoom: above 100 zooms in.', angle: 'Rotation.' },
  },
  edges: {
    line: 'Finds the edges in a gray map: bright where it changes quickly, dark where it is flat.',
    ins: { field: 'The map.' }, outs: { edges: 'The edges.' },
    set: { strength: 'How bright the edges are (a map on its ⚙: brighter in some places than others).' },
  },
  kaleidoscope: {
    line: 'Folds a gray map into mirrored wedges around the center, like a kaleidoscope.',
    ins: { field: 'The map.' }, outs: { field: 'The folded map.' },
    set: { folds: 'How many wedges.', turn: 'Rotates the result.', zoom: 'How much of the source each wedge shows.' },
  },
  polar: {
    line: 'Wraps a gray map around the center, so horizontal stripes become rings.',
    ins: { field: 'The map.' }, outs: { field: 'The wrapped map.' },
    set: { rings: 'How tightly it wraps.', turn: 'Rotates the result.' },
  },
  maprange: {
    line: 'Remaps a gray map’s values: one range of grays is stretched or squeezed into another.',
    about: 'Grays between From Low and From High are moved to between To Low and To High. Use it to make a map subtler (squeeze it into a narrow range), or to flip just part of it.',
    ins: { field: 'The map.' }, outs: { field: 'The remapped map.' },
    set: { inLo: 'The input gray that becomes To Low.', inHi: 'The input gray that becomes To High.', outLo: 'The lowest output gray.', outHi: 'The highest output gray.' },
    see: ['part:levels'],
  },
  highpass: {
    line: 'Keeps only a gray map’s fine detail, around middle gray: what is left when the blur is subtracted.',
    ins: { field: 'The map.' }, outs: { field: 'The detail, centered on gray.' },
    set: { radius: 'Detail smaller than this is kept.', gain: 'How strong the detail is.' },
    tips: ['High Pass of noise as a height: crisp grain without big hills.'],
  },
  sharpen: {
    line: 'Makes the edges in a gray map crisper (an unsharp mask).',
    ins: { field: 'The map.' }, outs: { field: 'The sharpened map.' },
    set: { amount: 'How much sharper.', radius: 'How wide an edge it looks at.' },
  },
  offset: {
    line: 'Slides a gray map across and down; whatever slides off one side comes back on the other.',
    ins: { field: 'The map.' }, outs: { field: 'The shifted map.' },
    set: { x: 'Shift across.', y: 'Shift down.' },
    tips: ['An offset copy of a pattern, faded and added back: an echo or misregistration.'],
  },
  grow: {
    line: 'Grows the bright parts of a gray map outward, or shrinks them inward.',
    about: 'Above 50 the white areas spread (dilate); below 50 they retreat (erode). Growing merges nearby specks; shrinking thins lines and removes small dots.',
    ins: { field: 'The map.' }, outs: { field: 'The result.' },
    set: { amount: 'Below 50 shrinks, above 50 grows (a map on its ⚙: grown in some places, shrunk in others).', radius: 'How far.' },
    tips: ['Wire a Gradient into Amount’s ⚙: lines thin out across the page, then thicken.'],
    see: ['mapping'],
  },
  pixelate: {
    line: 'Breaks a gray map into flat cells (squares, bricks or diamonds), each the average of what it covers or its brightest point.',
    ins: { field: 'The map.' }, outs: { field: 'The pixelated map.' },
    set: { size: 'Cell size.', cell: 'Cell shape.', take: 'The average of what each cell covers, or the brightest point in it, so a star smaller than a cell still lights a whole pixel.' },
  },
  twirl: {
    line: 'Twists a gray map around a point, strongest at the center and fading out at the radius.',
    ins: { field: 'The map.' }, outs: { field: 'The twisted map.' },
    set: { angle: 'How far it twists (negative turns the other way). A map on its ⚙ twists each point by its own amount.', radius: 'How far out the twist reaches.', x: 'Center, left to right.', y: 'Center, top to bottom.' },
    tips: ['Wire a Value Noise into Twist’s ⚙ for a twist that eddies instead of turning evenly.'],
    see: ['part:polar', 'mapping'],
  },
  mirror: {
    line: 'Folds a gray map onto itself so one half repeats the other.',
    ins: { field: 'The map.' }, outs: { field: 'The mirrored map.' },
    set: { axis: 'Left to right, top to bottom, both, or across the diagonal.', at: 'Where the fold is.' },
  },
  lookup: {
    line: 'Rebuilds a picture by reading it at positions given by two gray maps.',
    about: 'For each point, Lookup reads Across and Down as coordinates (0 to 1) and takes the color found there in the picture. It can rearrange any picture by any map: a Spectrum read through noisy coordinates becomes holographic foil.',
    ins: { picture: 'The picture to read from.', across: 'Where to read, left to right (0 = left edge, 1 = right).', down: 'Where to read, top to bottom.' },
    outs: { picture: 'The rearranged picture.' },
    set: { amount: 'How far each point moves toward its looked-up position (100 = all the way).', edges: 'What happens past the picture’s edges: repeat it, mirror it, or hold the edge color.', scale: 'Scales the coordinates.' },
    see: ['part:displace', 'part:spectrum'],
  },
  displace: {
    line: 'Bends a picture as if seen through glass shaped like a gray map.',
    about: 'Where the map slopes, the picture shifts sideways, like light bending through rippled glass or water. Flat areas of the map leave the picture untouched.',
    ins: { picture: 'The picture to bend.', by: 'The map whose slopes do the bending.' },
    outs: { picture: 'The bent picture.' },
    set: { amount: 'How strongly it bends.', blur: 'Smooths the map first, for softer bends.' },
    see: ['part:warp', 'part:lookup'],
  },
  meniscus: {
    line: 'Gives poured liquid its surface: a flat top, a rounded edge and lumps where it is thick.',
    about: 'Meniscus takes how much liquid is where (from Pours) and works out its shape and how light passes through it.',
    ins: { amount: 'How much liquid is at each point.' },
    outs: { height: 'The liquid’s surface.', coverage: 'Where it covers.', thin: 'Where it is thin (light passes through).', thick: 'Where it is thick.' },
    set: { viscosity: 'Thicker liquids keep rounder edges.', height: 'How tall the pools stand.', lumps: 'Lumpiness where thick.', variant: 'Another pattern.' },
    see: ['part:pours'],
  },
  wash: {
    line: 'Bleeds a picture like wet watercolor: soft edges, and blooms where it is very wet.',
    ins: { picture: 'The picture.' }, outs: { image: 'The bled picture.' },
    set: { wet: 'How wet the paper is.' },
  },


  math: {
    line: 'Combines two gray maps point by point: add, multiply, the larger, the smaller, and more.',
    about: 'Math works on two maps one point at a time. Multiply is the most useful: it keeps only what is light in both (one map masks the other). Max keeps the lighter of the two (union); Min the darker (intersection); Difference shows where they differ. Round, Floor and Ceiling snap A to steps of B’s size (terraces); Greater and Less give white where A is lighter (or darker) than B and black elsewhere, a mask from a comparison; Log lifts the darks, more as B rises.',
    ins: { a: 'The first map.', b: 'The second map (or a number).' },
    outs: { result: 'The combined map.' },
    set: { op: 'The operation: add, multiply, max, min, difference, subtract, divide, power, average, screen, modulo, sine, round, floor, ceiling, greater, less, log.' },
    see: ['masks'],
  },
  mix: {
    line: 'Blends picture A toward picture B, by an amount that can be a number or a mask.',
    about: 'Mix is a crossfade. With a mask in Amount, it shows A where the mask is black and B where it is white: the standard way to combine two textures.',
    ins: { a: 'The first picture (shown where Amount is 0).', b: 'The second picture (shown where Amount is 1).', amount: 'A gray map used as a mask; when empty, the Amount setting is used everywhere.' },
    outs: { result: 'The mix.' },
    set: { t: 'How much of B, when nothing is wired into the amount input.' },
    see: ['masks', 'part:blend'],
  },
  blend: {
    line: 'Lays one picture over another with a blend mode (multiply, screen, overlay…), optionally through a mask.',
    ins: { base: 'The picture underneath.', layer: 'The picture on top.', mask: 'Where the layer applies (white = fully).' },
    outs: { image: 'The result.' },
    set: { mode: 'How the two combine. See Blend modes.', opacity: 'How strong the layer is.' },
    see: ['blendmodes', 'masks'],
  },
  switch: {
    line: 'Passes on picture A or picture B, chosen by a number: a switch you can put on the page.',
    ins: { a: 'Used when Choose is low.', b: 'Used when Choose is above Switch At.', choose: 'The number that decides (wire a Knob here).' },
    outs: { result: 'A or B.' },
    set: { at: 'The value Choose must pass to switch to B.' },
  },
  split: {
    line: 'Takes a picture apart into its red, green and blue channels, and its brightness.',
    about: 'A picture is three gray maps stacked: red, green and blue. Split hands each one on separately, so a channel can be processed as a gray map.',
    ins: { picture: 'The picture.' },
    outs: { red: 'Red channel.', green: 'Green channel.', blue: 'Blue channel.', brightness: 'Overall brightness (luminance).' },
    see: ['picture', 'part:merge'],
  },
  merge: {
    line: 'Puts three gray maps together as the red, green and blue channels of a picture.',
    ins: { red: 'Becomes the red channel.', green: 'Becomes the green channel.', blue: 'Becomes the blue channel.' },
    outs: { picture: 'The picture.' },
    see: ['picture', 'part:split'],
  },


  curve: {
    line: 'Makes a curve: a shape from 0 to 1 that other parts read values through.',
    about: 'A curve maps one number to another: for each input from 0 to 1 it gives an output from 0 to 1. Curves reshape tones (Tone Curve) and gradients (Profile Gradient). Think of the Curves tool in a photo editor, or an easing curve in animation.',
    outs: { curve: 'The curve.' },
    set: { shape: 'Linear, bias, gain, gamma, gaussian (a bell), impulse (a peak), stairs, step, wave, arc or noise.', amount: 'Bends the shape.', count: 'How many repeats (stairs, waves).', low: 'The curve’s lowest output.', high: 'Its highest output.', variation: 'Another wobble (noise).' },
    see: ['curve', 'part:tonecurve', 'part:profile'],
  },
  curveops: {
    line: 'Changes a curve, or combines two: repeat, shift, flip, scale, blend, multiply.',
    ins: { curve: 'The curve to change.', 'curve b': 'A second curve, for operations that combine two.' },
    outs: { curve: 'The result.' },
    set: { op: 'The operation. Transition crosses from the first curve on the left to the second on the right, over a width set by Amount; Fade eases the curve to nothing at both ends.', amount: 'How strong it is.', count: 'Repeats.' },
  },
  tonecurve: {
    line: 'Runs every value of a picture through a curve, like Curves in a photo editor.',
    ins: { picture: 'The picture or gray map.', curve: 'The curve to read through.' },
    outs: { picture: 'The result.' },
    set: { mix: 'How much of the effect.' },
    tips: ['A Wave curve gives bands of light and dark; Stairs gives soft posterizing.'],
  },
  profile: {
    line: 'A gradient whose shape is a curve: across the page, around the center, toward the edges, or along any map.',
    ins: { curve: 'The profile.', along: 'The gray map to follow, for "along a map".' },
    outs: { field: 'The gradient.' },
    set: { shape: 'Linear, radial, rectangular, or along a map.', angle: 'Direction of a linear profile.', repeat: 'How many times it repeats.' },
    tips: ['An Impulse curve, radial: a raised ring.'],
  },


  tint: {
    line: 'Colors a gray map between two colors: the light color on white, the dark color on black.',
    ins: { field: 'The gray map.', 'light hue': 'The color for white.', 'dark hue': 'The color for black.' },
    outs: { image: 'The colored picture.' },
    see: ['part:ramp', 'part:gradmap'],
  },
  ramp: {
    line: 'Colors a gray map between two colors, with a movable midpoint.',
    ins: { field: 'The gray map.', 'color a': 'The color for black.', 'color b': 'The color for white.' },
    outs: { image: 'The colored picture.' },
    set: { mid: 'Where the two colors meet.' },
    see: ['part:gradmap'],
  },
  gradmap: {
    line: 'Colors a gray map with up to five colors: black takes the first, white the last.',
    about: 'A gradient map is how gray becomes color in most texture tools (Filter Forge calls it an Elevation Gradient). Terrain through sea blue, sand, green and white becomes a map; noise through dark red, orange and yellow becomes fire.',
    ins: { field: 'The gray map.', 'color 1': 'Overrides Color 1.', 'color 2': 'Overrides Color 2.', 'color 3': 'Overrides Color 3.', 'color 4': 'Overrides Color 4.', 'color 5': 'Overrides Color 5.' },
    outs: { picture: 'The colored picture.' },
    set: { stops: 'How many of the colors are used.', blend: 'Smooth blends, or flat bands.', c1: 'The color for black.', c2: 'Next color.', c3: 'Next color.', c4: 'Next color.', c5: 'The color for white (when all five are used).' },
  },
  hsv: {
    line: 'Turns a picture’s hues around the color wheel, and changes saturation and brightness.',
    ins: { picture: 'The picture.' }, outs: { picture: 'The result.' },
    set: { hue: 'Turns every hue by this many degrees.', sat: 'Saturation (100 = unchanged).', val: 'Brightness (100 = unchanged).' },
  },
  bricon: {
    line: 'Adjusts a picture’s brightness and contrast; either can vary across the page.',
    ins: { picture: 'The picture.' }, outs: { picture: 'The result.' },
    set: { bright: 'Darker below 0, brighter above.', contrast: 'Flatter below 0, punchier above.' },
  },
  chroma: {
    line: 'Slides a picture’s red and blue apart, like a cheap lens or a misprint (chromatic aberration).',
    ins: { picture: 'The picture.' }, outs: { picture: 'The result.' },
    set: { amount: 'How far the colors slip.', angle: 'Which way.', edge: 'Keeps the center sharp and slips more toward the edges.' },
  },
  light: {
    line: 'Simple lighting of a height map from the dial: its shading and highlights as gray maps.',
    about: 'A lightweight relative of the Light Engine: it returns the light and the highlights separately, for you to combine yourself.',
    ins: { height: 'The height map.', dial: 'The light direction (empty: the page dial).' },
    outs: { light: 'Shading.', highlight: 'Shine.' },
    set: { relief: 'How tall the heights are (a map on its ⚙: taller in some places than others).', gloss: 'Highlight sharpness.', shadow: 'Shadow strength.' },
    see: ['part:material', 'heights'],
  },
  material: {
    line: 'The full lighting engine: lights a picture by a height map from the dial, with shadows, shine and soft occlusion.',
    about: 'The Light Engine is what makes surfaces look physical. Give it a picture (the color) and a height map (the shape), and it lights the shape from the dial as a game engine would: slopes facing the light brighten, shadows fall behind raised parts, crevices darken (ambient occlusion), and shiny areas catch highlights.',
    ins: { picture: 'The surface’s color.', height: 'The surface’s shape: light is high.', 'gloss map': 'Makes some areas shinier than others.', 'normal map': 'Optional: each point’s facing given outright, as a picture (red, green and blue are its x, y and z, from −1 to 1 as dark to light), for shapes with sharp faces (a crystal’s, a hammered sheet’s) that a height map smooths. The height still casts the shadows.', 'shade hue': 'Color of the shadows.', 'highlight hue': 'Color of the shine.', 'light hue': 'Color of the light.', dial: 'The light direction (empty: the page dial).', 'ambient hue': 'The color of the light that comes from everywhere (the sky’s, a room’s): it tints the whole surface by Ambient’s share, and the shaded sides most, where little else reaches. Empty or white: neutral, as before. For a subtle cast, lower Ambient or pick a paler hue.', 'second light hue': 'The second light’s color (empty: white). A cool rim against a warm key is the classic portrait’s light.' },
    outs: { image: 'The lit picture.', light: 'The lighting alone, as gray.', highlight: 'The shine alone.' },
    set: { relief: 'How tall the heights are (a map on its ⚙: taller in some places than others).', gloss: 'How tight the highlights are (a map on its ⚙ works as the gloss map does).', shine: 'How bright the highlights are.', shadow: 'How dark cast shadows are.', occlusion: 'How dark crevices get.', ambient: 'Light that reaches everywhere, filling the shadows.', translucency: 'Light passing into the surface and back out (wax, skin). A map on its ⚙ (a newer graph) is how thin each point is: there the light wraps round the shading, a band of the surface’s own colour lies where light turns to shadow, and light comes through in its colour, more as the dial sinks low or a second light shines from behind (a thin petal or leaf, backlit).', from: 'Where the light’s height comes from: the page’s dial (as every lit surface takes it), or its own Light Height, for a graph whose dial does something else (Ringworld’s is its camera).', height: 'The light’s own height, when Light Height From says so: 0 straight overhead, 100 at the horizon, past that lower still, with long shadows.', second: 'A second light beside the dial’s, as a photographer’s rim light or backlight: how strong (0: none, as before; below 0 it draws light out, for a shadowed side darker still).', secondTurn: 'Where the second light comes from, turned from the dial’s light: 180 straight behind (a backlight, edges glowing), 90 from the side.', secondHeight: 'How high the second light stands, read as Light Height is: 0 straight overhead (it lights everything), 100 low, past 100 lower still, until it only grazes the edges facing it, as a rim light does (120, as it starts).', secondSoft: 'How wide the second light is: 0 a point (crisp), higher a broad light (softer edges and shadows), at three times the work.', secondKind: 'What the second light gives: light and shine, the light alone (no highlight), or the shine alone (a glint without lighting).' },
    tips: ['Don’t also wire the height into the Surface: it would be lit twice.', 'For a rim light: Second Light 70, From 180, Height 120, and a pale hue: the edges turned away from the dial catch a thin line of light.',
      'On the page, the light dial’s Rim handle is this part’s second light whenever its own Second Light is 0, and the Ambient slider under the dial scales its Ambient. Left empty, its light hue and ambient hue inputs take the page’s Main Light and Ambient Hues.'],
    see: ['heights', 'part:light'],
  },
  imprint: {
    line: 'Develops a flower’s maps in a printing or drawing medium: cyanotype, chalk, graphite, a pressed flower, emboss, foil, letterpress and more.',
    about: 'Every floral imprint is one of four physical acts: light through a mask (cyanotype, lumen prints), pressure on relief (rubbings, emboss, letterpress, foil), ink or dye carried from the plant or a block (nature prints, eco-prints, stamps, risograph), or the dried plant itself (a pressed flower). Imprint reads one set of maps for all of them — where the specimen lies, how many petals overlap there, which part it is and how high it stands — and develops it as that medium would, following the paper’s own tooth. It hands on the colour unlit, a height and a gloss map, so the Light Engine lights an emboss, foil’s shine and graphite’s sheen from the dial. Under the Normal blend it lies on the page; under any other blend on that blend’s neutral, so only its marks touch the page. The research behind it: docs/prior-art/floral-imprints.md.',
    ins: { shape: 'Where the specimens lie (Scatter’s marks).', maps: 'A picture packing the layers (red), the part (green: leaves low, petals middle, the centre high) and the height (blue): Bloom’s maps merged, scattered by a Scatter with the same throw.', picture: 'The specimens’ own colours (a pressed flower, a watercolour, an eco-print).', paper: 'The paper’s tooth: every medium follows it.', ground: 'The page beneath (Page Backdrop).', 'ink hue': 'The medium’s ink (empty: its own — Prussian blue, white chalk, gold…).', 'second hue': 'Its second colour (a riso’s second drum, an eco-print’s iron halo, herbarium tape).', 'light from': 'The light’s direction, for chalk and graphite’s tone (wire the Light Dial).' },
    outs: { picture: 'The imprint’s colour, unlit.', height: 'Its height: an emboss raised, letterpress and foil pressed in, the paper’s tooth.', gloss: 'How it shines: foil most, graphite some, chalk and ink hardly.' },
    set: { medium: 'The medium (By the Seed: the texture’s seed chooses).', load: 'The sun’s exposure, the press’s pressure or the ink’s load, as the medium has it.', wear: 'Its accidents: water spots, missed ink, foil that didn’t take.', soft: 'How soft its edges: a plant standing off the paper, a smudge.', variation: 'Turns its accidents without moving the specimens.' },
    tips: ['Blend Mode Multiply with Letterpress or Nature Print: only the ink touches the page.', 'Screen with White Chalk on a dark page: chalk drawings on a blackboard.', 'Blind Emboss, the light dial low across the page: the flowers stand up from the paper.'],
    see: ['part:bloom', 'part:scatter', 'part:material'],
  },
  pigment: {
    line: 'Lays a gray map onto paper as watercolor pigment in one color.',
    about: 'Pigment imitates real watercolor: darker at the edges where it dried, settling into the paper’s grain, and running in the direction it flowed. Chain one Pigment into the next to mix colors where they overlap.',
    ins: { paper: 'The picture to paint on.', density: 'How much pigment where.', color: 'The pigment’s color.', 'runs to': 'The direction it runs (wire the Light Dial).' },
    outs: { image: 'The painted picture.' },
    set: { wet: 'How wet the paint is.' },
    see: ['part:washes'],
  },
  glass: {
    line: 'Renders panes and lead as stained glass, lit from behind toward the dial.',
    ins: { lead: 'From Panes.', edge: 'From Panes.', pane: 'From Panes.', palette: 'From Panes.', 'glass hue': 'First glass color.', 'second hue': 'Second glass color.', window: 'From Panes.', scene: 'A picture seen through the glass.', joints: 'From Panes.' },
    outs: { image: 'The window.' },
    set: { relief: 'How raised the lead is.', scene: 'How much of the Scene shows through.', texture: 'Glass texture: smooth cathedral, hammered, seedy or opalescent.', reflect: 'Front reflections.' },
    see: ['part:panes'],
  },
  glaze: {
    line: 'Lights and colors crazed glaze from the maps Crazing or Spreading Cracks provide.',
    ins: { height: 'Crack heights.', glaze: 'Where glaze is.', grime: 'Dirt in cracks.', fine: 'Finest cracks.', thickness: 'Glaze thickness (Brushwork).', 'glaze hue': 'Glaze color.', 'base hue': 'Color beneath.' },
    outs: { image: 'The glaze.' },
    set: { scale: 'Detail scale.', gloss: 'Shininess.', grime: 'How dirty the cracks are.' },
  },
  shaft: {
    line: 'A shaft of light from the dial’s direction through a density map: smoke or dust glows inside the beam.',
    ins: { density: 'What the light passes through.', dial: 'The direction (empty: the page dial).' },
    outs: { image: 'The lit result.', beam: 'The beam alone, as a mask.' },
    set: { dust: 'How much it glows.' },
  },
  burn: {
    line: 'Burns a gray map into a picture: charred into wood, glowing embers, or etched into acrylic.',
    ins: { picture: 'What is burned into (Wood).', channels: 'What burns (Discharge, or any map).', glow: 'The ember color.' },
    outs: { picture: 'The burned picture.', height: 'Depth of the burn.' },
    set: { material: 'Charred at 0, embers at 50, lit acrylic at 100.', scorch: 'How far browning spreads.', depth: 'How deep the channels sink.', etch: 'Etched instead: the cut shows paler than the face, its own material bared and catching the light, as on slate or brass. At 0, as Material says.' },
  },


  scatter: {
    line: 'Scatters copies of a mark across the page (dots, stars, sigils, glyphs or any picture), each with its own size, turn, brightness and, if you like, color.',
    about: 'Scatter (Filter Forge calls this a bomber) places many copies of a small mark. A map in Where decides where they may land, and a map in Which Way turns them all to follow it, like iron filings. The Glyph shape throws symbols from Symbology’s sets (alchemy, the heavens, the zodiac, occult signs, runes, stars) in the app’s symbol fonts. On Top decides which mark covers which where they overlap, and Mark Colors can take each mark’s color from the picture where it lands.',
    ins: { picture: 'A picture to use as the mark (Shape: picture), or to color the marks from (Mark Colors: from the picture).', where: 'Where marks may fall: they land only on light areas.', 'which way': 'Turns each mark to the map’s value at that point.', },
    outs: { marks: 'All the marks, white on black.', heights: 'The marks as heights.', 'each mark': 'A different gray per mark.', 'in color': 'The marks in their colors, on black: the picture’s color where each lands, or the stamped picture itself.' },
    set: { shape: 'The mark.', count: 'How many.', size: 'Their size (a map on its ⚙: each mark sized by the map where it lands).', vary: 'How much sizes differ.', turn: 'How randomly each is rotated.', clump: 'Gathers them into clusters.', fade: 'How much their brightness varies.', variation: 'Another arrangement.',
      glyphs: 'Which symbols the Glyph shape throws.', layers: 'Where marks overlap: the brightest shows, or the last thrown, the largest or the smallest lies on top.', color: 'White marks, or each in the picture’s color where it lands (the In Color output).', per: 'Per area: Count is how thickly they lie, so a bigger page holds more. For the page: Count is how many there are on the whole page, however large it is drawn (stars in a sky, a few sparkles).', sheet: 'One picture, every mark the whole of it; or a sheet of 4, 8 or 16 different things in cells (Bloom draws one), each mark one cell at random, so a field is never clones.', big: 'Multiplies Size’s range, for marks that are whole things (a fallen flower, a bouquet’s heads).', ground: 'Solid: a picture mark is its whole square. Black is clear: a picture drawn on black (as Bloom draws) stamps only its own shape, covering what lies under it.' },
    tips: ['Shape: glyph, Glyphs: alchemy, Mark Colors: from the picture with a Spectrum in Picture: a rain of colored sigils.', 'On Top: largest, with Size Variety high: big marks cover the small, like leaves.'],
    see: ['mapping', 'masks'],
  },
  screen: {
    line: 'Prints a tone as halftone dots, the way newspapers and comics do.',
    about: 'A halftone screen turns gray into dots: one in every cell of a grid, larger where the tone is brighter. From a distance the eye blends them back into gray. With Shape Aware ticked on the page, the dots shrink away round the poem’s lines, leaving them on clean paper; filling the letters, the screen is finer.',
    ins: { tone: 'The gray map to print.' },
    outs: { dots: 'The dots.' },
    set: { scale: 'Cell size.', weight: 'How heavily the dots print.', angle: 'Turns the grid (print screens are usually angled).' },
  },
  streaks: {
    line: 'Rain: far sheets or near streaks, drawn over the input.',
    ins: { base: 'What the rain falls over.' }, outs: { field: 'The result.' },
    set: { kind: 'Streaks or sheets.', angle: 'Direction the rain comes from.', spread: 'Gusts: how much the direction varies.', length: 'Streak length.', count: 'How many.', light: 'How many are light against dark.', strength: 'How visible.' },
  },
  hatching: {
    line: 'Pencil hatching that gathers where the tone is dark.',
    about: 'Hatching lays patches of short pencil strokes, more and crossed where the tone is dark. With Shape Aware ticked on the page, strokes stop short of the poem’s lines and fade as they near them; filling the letters, the patches are smaller.',
    ins: { tone: 'Where it should be dark (Soft Forms).' }, outs: { ink: 'The hatching.' },
    set: { angle: 'Stroke direction.', density: 'How many strokes.', size: 'Size of each hatched patch.', cross: 'Adds strokes across the first.', crossAngle: 'The angle between them.', weight: 'Stroke weight.' },
  },
  contours: {
    line: 'Draws the contour lines of any gray map, as on a survey map.',
    about: 'Contour lines join points of equal height. Treat any gray map as heights and Contour Lines draws its levels; every Nth line is heavier, as on real maps.',
    ins: { height: 'The map to draw.' }, outs: { lines: 'The lines.' },
    set: { levels: 'How many lines from darkest to lightest.', weight: 'Line thickness.', index: 'Every this many lines is drawn heavier (0 = none).', strength: 'How strong the lines are.' },
  },
  pours: {
    line: 'Pools of poured liquid that spread and merge, as a map of how much liquid is where.',
    ins: { 'thrown from': 'The direction splatter flies (wire the Light Dial).' },
    outs: { amount: 'Liquid per point.' },
    set: { size: 'Pool size.', count: 'How many pools.', viscosity: 'How runny.', splatter: 'Wax-like at 0; flung paint or ink near 100.', variant: 'Another arrangement.' },
    see: ['part:meniscus'],
  },
  washes: {
    line: 'The shapes of two watercolor washes, each built from many soft layers.',
    about: 'Each wash is drawn forty times with small changes and layered, so its edges go soft and uneven (Tyler Hobbs’s technique). Feed each output into a Pigment.',
    outs: { first: 'The first wash.', second: 'The second wash.' },
    set: { amount: 'How much pigment.', size: 'Wash size.', wet: 'How far they spread.', variant: 'Another pair.' },
    see: ['part:pigment'],
  },
  flakes: {
    line: 'Flakes of metal leaf laid over the input in the leaf’s color.',
    ins: { base: 'What the flakes lie on.', 'leaf hue': 'The metal’s color.' },
    outs: { image: 'The result.', mask: 'Where flakes lie.' },
    set: { size: 'Flake size.', coverage: 'How much is covered.', shape: 'Polygon variety.', sheen: 'Tilt toward the light.', glitter: 'Speckled shine.' },
  },
  deal: {
    line: 'Cards and coins from one of eleven games, laid on a table.',
    ins: { table: 'The table (Table part).', 'fire hue': 'First suit color.', 'water hue': 'Second suit.', 'air hue': 'Third suit.', 'earth hue': 'Fourth suit.' },
    outs: { image: 'The table with cards.', mask: 'Where cards lie.', height: 'With Lit By on the Light Engine: how high everything stands (each card a thin step above what it lies on, coins domed with a raised rim and their mark struck in, the table\'s grain faintly). Wire it into a Light Engine\'s Height.', gloss: 'With Lit By on the Light Engine: what shines (the card stock\'s own gloss, gilt edges and metal bright, the table matte). Wire it into a Light Engine\'s Gloss Map.' },
    set: { game: 'Which game (seed: chosen by the seed).', stock: 'Card material.', gilt: 'Edge color.', suits: 'Number of suits.', coinage: 'Which coins.', count: 'Cards in play.', size: 'Card size.', scatter: 'How messy the layout is.', stakes: 'How much money is on the table.', clutter: 'Other objects on the table.', wear: 'Damage to the cards.', lighting: 'Its Own Painting draws each card and coin already lit, with its shadows and sheen; The Light Engine draws them flat and hands on Height and Gloss, so a Light Engine lights them from the dial (shadows, rims and shine that follow the light).' },
  },
  objects: {
    line: 'Objects left on a table (candles, cups, dice, keys, letters…), laid on the input.',
    ins: { ground: 'What they lie on.' }, outs: { image: 'The result.', mask: 'Where they lie.' },
    set: { kind: 'Which object; "seed" lets the seed choose and keeps them toward the edges.', count: 'How many.', size: 'Their size.' },
  },
  coins: {
    line: 'Coins, scattered and stacked, with a mask of where they lie.',
    outs: { image: 'The coins.', mask: 'Where they lie.' },
    set: { metal: 'Metal.', count: 'How many.', size: 'Size.', stacks: 'How many are stacked.' },
  },
  starfield: {
    line: 'Stars over the input (or on black), each colored by its temperature; the brightest get spikes.',
    ins: { over: 'What the stars shine over.', 'color a': 'Tints cooler stars.', 'color b': 'Tints warmer stars.' },
    outs: { image: 'The sky.' },
    set: { amount: 'How many stars.', atmosphere: 'Twinkle and fading toward the horizon.', variant: 'Another sky.' },
  },
  curtains: {
    line: 'An aurora: curtains of fine vertical rays rising from a folded hem, added as light.',
    ins: { over: 'What the aurora glows over.', 'field from': 'Leans the rays (wire the Light Dial).' },
    outs: { image: 'The result.' },
    set: { curtains: 'How many curtains.', rays: 'Ray density.', height: 'How tall.', red: 'Red high up (a rare red aurora at 100).', fringe: 'The pink hem.', glow: 'Brightness.', horizon: 'Horizon height.', variant: 'Another aurora.' },
  },
  flowlines: {
    line: 'Ink lines that follow a current, evenly spaced and never crossing.',
    about: 'Flow Lines draws streamlines through a flow field, spacing them evenly (Jobard and Lefer’s method). The flow follows the dial, or any gray map in Angle Map. With Shape Aware ticked on the page, the lines flow round the poem’s lines as water round stones and end at their margin; filling the letters, they run closer.',
    ins: { over: 'What the lines are drawn over.', 'angle map': 'A gray map that sets the flow direction at each point.', ink: 'First ink.', 'second ink': 'Second ink.', 'flow from': 'Flow direction (wire the Light Dial).' },
    outs: { image: 'The drawing.' },
    set: { amount: 'How close the lines run.', size: 'Stroke width and swirl size.', turbulence: 'Bends the flow into eddies.', variant: 'Another arrangement.' },
  },
  particles: {
    line: 'Snowflakes, falling sparks or glittering motes, drawn over the input.',
    ins: { over: 'What they fall over.', 'color a': 'First color.', 'color b': 'Second color.', 'wind from': 'Wind direction (wire the Light Dial).' },
    outs: { image: 'The result.' },
    set: { kind: 'Flakes, sparks or motes.', amount: 'How many.', size: 'Their size.', form: 'Wind (flakes), hue drift (sparks) or chaos (motes).', scatter: 'Another arrangement: give each copy of this part its own.' },
  },
  motes: {
    line: 'Specks of dust that show only where a light beam catches them.',
    ins: { picture: 'The picture.', beam: 'The beam (from Light Shaft).' }, outs: { image: 'The result.' },
    set: { dust: 'How much dust.' },
  },
  ridges: {
    line: 'Painted mountains and hills, band behind band, over a sky.',
    ins: { sky: 'The sky (Painted Sky).' }, outs: { image: 'The landscape.' },
    set: { country: 'The kind of land: desert, grass, jungle, plains, mountains, mesas, forest, tundra, a mountain lake, a coast, fields, a volcano, or a river winding down a valley toward you. Where there is water, the seed chooses its mood: still as a mirror, ruffled, or choppy with white on its crests.', time: 'Time of day.', bands: 'How many ridges.', distance: 'How far away.', tilt: 'Tilts the view.', colour: 'How colorful (0 = gray).' },
  },
  ringsky: {
    line: 'A ringworld seen from out in space, painted in flat blocks: a band round its star, its land on the inside facing the star, a rim wall at each edge, its hull across the near side.',
    about: 'Ring in the Sky paints a ringworld as a simple, cosmic picture rather than a scene you stand in. The ring is a solid band round its star, as wide as Ring Width, seen in a gentle perspective, so its near side is nearer and larger than its far. Its land is on the inside, facing the star: you see it across the far side, cut into short blocks three across, each land, sea or desert by the seed with blocks of white cloud, and striped with the nights the shadow squares cast (with a few warm city lights in them). A rim wall stands in from each edge to hold the air: the upper wall’s top catches the light along its edge, the lower wall’s face shows under the far land. Across the near side you see the band’s hull, its panels shaded by the Light Dial. View raises your eye above the ring’s plane: low, the band crosses in front of the star; high, you look down into it. The air the ring holds glows faintly about its far side, and the star sits at the middle with its rays and the shadow squares circling close. Behind it all, washes of nebula and the air of the Sky Hue rising from below. It draws over whatever comes into Over (Starfield gives the stars).',
    ins: { over: 'What the ring hangs in: wire a Starfield.', 'light from': 'Shades the hull’s panels and the walls (wire the Light Dial).', 'land hue': 'The ring’s land.', 'sky hue': 'The air rising from below, the nebula, the haze on the far arc.' },
    outs: { picture: 'The sky with its ring.', ring: 'Where the ring is (1), for laying anything on it alone.' },
    set: { width: 'How wide the band is, from wall to wall.', tilt: 'How high your eye is above the ring’s plane: edge-on at the low end, looking down into it at the top (wire the Camera Dial’s View).', turn: 'Spins the ring on the page (wire the Camera Dial’s Turn).', size: 'How big the ring is (wire the Camera Dial’s Zoom).', centre: 'How high on the page the star sits.', haze: 'The air: rising from below, glowing about the ring, hazing its far arc.', nebula: 'How much nebula washes the sky.', variant: 'Another ring: other land, seas, clouds and nights.' },
    tips: ['Wire Land of Shapes after it for a land beneath the ring.', 'With View low, the near side’s hull crosses in front of the star like a wall.'],
    see: ['part:starfield', 'part:shapeland', 'part:camdial'],
  },
  shapeland: {
    line: 'Land made of flat shapes: faceted ridges band behind band, the far ones hazy, with builders’ spires, gates, standing rings and crystals on them and trees on the near hills.',
    about: 'Land of Shapes paints a landscape the way a painter blocks one in before the brush goes over it: a few great mountains far off (each a peak with its shoulders, snow on the tall ones), mesas or rolling hills nearer, every face lit or shaded by which way it faces the light, and the air of the Haze Hue laid over the far ones. On the middle ridges the builders have left their shapes, and trees in fir, round and poplar forms stand on the near hills, with a tree or two framing one side and tufts of grass at the bottom.',
    ins: { over: 'What lies behind the land: the sky.', 'light from': 'Which way the light comes (wire the Light Dial).', 'land hue': 'The land’s color.', 'haze hue': 'The air’s color over the far ridges.' },
    outs: { picture: 'The sky with the land over it.', land: 'Where the land is (1).', distance: 'How far off each ridge is: 1 the far ones, 0 the nearest.' },
    set: { height: 'How tall the land rises: mountains and hills.', layers: 'How many ridges, band behind band.', structures: 'How many of the builders’ shapes stand on the ridges.', foliage: 'How many trees, and the grass.', haze: 'How much air lies over the far ridges.', horizon: 'How far down the page the land begins.', variant: 'Another land.' },
    tips: ['Under Ring in the Sky it makes a ringworld seen from a planet’s hills.', 'Its Distance into a Blur’s amount softens the far ridges more than the near.'],
    see: ['part:ringsky', 'part:ridges', 'part:oilpaint'],
  },

  ringarch: retiredRingPart(['picture', 'ring'], ['saturn'],
    'Retired: an old graph’s Arch, drawn as Ring in the Sky.', 'The Arch painted the sky over the Ringworld’s floor. The Ringworld lives in its own game now, so where a graph still holds this part it paints the ring as it is seen from space, as Ring in the Sky does, with the graph’s own Band Width, Air, sun, Land Hue and Sky Hue.'),
  ringland: retiredRingPart(['picture', 'land', 'distance'], ['fauna', 'detail', 'clutter'],
    'Retired: an old graph’s Land on the Ring, which hands on the picture it is given.', 'Land on the Ring painted the Ringworld’s floor over The Arch. The Ringworld lives in its own game now, so where a graph still holds this part its picture passes through unchanged. Land of Shapes makes a painted land to put in its place.'),
  groundview: {
    line: 'Where on the page’s plane each pixel looks, through the ground camera that Wood and Discharge share: across, down, and how much a pixel spans there.',
    about: 'Wood and Discharge draw the plank and the figure through a camera of their own (Turn, View, Camera Zoom). This part hands that same view on as maps, so any other part can be laid on the same plank: feed Across and Down to a Noise at Coordinates (with Detail into its Detail) for slate or brushed metal, or to a Lookup for a picture, and it turns, tips and zooms with the rest.',
    outs: { across: 'How far across the plank each pixel looks (in page units: the page’s short side is 1).', down: 'How far down it.', detail: 'How much of the plank one pixel spans there.' },
    set: { turn: 'The camera turns about the page’s middle.', view: 'The camera tips to look across the plane: 0 looks straight down.', lens: 'The camera’s zoom, about the page’s middle.' },
    see: ['part:mapnoise', 'part:wood', 'part:camdial'],
  },
  mapnoise: {
    line: 'Noise read wherever two maps say: laid on a ring, a polar wrap or a perspective, never repeating, never finer than a pixel where it lands.',
    about: 'Most noise is laid flat on the page. This one reads its position from two gray maps, Across and Down, so it follows whatever coordinates they hold: a ringworld’s floor, a tilted plane, a twist. Its octaves are added from large to small, and a third map, Detail (how much ground one pixel spans there), ends them where a pixel could no longer show them: far ground comes out smooth, near ground sharp, with no shimmer. Slope is how steep the land would be if its heights were Steepness times its Size tall, read on the ground itself rather than on the page: the steep places of a mountain stay steep however far off they are.',
    ins: { across: 'The first coordinate.', down: 'The second.', detail: 'How much of the coordinates one pixel spans. Unwired: every octave, everywhere.' },
    outs: { noise: 'The noise, 0 to 1.', slope: 'How steep the land is where each pixel looks: 0 flat, toward 1 a cliff.' },
    set: { size: 'How big the largest features are, in the coordinates’ own units (100: one unit).', octaves: 'How many layers of finer detail, at most.', rough: 'How strong the finer layers are: smooth at 0, craggy at 100.', ridges: 'Turns the noise into sharp ridges and valleys, as mountain ranges.', warp: 'Twists the noise by itself, so its shapes meander.', variation: 'Another noise, with the same settings.', steep: 'How tall the heights are against their Size, for Slope.' },
    tips: ['Two of them, one coarse and one fine, mixed by a third: land, and where it is wet or dry.'],
    see: ['part:noise', 'part:lookup'],
  },
  raindrops: {
    line: 'Rain falling on still water: every drop a ring wave spreading from where it struck, the newest still splashing, seen from above or across the water.',
    about: 'Each drop that has fallen in the last moment is a ring wave: a short packet of ripples whose radius is how long ago it fell, weakening as it widens because the same energy is shared round a growing circle. Drops are scattered over the water itself, so with View raised (looking across the water) the rings become ellipses, smaller and closer together toward the horizon, and where a ring would be finer than a pixel the water calms to flat. The newest drops still show their splash: a small crater, a crown thrown up round it, and a few droplets.',
    outs: { ripples: 'The water’s heights: wire it into a Light Engine’s height to catch the light on the rings.', splashes: 'Where the newest drops are splashing (white), for a Glow.', distance: 'How far off each point of the water lies: 0 near, 1 at the horizon (0 everywhere seen from overhead). Good for a reflection that brightens toward the horizon.' },
    set: { size: 'How long the ripples are, and so how big the rings grow.', rain: 'How hard it rains: how many drops.', spread: 'Low: mostly fresh, small, tight rings. High: older rings, wider and overlapping.', splash: 'How many of the drops are still splashing, and how bright.', view: 'Overhead at 0; raised, you look across the water toward the horizon.', variation: 'Another fall of rain, with the same settings.' },
    tips: ['Wire Ripples into a Displace with a picture to see it through rippling water.', 'Distance into a Tint (the water near, the sky far) gives the water its reflection.'],
    see: ['part:material', 'part:glow', 'part:perspective'],
  },
  glow: {
    line: 'Light given off where a gray map is bright: a colored halo, a wide aura and hot cores, laid over a picture in one step.',
    about: 'A bloom, the way game engines and photo editors make one: the bright places are blurred into a halo, blurred again much wider into a faint aura, and the light is screened over the picture, so it can only ever brighten. It does in one part what would otherwise take a chain of Blurs and Blends, and it holds far less in memory while it works.',
    ins: { picture: 'What the light falls on (empty: black, so the Glow alone).', glows: 'Where light comes from: bright places shine.', color: 'The light’s color (empty: the Color setting).' },
    outs: { picture: 'The picture with the light laid over it.' },
    set: { radius: 'How far the halo spreads, in the same units as Blur’s Radius.', aura: 'How far the faint outer aura reaches (0: none).', strength: 'How bright the halo is (a map on its ⚙: brighter in some places than others).', auraK: 'How bright the aura is.', core: 'How much the bright places themselves burn, white-hot at their centers.', hex: 'The light’s color, as a hex code, when nothing is wired into Color.' },
    tips: ['Wire a Threshold of a picture into Glows to make only its brightest parts shine, as a camera’s bloom does.', 'For neon, wire the same lines into both Picture (through a darker Blend) and Glows.'],
    see: ['part:blur', 'part:blend', 'blendmodes'],
  },
  oilpaint: {
    line: 'Repaints a picture in oil brushstrokes that follow its shapes, and gives the paint’s heights.',
    ins: { picture: 'The picture to repaint.' },
    outs: { painting: 'The painting.', heights: 'Paint thickness, for the Light Engine.' },
    set: { amount: 'How much is repainted.', size: 'Brush size.', length: 'Stroke length.', detail: 'Smaller strokes where there is detail; then a last pass with a fine brush wherever the painting still differs from the picture, so small things (a distant tree, a window) keep their shape.', vary: 'Color variation between strokes.', brush: 'Which brush lays the paint, in four bands: Round (soft-ended strokes, as before), Flat (an even ribbon with square ends, two tones across it and its bristles’ streaks), Palette Knife (a short straight plane of paint smeared from one color into the next, a lip of paint where the knife lifted), Dry (broken threads of little paint, the ground showing between).' },
    tips: ['The Palette Knife over flat shapes (Land of Shapes) keeps their facets as planes of paint.', 'Dry brush over a dark picture lets the dark show through, like scumbling.'],
  },
  strokes: {
    line: 'A few fast, loaded swipes of paint with bristle marks and flung droplets.',
    outs: { painting: 'The paint.', heights: 'Its thickness.' },
    set: { width: 'Stroke width.', count: 'How many strokes.', wet: 'Mixing, bleeding and drips.' },
  },
  tendrils: {
    line: 'A branching network that grows through the paths you give it, like veins or roots.',
    about: 'Tendrils uses space colonization (the algorithm used to model leaf veins and tree crowns): growth tips reach toward open space and branch where they must, thickest where they carry most.',
    ins: { ways: 'Where it may grow: light areas are open.', 'grow from': 'The side it grows in from (wire the Light Dial).' },
    outs: { wires: 'The network.', glow: 'A soft glow around it.' },
    set: { amount: 'How far it reaches.', branching: 'How often it branches.', roots: 'How many starting points.', inner: 'Starts inside the page rather than at the edge.', slide: 'Moves the start along the edge.', zoom: 'Scale.', width: 'Line width.', keep: 'How strictly it follows the Ways.', variant: 'Another network.' },
  },
  sigilmarks: {
    line: "Sigils inscribed with a broad nib, cut into the ground or raised from it, and lit by the dial: Sigil Scatter’s marks.",
    about: "A broad nib makes a stroke thick where it crosses the nib’s angle and thin where it runs along it: the thick-and-thin that makes writing look written. This part inscribes sigils that way, ink pooling where a stroke ends and bleeding a little into the page. The dark ones are cut into the ground like a chisel’s V-groove, the light ones stand raised, and the light engine lights that relief by the dial.",
    ins: {"light from": "The light’s direction (wire the Light Dial)."},
    outs: {"sigils": "The sigils on a mid-gray ground, cut and raised, lit."},
    set: {"zoom": "The size of the sigils.", "amount": "How many are inscribed.", "form": "The hand: steady at 0, trembling above, the nib skipping into scratches and spatter near 100.", "variant": "Other sigils, in other places."},
    tips: ["Turn the dial low for long shadows in the cuts."],
    see: ["part:scatter", "part:knotwork", "heights"],
  },
  blot: {
    line: "A Rorschach blot: ink dropped on one half of a folded sheet and pressed, mirrored, bleeding as it dries.",
    about: "Ink is dropped on one half of a sheet, the sheet is folded and pressed, and the blot opens mirrored. Wetness lets it bleed: pooled rims, pale mottled middles, wicking into the fibres, drips and splatter. Color lets a second ink join the first, then whole pastel figures; the seed decides within that.",
    ins: {"ink": "The ink’s color (empty: the surface’s Ink Hue).", "accent": "The second ink’s color (empty: the surface’s Accent Hue)."},
    outs: {"blot": "The blot, in its own colors, on white paper."},
    set: {"zoom": "The size of the blot.", "amount": "How far the ink spreads.", "form": "Wetness: crisp and solid at 0; pooled, mottled, wicking and dripping toward 100.", "color": "Black ink alone at 0, red joining it, whole pastel figures at 100.", "variant": "Another blot."},
    tips: ["Press ⟳ Seed until you see something."],
    see: ["part:mirror", "part:pigment", "part:wash"],
  },
  facets: {
    line: "A field of cut facets, each tilted its own way, so the light catches some and leaves others dark: Facet Field.",
    about: "The plane is divided into cells (a Voronoi diagram), and each cell is a flat facet tilted its own way, like a cut stone or crumpled foil. The light engine lights them from the dial, so some flash and some fall into shade, and the seams between them can glow. With Shape Aware ticked on the page, the facets near the poem are ground flat, whole, so the words sit on a polished plate; filling the letters, the facets are smaller.",
    ins: {"light from": "The light’s direction (wire the Light Dial).", "light hue": "The light’s color (empty: the surface’s Light Hue).", "material hue": "The stone’s own color (empty: the surface’s Material Hue)."},
    outs: {"facets": "The lit facets."},
    set: {"zoom": "The size of a facet.", "amount": "Irregularity: even cells at 0, broken apart as it rises.", "variant": "Other facets."},
    tips: ["Lower the light toward the horizon: more facets fall into shade."],
    see: ["part:cells", "part:material", "heights"],
  },
  blackhole: {
    line: "A black hole ray-traced against a starry sky: its light bent into rings, a disc of hot matter wrapped round it.",
    about: "Every pixel follows a ray of light back past the hole, bent by its gravity: the stars behind are lensed into arcs and rings, and the disc of hot matter round the hole is seen over it and, bent round, under it too. The camera dial is where you look from: its Turn turns the disc, its View tips it toward edge-on, its zoom brings it closer.",
    ins: {"view from": "Where you look from, as a light dial's direction (from older graphs; unwired, Turn and View say it).", "place at": "Which way from the page's middle the hole stands (wire the Light Dial's Direction). Unwired: the page's dial.", "place out": "How far out from the page's middle it stands, at the page's edge at 1 (wire the Light Dial's Height). Unwired: the page's dial."},
    outs: {"sky": "The hole, its disc and the lensed sky."},
    set: {"zoom": "Chaos: how stirred the disc is.", "amount": "How full of particles the disc is.", "form": "Jets: beams fired from the poles, none at 0.", "variant": "Another sky, another disc.",
      "turn": "Turns the disc in the sky (wire the Camera Dial's Turn).", "view": "How edge-on you see it: face-on at 0, edge-on at 100 (wire the Camera Dial's View).", "lens": "Camera Zoom: how close (wire the Camera Dial's Zoom)."},
    tips: ["Draw the camera dial slowly from its rim to its middle and watch the disc open."],
    see: ["part:starfield", "part:polar"],
  },
  moon: {
    line: "A moon whose seas and craters are fractal noise, in the seed’s phase, under a night sky of faint stars and cloud.",
    about: "The moon’s face is fractal noise: broad dark seas, then finer and finer craters as Fractal Depth rises. Its phase comes from the seed (the same as §MoonPhase!seed), and it hangs in a night sky of faint stars, with cloud drifting across.",
    outs: {"moon": "The moon and its sky."},
    set: {"zoom": "The size of the moon.", "amount": "Fractal Depth: how fine its detail goes.", "form": "How much cloud drifts across.", "night": "How dark the sky around it is.", "variant": "Another moon, another phase."},
    tips: ["Clouds at 0 and Night Sky at 100 for a clear night."],
    see: ["part:starfield", "seeds"],
  },

  coldpress: {
    line: "Watercolor paper’s tooth: rounded hills and hollows pressed in by felt, with fine fibers, lit by the dial.",
    about: "Watercolor paper is pressed between felts, and the felt leaves its texture behind: soft rounded hills and hollows over a gentle larger swell. These are heights, so a low light fills the hollows with shadow. The paper’s fibers are far too fine to cast shadows but still catch the light, so they are a detail normal map: they shade without shadowing. Press runs from hot press (smooth and fine) through cold press to rough (big, deep tooth).",
    ins: {"light from": "The light’s direction (wire the Light Dial)."},
    outs: {"paper": "The lit paper, gray where it faces the light squarely (so it blends like any gray-ground surface)."},
    set: {"zoom": "Tooth Scale: how large the hills of the felt are.", "amount": "Tooth Depth: how deep they are, and so how dark the shadows in the hollows.", "form": "Press: hot press at 0, cold press in the middle, rough at 100.", "variant": "Other felt, other fibers."},
    tips: ["Lower the light toward the horizon (pull the dial out): the tooth stands up in long shadows."],
    see: ["heights", "part:light", "part:canvasweave"],
  },
  cupring: {
    line: "Where a cup stood on paper: dried coffee rings, dark at their rims, with drips and a second, offset ring.",
    about: "Dried coffee is flat, so the color does the work. As a drop dries its coffee is carried to the edge (the coffee-ring effect), so each ring is a band that darkens to a crisp outer line, with a faint tide line where the liquid last paused. Coffee pools on the downhill side, so a ring is heavy on one side and thins to broken arcs on the other; the paper drinks it, mottling the band and feathering its edge. A mug is often set down twice, and drips leave small rings of their own. The light gives only a faint sheen where the film is thick.",
    ins: {"light from": "The light’s direction, for the sheen (wire the Light Dial).", "stain hue": "The coffee’s color (empty: a coffee brown)."},
    outs: {"rings": "The stains on gray paper."},
    set: {"zoom": "Ring Size: how large a mug left them.", "amount": "Ring Count: how many times a cup was set down.", "form": "Spill: drips, and the pale wash inside each ring.", "variant": "Other rings in other places."},
    tips: ["Set it over Old Paper with Multiply for a letter that has been lived with."],
    see: ["part:oldpaper", "blendmodes", "part:wash"],
  },
  oldpaper: {
    line: "A sheet of old paper: its folds and creases lit by the dial, yellowed, foxed and mildewed with age.",
    about: "What time and handling do to a sheet. Folds are a few long creases from how it was folded to be carried (in half, in a letter’s thirds, a corner turned down: the seed decides), and at the top of their range they tear in from the edge. Age yellows it from the edges, gathers foxing spots in clusters at the margins, blooms mildew in fuzzy colonies, and at the very end scorches an edge and burns a hole or two. Crinkle is the small unevenness of paper once damp and the creases of a pocket. Folds and crinkle are heights, lit by the dial.",
    ins: {"light from": "The light’s direction (wire the Light Dial).", "age hue": "The yellowing and the foxing (empty: a tea brown).", "mold hue": "The mildew (empty: a gray green)."},
    outs: {"paper": "The sheet, gray where it is clean and flat."},
    set: {"zoom": "Scale: the size of everything on the sheet.", "amount": "Folds: how many, and how deep; they tear near the top.", "form": "Age: a clean sheet at 0, yellowed, foxed and mildewed, scorched at 100.", "crinkle": "Crinkle: small creases and soft buckles.", "variant": "Another sheet, folded another way."},
    tips: ["The Glow Hue makes the spots fluoresce, as foxing does under ultraviolet light."],
    see: ["heights", "part:cupring", "part:ash"],
  },
  ash: {
    line: "The ash a burnt letter leaves: curled flakes charred black and burnt pale at their rims, some still glowing.",
    about: "Flakes of a burnt page as they lie: many small and a few large, each charred black at its heart and burnt through to pale ash at its rim, crazed into a fine grid of cracks (the fibers and ruled lines of the page it was), the palest eaten into lace. Each flake lifts at its ends like a drying leaf, so the dial lights one side, shades the other and throws a soft shadow. Fine soot dusts the ground, soft piles of powder gather where it fell thickest, and some flakes are still alight along their edge.",
    ins: {"light from": "The light’s direction (wire the Light Dial).", "ash hue": "The pale ash (empty: a warm gray).", "ember hue": "The burning edges (empty: an orange flame)."},
    outs: {"ash": "The ash on gray."},
    set: {"zoom": "Flake Size.", "amount": "Ashfall: how much fell.", "form": "Char: pale ash at 0, black char at 100.", "embers": "How many flakes still burn along their edge.", "variant": "Other flakes, fallen elsewhere."},
    tips: ["Char low and Embers high: a page still burning out."],
    see: ["part:burn", "part:oldpaper", "heights"],
  },
  hoarfrost: {
    line: "Frost ferns grown across a pane from its frame inward, branching at sixty degrees, lit by the dial.",
    about: "Frost grows toward the room it has, the way veins and trees do (space colonization, after Runions and his colleagues). Seeds sit along the frame and a few specks in the open; each crystal keeps its own six-fold axes, so its branches turn by sixty degrees; trunks thicken with what they carry, and twigs feather into needles. A matte rime gathers toward the edges. The ice glints where the dial’s light catches it.",
    ins: {"light from": "The light’s direction (wire the Light Dial).", "frost hue": "The ice’s color (empty: a cold white)."},
    outs: {"frost": "The frost on gray glass."},
    set: {"zoom": "Crystal Size: how large the ferns grow.", "amount": "Frost: how much of the pane it covers.", "form": "Feathering: bare branches at 0, every twig feathered with needles at 100.", "rime": "Rime: the frosted haze toward the frame.", "variant": "Other seeds, other ferns."},
    tips: ["Compare Tendrils, which grows the same way through any paths you give it."],
    see: ["part:tendrils", "part:glassrain", "seeds"],
  },
  glassrain: {
    line: "Rain on a window: drops that sit, slide, merge and leave trails, as lit domes over the page’s own colors.",
    about: "Rain on a pane, worked the way rain works it (after Lucas Bebber’s RainEffect): drops sit where they land until they are heavy enough to slide; a sliding drop wanders, sweeps up the droplets in its way, merges with any drop it meets, sheds a beaded trail behind it and wipes the fog clean along its path. The drops are then drawn as metaballs, so neighbors run together into lumps, and as heights, so each is a small dome the dial lights: shaded away from the light, a highlight where it catches, dark at its steep rim. Through them you see the page behind the glass. The rain is simulated on the saved image’s own grid, so the preview’s drops are the export’s drops.",
    ins: {"light from": "The light’s direction (wire the Light Dial)."},
    outs: {"glass": "The wet pane, gray where it is dry."},
    set: {"zoom": "Drop Size.", "amount": "Rain: how many drops fall.", "form": "Condensation: the fog and the fine droplets between the drops.", "variant": "Another shower."},
    tips: ["Raise Condensation for a fogged pane, wiped clear only where drops have run."],
    see: ["part:backdrop", "heights", "resolution"],
  },
  water: {
    line: "Looking down into a pool: waves on the surface, caustics on the floor, fish and leaves below, the sky mirrored when tilted.",
    about: "A pool seen from above, by the seed: a koi pond (koi pale and dark at different depths, lily pads on the surface), a pebbled stream (stones, darting minnows, weed) or a wishing well (coins, a lone fish, a fallen leaf). The waves refract everything below, more the deeper it lies, and focus the light into caustics that play over the floor and the fishes’ backs; fish and leaves cast soft shadows on the floor, offset with the dial. Tilt the camera and the far water mirrors the sky and recedes into haze.",
    ins: {"light from": "The light’s direction (wire the Light Dial)."},
    outs: {"pool": "The pool."},
    set: {"zoom": "Wave Scale.", "amount": "Turbulence: still water low, choppy high.", "form": "Depth: how deep the floor lies, and so how far it is bent and softened.", "haze": "Haze over the far water when tilted.", "murk": "Murk: clear water at 0, cloudy toward 100.", "tilt": "View: the camera straight down at 0, tipped toward the horizon as it rises (wire the Camera Dial's View).", "turn": "The camera's turn about the view's middle (wire the Camera Dial's Turn); the light stays where the light dial points.", "lens": "The camera's zoom (wire the Camera Dial's Zoom): out to 60%, in to 400%.", "variant": "Another pool (the seed picks which kind)."},
    tips: ["Press ⟳ Seed to find the koi pond, the stream or the well."],
    see: ["seeds", "part:displace"],
  },
  dunes: {
    line: "Wind-built dunes and the ripples on them, lit low by the dial, seen from above or toward the horizon.",
    about: "A field of wind-blown sand, after the way deserts are simulated (Beneš and Roa: sand hops downwind, slides down faces steeper than its angle of rest, and lies still in the wind’s shadow). The seed picks the dunes: ridges across the wind, ridges broken into crescents, or long sharp dunes running with it. Each has a long gentle windward slope and a steep slip face. Ripples cover the slopes where the wind works, gone from the slip faces, and heavier dark grains settle in their troughs. The dial is the sun.",
    ins: {"light from": "The sun’s direction (wire the Light Dial).", "sand hue": "The sand (empty: a warm tan).", "sun hue": "The sunlight on it (empty: a pale warm white)."},
    outs: {"sand": "The lit dunes."},
    set: {"zoom": "Ripple Size.", "amount": "Wind: softer, wandering ripples low; sharper, straighter ones high.", "form": "Dune Height: flat ripples at 0, tall dunes at 100.", "tilt": "View: the camera straight down at 0, the far dunes fading into haze as it tips up (wire the Camera Dial's View).", "turn": "The camera's turn about the view's middle (wire the Camera Dial's Turn); the light stays where the light dial points.", "lens": "The camera's zoom (wire the Camera Dial's Zoom): out to 60%, in to 400%.", "variant": "Another desert."},
    tips: ["Lower the sun (pull the dial out past the rim) for long evening shadows.", "Turn the camera dial round: the dunes turn under a sun that stays put, so their slip faces fall into shadow or catch the light."],
    see: ["heights", "part:terrain", "part:camdial"],
  },
  moss: {
    line: "Rough stone with moss in its crevices and on its flat tops, lit by the dial.",
    about: "Stone, and moss where moss grows: it gathers where the stone dips below its surroundings and where it is flat, as soft raised clumps with a fibrous, matte surface. The stone takes the light and casts shadow; each has its own gloss, so damp stone shines while moss stays soft. Dampness darkens and glosses the stone and deepens the moss.",
    ins: {"light from": "The light’s direction (wire the Light Dial).", "stone hue": "The stone (empty: a warm gray).", "moss hue": "The moss (empty: a moss green)."},
    outs: {"stone": "The lit stone and moss."},
    set: {"zoom": "Stone Scale.", "amount": "Moss: bare stone at 0, mostly moss at 100.", "form": "Dampness: dry at 0, wet and dark at 100.", "tilt": "View: the camera straight down at 0, tipped toward the horizon as it rises (wire the Camera Dial's View).", "turn": "The camera's turn about the view's middle (wire the Camera Dial's Turn); the light stays where the light dial points.", "lens": "The camera's zoom (wire the Camera Dial's Zoom): out to 60%, in to 400%.", "variant": "Other stone."},
    tips: ["The Glow Hue makes the moss glow at its tips, like something bioluminescent."],
    see: ["heights", "part:material"],
  },
  kintsugi: {
    line: "A glazed pot broken and mended with gold: the seams raised and bright, the glaze glossy.",
    about: "Kintsugi mends broken ceramic with lacquer and gold, so the breaks become the beauty. The cracks follow some edges of a warped cell network (not every edge breaks), jagged as broken ceramic is, and each is filled with a raised seam of gold. You see the outside of a curved vessel, a cylinder or the shoulder of a bowl (the seed decides), so the wall turns away toward the sides and catches one long highlight. The glaze takes a glossy shine and the gold a bright metallic one.",
    ins: {"light from": "The light’s direction (wire the Light Dial).", "glaze hue": "The glaze (empty: a pale cream).", "gold hue": "The seams (empty: gold)."},
    outs: {"vessel": "The mended vessel."},
    set: {"zoom": "Seam Width.", "amount": "Fractures: how broken it was.", "form": "Gloss: a matte glaze at 0, a wet shine at 100.", "variant": "Another break, another vessel."},
    tips: ["The Glow Hue lights the gold from within, spilling a little onto the glaze."],
    see: ["part:cracks", "part:glaze", "part:cells"],
  },
  spangle: {
    line: "Metal that crystallized as it cooled: grains each tilted its own way, with branching dendrites, flashing as the light turns.",
    about: "The spangle on galvanized zinc, the stepped hollows of bismuth. Each grain is one crystal whose face is tilted its own way (a normal map), so as the dial turns the grains flash and darken one by one, which is what makes spangle look like spangle. Feathered dendrites grow from each grain’s center. Terraces step each crystal down into a square hollow and color the steps as bismuth’s oxide does, a thin film running gold, magenta, blue and green with its thickness. Brushing lays fine lines across the light, like brushed steel. Tiny flecks inside glint when the light finds them.",
    ins: {"light from": "The light’s direction (wire the Light Dial).", "metal hue": "The metal (empty: a cool steel)."},
    outs: {"metal": "The lit metal."},
    set: {"zoom": "Crystal Size: how large a grain is.", "amount": "Dendrites: how feathered the grains are.", "form": "Terraces: flat grains at 0, stepped bismuth with its oxide colors at 100.", "irregular": "Irregularity: orderly grains like snowflakes at 0, uneven sizes and bent, missing arms toward 100.", "brushing": "Brushing: fine lines brushed across the metal.", "variant": "Other grains."},
    tips: ["Turn the dial slowly and watch the grains flash one by one."],
    see: ["part:cells", "part:material", "part:crystal"],
  },
  drape: {
    line: "A sheet of cloth simulated as it hangs or falls and settles, handed on as maps: its height, its facing, where each point came from on the flat sheet, and where it is gathered.",
    about: "Real cloth barely stretches but bends easily, so whatever squeezes it (gathering on a rod, sagging between two nails, falling onto something) folds it out of its plane. Drape simulates exactly that: a grid of points joined by springs that hold their length (position-based dynamics, the method games use for capes and flags), pinned as the Hang says and pulled by gravity until it settles. It is done once, the same way on every device, and kept, so changing a light or a hue never runs it again. Then the settled sheet is seen from in front (hanging) or from above (lying) and handed on as maps rather than a picture, as a game engine's material is: the Height of every fold (for shadows), the Normals (which way each point faces, for a Light Engine's Normal Map), U and V (where each point of the picture lay on the flat sheet, so a Weave Maps part can lay its threads along the folds), how much the cloth is Gathered, where the Cloth is (white) and where its Back shows. Stiff fabrics fold broadly, light ones finely: a fold's width goes with the fourth root of the cloth's stiffness, so the Fabric choices differ about tenfold from one to the next.",
    ins: {},
    outs: {"height": "The folds' heights, true to their shape, for a Light Engine's shadows (best at Relief 100).", "normals": "Which way each point faces, as a normal map.", "u": "Across the flat sheet, 0 at its left edge to 1 at its right: wire it into Weave Maps.", "v": "Down the flat sheet, in the same units as U.", "gather": "Where the cloth is squeezed together (white): the inside of folds.", "cloth": "Where the cloth is (white) and where whatever is behind it shows (black): a mask for a Blend.", "back": "Where the cloth's back faces you (white)."},
    set: {"hang": "Hang: from a rod in gathers, from two corners (a swag between them), from one corner, twisted (its top held and its hem turned), and, seen from above, over a hidden form, crumpled, or laid flat.", "fabric": "Fabric: how freely it bends. Silk and satin make many small folds; muslin and linen fewer; denim, canvas, tweed and burlap a few broad ones; velvet heavy and deep.", "folds": "Folds: how much it is gathered or squeezed (a rod's gathers, the sag between corners, how crumpled).", "detail": "Detail: how many points the simulation uses across the sheet (more is finer folds, and slower).", "wrinkles": "Wrinkles: fine creases drawn where the cloth is gathered more than its folds take up, too fine for the simulation's points.", "variation": "Another sheet with the same settings."},
    tips: ["Wire U and V into a Weave Maps, its Tone into a Gradient Map: the threads follow every fold.", "Hang on Over a Hidden Form with Fabric on Silk: a sheet thrown over something round."],
    see: ["part:weavemaps", "part:detailnormals", "part:material"],
  },
  weavemaps: {
    line: "Threads over and under, as a loom's draft lays them, handed on as maps: their height, gloss, which thread shows, and the gaps between them.",
    about: "A woven cloth is two sets of threads at right angles: the warp, held on the loom, and the weft, passed over and under it. Which one lies on top at each crossing is the weave's draft: plain (over one, under one), twill (over three, under one, each row shifted, so a diagonal runs across it, as denim's), satin (long floats over four, so it is smooth and shines), basket (threads in pairs) and herringbone (a twill whose diagonal turns back every few threads). Weave Maps lays the threads at every point of U and V (where the point lies on the cloth: from a Drape, or the page itself when nothing is wired) and hands on maps for a Light Engine: the threads' Height (each rounded across and arching over its crossing), their Gloss by the Fabric, the Tone (warp darker or lighter than weft, every thread spun a little different: a Gradient Map colours it) and the Gaps between them (for Translucency). Where a fold's steep wall turns the threads finer than the pixels can show, they fade to their average instead of shimmering.",
    ins: {"u": "Where each point lies across the cloth (from a Drape). Empty: the page itself.", "v": "Where each point lies down the cloth."},
    outs: {"height": "The threads' relief: for Detail Normals or a Light Engine's Height.", "gloss": "How much each thread shines (satin and silk much, burlap hardly).", "tone": "Which thread shows: weft dark, warp light, each its own shade.", "gaps": "The gaps between threads (white): light comes through them."},
    set: {"fabric": "Fabric: its threads' count, slub, gaps, gloss and fuzz, and its usual weave.", "draft": "Weave: the fabric's own, or plain, twill, satin, basket or herringbone.", "size": "Thread Size: how big each thread is (bigger is coarser: fewer across the cloth).", "slub": "Slub: how lumpy the yarn is, thick and thin along its length (linen and burlap are lumpy).", "variation": "Other threads with the same settings."},
    tips: ["With nothing in U and V it is a flat cloth: a ground for a page.", "Weave on Herringbone, Thread Size high: a tweed you can see."],
    see: ["part:drape", "part:detailnormals"],
  },
  detailnormals: {
    line: "A normal map with a fine height laid over it: a weave over a fold, grain over a carved form.",
    about: "A normal map says which way each point faces; a height map holds fine relief. Detail Normals bends each point's facing by the slope of the detail at that point, so a Light Engine lights both: the big shape from the normal map and the small relief on it. Games do the same when they blend a detail normal map over a model's own.",
    ins: {"normal map": "The big shape's facing (from a Drape or a Crystal Druse). Empty: flat, facing you.", "detail": "The fine relief (Weave Maps' Height, a noise, a grain)."},
    outs: {"normal map": "The two together, for a Light Engine's Normal Map."},
    set: {"strength": "Strength: how deep the detail is."},
    tips: ["Wire a Perlin Noise into Detail at a low Strength for a hammered surface."],
    see: ["part:drape", "part:material"],
  },
  druse: {
    line: "A crystal druse as maps: its points' albedo, height, normals and gloss, its milky veil and its fire, for a Light Engine to light.",
    about: "Close up inside a geode: a crust of crystal points, each a six-sided pyramid with growth lines across its faces. Instead of drawing the crystal already lit, it hands on what each map holds, as a game engine's material does. The Albedo is what the eye sees inside the stone, with no light in it: the hue deepening toward the edges of each point and glowing toward its heart, the crystals behind seen through the face (each face's tilt bends where the eye lands: refraction), phantoms of the smaller points it once was, and what lies inside, seen through the faces and bent the same way: its own needles and bubbles, or any picture wired into Inside. The Height is the points' shape (for the shadows between them), the Normals each face's facing (so every face turns to the light on its own), the Gloss the polish, dulled where it is milky, the Veil the milk itself, and the Fire the light split into its colors on the inner planes, as light of its own. Wire Albedo, Height, Gloss and Normals into a Light Engine, the Veil turned over (Invert) into its Translucency, and screen the Fire over what it makes.",
    ins: {"inside": "Optional: a picture lying inside the stone, seen through the faces and bent by them (the inclusions are drawn over it).", "crystal hue": "The stone (empty: a pale violet).", "inclusion hue": "The needles inside it (empty: a rutile gold)."},
    outs: {"albedo": "What the eye sees inside the stone, unlit.", "height": "The points' shape, for shadows.", "gloss": "How polished each point is.", "veil": "Where it is milky (white).", "fire": "The fire, as light of its own: screen it on.", "fire mask": "Where the fire is, as gray.", "normals": "Each face's facing, as a normal map for a Light Engine."},
    set: {"zoom": "Point Size.", "clarity": "Clarity: milky and veiled at 0, clear and deep at 100.", "fire": "Fire: how much light flashes inside.", "phantoms": "Phantoms: ghost points nested in the faces.", "inclusions": "Inclusions: needles and bubbles inside.", "variation": "Another crystal with the same settings."},
    tips: ["Wire a Starfield into Inside for a crystal with a night sky inside it.", "Turn the Light Dial: each face lights on its own."],
    see: ["part:material", "part:crystal"],
  },
  crystal: {
    line: "Looking into a clear crystal: cut faces, light caught inside as fire, ghost crystals and needles within.",
    about: "Close up inside quartz, amethyst or a geode’s heart. A few large faces, each tilted its own way, take light in at the edge turned toward it, so every face runs from a bright edge to dark. A second set of faces lies behind the first, seen through it and shifted by refraction, its edges soft internal reflections. Fire is light caught inside, flashing where it meets an inner face at a grazing angle and split into its colors. Phantoms are the outlines of faces the crystal had as it grew; inclusions are needles and bubbles caught in the stone.",
    ins: {"light from": "The light’s direction (wire the Light Dial).", "crystal hue": "The stone (empty: a pale violet).", "inclusion hue": "The needles inside it (empty: a rutile gold)."},
    outs: {"crystal": "The crystal."},
    set: {"zoom": "Facet Size.", "amount": "Clarity: milky and veiled at 0, clear and deep at 100.", "form": "Fire: how much light flashes inside.", "phantoms": "Phantoms: ghost crystals nested in the faces.", "inclusions": "Inclusions: needles and bubbles in the stone.", "variant": "Another stone."},
    tips: ["The Glow Hue lights the fire from within."],
    see: ["part:spangle", "part:facets", "part:glass"],
  },
  marbling: {
    line: "Suminagashi, Japanese ink marbling: rings of ink dropped in turn on still water, moved by a breath, lifted onto paper.",
    about: "Drops of ink and of clear water are laid on still water in turn, each pushing the earlier rings outward, then a breath or a fan moves them and paper lifts the pattern off. It is drawn as Aubrey Jaffer’s mathematical marbling: a drop pushes every point outward (keeping its area), and a stroke moves points along its line, less the farther they lie. Both can be undone exactly, so each pixel is traced backward through every drop and stroke to the drop it came from: ink, the second ink, or water. The dial is the breath’s direction.",
    ins: {"breath from": "The direction the breath moves the rings (wire the Light Dial).", "ink hue": "The first ink (empty: sumi black).", "second ink hue": "The second ink (empty: an indigo)."},
    outs: {"marbling": "The marbled sheet, in its own colors."},
    set: {"zoom": "Ring Size.", "amount": "Drops: how many rings are laid.", "form": "Breath: still rings at 0, swept far along the dial at 100.", "variant": "Other drops."},
    tips: ["Breath at 0 shows the rings as they were dropped; raise it slowly and watch them comb out."],
    see: ["part:warp", "part:twirl", "part:pigment"],
  },
  ribbons: {
    line: "Curtains of light hung in sheets, like silk ribbons or an aurora, in one color or blended between two.",
    about: "Ribbons of light hang across the page, each a filled sheet with a soft falloff top and bottom. With one color the whole veil is that color; with two different hues, the color blends across the page from the side the dial points to toward the other (here the dial is the blend’s direction, not a light). Bloom spills the brightest light into a soft glow that is itself grainy, as on film.",
    ins: {"blend from": "Where the curtain color gives way to the hem color (wire the Light Dial).", "curtain hue": "The ribbons’ color (empty: uncolored light).", "hem hue": "A second color to blend toward (empty, or the same as the curtain: one color)."},
    outs: {"ribbons": "The ribbons on gray."},
    set: {"zoom": "Curtain Height: how tall each sheet hangs.", "amount": "Ribbon Count.", "form": "Bloom: none at 0, a grainy glow at 100.", "variant": "Other ribbons."},
    tips: ["Two hues far apart (a red and a blue) make the blend easy to see; then turn the dial."],
    see: ["part:curtains", "color"],
  },
  bokeh: {
    line: "Out-of-focus lights through a real lens: soft discs whose blur follows each one’s distance from the focal plane.",
    about: "A camera’s thin lens, 50 mm at f/1.8: every mote sits at a real distance, from 30 cm to 6 m (more of them far away), and its blur is the thin-lens circle of confusion for that distance, so motes near the focal plane are small and sharp and the rest swell into soft discs. Each disc is the mote convolved with the aperture’s real shape, round or bladed. The motes themselves can be dots, petals, leaves, stars, snowflakes, droplets, crescents or flowers.",
    ins: {"light hue": "The motes’ color (empty: a soft pink)."},
    outs: {"bloom": "The motes on gray."},
    set: {"zoom": "Focal Plane: focused near at 25, far at 400.", "amount": "Orb Count.", "form": "Aperture: round at 0, then seven, six and five blades; a heart at the very top.", "object": "Object Shape: dot, petal, leaf, star, snowflake, droplet, crescent, flower, in that order across the range.", "spread": "Color Variation: each mote’s hue turned at random within this many degrees.", "variant": "Other motes."},
    tips: ["Object Shape on snowflake and Focal Plane low: a few sharp flakes before a blur of others."],
    see: ["part:particles", "part:motes", "part:blur"],
  },
  cityscape: {
    line: "A city at night across the water: a skyline of mostly dark windows, a few of them lit, reflected below.",
    about: "Most windows are dark; the few that are lit are what make a city look awake. The skyline stands across the water under faint stars, its lit windows broken into ripples in the reflection. The seed decides what lies at its feet: a waterfront (with a tall needle tower on some seeds), farmland, or an elevated highway and railway.",
    ins: {"window hue": "The lit windows (empty: a warm lamplight).", "water hue": "The water (empty: a night blue)."},
    outs: {"city": "The city at night."},
    set: {"zoom": "Skyline Height: low buildings at 60, towers at 180.", "amount": "Lit Windows: how many are lit.", "variant": "Another city."},
    tips: ["The Glow Hue is the city’s glow: the sky above the lights, lit from below."],
    see: ["seeds", "color"],
  },
  feathers: {
    line: 'Feathers scattered over a transparent ground: shafts and barbed vanes, splitting, fluffing to down at the foot, lit by the dial and lifted off the page by their shadows.',
    about: 'Each feather is a shaft (the rachis) with a vane on each side made of fine barbs that lean toward the tip. Where the vane is whole the barbs hold together; where it splits they part in a V, as a real feather does when it is ruffled; where it is down they are loose and wavy (always at the foot, the afterfeather, and over the whole feather as Fluff rises). The seed picks how they lie (scattered, drifting one way, fanned, or fallen toward the bottom) and each one’s kind: a contour feather, broad and round-tipped; a flight feather, long, its leading vane narrow; a soft plume. The ground is transparent, so the feathers lie on whatever is under them.',
    ins: { 'light from': 'The light’s direction (wire the Light Dial): the vane facing it is brighter, the sheen turns with it, and the shadows fall away from it.', 'feather hue': 'The feathers (empty: a warm white).', 'tip hue': 'Their tips, bars and eyes (empty: a soft brown).', 'sheen hue': 'One colour of the sheen (structural colour, as a raven’s).', 'second sheen hue': 'The sheen’s other colour: it turns between the two with the angle to the light.', 'pale hue': 'The pale parts: a magpie’s white web, a jay’s tips, the quills.', 'dark hue': 'The dark parts: a jay’s bars, the hearts of the eyes.' },
    outs: { feathers: 'The feathers, on a transparent ground.' },
    set: { bird: 'Which bird: plain, crow (matte, a faint sheen), raven (glossy, a strong sheen), magpie (a white inner web, a green-blue-purple sheen), blue jay (barred, tipped pale).', sheen: 'How strong the sheen.', size: 'Feather Size.', count: 'How many feathers.', fluff: 'From crisp vanes to soft down.', curl: 'How much the shafts bend.', splits: 'How often the vanes part into gaps.', marks: 'Plain at 0, bars across the vanes in the middle, eyes near the tips at 100, in the Tip Hue.', depth: 'How far off some feathers lie: smaller, fainter and out of focus.', lift: 'How far above the page they float: the length and strength of their shadows.', variant: 'Other feathers in other places.' },
    tips: ['Their ground is transparent: on a pale page try Multiply, on a dark one Screen, and over another surface Soft Light.'],
    see: ['part:lotus', 'part:scatter'],
  },
  lotus: {
    line: "Flowers floating on water, from a bell bud through lotus to hydrangea, each petal shaded and throwing its shadow.",
    about: "Blooms float on a transparent ground (the page shows through). Flower runs through seven kinds in turn, each blending into the next: bell bud, cherry blossom, day lily, lotus (with its seed pod), daisy, rosette and hydrangea. The light comes from the dial: each petal’s fold turns its far half into shade, each bloom brightens on its lit side and throws its shadow on the water away from the light, and each ring of petals shades the ring beneath it. A lower light throws longer shadows.",
    ins: {"light from": "The light’s direction (wire the Light Dial).", "petal hue": "The petals (empty: a pink).", "heart hue": "The center and stamens (empty: a gold)."},
    outs: {"blooms": "The flowers, on a transparent ground."},
    set: {"zoom": "Bloom Size.", "amount": "Bloom Count.", "form": "Flower: bell bud at 0, cherry, day lily, lotus at 50, daisy, rosette, hydrangea at 100.", "variant": "Other blooms in other places."},
    tips: ["Its ground is transparent, so on the page the backdrop is the water: try a deep blue backdrop."],
    see: ["part:scatter", "part:mix"],
  },
  transmutation: {
    line: "A transmutation circle, drawn by hand or machined: rings of glyphs, polygrams and planets, placed by the dial.",
    about: "One circle, built from the rim inward as a stack of bands. Complexity is how many: a bare ring and star at the low end, a crowded seal of glyph bands, polygrams within polygrams and planets at the high. Organic ↔ Tech is its making: drawn by hand with vines, leaves and moons at one end; machined at the other, with gauge ticks, segmented arcs, circuit traces and hex digits, and a noisy bloom rising toward the digital end. The dial places it: at its center the circle sits in the middle of the page, and pulled out it moves that way. Its glyphs are lettered in the app’s web fonts, so the texture is drawn on the page itself.",
    ins: {"position": "Where the circle sits (wire the Light Dial: its center is the page’s)."},
    outs: {"circle": "The circle on gray."},
    set: {"zoom": "Circle Size.", "amount": "Complexity: how many bands.", "form": "Organic ↔ Tech: hand-drawn at 0, machined at 100.", "variant": "Another circle.", from: 'What places it: the dial (its turn the way from the middle, its height how far), or its own Reach (the way still the position input’s): the Transmutation Circle’s camera dial wires its Turn to the position and its View to Reach.', reach: 'How far from the middle it stands, with Placed By on its own reach (0 the middle, 100 the edge).'},
    tips: ["Organic ↔ Tech near 100 and Complexity high: a seal on a dying screen."],
    see: ["part:sigilmarks", "part:polar"],
  },
  rosettes: {
    line: 'Guilloché: banknote rosettes woven of many turned copies of one wavy loop over a field of fine waves, engraved and lit.',
    about: 'The rose engine and the geometric lathe engraved banknotes and watch dials with lines too fine and too regular to copy by hand. This part lays a field of fine waves in two interlaced families, then one to three rosettes, each a lobed loop repeated many times with its phase stepped round, so the copies cross and weave into lace, and at the heart a spirograph that closes on itself. The lines are cut into the plate as grooves and lit from the dial: one wall catches the light, the other falls into shade.',
    ins: { 'light from': 'The light’s direction (wire the Light Dial).' },
    outs: { engraving: 'The plate, mid-gray, with the lines cut into it and lit.', lines: 'The lines alone, white on black, to light or color another way.' },
    set: { zoom: 'The size of the rosettes and the waves.', amount: 'How close the lines lie: the field’s spacing and the number of copies.', form: 'How many lobes each rosette turns: a few broad petals at 0, a fine crown at 100.', variant: 'Other rosettes, in other places.' },
    tips: ['Wire Lines into Gradient Map for colored engraving, or into a Light Engine’s height for deeper cuts.'],
    see: ['part:material', 'part:knotwork', 'heights'],
  },
  sand: {
    line: 'Sand on a ringing plate: grains thrown off what moves gather on the lines where nothing does (or wherever a map is white).',
    about: 'A metal plate set ringing by a bow vibrates in a standing wave. Sand on it is thrown off everything that moves and settles on the nodal lines, where nothing does: Ernst Chladni showed it in 1787, and the figures still carry his name. This part plays the plate (the square plate’s wave, as Paul Bourke writes it, the seed choosing its mode) and scatters the grains, each a lit speck with a small shadow away from the light.',
    ins: { where: 'A gray map: the grains gather where it is white, in place of the plate’s own lines.', 'light from': 'The light’s direction (wire the Light Dial), for each grain’s shading and shadow.' },
    outs: { sand: 'The sand on a mid-gray ground.' },
    set: { zoom: 'The size of a grain.', amount: 'How much sand is poured.', form: 'The plate’s mode: a few lines at 0, many at 100.', variant: 'Another wave and another pouring.' },
    tips: ['Wire Contour Lines or Cells’ Edges into Where for sand that traces them.', 'Raise Grain Size and lower Sand for a sparse, coarse scatter.'],
    see: ['part:scatter', 'part:contours', 'heights'],
  },
  bits: {
    line: 'A grid of small marks (squares, dashes, bars) that surface wherever a field rises: Binary Pattern’s glyphs.',
    about: 'Bit Grid divides the page into square cells and asks a field, at each one, whether to mark it. Where the field is low the cell stays empty ground; past a gate it holds a mark (a filled square, an empty one, a dash or a bar, most of them dark and some light), and the higher the field rises the more strongly the mark is drawn. With nothing wired in, the field is its own soft noise, so the marks gather in drifts, like data surfacing.',
    ins: { where: 'A gray map that decides where marks surface (white: everywhere it can). Empty: its own soft noise.' },
    outs: { pattern: 'The marks on a mid-gray ground, ready for the page’s hues and blends.' },
    set: { zoom: 'The size of a cell: larger cells, fewer and bigger marks.', amount: 'How low the gate sits: more of the grid shows as it rises.', variant: 'Another draw of the marks and the noise.' },
    tips: ['Wire a Gradient into Where, so the marks surface from one side of the page.', 'Wire The Poem’s Distance in, inverted, to keep the marks off the words.'],
    see: ['part:scatter', 'part:grid', 'graymap'],
  },
  traces: {
    line: 'A circuit board’s copper: chips, and buses of traces routed between them that turn together, ending in vias and pads.',
    about: 'Circuit Traces routes a board the way boards are routed by hand, on a grid one trace apart. Chips go down first, their pins round their edges. Then buses (one to eight traces side by side) walk out from the pins, the page’s edges and lone vias: straight for a while, then turning together, every trace keeping its distance from its neighbors round the corner. A bus stops where something is in the way or when it has gone far enough, and each of its traces ends in a via or a pad. No two buses cross. Small parts and stitching vias fill some of what is left, and a silkscreen outlines and names the parts. Everything is measured against the page, so the board is the same at any size.',
    ins: { 'keep clear': 'A gray map: where it is white, nothing is placed (wire The Poem’s words to route the traces round the poem). While the surface fills the letters (Shape Aware) nothing is kept clear, and the board is routed finer to show in their strokes; with Shape Aware on the page, the board is routed round what is kept clear, whatever Keep Clear By says.' },
    outs: { copper: 'Every piece of copper: traces, pads, vias and pins (white).', height: 'Heights: the board low, the copper a little raised, the chips and parts standing up, the via holes sunk. Blur it a little before the Light Engine to round the edges.', 'each trace': 'Every trace in its own gray, drawn a little wider than the copper (a bus’s traces in similar grays). A Threshold of it picks some traces and not others: multiply by Copper to get their exact shapes.', data: 'Bright pulses running along every trace, a bright head and a fading tail, and packets of bits. Multiply by a mask to keep them to some traces.', pads: 'The bare metal: pads, pins and via rings, where solder would be.', parts: 'The bodies of the chips and the small parts (capacitors a little gray).', silkscreen: 'The printed white lines: outlines round the parts, and their names (U1, R4, C7).', brass: 'Atomic’s brass (white): gear bodies, riveted bars, valve caps, coils wound round a trace. Lay it in a brass color over the chips.', arcana: 'Magitech’s summoning circles, runes, light guides and holograms (white): what glows when its crystals are powered. Screen it, coloured and blurred, over the board.' },
    set: { traces: 'How many buses are routed: a few at 0, a crowded board at 100.', scale: 'The size of the grid: lower is finer, with more traces across the page.', bends: 'How corners turn: at 0 every corner is square (Factorio’s belts), at 100 every turn is 45° (a board’s chamfered corners). In between, a mix.', parts: 'How many chips, small parts and stitching vias.', flow: 'How much data runs along the traces (Data).', variant: 'Another board.', era: 'Which era the board is from: today’s at 0, then the future’s (chamfered chips with a window that lights), quantum (bare qubit crosses, resonators, dashed keep-outs), atomic (brass gears with crystals set in them, valves, wound coils) and magitech at 100 (summoning circles, gems in silver bezels, light guides, holograms, runes; its own light comes out of Arcana). In between, each chip and name turns at its own point, so the board is a mix. Nothing of the layout moves.', clearing: 'What Keep Clear does: routes the board around the mask (the cells are taken first), or cuts away whatever lies under it after the board is routed, so a mask that moves (the poem) moves nothing else.', marks: 'What the board has printed on it, in the room it left: a name and revision, lines of words (the board’s own and now and then the page’s), barcodes, warning triangles, test points, makers’ marks, code blocks, moon phases and little pictures, each as its own era would print it; and a maker’s code and date on today’s chips and values beside today’s small parts. Nothing is printed on anything else.' },
    tips: ['Each Trace into a Threshold, times Copper, is a set of powered traces: wire a Knob into the Threshold’s Cutoff and the board lights up as it turns.', 'Blur the powered traces and Blend them in Screen for a glow.'],
    see: ['part:threshold', 'part:scatter', 'part:material', 'part:backdrop'],
  },
  knotwork: {
    line: 'Celtic knotwork: strands crossing over and under, turned back into knots inside an outline.',
    about: 'Knotwork weaves interlaced strands the way Peter Cromwell described: a grid of cells, crossings at their edges, breaks that turn the strands back. With Shape Aware ticked on the page, the cells under the poem are left out and the knot weaves round them as round its own edge; filling the letters, it has more strands.',
    ins: { 'slide toward': 'Moves it (wire the Light Dial).' },
    outs: { picture: 'The knot.', height: 'Its heights (blur a little, then light).' },
    set: { size: 'Overall size.', cells: 'How many strands.', breaks: 'How many crossings turn back (0 = a plain plait).', shape: 'The outline.', width: 'Ribbon width.', offset: 'Slides it.', variant: 'Another knot.' },
  },
  discharge: {
    line: 'A Lichtenberg figure: the branching path electricity burns through wood.',
    about: 'Grown by Laplacian growth: each step goes where the electric potential is strongest, so it forks and reaches like lightning.',
    ins: { 'strike from': 'Where it enters (wire the Light Dial).' },
    outs: { channels: 'The burned paths, thicker where more current ran.' },
    set: { reach: 'How far it grows.', branching: 'Bushy or thin.', poles: 'One strike, or two or three electrodes round the rim, each growing toward the others.', grain: 'Follows the wood grain.', width: 'Channel width.', zoom: 'Brings the finished figure closer, as a camera would: the same figure, larger, its channels wider.', offset: 'Frames it: slides the view along the dial’s line.', variant: 'Another figure.', turn: 'The camera turns about the page’s middle (wire the same Knob into Wood’s Turn, so the plank turns with it).', view: 'The camera tips to look across the plank: the far wood runs toward a horizon above the page, the near wood comes closer. 0 looks straight down.', lens: 'The camera’s zoom, about the page’s middle: wire the Camera Dial’s Zoom here and into Wood’s, so the figure and the plank come closer together.' },
    see: ['part:burn', 'part:wood'],
  },
  growline: {
    line: 'A line that ruffles and folds as it grows, like lettuce or coral (differential growth).',
    ins: { sun: 'It grows toward this direction (wire the Light Dial).' },
    outs: { line: 'The line.', body: 'The filled shape.', relief: 'Heights.' },
    set: { growth: 'How long it has grown.', fold: 'Fold size.', seeds: 'How many starting loops.', photo: 'How strongly it grows toward the sun.', zoom: 'Zoom.', offset: 'Slides it.', variant: 'Another growth.' },
  },


  texture: {
    line: 'Any texture from the Surface menu, as a picture to keep working on.',
    about: 'A shortcut that renders one of the app’s textures whole. Most of them are graphs themselves: Open opens one to see its parts.',
    ins: { seed: 'Shifts its pattern.' },
    outs: { image: 'The texture in color.', grey: 'The texture in gray.' },
    set: { type: 'Which texture.', p1: 'Its first slider.', p2: 'Its second slider.', p3: 'Its third slider.' },
  },
  stitch: {
    line: 'A stitched border around the page, as a mask.',
    outs: { mask: 'The stitches.' },
    set: { style: 'Stitch style.', offset: 'Distance from the edge.', size: 'Stitch size.' },
  },
  weave: {
    line: 'Woven fabric (silk, twill, linen, canvas, burlap) as shading and sheen.',
    outs: { shade: 'Shading of the threads.', sheen: 'Their shine.' },
    set: { weave: 'Slides from silk to burlap.', scale: 'Thread size.' },
    see: ['part:cloth'],
  },
  cloth: {
    line: 'Colors a weave and adds seams, stitching and buttons, lit by the dial.',
    ins: { shade: 'From Weave.', sheen: 'From Weave.', 'fabric hue': 'Fabric color.', 'light hue': 'Highlight color.' },
    outs: { image: 'The cloth.' },
    set: { details: 'How many seams and details.', scale: 'Scale.' },
  },
  crazing: {
    line: 'The fine crackle of old glaze, as four maps for Glaze.',
    outs: { height: 'Heights.', glaze: 'Glaze.', grime: 'Grime.', fine: 'Finest cracks.' },
    set: { scale: 'Pattern size.', density: 'How many cracks.', age: 'Enameling: glaze aging and peeling.' },
  },
  table: {
    line: 'A table top under a lamp: felt, velvet, wood, marble, slate or linen.',
    outs: { image: 'The table.', grey: 'In gray.' },
    set: { mat: 'Material (seed: chosen by the seed).', lamp: 'How strong the lamp’s pool of light is.' },
  },
  sky: {
    line: 'A painted sky: time of day, sun or moon, and clouds.',
    outs: { image: 'The sky.' },
    set: { time: 'Time of day.', clouds: 'Cloud type.', size: 'Cloud size.', tilt: 'Tilts the view.', colour: 'How colorful.' },
  },
  matrix: {
    line: 'A material for something to grow through (strata, pebbles, sand, fibers or skin), with the paths through it.',
    outs: { picture: 'The material, in gray.', height: 'Its heights.', ways: 'Where something could creep through: seams, gaps, creases.' },
    set: { kind: 'Which material.', scale: 'Scale.', angle: 'Turns it.', variant: 'Another.' },
    see: ['part:tendrils'],
  },
  wood: {
    line: 'A wooden plank: growth rings and grain, as a picture and heights.',
    ins: { 'light wood': 'Early wood color.', 'dark wood': 'Late wood color.' },
    outs: { picture: 'The wood.', height: 'Its grain as heights.' },
    set: { rings: 'How close the rings are.', figure: 'How much they wander.', variant: 'Another plank.', turn: 'The camera turns about the page’s middle.', view: 'The camera tips to look across the plank, as Discharge’s View does; far rings fade to an even tone rather than shimmer.', lens: 'The camera’s zoom, about the page’s middle.' },
  },

  scratches: {
    line: 'Fine scratches in glass or a polished face: straight, in bunches, or swirled where a cloth wiped it, with the glints they throw toward the light.',
    about: 'A scratch is a tiny groove. It throws light back only across itself, so a scratch glints where it lies at right angles to the way toward the light’s own reflection on the sheet. That is why the swirl marks on a polished car or a wiped window seem to ring a lamp: the arcs facing it light up, the rest stay dark. Straight scratches come in bunches, as things slid across the glass leave them; Swirl turns more of them into arcs about a cloth’s centers. Each scratch is its own draw, so more Scratches adds scratches and moves none.',
    ins: { 'light from': 'The light’s direction (wire the Light Dial’s Direction). Unwired: the page’s dial.', 'light height': 'How low the light is (wire the Light Dial’s Height): overhead, its reflection is the page’s middle; low, it moves toward the light, past the edge.' },
    outs: { scratches: 'Every scratch, as deep as it is (white on black).', glints: 'Only the light they throw back, with a little bloom: add it as light (Screen, or a Glass Pane’s Glints).' },
    set: { count: 'How many scratches.', length: 'How long they run.', swirl: 'Straight in bunches (0) or wiped in arcs (100).', width: 'How wide each groove is.', sharp: 'How narrow the angle at which a scratch catches the light: high, only a few glint, brightly.', variation: 'Another scatter of scratches.' },
    tips: ['Wire Glints into a Light Engine’s picture through Blend (Screen) to scratch any polished surface: brass, lacquer, a phone’s screen.'],
    see: ['part:glasspane', 'part:smudges', 'part:dial'],
  },
  smudges: {
    line: 'What hands and weather leave on glass: fingerprints, smears, dried water spots and dust, each as its own gray map.',
    about: 'A touch leaves two to four fingertips along an arc, each a whorl, a loop or an arch of ridges, pressed harder on one side. Smears are streaks along a wiping stroke, thinning toward its end. Water spots dry with their minerals gathered at the rim, so each is a ring, and they come in splashes. Dust is specks of every size and now and then a curled fibre. Ridges too fine for the size you are working at fade into the even smudge they make together, as they do when you step back from a window.',
    outs: { oil: 'Fingerprints and smears: the oil on the glass.', spots: 'Dried water spots.', dust: 'Specks and fibres.' },
    set: { prints: 'How many touches.', smears: 'How many wiping strokes.', spots: 'How many water spots.', dust: 'How much dust.', size: 'The size of everything, fingertips included.', variation: 'Another set of smudges.' },
    tips: ['Oil dulls a reflection where it lies and lights up where the glass is dark: the Glass Pane does both. To smudge a mirror or a screen, wire Oil into a Light Engine’s Gloss Map, inverted.'],
    see: ['part:glasspane', 'part:scratches'],
  },
  reflection: {
    line: 'The bright bands of a window mirrored in glass or a polished face, lying about where the light’s own reflection falls.',
    about: 'Glass gives back a little of the room in front of it. Window Reflection draws the simplest room: a window’s bright bands (one wide, the others narrower beside it), lying across the way the light comes from, brightest near where the light’s own reflection falls and fading along and away, and a soft glow of sky on the light’s side. A Bend map ripples the bands, as old glass bends what it shows.',
    ins: { 'light from': 'The light’s direction (wire the Light Dial’s Direction).', 'light height': 'How low the light is (wire the Light Dial’s Height).', bend: 'A gray map whose slopes ripple the bands (a soft Perlin Noise).' },
    outs: { reflection: 'The reflected light: 0 none, 1 the window at its brightest.' },
    set: { bands: 'How many bands the window shows.', width: 'How wide they are.', soft: 'How soft their edges.', slant: 'Turns the bands away from lying straight across the light.', sky: 'The glow of sky toward the light.', ripple: 'How much the Bend map ripples them.', variation: 'Another window.' },
    see: ['part:glasspane', 'part:dial'],
  },
  shatter: {
    line: 'Glass broken by a blow: cracks running out from where it was struck, rings of cracks across them, and a gray for each piece.',
    about: 'A blow sends cracks straight out from where it struck; then the glass between them gives way in rings, so the cracks make a spider’s web, crushed to a star at its heart. Breakage adds a second and a third blow as it rises. Shards gives every piece between the cracks a gray of its own (the unbroken glass black), so a part can treat each piece apart: a Glass Pane bends what lies under each shard its own way and mirrors the room from its angle.',
    outs: { cracks: 'The cracks, as lines.', shards: 'Each piece its own gray; the unbroken pane black.' },
    set: { breaks: 'How hard it was struck: 0 whole; past about 55 a second blow, near 90 a third.', reach: 'How far the cracks run.', rays: 'How many cracks run out.', rings: 'How many rings cross them.', width: 'How wide the cracks are drawn.', variation: 'Another break.' },
    tips: ['Wire Shards into a Gradient Map to color each piece, for a broken mosaic.'],
    see: ['part:glasspane'],
  },
  glasspane: {
    line: 'A sheet of glass over a picture (or over mid-gray, to lay on another surface): it bends what lies under it and adds the light the glass catches.',
    about: 'The Glass Pane puts glass over its Picture. What lies under it is seen bent along the slopes of Waves (old glass is never flat) and, through a broken pane, each shard its own way. Then the light the glass gives back is added the way light adds, as a Screen does: the Reflection (dulled where oil lies on it), the Glints, the smudges, spots and dust, and the cracks. Clean glass that catches nothing shows the picture exactly. With nothing in Picture it works on mid-gray, which every overlay blend leaves alone: that is how Under Glass goes over another surface.',
    ins: { picture: 'What is under the glass (empty: mid-gray).', reflection: 'From Window Reflection.', glints: 'From Scratches.', oil: 'From Smudges.', dust: 'From Smudges.', spots: 'From Smudges.', cracks: 'From Shatter.', shards: 'From Shatter.', waves: 'A soft gray map (Perlin Noise through Blur): the glass’s waviness.' },
    outs: { picture: 'The picture under glass.' },
    set: { reflect: 'How much of the reflection shows.', glint: 'How bright the glints.', smudge: 'How much the oil shows.', dust: 'How much the dust and spots show.', bend: 'How strongly the waves (and shards) bend what is under the glass.', edge: 'A thick sheet’s bevelled edge round the page: lit on the side facing the light, green in its depth (0: none).' },
    tips: ['Open the starter A Picture Under Glass to see it over Texture from the Menu, then raise Cracks.'],
    see: ['part:reflection', 'part:scratches', 'part:smudges', 'part:shatter', 'part:blend'],
  },
  shards: {
    line: 'Broken glass lying on the page, or on a picture: sharp shards, a little tilted, lit by the light dial, each throwing its light beside it.',
    about: 'Glass breaks into a few big pieces and many small ones, and Glass Shards cuts them so: sharp polygons of three to five corners, heaped about where they fell and flung wider as Spread rises, drawn out long as Slivers rises. Each lies a little tilted. Where a face lies just right for the light (between the light and you) it flashes whole; its edges catch the light on the side toward it, in split colours (glass bends each colour its own way), and the edge of clear glass shows its own green. The light through each shard falls on the ground beside it, away from the light: gathered into a bright caustic with coloured fringes, inside a pale shadow. With a Picture wired in, the picture is seen through each shard bent by its tilt and tinted by its glass. The Camera Dial lays it all on a plane you can turn and tip. Given the poem (Text Aware, or The Poem in the graph), a shard that falls on a line of the words is a small one, so the line reads; filling the letters (Shape Aware) every shard lies on a line, sized to its letters. Each shard is its own draw, so more Shards adds shards and moves none. With Shape Aware ticked on the page, a shard that would touch a line is swept away (at a softer Shape Strength only made smaller).',
    ins: { picture: 'What the glass lies on (empty: mid-gray, to lay on another surface).', 'light from': 'The light’s direction (wire the Light Dial’s Direction).', 'light height': 'How low the light is (wire the Light Dial’s Height): overhead, the shadows and caustics lie under the shards; low, they reach out beside them.' },
    outs: { picture: 'The glass on its picture (or on mid-gray).', shards: 'Where the shards lie (white on black).', caustics: 'The light they gather on the ground.' },
    set: { count: 'How many shards.', size: 'How big.', spread: 'Heaped where they fell (0) or flung across the page (100).', slivers: 'Broad pieces (0) or long slivers (100).', caustics: 'How bright the light gathered on the ground.', glints: 'How bright the flashes and edge glints.', colors: 'How many shards are coloured glass: bottle green, amber, cobalt, sea glass or violet.', shadows: 'How dark their pale shadows.', variant: 'Another scatter.', turn: 'The ground camera’s turn (wire the Camera Dial’s Turn).', view: 'How far it tips toward a horizon (wire the Camera Dial’s View).', lens: 'Its zoom (wire the Camera Dial’s Zoom).' },
    tips: ['Open the starter A Dropped Frame to see the shards over Texture from the Menu.', 'Draw the light past the dial’s rim for long caustics reaching out from every shard.', 'Wire Caustics through Blur into a Glow’s mask for glass that seems to burn with light.'],
    see: ['part:glasspane', 'part:shatter', 'part:camdial', 'part:dial'],
  },
  dewwebs: {
    line: 'Orb webs strung across the page and beaded with dew: the silk, its glints in the colours thin silk makes, and the drops, each a tiny lens.',
    about: 'An orb weaver strings a frame of stout threads from anchors, runs spokes from a hub out to the frame, and winds a sticky spiral out between them, leaving a free zone about the hub. Dewy Webs builds them so, with the spiral sagging between spokes (Sag) and torn here and there, its loose ends hanging (Torn). Dew settles on the sticky spiral the way a wet thread breaks into beads (a drop, and often a small one between), larger low in the web; fewer on the dry spokes and frame. Each drop is a lens: a point of light toward the light, and on its far side a bright crescent where it gathers the light. Silk glints only where it runs across the light’s way, so a web in sunlight lights up in two arcs either side of its hub, and Iridescence colours them, as the thinnest silk splits light. Given the poem (Text Aware), no web’s hub sits on the words; filling the letters (Shape Aware) a web is strung across each line. Each web is its own draw, so more Webs adds webs and moves none. With Shape Aware ticked on the page, a web is strung no wider than the room its hub has from the words.',
    ins: { 'light from': 'The light’s direction (wire the Light Dial’s Direction). Unwired: the page’s dial.' },
    outs: { silk: 'Every thread, faint (white on black).', glints: 'The light the silk and the drops throw back, in colour: add it as light (Screen).', dew: 'The drops: each a faint disc with its bright crescent.' },
    set: { webs: 'How many webs (one at 0).', size: 'How big.', dew: 'How much dew: none (0) to heavy beading.', drops: 'How big the drops.', torn: 'How much of the spiral is torn away.', sag: 'How much the spiral sags between spokes.', irid: 'White glints (0) or the colours thin silk splits the light into (100).', threads: 'How close the spiral is wound.', width: 'How thick the silk is drawn.', variant: 'Other webs.' },
    tips: ['Screen the glints through a Blur for the soft bloom of a web in morning sun.', 'Turn Dew to 0 and Iridescence up for a dry web shimmering in colours.'],
    see: ['part:shards', 'part:dial'],
  },
  fairy: {
    line: 'Now and then, on some seeds, a small fairy: a light with two pairs of wings, a soft glow and a short trail of sparks, laid over the picture.',
    about: 'A nod to the old adventure games, where a fairy might drift across a field or a sea: never a character, only a small glowing light with wings. How Often is the share of seeds that have one (18: about one in six); the rest pass the picture through untouched. Across and Down say where on the page it may appear, as ranges, so it can be kept over the grass or the sea and out of the sky. It is screened on, so it only ever adds light.',
    ins: { over: 'The picture to lay it on.', 'glow hue': 'The fairy’s light (empty: a pale blue-white).' },
    outs: { picture: 'The picture, with the fairy when this seed has one.', mask: 'Where the fairy and its glow are.' },
    set: { chance: 'How Often: the share of seeds with a fairy, from 0 (never) to 100 (always).', size: 'Its size.', x0: 'Across From: the left edge of where it may appear.', x1: 'Across To: the right edge.', y0: 'Down From: the top of where it may appear.', y1: 'Down To: the bottom.', variant: 'Another place, and another chance, for the same seed.' },
    tips: ['Set How Often to 100 to see where it lands, then back down.'],
    see: ['part:bloom'],
  },
  bloom: {
    line: 'A flower of a real species — a daisy, a poppy, a rose, a foxglove — drawn petal by petal and lit from the dial, from bud to wilted to seed head; or a sheet of them, or one petal or leaf, for Scatter to throw.',
    about: 'Each species is laid out as botany lays it (docs/prior-art/florals.md): rays round a disc of florets set by the golden angle (daisy, sunflower), a few broad petals in whorls (poppy, tulip, lily), a double’s spiral of petals small and upright inside, broad and open outside (rose, peony), bells along a spike (bluebell, foxglove), a ball of florets (clover, hydrangea), an umbel of lace. Every petal is a curved surface, cupped or curled back, lit from the dial, drawn back to front. Its Stage runs from a bud, through the open flower, to petals drooping and browning at their edges, the outer ones fallen, to a bare seed head.',
    ins: { 'light from': 'The light’s direction (wire the Light Dial). Unwired: the page’s dial.', 'petal hue': 'The petals’ colour. Unwired: the species’ own.', 'tip hue': 'Their tips’ colour.', 'center hue': 'The disc, the stamens, the eye.', 'foliage hue': 'Stems, leaves and sepals.' },
    outs: { picture: 'The flower(s), in their hues, on black (never quite black themselves, so Scatter can take black as clear).', mask: 'Where they are (white): Blend’s mask.', height: 'How far toward you each point stands, for the Light Engine.', thickness: 'Thin petals, thick disc and stem: the Light Engine’s translucency.', center: 'The disc, stamens and eye.', petals: 'A grey for each petal.', gloss: 'What shines (white) and what is matte (dark): a velvet petal matte, a buttercup’s or a tulip’s wax bright, leaves between; for the Light Engine’s Gloss Map.', facing: 'How squarely each part faces the dial’s light, from its true shape (a cupped petal’s edges turned across it): the light at the flower’s own scale, to multiply into Picture when Lit By is the Light Engine.' },
    set: { species: 'Which flower, in an order where neighbours look alike; the last stop, Mixed, is the seed’s choice from one habitat (meadow, woodland, garden, spring).', view: 'From the face (0) through three-quarters to the side.', stage: 'Bud, open, past its best, wilted, seed head.', jitter: 'How unevenly its petals grow and lie.', size: 'How large in its cell.', flat: 'Pressed flat, as between pages.', part: 'Visitor (the last stop) draws what visits a flower instead, at Across and Down. The whole flower, one petal, or one leaf.', sheet: 'One flower filling the page, or a sheet of 4, 8 or 16 different ones in cells, for Scatter.', stem: 'Its stem and leaves below it (seen from the side).', variant: 'Another flower on the same seed.', turn: 'Which way one flower’s head tips as View turns it from face-on (wire the Camera Dial’s Turn).', x: 'Where one flower stands, left to right (a sheet fills its cells).', y: 'Where it stands, top to bottom.', visitor: 'With Part at Visitor: which visitor — Seeded (the seed’s), a ladybird, a jumping spider, a hoverfly, an ant, aphids, a fallen petal or a seed’s fluff, drawn as maps like the flower (its colour the Petal Hue, its dark parts the Center Hue’s).', lit: 'Bloom (the default): the flower drawn lit from the dial. The Light Engine: its colours with no light in them, for the engine to light from Facing, Height, Gloss and Thickness (docs/prior-art/lit-maps.md).' },
    tips: ['Bloom’s sheet into Scatter (Picture Is: a sheet of 16; Picture’s Ground: black is clear): a field of flowers, no two alike.', 'Height into the Light Engine and Thickness into its translucency, with the light behind: petals glowing.'],
    see: ['part:scatter', 'part:material'],
  },
  grass: {
    line: 'A field of grass blade by blade, in two flat tones (the root’s and the tip’s), by clumps that share their height, lean and hue, leaning with one wind and bowed over where its gusts pass, shrinking toward a horizon: toon grass.',
    about: 'Toon grass, as the cel-shaded games draw it (docs/prior-art/cel-shaded.md §8): each blade a curve that tapers to its tip, upright at its root and bowing toward its tip, drawn in two flat tones, the Root Hue below and the Tip Hue over its upper part, a cel band and not a gradient. Blades grow in clumps (Clumps) that share their height, lean and hue, so a field is never even. One wind leans them all (Lean); the Wind input says how hard it blows from place to place (a slow Perlin), and where it blows hard the blades bow over and their tops catch the light, as Thoreau saw in a meadow, the pale bands that run across a field in wind (the Sheen Hue, and the Sheen output). Toward the Horizon the blades shrink, and where they would be too small to draw the field is its own smooth colour.',
    ins: { where: 'Where grass grows (white). Unwired: everywhere below the Horizon.', wind: 'How hard the wind blows, place by place (a slow Perlin for gusts). Unwired: still air.', 'root hue': 'The blades’ lower tone, and the ground between them.', 'tip hue': 'Their upper tone.', 'sheen hue': 'The light a bowed blade’s top catches in a gust.' },
    outs: { picture: 'The field, in its hues (its ground the field’s own colour).', mask: 'Where the grass is: the Where input, and blades that reach above it.', height: 'Each blade standing above the ground, its tip highest: for the Light Engine.', sheen: 'Where gusts bow the blades over: screen the Sheen Hue through it.' },
    set: { count: 'How thickly the blades grow.', height: 'How long the nearest blades are.', horizon: 'How far down the page the field begins: the blades shrink toward it.', lean: 'Which way the wind leans them (50: upright; above to the right, below to the left).', bend: 'How far a gust bows the blades over, and how much light their tops catch.', clumps: 'How large the clumps that share a height, lean and hue.', variety: 'How much the clumps differ in hue.', variation: 'Another field from the same seed.' },
    tips: ['A slow Perlin through Levels into Wind, and the Sheen output as the mask of a Screen of the Sheen Hue: gusts running across the field.', 'Where from a Threshold of a Gradient raised by a Perlin: grass only on the hills.'],
    see: ['part:perlin', 'part:material', 'part:threshold'],
  },
  specimen: {
    line: 'A whole plant of one of Bloom’s species, as a herbarium sheet or a botanical plate shows it: root down, its leaves by their real outline and arrangement, its flowers in several views among buds and seed; one plant, a sheet of them in cells, or several laid side by side on the page.',
    about: 'Bloom draws a flower; Specimen draws the plant it grows on, from the species’ own habit (docs/prior-art/botanical-specimens.md). An oxeye daisy is a basal tuft of spoon-shaped leaves, toothed leaves clasping a nearly bare stem, one head; a poppy is pinnatifid leaves, bristly stems and a nodding bud on a hooked stalk; a foxglove is a rosette of big crenate leaves and a one-sided raceme of bells, open below and in bud above; an iris is a fan of swords from a rhizome; a cherry is a woody twig with clusters of long-stalked flowers from its spurs. Each leaf is drawn from a width profile along a midrib that bends, its two halves unequal, its margin toothed as the species’ is, divided as it is (pinnatifid, pinnate, finely dissected, ternate, palmate, trifoliate), and set on the stem as it is (alternate, opposite, whorled, basal), shrinking up the stem. One leaf on each plant is turned to show its paler underside, the lowest ones brown at the tip, and the stems taper, lean and recover, with hairs or prickles where the species has them. The flowers are Bloom’s, so a rose here is the rose of every floral surface. Its outputs are Bloom’s, and lit the same way.',
    ins: { 'light from': 'The light’s direction (wire the Light Dial). Unwired: the page’s dial.', 'petal hue': 'The petals’ colour. Unwired: the species’ own.', 'tip hue': 'Their tips’ colour.', 'center hue': 'The disc, the stamens, the eye.', 'foliage hue': 'Leaves, stems, sepals and bracts; roots and wood are drawn from it.' },
    outs: { picture: 'The plant(s), in their hues, on black.', mask: 'Where they are (white).', height: 'How near each part stands: flowers and buds highest, leaves and stems lower, a vein sunk, an edge falling away.', thickness: 'Thin leaves and petals, thick stems, roots and buds: the Light Engine’s translucency.', center: 'The flowers’ discs, stamens and eyes.', petals: 'A grey for each petal of each flower.', gloss: 'What shines: a glossy leaf (peony, cherry), a capsule, a buttercup; matte hairy stems.', facing: 'Which way each part faces, for the Light Engine.' },
    set: { species: 'Which plant, in Bloom’s order; the last stop, Mixed, takes each plant from one habitat (meadow, woodland, garden, spring).', view: 'How its flowers are turned: more face-on (0) or more in profile (100). Each flower still has its own turn.', stage: 'Younger plants carry more buds, older ones spent flowers and seed (a poppy’s capsule, Queen Anne’s lace curled into a bird’s nest).', jitter: 'How much each stem wanders and each leaf and petal differs.', size: 'One plant: how large on the page. On the Page: how tall each plant stands.', flat: 'Pressed: leaves fold rather than foreshorten, as in a press.', sheet: 'One plant, or a sheet of 4, 8 or 16 in cells (a different plant in each) for Scatter to throw.', page: 'Lay this many plants side by side on the page, root down, as a collector lays them (0: one plant, or the sheet).', variant: 'Another plant from the same seed.', x: 'One plant: where across the page.', y: 'One plant: where down the page.', turn: 'Leans the plants (50: upright).', lit: 'Specimen lights its flowers as Bloom does; or leaves them unlit for the Light Engine to light from the maps.' },
    tips: ['On the Page 3 into Imprint, Medium Cyanotype: Anna Atkins’ plates, the plants white where they lay.', 'Sheet of 8 into Scatter (Picture Is: a sheet of 8; Picture’s Ground: black is clear): a field of whole plants, each different.'],
    see: ['part:bloom', 'part:imprint', 'part:scatter'],
  },
  network: {
    line: 'A network with loops, not a tree: nodes where the map allows, joined one of six ways (a tree with loops added back, the relative or Gabriel graph, a slime mould’s tubes, streets, or faces split order by order), each line as wide as the flow it carries from the hubs, routed from organic curves to circuit traces at 45° and 90°, with pads, buses and pulses.',
    about: 'A Lichtenberg figure, and a leaf drawn by open space colonization, are trees: every tip a dead end, nothing joined again. Real networks keep loops (docs/prior-art/veins-network.md): a leaf’s veins close into areoles so sap can go round an injury (Katifori 2010), a slime mould’s tubes link its food the way a rail network links cities (Tero 2010), streets snap to the roads they meet and close blocks (Parish & Müller 2001). Network throws its nodes where its map allows, a little past every edge of the page so it runs off the page; picks its hubs; joins the nodes by its Weave; counts how much each line carries from the hubs (the union of shortest-path trees) and widens it by Murray’s law; then routes each line, from curves through straight lines to circuit traces at 45° and 90°.',
    ins: { where: 'Where nodes may land (white: anywhere). Unwired: anywhere.', ways: 'The grain lines bend along and streets follow (Growth Medium’s Ways). Unwired: no grain.', 'hubs at': 'The brightest spots become hubs (the Poem’s Punctuation). Unwired, or dark: the seed’s hubs.', 'flow from': 'The side the trunks run from (the Light Dial’s Direction). Unwired: the page’s dial.' },
    outs: { lines: 'Every line, white, at its width.', core: 'A thin line down the middle of each, for a hot core.', order: 'Each line grey by the flow it carries: trunks white, capillaries dark.', nodes: 'Pads, vias and beads at the junctions and ends.', pulses: 'Bright heads with fading tails, running away from the hubs.', loops: 'Each closed space between the lines in its own grey (a space open to the page’s edge stays black): a Threshold picks some to inlay.', height: 'The lines raised, pads domed, via holes sunk, for the Light Engine.' },
    set: { weave: 'How the nodes are joined: Tree + Loops (a tree, then the loops that save the most way round), Relative (long irregular loops), Gabriel (quads and pentagons), Slime (tubes that thicken with flow between the hubs), Streets (roads grown along the ways, closing blocks), Subdivided (faces split by thinner chords, order by order, as a leaf’s).', nodes: 'How many nodes on the page.', even: 'Clumped (0) to evenly spaced (100).', loops: 'From a tree (0) to every candidate line kept (100).', hubs: 'How many hubs the flow comes from.', order: 'How much wider the trunks are than the capillaries; for Subdivided, how many orders.', style: 'Organic (curves, tapering into the ends) to Circuit (45° and 90°, constant width, a pad at every junction and end).', wander: 'How far the curves and streets wander.', width: 'The lines’ width.', pads: 'How big the pads are (0: none).', bus: 'How many of the busiest trunks run as buses, lines side by side (at the circuit end).', pulses: 'How many pulses run along the lines.', variant: 'Another network from the same seed.' },
    tips: ['Lines into a Blend over a material, Height into the Light Engine, then Glow on Core, Nodes and Pulses: Veins of Light.', 'Loops through a Threshold as a Blend’s mask: some of the closed spaces inlaid with a second material.'],
    see: ['part:matrix', 'part:glow', 'part:material'],
  },
  lensblur: {
    line: 'A picture seen through a real lens focused at one distance: each point spreads into a disc as wide as the thin lens makes it, from its depth (black near, white far), so things in front of the focus blur fast and things behind it level off; lights keep their discs (bokeh), round or bladed.',
    about: 'A lens focused at one distance draws a point at any other distance as a disc, the circle of confusion; by the thin lens its width goes as |1 − (focus distance)/(distance)|, so it has no bound in front of the focus and levels off behind it (docs/prior-art/florals.md §8e). Lens Blur reads the depth map as distances on a log scale (a macro scene runs from millimetres to the far hedge), works out every point’s disc, and gathers: each point collects its neighbours on a spiral, a neighbour counting where its own disc reaches; one behind may reach no further than twice this point’s own disc, so a sharp edge stays sharp in front of blurred lights while a blurred leaf in front spreads over it. Lights brighter than the rest are brighter than white before the gather, as a sensor sees them, so they keep their discs. It runs on the GPU where the device has one.',
    ins: { picture: 'The scene, everything sharp.', depth: 'How far each point is: black near, white far. Unwired: all far.' },
    outs: { picture: 'The scene through the lens.', blur: 'How large each point’s disc is: white the largest.' },
    set: { focus: 'The depth in focus (as the depth map counts it: 0 the nearest, 100 the farthest). Takes a map.', aperture: 'How wide the lens is open: 0 a pinhole (all sharp), 100 wide open (the focus a sliver, large discs).', size: 'The largest disc a far point makes, wide open (in tenths of a percent of the page’s shorter side: 100 is a tenth of it).', blades: 'The aperture’s shape: round, or 5 to 9 blades (the discs become polygons).', turn: 'Turns the blades.', highlights: 'How much brighter than white the lights are before the gather (their discs stay bright).' },
    tips: ['Paint the scene sharp, paint its depth beside it (the far things white, the flower grey, a leaf near the lens black), and let Lens Blur focus it: Macro Bloom.', 'Wire Focus from a slider to pull focus through the scene.'],
    see: ['part:blur', 'part:bokeh', 'part:motionblur'],
  },
  scrolllands: {
    line: 'The lands of an ink scroll, standing on the scroll’s own ridges: towers out of the mist, a great curling wave, snow, a bamboo grove, a village, a great tree over terraced fields, or a cursed land. Maps only (ink, wash, water, bare paper, accent and blossom), for a graph to lay each in its hue.',
    about: 'Sunrise Scroll’s lands (docs/prior-art/scroll-lands.md). Ink painting builds depth by tone: the five grades of ink, clear far and charred near, mist between the distances, and one tiny thing (a walker, a boat) for the scale. This part reads the scroll’s bands (its far ridge to its near one) from their masks, finds each band’s crest, and stands the land’s things on them: what stands on a far band is paler and is hidden by the bands in front of it, exactly as the scroll is. The seed picks the land (or Land does): Peaks (nothing added: the scroll as it was), Misty Peaks (towers washed darkest at their tops and gone to paper at their feet, a few axe-cut strokes and moss dots, pines, bands of mist), Coast (the sea in front in rows of arcs, a great wave curling in from one side, its claws of foam, a small wave behind, boats), Snowy North (snow left bare under every crest, the sky darkened to the hills, flakes, laden pines), Bamboo (a grove in three depths, jointed stalks, leaves pressed and lifted in twos, threes and fives), Village (houses where a hillside shows, a gate, now and then a pagoda, a cloud band), Great Tree (a vast trunk with its rope and paper streamers, a crown of blossom or evergreen, terraced fields across the near band), Cursed (a miasma rising from the ground, black blots, dead trees, ash).',
    ins: { far: 'The farthest band’s mask (white where it stands). Unwired, with every band unwired: five ridges of its own.', 'band 2': 'The second band’s mask.', 'band 3': 'The third band’s mask.', 'band 4': 'The fourth band’s mask.', near: 'The nearest band’s mask.' },
    outs: { ink: 'The brush’s lines and dark marks: lay it in the Ink Hue.', wash: 'The land’s colour laid flat (towers, roofs, crowns, terraces): lay it in the land’s hue.', water: 'The sea and the wave: lay it in a water hue.', paper: 'What is left bare: snow, foam, mist, walls, the rope: lay it in the paper’s hue.', accent: 'A gate’s vermilion, the miasma: lay it in an accent hue.', bloom: 'Blossom: lay it in a blossom hue.' },
    set: { land: 'Which land: at 0 the seed’s; then, along the range, Peaks, Misty Peaks, Coast, Snowy North, Bamboo, Village, Great Tree, Cursed (every eighth of the range one more).', amount: 'How much of the land: how many towers, waves’ claws, stalks, houses, steps of field; how deep the snow.', scale: 'How large its things stand.', variant: 'Another land of the same kind.' },
    tips: ['Lay its maps in order over the scroll, each through a Blend with the map as its mask: Wash in the Mountain Hue, Water in the Sky Hue, Accent in the Sun Hue, Bloom in the Blossom Hue, Paper in the Paper Hue, Ink last in the Ink Hue.', 'Unwired, it makes ridges of its own: wire only Ink over a paper colour for a quick ink sketch of a land.'],
    see: ['part:blend', 'part:profile', 'part:curve'],
  },
  streamers: {
    line: 'Ribbons swept along curves in 3D space and seen through a camera: gusts that run with the wind and end in a tightening curl, spirals, loops or waves, near ones large and far ones small, twisting to show both faces. Maps only (the ribbons, how they face the light, which face, how near), for a graph to light in bands.',
    about: 'The wind of the great cel-shaded sailing game was not painted on its sky: it was ribbons in the world, a curve whose every point was doubled into two and spread apart, most often a spiral whose radius falls fast at first and slower after, a few copies side by side, the ends faded (docs/prior-art/cel-shaded.md §5). Streamers builds them that way: each gust placed at a depth where its map allows (never under the sea), pathed by its Shape, made a ribbon that spreads in the plane it bends in and turns round itself by Twist, and seen through a camera level with the horizon. It hands on maps, not colour, so a graph lights the ribbons in bands, as cel shading does.',
    ins: { where: 'Where gusts may start on the page (white: anywhere). Unwired: anywhere.', 'blow from': 'The wind’s way (wire the Light Dial’s Way, or a number): up the page is away from the eye. Unwired: the dial’s.', 'light from': 'Where the light comes from, across; its height is the dial’s height. Unwired: the dial’s.' },
    outs: { ribbons: 'The ribbons, white, their ends fading.', facing: 'How squarely each point of a ribbon faces the light (the face turned to the eye): light where it does.', side: 'Which face shows: the front white, the back black (for a second tone).', depth: 'How near: near ribbons light, far ones dark.' },
    set: { shape: 'The path: Gust (runs with the wind and ends in a curl that tightens), Spiral (coils round an upright axis), Loop (loops once and runs on), Wave (rises and falls), Mixed (the seed picks each).', count: 'How many gusts.', strands: 'Up to how many strands run side by side in a gust.', length: 'How long each gust runs.', curl: 'How many turns the curl makes, and how wide it starts.', width: 'The ribbons’ width.', twist: 'How far each ribbon turns round itself along its length (0: flat in the plane it bends in).', depth: 'How far the farthest gusts lie.', horizon: 'Where the horizon is, down the page (wire the same number the sea uses).', variant: 'Other gusts from the same seed.' },
    tips: ['Facing through a Posterize into a Gradient Map (shadow, key, bright), its back face (Side) a shade darker, cut out by Ribbons: the wind of Windward Sea.', 'Shape Spiral, Count low, Width high: a whirlwind’s ribbons.'],
    see: ['part:posterize', 'part:gradmap', 'part:flowlines'],
  },
  roomcaster: {
    line: 'An empty place built for passing through, cast as a ray-caster casts one: a corridor, a lobby, the poolrooms, a garage. The seed picks the kind, its layout, its lights and where the camera stands; it hands on which surface each point is, how far, the light, each surface’s pattern, the lamps, the water and the shade.',
    about: 'Liminal spaces (docs/prior-art/liminal-spaces.md) are places made for crowds and passing through, seen empty: the Backrooms’ yellow lobby, the poolrooms, hotel corridors at night, a school after hours. The Room Caster lays one out on a grid of cells, walls a full storey high, and casts it as old games did: each pixel’s ray walks the grid until it meets a wall, the floor or the ceiling. Its light comes only from its lamps, spread through the open cells, so it never shines through a wall; the far end falls into the dark. Rules from the prior art: nobody there, familiar but a little off, repetition with no landmark, never an arrival, the end hidden.',
    ins: { turn: 'Turns the camera from where the seed looks (wire the Camera Dial’s Turn).', view: 'How level it looks: level at 1, tipped down toward 0 (the Camera Dial’s View).', zoom: 'Narrows the lens (the Camera Dial’s Zoom).' },
    outs: { surface: 'Which surface each point is: the dark 0, floor ¼, ceiling ½, wall ¾, trim 1 (doors, wainscot, lockers, a pool’s edge): a Gradient Map in bands gives each its hue.', depth: 'How far each point is: 0 near, 1 where the dark takes it.', light: 'The light reaching each point from the lamps.', pattern: 'Each surface’s own pattern and tone: tiles and grout, carpet, stripes, concrete, the drop ceiling’s grid.', lamps: 'The lamps themselves (the dead ones faint).', water: 'The water in the pools.', shade: 'How each face turns from the light: floors full, ceilings less, walls by their way.' },
    set: { kind: 'Which kind of place: Seeded (the seed’s), or one for every seed: Lobby, Warehouse, Tunnels, Poolrooms, Hotel, School, Hospital, Subway, Garage, Mall, Office.', reach: 'How far the place goes before the dark.', ceiling: 'How high the ceiling is, within the kind’s own range.', width: 'How wide a corridor is.', lights: 'How many of the ceiling’s lamp slots hold a lamp.', failing: 'How many lamps are dead.', strange: 'How often something is a little off: a ceiling too low, a corridor too long, the camera tilted.', variant: 'Another place on the same seed.' },
    tips: ['Multiply Pattern into a Gradient Map of Surface, then multiply in Light through a Gradient Map from your darkest hue to your lamp’s: a lit room.', 'Glow on Lamps blooms the fluorescent tubes.'],
    see: ['part:camdial', 'part:gradmap', 'part:glow'],
  },
  spikes: {
    line: 'A starfield as a space telescope sees it: the brightest few with diffraction spikes (Webb’s six and two, or Hubble’s four), soft stars and pinpoints; the spikes alone, and their outer parts, to colour apart.',
    about: 'A telescope’s mirror and the struts that hold its second mirror spread a bright star’s light into spikes. Webb’s eighteen hexagonal segments give six long spikes (at 90°, 30° and 150°, each with its opposite) and its vertical strut two short horizontal ones; Hubble’s four struts give four. A spike fades as it goes out, beaded where the gaps between segments break it, and a brighter star throws longer spikes. Only the brightest few have them: the rest are soft stars and pinpoints (docs/prior-art/space-scenes.md B.1).',
    ins: { where: 'Where stars may fall (white: anywhere). Unwired: anywhere.' },
    outs: { stars: 'Every star, spikes and all.', spikes: 'The spikes alone.', tips: 'The outer half of each spike, to tint (a longer wavelength spreads wider, so a spike reddens toward its tip).' },
    set: { style: 'Webb (six and two spikes) or Hubble (four).', count: 'How many stars have spikes.', length: 'How long the spikes are.', dots: 'How many other stars.', turn: 'Turns every spike a little (a telescope that rolled).', variant: 'Another sky on the same seed.' },
    tips: ['Screen the stars through a Glow over dust for a Webb picture.', 'Gradient Map the tips toward red: Webb’s spikes redden outward.'],
    see: ['part:scatter', 'part:glow'],
  },
  orbs: {
    line: 'Worlds in the light: a planet’s disc, its terminator from the dial, bands or continents or craters wrapped round it, rings with a near and a far half and their shadows, the air at its rim; framed by the seed.',
    about: 'Pixel artists draw a planet as a disc lit from one side: the light on the sphere under the disc gives the terminator, and a pattern wrapped round the sphere (bands for a gas giant, continents, ice, craters, cracks of lava) gives it a world. Orbs makes those as grey maps, for a Posterize and a Gradient Map to colour (docs/prior-art/space-scenes.md). The seed frames the scene: nothing at all, one world on a third of the page with moons, a close one cropped by the page, a horizon (the world below, its lit limb toward the page), an eclipse (a dark disc before a star, its corona streaming), a belt of rocks, a little system of worlds, a black hole (its accretion disc crossing it, the far side of the disc bent up round it, a thin photon ring), or a pulsar (a small fierce star, two beams along its axis, ripples spreading round it). A ring is a flat annulus through the world’s centre: its near half crosses in front, its far half passes behind, the world casts its shadow on the ring and the ring on the world.',
    ins: { 'light from': 'The light’s direction (wire the Light Dial’s Direction). Unwired: the page’s dial.', 'light height': 'How low the light is (the Light Dial’s Height): high lights a world’s face, at the rim half of it. Unwired: the page’s.' },
    outs: { bodies: 'Where the worlds are (white): planets, moons, rocks, a black hole’s disc, a pulsar.', shade: 'The light on them and on their rings, their shadows on each other.', surface: 'Each world’s pattern: bands, continents, ice, craters or lava (and the rings’ bands).', rings: 'Where the rings show.', glow: 'The air at each rim, brighter on the lit side; an eclipse’s star and corona; a black hole’s photon ring; a pulsar’s beams and ripples.', height: 'How far each point of a world stands toward you, for a relief.', 'each body': 'A grey for each world, the moons darker, to colour them apart.' },
    set: { world: 'What kind of world: Seeded (the seed’s), a gas giant, rocky, ice, cratered, or molten.', frame: 'How the seed frames them: Seeded, or one framing for every seed.', size: 'How big the worlds are.', moons: 'How many moons (and how many rocks in a belt).', ring: 'How likely a world is ringed, and how wide its rings.', detail: 'How fine the pattern on each world.', turn: 'Tilts every world’s axis.', variant: 'Another framing on the same seed.' },
    tips: ['Multiply Shade by Surface, then Pixelate, Posterize and a Gradient Map: Pixel Space’s worlds.', 'Wire Height into a Simple Lighting for worlds with relief.'],
    see: ['part:pixelate', 'part:posterize', 'part:dial'],
  },
  surface: {
    line: 'The end of every graph: whatever reaches it is the texture. One per graph.',
    about: 'The Surface is where a graph comes out. Its picture input is the texture; its height input (optional) is lit by the page’s dial so the texture looks raised. Four more inputs make it a material: how much it reflects, how blurred the reflection is, how metallic it is, and where it glows. Each is a gray map, so one surface can be part polished metal and part matte stone. Leave them unwired and the Surface draws as it always has.',
    ins: { image: 'The texture.', height: 'Optional heights, lit by the dial.', reflectivity: 'How strongly it reflects the light (white: a strong highlight; black: hardly any). Unwired: 0.6.', 'reflection blur': 'How soft the highlight is: black, a sharp mirror glint; white, a broad sheen.', metallic: 'Where it is metal: little diffuse light, and a highlight in its own color, as gold or copper shines.', emission: 'Where it glows with its own color, whatever the light.' },
    set: { name: 'The surface’s name, shown on the page and used when you keep it.', ground: 'Gray: the page tints and blends it with its hues. Color: shown in its own colors.', size: 'Scales every distance in the graph.',
      aa: 'Smooths hard edges that step across the grid. Off: as drawn. Edges only: the steps smoothed along each edge, quickly. All pixels: the whole graph drawn on a grid twice as fine, then smoothed (up to four times the work; a heavy graph keeps its usual grid).' },
    tips: ['A graph with crisp edges (Threshold, Bricks, Polygon, Blocks) looks stepped at the edges; Edges only fixes most of that for little cost. Use All pixels where fine lines matter.'],
    see: ['surface', 'resolution'],
  },
};


/* ==== athanorWiki.js ==== */
const wkEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const WIKI_KINDS = { field: ['gray map', 'graymap'], image: ['picture', 'picture'], colour: ['color', 'color'], value: ['number', 'number'], curve: ['curve', 'curve'] };






const WIKI_TREE = [
  { id: 'start', title: 'Getting started', walk: true, subs: [{ pages: ['welcome', 'first', 'reading'] }] },
  { id: 'data', title: 'Data and wires', subs: [
    { title: 'The kinds of data', pages: ['kinds', 'graymap', 'picture', 'color', 'number', 'curve', 'convert'] },
    { title: 'Ports and settings', pages: ['ports', 'required', 'mapping', 'ranges'] }] },
  { id: 'tech', title: 'Techniques', subs: [
    { title: 'Combining layers', pages: ['masks', 'blendmodes'] },
    { title: 'Light, chance and size', pages: ['heights', 'seeds', 'resolution'] }] },
  { id: 'page', title: 'Your surface on the page', subs: [{ pages: ['controls', 'surface', 'poem', 'keeping'] }] },
  { id: 'editor', title: 'Using the editor', subs: [
    { title: 'Mouse, touch and menus', pages: ['mouse', 'touch', 'menus'] },
    { title: 'Organizing a graph', pages: ['tidy', 'groups', 'limits'] }] },
  { id: 'parts', title: 'Parts', parts: true },
  { id: 'glossary', title: 'Glossary', subs: [{ pages: ['glossary'] }] },
];
 
function wikiPlace(id){
  id = String(id);
  if(id.startsWith('part:') || id.startsWith('cat:')) return { sec: WIKI_TREE.find(t => t.parts), sub: null };
  if(id.startsWith('sec:')) return { sec: WIKI_TREE.find(t => 'sec:' + t.id === id) || null, sub: null };
  for(const sec of WIKI_TREE) for(const sub of sec.subs || []) if(sub.pages.includes(id)) return { sec, sub };
  return null;
}

const WIKI_ARTICLES = [

  { id: 'welcome', group: 'Start here', title: 'What the Athanor is', body: `
<p>The Athanor is a <b>node editor</b> for making surface textures. Instead of painting a texture, you build a small machine that makes it: a chain of <b>parts</b> (nodes), each doing one simple job, joined by <b>wires</b> that carry the result of one part into the next.</p>
<p>If you have used filters in a photo editor, you already know the idea. Blur, Levels, a color gradient: each is one step. A node editor lets you chain those steps, branch them, and combine them, and keeps the whole recipe editable. Change a setting at the start and everything after it updates.</p>
<h3>Key facts</h3>
<ul>
<li>A graph is read <b>from left to right</b>. Parts on the left make something; parts to their right change it; the <b>Surface</b> at the far right is where the texture comes out.</li>
<li>Every part shows a <b>small preview</b> of what it makes, so you can see each step.</li>
<li>Wires carry one of <b>five kinds of data</b>: gray maps, pictures, colors, numbers and curves. See [[kinds]].</li>
<li>The app’s own textures are graphs (all but Deep Field). <b>Open</b>, in the bar, opens any of them, so you can see how they are made and borrow their parts. On the page, <b>🜉 Edit in the Athanor</b> under the Surface opens the one you are using, at its sliders and hues.</li>
<li>Nothing here can break your page: undo and <b>Revert</b> are always there. The Athanor is a workbench with a graph of its own, kept in this browser until you open another. The page shows it only when it is the page’s surface: the bar says <b>✓ Applied</b> when it is (then every change shows on the page as you make it), and <b>⇱ Apply</b> puts it there. <b>Keep</b>, beside it, saves it under a name too. Choosing another surface for the page, even one you kept, leaves the bench as it was.</li>
</ul>
<p>The same way of working runs Blender’s shader nodes, Substance Designer, Houdini, Nuke and Filter Forge. What you learn here carries over.</p>
<p>New to this? Start with [[first|your first surface]].</p>` },
  { id: 'first', group: 'Start here', title: 'Your first surface, step by step', body: `
<p>This walk-through builds a simple colored, lit stone in about five minutes. It touches every basic idea once.</p>
<h3>1. Start clean</h3>
<p>Open <b>⋯</b> in the bar and choose <b>Clear the grid</b>. Only the <b>Surface</b> is left: the end of every graph.</p>
<h3>2. Make a pattern</h3>
<p>Open <b>＋ Parts</b>, find <b>Perlin Noise</b> (in Noise), and add it. Its preview shows soft gray hills. Wire its output (the dot on its right edge) into the Surface’s <b>picture</b> input (a dot on the Surface’s left edge). The big preview in the corner now shows the noise: you have made a texture.</p>
<p>With a mouse, drag from dot to dot. On a touch screen, tap the noise’s output dot, then the Surface’s <b>picture</b> dot. See [[mouse]] and [[touch]].</p>
<h3>3. Shape it</h3>
<p>Add <b>Levels</b> (in Shape) and put it between the two: noise → Levels → Surface. Wiring Levels’ output into the Surface replaces the old wire, because an input takes only one. Raise <b>Black Point</b> and the noise becomes darker blotches with brighter peaks. This is the heart of node work: <b>generate, then shape</b>.</p>
<h3>4. Color it</h3>
<p>Add a <b>Gradient Map</b> (Light &amp; Color) after Levels. It turns each gray into a color from its list: black takes the first color, white the last. You now have a color picture instead of a gray map. See [[graymap]] and [[picture]] for the difference.</p>
<h3>5. Light it</h3>
<p>Add a <b>Light Engine</b> (Light &amp; Color). Wire the Gradient Map into its <b>picture</b>, and the Levels output into its <b>height</b> as well. One output can feed many inputs. Wire the Light Engine into the Surface. Turn the light dial on the page: the hills cast shadows. See [[heights]].</p>
<h3>6. Put a control on the page</h3>
<p>Add a <b>Knob</b> (Inputs), name it “Roughness”, and wire it into the Perlin Noise’s <b>Roughness</b> ⚙ port. Press <b>⇱ Apply</b> (unless the bar already says Applied): the Surface section of the page now has a Roughness slider. See [[controls]].</p>
<h3>7. Keep it</h3>
<p>Press <b>Keep</b> and give it a name. It joins Your Surfaces in the surface menu. See [[keeping]].</p>` },
  { id: 'reading', group: 'Start here', title: 'Reading a graph', body: `
<p>A graph shows its own working. To understand one you didn’t build, follow it the way the data flows.</p>
<ol>
<li><b>Find the Surface</b> at the right. What is wired into its <b>picture</b> is the final picture.</li>
<li><b>Walk back</b> along that wire. Each part’s preview shows what it hands on; compare it with the preview of the part before it to see what that part did.</li>
<li><b>Look at the colors.</b> A wire’s color says what it carries (see [[kinds]]). A part’s title color shows what it makes.</li>
<li><b>Look at the ⚙ ports.</b> A wire into a setting means something else is driving it: a Knob from the page, the light dial, or a map. See [[ports]].</li>
<li><b>Open a part’s page.</b> Its menu (right-click, or hold on touch) has <b>About this part</b>, which opens it here.</li>
</ol>
<p>Notes on the grid (the Note part) are the builder’s own explanations.</p>` },


  { id: 'kinds', group: 'Data and wires', title: 'The five kinds of data', body: `
<p>Everything that travels along a wire is one of five kinds. Ports and wires are colored by kind, so you can tell at a glance what goes where.</p>
<table class="wk-table"><tr><th>Kind</th><th>What it is</th><th>Typical use</th></tr>
<tr><td>${'{{k:field}}'}</td><td>A grid of numbers, one per point, each from 0 (black) to 1 (white).</td><td>Noise, masks, heights, amounts.</td></tr>
<tr><td>${'{{k:image}}'}</td><td>A grid of colors: three gray maps (red, green, blue) stacked.</td><td>Anything you see in color.</td></tr>
<tr><td>${'{{k:colour}}'}</td><td>One single color.</td><td>A hue, an ink, a tint.</td></tr>
<tr><td>${'{{k:value}}'}</td><td>One single number, from 0 to 1.</td><td>Driving a setting.</td></tr>
<tr><td>${'{{k:curve}}'}</td><td>A shape: for every input from 0 to 1, an output from 0 to 1.</td><td>Reshaping tones and gradients.</td></tr></table>
<p>The difference between a <b>map</b> and a <b>single value</b> is the most important one: a gray map can be different at every point of the page; a number is the same everywhere. That is why a gray map can be used as a mask, and a number can’t.</p>
<p>Any output can be wired into any input. When the kinds differ, the value is converted on the way: see [[convert]].</p>` },
  { id: 'graymap', group: 'Data and wires', title: 'Gray maps', body: `
<p>A <b>gray map</b> is the basic material of the Athanor. It is a grid covering the page, with one number at every point, from 0 to 1. It is shown as gray: 0 is black, 1 is white, 0.5 is middle gray.</p>
{{fig:graymap}}
<p>The same gray map can mean very different things depending on where it is wired:</p>
<ul>
<li>As a <b>mask</b>, white means “here” and black means “not here” (Mix, Blend). See [[masks]].</li>
<li>As a <b>height map</b>, white is high and black is low (Light Engine). See [[heights]].</li>
<li>As an <b>amount</b>, it sets how strong something is at each point (a setting driven by a map). See [[mapping]].</li>
<li>As something to <b>color</b>, each gray picks a color (Gradient Map, Tint). See [[picture]].</li>
</ul>
<h3>Key facts</h3>
<ul>
<li>Most generators (noise, cells, waves) make gray maps.</li>
<li>Most filters in <b>Shape</b> (levels, blur, warp, threshold) take and give gray maps.</li>
<li>Working in gray first and coloring last keeps graphs simple: shape the pattern, then decide its colors.</li>
</ul>` },
  { id: 'picture', group: 'Data and wires', title: 'Pictures', body: `
<p>A <b>picture</b> is a color image. On a screen, every color is a mix of red, green and blue light, so a picture is really <b>three gray maps stacked together</b>: one says how much red there is at each point, one green, one blue. Where all three are 1, you see white; where all three are 0, black; where only red is high, red.</p>
{{fig:picture}}
<p>That is why the two kinds convert so easily:</p>
<ul>
<li>A <b>gray map wired into a picture input</b> becomes a gray picture: the same map used for red, green and blue.</li>
<li>A <b>picture wired into a gray input</b> becomes its brightness (luminance), so a colored texture can be used as a mask or a height.</li>
</ul>
<h3>Where pictures come from</h3>
<p>Most pictures are made in the graph, but one comes from the page: <b>Page Backdrop</b> brings in the backdrop (its color, or its gradient top to bottom), so a surface can be made of the page itself and change when the backdrop does. Circuit Board draws its board on it.</p>
<h3>Turning gray into color</h3>
<p>Parts in <b>Light &amp; Color</b> make pictures from gray maps: <b>Tint</b> and <b>Color Ramp</b> (two colors), <b>Gradient Map</b> (up to five), <b>Spectrum</b> (a rainbow). The Light Engine takes a picture and lights it.</p>
<h3>Working with channels</h3>
<p><b>Split Channels</b> takes a picture apart into its red, green, blue and brightness gray maps; <b>Merge Channels</b> puts three gray maps back together. With them you can process one channel at a time, or build a picture from three different maps.</p>
<h3>The Surface’s ground</h3>
<p>A Surface set to <b>gray</b> treats whatever arrives as a gray map and lets the page color it with its own hues. A Surface set to <b>color</b> shows the picture as it is. See [[surface]].</p>` },
  { id: 'color', group: 'Data and wires', title: 'Colors', body: `
<p>A <b>color</b> wire carries one color for the whole page. Colors come from <b>Hue</b> parts (the page’s hue pickers), <b>Accent</b> parts (the poem’s accent colors), the <b>Ink</b> part (the color the poem is written in), and the <b>Color</b> part (a hex code you type).</p>
{{fig:color}}
<p>Parts take colors through ports like <i>light hue</i>, <i>ink</i>, <i>glass hue</i>. When such a port is empty, the part uses its own default (often the page’s hue), so wiring a color in is a way to <b>override</b> it.</p>
<p>Using Hue parts rather than fixed colors lets whoever uses your surface recolor it from the page. See [[controls]].</p>` },
  { id: 'number', group: 'Data and wires', title: 'Numbers', body: `
<p>A <b>number</b> wire carries one value from 0 to 1, the same everywhere on the page. Numbers come from <b>Knobs</b> (page sliders), the <b>Light Dial</b>, <b>Number</b>, <b>Random Number</b> and <b>Seed</b>.</p>
{{fig:number}}
<p>Numbers are mostly wired into <b>⚙ setting ports</b>, where 0 means the setting’s lowest value and 1 its highest. See [[ports]] and [[ranges]].</p>` },
  { id: 'curve', group: 'Data and wires', title: 'Curves', body: `
<p>A <b>curve</b> is a rule for changing one number into another. Picture a graph: along the bottom, inputs from 0 to 1; up the side, outputs from 0 to 1. A straight diagonal line changes nothing; a line that rises quickly brightens the darks; a wave makes values go up and down repeatedly.</p>
{{fig:curve}}
<p>You meet curves in photo editors (the Curves adjustment) and in animation (easing). Here they do two jobs:</p>
<ul>
<li><b>Tone Curve</b> runs every value of a picture through a curve: Stairs posterizes softly, Wave makes bands.</li>
<li><b>Profile Gradient</b> shapes a gradient with a curve: an Impulse curve laid radially makes a raised ring; a Wave makes ripples.</li>
</ul>
<p><b>Curve</b> makes the basic shapes; <b>Curve Ops</b> repeats, flips, shifts or combines them. A curve wired where a gray map goes is laid across the page from left to right.</p>
<p>To draw a curve by hand, use a <b>Curve Control</b> (in Inputs). When your graph is the page’s surface, it becomes a small pad under the sliders: drag its points and the surface follows. See [[part:curvectl]].</p>` },
  { id: 'convert', group: 'Data and wires', title: 'When kinds don’t match', body: `
<p>You can wire any output into any input. When the kinds differ, the Athanor converts the value as it passes:</p>
<table class="wk-table"><tr><th>From</th><th>Into</th><th>Becomes</th></tr>
<tr><td>gray map</td><td>picture</td><td>A gray picture (the same map in red, green and blue).</td></tr>
<tr><td>picture</td><td>gray map</td><td>Its brightness.</td></tr>
<tr><td>color or number</td><td>a map or picture</td><td>A flat fill of that color or gray.</td></tr>
<tr><td>map or picture</td><td>number</td><td>Its average brightness (but see [[mapping]]: newer graphs use it point by point).</td></tr>
<tr><td>anything else</td><td>color</td><td>The input uses its own default.</td></tr></table>
<p>Converting is never an error, and it can be useful: a color wired into a ⚙ port gives its brightness as a number.</p>` },
  { id: 'ports', group: 'Data and wires', title: 'Inputs, outputs and ⚙ settings', body: `
<p>A part has three kinds of connection point:</p>
<ul>
<li><b>Inputs</b>, the dots on its left edge, take what the part works on. Each takes <b>one</b> wire; wiring a new one replaces the old.</li>
<li><b>Outputs</b>, the dots on its right edge, hand on its results. One output can feed <b>any number</b> of inputs. Some parts have several outputs (Cells gives distance, edges and a number per cell).</li>
<li><b>⚙ setting ports</b> sit beside most sliders. A wire there takes over the slider: the setting now follows whatever is wired in.</li>
</ul>
<h3>Key facts about ⚙ ports</h3>
<ul>
<li>A number wired in sweeps the slider’s <b>whole range</b>: 0 is its minimum, 1 its maximum. To use only part of the range, see [[ranges]].</li>
<li>A <b>gray map</b> wired in can set the value <b>separately at every point</b> (in graphs made with this version). See [[mapping]].</li>
<li>A setting can also be <b>bound</b> to a page slider or the light dial without a wire: use the setting’s menu.</li>
</ul>
<p>Some inputs are <b>required</b>: see [[required]].</p>` },
  { id: 'required', group: 'Data and wires', title: 'Required inputs', body: `
<p>Some parts can’t do anything without something to work on: Blur needs a map to blur, Levels a map to adjust. Their first input is <b>required</b>, and while it is empty the port shows <b>red</b>.</p>
<p>So the rest of the part still shows something useful, its preview uses a stand-in image (an exclamation mark) in place of the missing input. The stand-in never reaches the Surface. Wire something into the red port and the warning goes.</p>` },
  { id: 'mapping', group: 'Data and wires', title: 'Driving a setting with a map', body: `
<p>This is the idea that makes node editors powerful (Filter Forge calls it <b>parameter mapping</b>). A setting doesn’t have to be one value for the whole page: wire a <b>gray map</b> into its ⚙ port and the setting takes a different value at every point, read from the map.</p>
{{fig:mapping}}
<h3>An example</h3>
<p>Take a <b>Blur</b>. Its Radius is normally the same everywhere. Now wire a <b>Gradient</b> (left to right) into Radius’s ⚙: the left edge, where the gradient is black, isn’t blurred; the right edge, where it is white, is blurred fully; in between it grows steadily. A focus fall-off, made from two parts.</p>
<p>Other ideas: noise on a Threshold’s Cutoff for uneven edges; The Poem’s Distance on a Mix’s amount so a texture fades near the words; noise on Scatter’s Size.</p>
<h3>Key facts</h3>
<ul>
<li>It works where a part reads the setting point by point: on each part’s page those settings are marked <b>by point</b>. Settings that can’t vary (how many octaves, which shape) use the map’s average.</li>
<li>It works in graphs made with this version. Older graphs, and the app’s own textures, use the average, so they keep looking exactly as before.</li>
<li>Combine it with [[ranges]] to choose how far the setting moves.</li>
</ul>` },
  { id: 'ranges', group: 'Data and wires', title: 'Wire ranges (remapping)', body: `
<p>A wire into a ⚙ port normally sweeps the setting’s whole range. Often you want less, or want it reversed. A <b>wire range</b> sets the two values the setting takes at the wire’s lowest (0) and highest (1).</p>
{{fig:ranges}}
<h3>An example</h3>
<p>You put a Knob on the page and wire it into Perlin Noise’s <b>Roughness</b> (0–100). Above 50 the noise looks harsh, so half the slider is wasted. Open Roughness’s menu and choose <b>Set wire range…</b>: two sliders set what Roughness is with the wire at 0 and at 1. Leave the first at 0 and drag the second to 50. Now the whole slider sweeps 0 to 50.</p>
<p>Want the slider called “Smoothness” instead? Rename the Knob and set the range the other way round, 50 at 0 and 0 at 1 (or choose <b>Reverse the wire</b>): the slider at 0 now gives Roughness 50, and the slider at 100 gives Roughness 0.</p>
<p>One Knob can feed several settings, each with its own range, so a single slider moves them all by different amounts. The app’s textures do this often: open one from <b>Open</b> and look at the Knobs.</p>` },


  { id: 'masks', group: 'Building techniques', title: 'Masks, mixing and blending', body: `
<p>A <b>mask</b> is a gray map used to say where: white means yes, black means no, gray means partly. Most of the craft of combining textures is making good masks.</p>
{{fig:masks}}
<h3>Using a mask</h3>
<ul>
<li><b>Mix</b> shows picture A where the mask is black and picture B where it is white.</li>
<li><b>Blend</b> lays one picture over another with a blend mode, only where its mask is white.</li>
<li><b>Math › Multiply</b> keeps a gray map only where the mask is white.</li>
</ul>
<h3>Making a mask</h3>
<ul>
<li><b>Threshold</b> any map for a hard-edged one; <b>Levels</b> for a softer one.</li>
<li><b>Shape Mask</b>, <b>Border Mask</b> and <b>Gradient</b> for simple areas.</li>
<li><b>The Poem › Words</b> or <b>Distance</b> for masks around the text.</li>
<li><b>Grow &amp; Shrink</b> and <b>Blur</b> to tidy a mask’s edges.</li>
</ul>
<p>Masks combine like sets: <b>Max</b> of two masks is their union, <b>Min</b> their overlap, <b>Invert</b> the opposite. See [[blendmodes]].</p>` },
  { id: 'blendmodes', group: 'Building techniques', title: 'Blend modes', body: `
<p>A blend mode decides how a layer combines with what is beneath it. The same modes appear in every image editor.</p>
{{fig:blendmodes}}
<table class="wk-table"><tr><th>Mode</th><th>Effect</th></tr>
<tr><td>Normal</td><td>The layer covers what is beneath.</td></tr>
<tr><td>Multiply</td><td>Darkens: white leaves things unchanged, black makes black. For ink, shadows, grime.</td></tr>
<tr><td>Screen</td><td>Lightens: black leaves things unchanged. For light, glow, stars.</td></tr>
<tr><td>Overlay, Soft Light</td><td>Darkens the darks and lightens the lights; middle gray does nothing. For texture and grain.</td></tr>
<tr><td>Hard Light</td><td>Screens what is lighter than middle gray and multiplies what is darker; middle gray does nothing. Stronger than Overlay on a dark page.</td></tr>
<tr><td>Darken, Lighten</td><td>Keeps the darker (or lighter) of the two.</td></tr>
<tr><td>Difference</td><td>Shows how different they are; identical areas go black.</td></tr>
<tr><td>Color Dodge, Burn</td><td>Strong brightening or darkening, for glows and scorches.</td></tr></table>
<p>The whole Surface is also blended onto the page with the blend chosen under Surface.</p>
<p><b>A layer made to go over others</b> is drawn on middle gray, so the modes that leave middle gray alone (Screen once the gray is mapped to black, Overlay, Soft Light, Hard Light) show only what it adds. Under Glass is made that way: its <b>Glass Pane</b> adds only what the glass catches, so it can be the Upper of Two Surfaces over anything. In a graph you can go further and put the picture into the Glass Pane itself, which also bends it: <b>Open</b> › <b>Starters to take apart</b> › A Picture Under Glass.</p>` },
  { id: 'heights', group: 'Building techniques', title: 'Height maps and light', body: `
<p>A <b>height map</b> is a gray map read as a landscape: white is high, black is low. Lit from one side, it looks raised: the side facing the light is bright, the other side dark, and taller parts cast shadows. This is how flat textures become stone, paint and paper.</p>
{{fig:heights}}
<h3>Two ways to light</h3>
<ul>
<li>Wire a gray map into the <b>Surface’s Height</b>: the page lights it with its own dial.</li>
<li>Use the <b>Light Engine</b>: wire a picture (the color) and a height map (the shape). It adds cast shadows, shine, soft shading in crevices (ambient occlusion) and colored light. Use one or the other for the same heights, not both.</li>
</ul>
<h3>Tips for good heights</h3>
<ul>
<li><b>Blur</b> a height map a little: hard steps light badly.</li>
<li><b>Relief</b> on the Light Engine sets how tall the heights stand.</li>
<li><b>High Pass</b> keeps only fine detail, for grain without big hills.</li>
<li>Add maps together (Math › Add) to put small detail on top of big shapes.</li>
</ul>
<h3>Seeing the channels</h3>
<p>The menu under the preview shows one thing the Surface is made of at a time, as Filter Forge’s channels do. It is only a view: the page always shows the final picture.</p>
<ul>
<li><b>Final</b>: the finished picture, lit.</li>
<li><b>Height</b>: what is wired into the Surface’s Height, as gray (white high). Flat gray means nothing is wired there.</li>
<li><b>Normal</b>: the slopes the heights make, as colors, the way games store them in a normal map: flat ground is a soft blue (half red, half green, full blue), a slope facing right is redder and one facing up is greener. Hard steps show as bright seams.</li>
<li><b>Occlusion</b>: how much light reaches into the hollows: white where open, darker in the creases between bumps.</li>
<li><b>Specular</b>: the shine, where the dial’s light glances off a slope toward you.</li>
</ul>
<p>Normal, Occlusion and Specular are drawn at full contrast, gentle slopes steepened and the faintest shade stretched, so you see where each one falls; Final shows how strong it really is.</p>
<p>Try: a Cells into the Surface’s Height, then look at Normal while you Blur it, to watch the hard steps turn into slopes.</p>` },
  { id: 'seeds', group: 'Building techniques', title: 'Seeds, Variation and chance', body: `
<p>Random parts (noise, cells, scattered marks) aren’t truly random: they follow a <b>seed</b>, a number that decides the pattern. The same seed always gives the same picture, so a look can be saved and shared exactly.</p>
{{fig:seeds}}
<h3>Key facts</h3>
<ul>
<li>Every random part uses the <b>page’s seed</b> combined with its own place in the graph, so two copies of a part still differ.</li>
<li><b>⟳ Seed</b> (in the corner here, or beside the seed on the page) rolls a new seed: everything random changes together.</li>
<li><b>Variation</b> on a single part changes only that part’s pattern, leaving the rest of the graph as it is.</li>
<li>On the parts that draw one of the app’s whole textures, <b>Variation</b> at 0 draws exactly what the texture draws for this seed; any other number gives another of its kind.</li>
<li><b>Random Number</b> makes an ordinary setting part of the roll.</li>
</ul>` },
  { id: 'resolution', group: 'Building techniques', title: 'Size and resolution', body: `
<p>The same surface is drawn small in the preview and large (3072 pixels) when the page is saved, and it should look the same at both. So every distance in the Athanor (blur radius, line width, scale) is measured relative to the page, not in screen pixels.</p>
<p>The Surface’s <b>Size</b> scales every distance in the graph at once: at 200, everything is twice as large. It is the quickest way to make a texture coarser or finer.</p>
<h3>Anti-aliasing</h3>
<p>A graph is worked out on a grid of points, coarser than the saved image, and the grid is then smoothed up to the page’s size. A hard edge (a Threshold’s, a brick’s, a polygon’s) can only turn at a grid point, so where it runs at a slant it comes out in small steps. That is <i>aliasing</i>. The Surface’s <b>Anti-aliasing</b> setting deals with it, as Filter Forge’s menu of the same name does:</p>
<ul>
<li><b>off</b>: as drawn. Every graph made before the setting existed draws this way.</li>
<li><b>edges only</b>: finds where neighbouring points differ sharply, follows each edge to its ends, and blends the points along it, so the steps become a smooth line. Soft areas are left alone. It costs little. (The method is FXAA, a standard in games.)</li>
<li><b>all pixels</b>: draws the whole graph on a grid twice as fine, then smooths it. Edges are sharper and smoother, and fine lines hold. It is up to four times the work, so a heavy graph keeps the grid its budget allows.</li>
</ul>
<p>Some of the app’s own surfaces open with their Surface at <b>edges only</b>: Knotwork, Contour Map, Ruffled Growth, Fractured Glaze, Stained Glass, Dewy Webs, Rain on Water and Circuit Board, whose lines and borders are hard. Set it to <b>off</b> in one of them to see the steps it smooths.</p>
<p>Try: a Value Noise into a Threshold with Softness at 0, then compare the three.</p>` },


  { id: 'controls', group: 'The page and your graph', title: 'Putting controls on the page', body: `
<p>A graph is used on the page as the surface <b>From the Athanor</b> (<b>⇱ Apply</b> in the bar puts it there; when you press Done after changing a graph the page doesn’t show, the app asks whether to). The page shows only the controls you give it:</p>
<ul>
<li>Each <b>Knob</b> becomes one of the ten sliders under Surface, labelled with the Knob’s name. Its <b>Kind</b> makes the slider plain, a few named <b>steps</b> it locks to, an <b>angle</b> read in degrees and turned on a small dial beside the slider, or a <b>switch</b>, off or on.</li>
<li>Each <b>Hue</b> becomes one of the two hue pickers.</li>
<li>Each <b>Curve Control</b> becomes a pad under the sliders, where its curve is drawn by hand (two at most).</li>
<li>The <b>light dial</b> is always there for anything lit.</li>
</ul>
<h3>Key facts</h3>
<ul>
<li>Only Knobs and Hues whose wires <b>reach the Surface</b> appear. One left unconnected is hidden.</li>
<li>Choose which sliders matter. Two to four good controls are easier to use than six.</li>
<li>Give each Knob a [[ranges|wire range]] that keeps its whole slider useful.</li>
<li>The sliders appear in the order of their numbers. To move one, hold or right-click the Surface and choose <b>Order of the sliders…</b>: the Knob trades places with the one in the slider it moves to.</li>
</ul>` },
  { id: 'surface', group: 'The page and your graph', title: 'The Surface', body: `
<p>The Surface is the end of every graph. There is always exactly one: it can’t be deleted or copied, and Clear leaves a new one.</p>
<ul>
<li><b>picture</b>: the texture.</li>
<li><b>height</b> (optional): a gray map the page lights with its dial. See [[heights]].</li>
<li><b>reflectivity</b>, <b>reflection blur</b>, <b>metallic</b> and <b>emission</b> (optional): gray maps that make it a material. Reflectivity sets how strong the highlight is, Reflection Blur how soft, Metallic where it is metal (a highlight in its own color, little diffuse light), and Emission where it glows whatever the light. Unwired, the Surface draws as it always has.</li>
<li><b>Name</b>: the surface’s name on the page and on the shelf. Keeping it under a new name renames it here too.</li>
<li><b>Ground</b>: <i>gray</i> means the page tints it with its Light and Dark hues and blends it, like the app’s gray textures; <i>color</i> means it is shown in its own colors.</li>
<li><b>Size</b>: scales the whole graph. See [[resolution]].</li>
</ul>` },
  { id: 'poem', group: 'The page and your graph', title: 'Using the poem', body: `
<p>Surfaces here sit behind poems, so a graph can know where the words are. <b>The Poem</b> part hands on gray maps of the text: where the words are, how far each point is from them, and which line, stanza or rhyme each belongs to.</p>
<p>The most useful is <b>Distance</b>: 0 at the words, rising to 1 far away. Wired into a Mix’s amount (through Invert), it makes a texture fade near the text so the poem stays readable. Wired into Contour Lines, it makes rings spread from the words. <b>Open</b> › <b>Starters to take apart</b> › Ripples from the Words shows both.</p>
<p>On the page, under the surface's name, <b>Text Aware</b> says whether a surface is told where the poem is at all. Ticked (as it starts), The Poem hands on the words; unticked, the surface is drawn as if the page had none, and The Poem's <b>Aware</b> is 0.</p>
<p>The second of <b>Two Surfaces</b> can instead be blended into the letters themselves: tick <b>Blend with Text</b> and that surface fills the words (with its own blend and opacity) and leaves the rest of the page alone. Tick <b>Shape Aware</b> too and it is told so: The Poem's <b>In the Letters</b> is 1, and the surfaces that can, shape themselves to the lines they fill (Broken Glass lies only on them, Dewy Webs strings a web across each; Circuit Board, Halftone, Flow-Field Ink, Contour Map and Silverpoint Hatch go finer). A graph of yours can do the same: In the Letters into a Mix's amount, between what it draws behind the words and what it draws inside them.</p>
<p><b>Shape Aware</b> on a surface drawn on the page (the first, or the second when it is not in the letters) asks it to shape itself <i>round</i> the words instead: Halftone's dots and Silverpoint Hatch's strokes leave each line on clean paper, Flow-Field Ink flows round the lines as water round stones, Contour Map's land is a plateau under them so its contours ring the poem, Circuit Board is routed round them, Broken Glass sweeps its shards off them, Knotwork weaves round them, Stained Glass sets them in clear glass, Facet Field grinds a polished plate under them, Turing Skin grows up to their edges, and Deep Field's stars fade into a clearing round them. The Poem's <b>Round the Words</b> is 1 then, for a graph to answer: The Poem's Distance into the amount of whatever should give way, gated by Round the Words.</p>
<p><b>Shape Strength</b>, under the boxes, says how strongly: at 100% the surface gives way fully (or fits the letters fully); lower, only partly, so dots and strokes thin near the lines instead of leaving them on clean paper. The Poem's two numbers carry it (0.4 at 40%), so a graph can soften its answer the same way.</p>
<p><b>Cut Out by Text</b> lets the words cut a surface away: inside the letters the page beneath it shows through instead of the ink, while the text's effects still glow round them.</p>` },
  { id: 'keeping', group: 'The page and your graph', title: 'Keeping and sharing surfaces', body: `
<ul>
<li><b>Keep</b>, in the bar, saves the graph on this browser’s shelf under its Surface’s name. It then appears under <b>Your Surfaces</b> in the surface menu, with a picture.</li>
<li><b>Open</b> › <b>Your surfaces</b> opens one again.</li>
<li><b>⋯</b> › <b>Copy the wiring</b> copies the graph on the grid as text, to paste anywhere or into another Athanor.</li>
<li><b>⋯</b> › <b>Your shelf…</b> replaces a kept surface with the graph on the grid, copies or shares its <b>wiring</b>, takes it off the shelf, takes pasted wiring in, and saves or loads the whole shelf as a file.</li>
<li>In the surface menu, hold (or right-click) a surface you made to share or copy its wiring.</li>
<li>A surface on the page is also saved inside your look, so spells, shared links and saved JSON carry its graph.</li>
</ul>
<p><b>Revert</b> (in ⋯) returns to the graph as it was when the Athanor opened.</p>` },


  { id: 'mouse', group: 'Using the editor', title: 'With a mouse and keyboard', body: `
<ul>
<li><b>Wire:</b> drag from an output dot to an input dot.</li>
<li><b>Move a part:</b> drag it by its title bar.</li>
<li><b>Pan:</b> drag the empty grid (or drag with the middle button, or hold Space and drag).</li>
<li><b>Zoom:</b> the mouse wheel, or − ⌖ + in the bar (⌖ fits everything in view).</li>
<li><b>Menus:</b> right-click anything. See [[menus]].</li>
<li><b>Cut a wire:</b> click it, then ✂ or Delete.</li>
</ul>
<h3>Keys</h3>
<table class="wk-table"><tr><td>Ctrl+Z / Ctrl+Shift+Z</td><td>Undo / redo</td></tr><tr><td>Ctrl+D</td><td>Duplicate the selected part</td></tr><tr><td>Delete</td><td>Delete the selected part or wire</td></tr><tr><td>F</td><td>Fit everything in view</td></tr></table>` },
  { id: 'touch', group: 'Using the editor', title: 'On a touch screen', body: `
<ul>
<li><b>Move a part:</b> drag its title bar. Dragging anywhere else pans the grid.</li>
<li><b>Zoom:</b> pinch. The zoom follows your fingers: twice as far apart is twice as near.</li>
<li><b>Menus:</b> hold anything. See [[menus]].</li>
<li><b>Wire:</b> tap a port (the small square at a part’s edge). A bar at the top shows what is being wired; tap a port on the other part to finish, or tap the part itself and choose its port. Or hold a part and choose <b>Connect its output…</b> (or <b>Connect an input…</b>). Cancel stops.</li>
<li><b>Add parts:</b> <b>＋</b> (Parts), at the left of the bar, opens the drawer; tap a part to add it. It lands in free space in view.</li>
<li><b>Open a graph:</b> the wide button beside it, named for the graph on the grid, opens a drawer of everything to begin from, as pictures. On a phone one thing opens at a time: the drawer, the parts, the wiki or a menu.</li>
<li><b>When things overlap,</b> the Athanor asks which you meant.</li>
</ul>` },
  { id: 'menus', group: 'Using the editor', title: 'The menus', body: `
<p>Right-click (or hold) anything for its menu:</p>
<ul>
<li><b>A part:</b> wire it, duplicate it, pin it in place, reset its settings, delete it, or open <b>About this part</b>.</li>
<li><b>A setting:</b> wire a Knob or the light dial into it, bind it to a page slider, set its [[ranges|wire range]] or <b>Reverse the wire</b>, reset it.</li>
<li><b>The Surface:</b> besides a part’s own, <b>Order of the sliders…</b>, to choose which slider on the page each Knob is.</li>
<li><b>A port:</b> wire into or out of it, or cut its wire.</li>
<li><b>A wire:</b> see what it connects, or cut it.</li>
<li><b>The empty grid:</b> add a part there, fit everything in view, tidy the layout.</li>
</ul>` },
  { id: 'tidy', group: 'Using the editor', title: 'Undo, pins and tidying', body: `
<ul>
<li><b>Undo and redo</b> (↶ ↷) step through every change: parts, wires, settings, whole graphs opened.</li>
<li>The <b>lock</b> in a part’s title bar pins it in place.</li>
<li><b>Tidy into columns</b> (the grid’s menu, or <b>⋯</b>) arranges the graph in columns from left to right; pinned parts stay where they are. <b>Spread out</b>, in <b>⋯</b>, does the same with wide gaps, so every wire can be followed.</li>
<li><b>Snap parts to the grid</b>, in <b>⋯</b>, makes a part you move settle on the grid, so columns line up (<b>Stop snapping to the grid</b> turns it off).</li>
<li>In <b>⋯</b>: <b>Revert</b> goes back to the graph as it was when the Athanor opened; <b>Clear the grid</b> empties it. Both ask first.</li>
</ul>` },
  { id: 'groups', group: 'Using the editor', title: 'Groups', body: `
<p>A <b>group</b> is several parts made one. A big graph reads better as a few named steps, a group of parts that works well can be copied whole, and what is inside a group can still be opened and changed at any time.</p>
<h3>Making a group</h3>
<ol>
<li>Open a part’s menu (right-click it, or hold it on touch, or its ⋯) and choose <b>Make a group…</b>.</li>
<li>Click or tap the other parts that belong in it. A dashed outline marks each one chosen; click or tap one again to take it out.</li>
<li>Choose <b>Make the group</b> in the bar below the grid.</li>
</ol>
<p>The parts move inside the group, and the group takes their place, wired as they were, so the picture doesn’t change. Every wire that came in from outside now comes through a <b>Group Input</b> inside it, and everything read outside goes out through its <b>Group Result</b>.</p>
<h3>Inside a group</h3>
<ul>
<li><b>Open the group</b> (the button on its face, or its menu) shows its parts in place of the graph. <b>Back</b>, in the bar below, closes it again.</li>
<li>Each <b>Group Input</b> and each <b>Knob</b> inside is one of the group’s inputs, named after it. Add a Group Input to give the group another input. Unwired, a Group Input gives its Default, and a Knob is still its slider on the page.</li>
<li>Each result wired to the <b>Group Result</b> is one of the group’s outputs (up to four).</li>
<li>A group can hold other groups.</li>
</ul>
<h3>Loops</h3>
<p>Set a group’s <b>Repeats</b> above 1 and it becomes a loop: its insides run that many times, and each time its first result is fed back into its first input (Filter Forge calls this the Accumulated value). A blur in a loop of four blurs four times; a scatter in a loop throws four times over what the last pass made.</p>
<ul>
<li>Add an <b>Iteration</b> part inside to know which pass is running: 0 on the first, 1 on the last. Wire it into a ⚙ to change a setting from pass to pass.</li>
<li>Each pass draws its own randomness, so a noise inside differs from pass to pass.</li>
<li>Every pass counts toward the part limit: a loop of eight passes over five parts uses forty.</li>
</ul>
<h3>Key facts</h3>
<ul>
<li>A group draws exactly what its parts drew loose, and every part inside it counts toward the limit (see [[limits]]).</li>
<li><b>Duplicate</b> copies a group and everything inside it; changing one copy doesn’t change the other.</li>
<li><b>Ungroup</b>, in a group’s menu, puts its parts back out where it stands, wired as it was.</li>
</ul>` },
  { id: 'limits', group: 'Using the editor', title: 'Limits and speed', body: `
<p>A graph can hold up to {{nodes}} parts. Heavy graphs are drawn on a coarser grid so the page stays responsive on a phone; the status line in the corner says when. Turning off <b>Steps</b> (the small previews) makes editing faster on slow devices.</p>` },


  { id: 'glossary', group: 'Glossary', title: 'Glossary', body: `
<dl class="wk-gloss">
<dt>Ambient occlusion</dt><dd>Darkening in creases and corners, where less light reaches. The Light Engine’s Occlusion.</dd>
<dt>Blend mode</dt><dd>How one layer combines with another. See [[blendmodes]].</dd>
<dt>Channel</dt><dd>One of a picture’s three color components (red, green, blue), each a gray map. See [[picture]].</dd>
<dt>Curve</dt><dd>A rule that turns each number from 0 to 1 into another. See [[curve]].</dd>
<dt>Gamma</dt><dd>A bend in the tones that lightens or darkens the middle grays without moving black or white.</dd>
<dt>Gradient map</dt><dd>A list of colors that a gray map is read through. See [[part:gradmap]].</dd>
<dt>Gray map</dt><dd>A grid of numbers from 0 to 1, one per point, shown as gray. See [[graymap]].</dd>
<dt>Height map</dt><dd>A gray map read as heights, for lighting. See [[heights]].</dd>
<dt>Luminance</dt><dd>How bright a color looks, as one number.</dd>
<dt>Mask</dt><dd>A gray map that says where something applies. See [[masks]].</dd>
<dt>Node</dt><dd>A part: one step in a graph.</dd>
<dt>Octave</dt><dd>One layer of noise. Each octave is finer and fainter than the last; together they give natural detail.</dd>
<dt>Parameter mapping</dt><dd>Driving a setting with a map, so it varies across the page. See [[mapping]].</dd>
<dt>Remapping</dt><dd>Changing the range a wire sweeps. See [[ranges]].</dd>
<dt>Seed</dt><dd>The number that decides a random pattern. See [[seeds]].</dd>
<dt>Threshold</dt><dd>A cutoff: values above it become white, below it black.</dd>
<dt>Voronoi</dt><dd>Dividing the page into cells around scattered points. See [[part:cells]].</dd>
</dl>` },
];


const wkArticle = id => WIKI_ARTICLES.find(a => a.id === id) || null;
 
const wkPartLabel = k => (STEPS[k] || {}).label || k;
 
function wikiTitle(id){
  if(String(id).startsWith('part:')) return wkPartLabel(id.slice(5));
  if(String(id).startsWith('cat:')) return id.slice(4);
  const a = wkArticle(id); return a ? a.title : id;
}
const wkKindChip = t => { const k = WIKI_KINDS[t] || WIKI_KINDS.field;
  return `<a href="#" class="wk-kind" data-wiki="${k[1]}"><i class="fd-swatch" style="background:var(--t-${t in WIKI_KINDS ? t : 'field'})"></i>${k[0]}</a>`; };








const WIKI_FIGURES = {
  graymap: { caption: 'Perlin Noise makes a gray map; Levels pulls its dark and light points together for more contrast; Threshold cuts it into a mask. Each is a number at every point, shown as gray.',
    nodes: [['perlin', { scale: 40 }], ['levels', { lo: 30, hi: 72 }], ['threshold', { at: 50, soft: 6 }], ['surface', {}]],
    wires: [[1, 1, 2, 1], [2, 1, 3, 1], [3, 1, 4, 1]], rows: [[1, 2, 3]] },
  picture: { caption: 'Gradient Map gives every gray its color: a picture. The Light Engine lights that picture, using the same gray map as its heights.',
    nodes: [['perlin', { scale: 40 }], ['gradmap', {}], ['material', { relief: 200, ambient: 25 }], ['surface', { ground: 'colour' }]],
    wires: [[1, 1, 2, 1], [2, 1, 3, 1], [1, 1, 3, 2], [3, 1, 4, 1]], rows: [[1, 2, 3]] },
  color: { caption: 'Two colors and a gray map go into Tint: the light color where the map is white, the dark color where it is black.',
    nodes: [['colour', { hex: '#24365C' }], ['colour', { hex: '#F2C8A0' }], ['waves', { freq: 8, angle: 30 }], ['tint', {}], ['surface', { ground: 'colour' }]],
    wires: [[3, 1, 4, 1], [2, 1, 4, 2], [1, 1, 4, 3], [4, 1, 5, 1]], rows: [[3, '+', 2, '+', 1, '→', 4]], labels: { 1: 'Color (dark)', 2: 'Color (light)' } },
  number: { caption: 'The same Waves with a number wired into its ⚙ Frequency. A number is one value for the whole page (shown as one flat gray): 0.05 makes a few broad bands, 0.35 many fine ones.',
    nodes: [['number', { value: 5 }], ['waves', {}], ['number', { value: 35 }], ['waves', {}], ['surface', {}]],
    wires: [[1, 1, 2, 2], [3, 1, 4, 2], [2, 1, 5, 1]], rows: [[1, 2], [3, 4]], labels: { 1: 'Number 0.05', 3: 'Number 0.35' } },
  curve: { caption: 'A Curve (here, stairs) reshapes the tones of a smooth Gradient through Tone Curve: each gray moves to the height the curve gives it.',
    nodes: [['gradient', { angle: 0 }], ['curve', { shape: 'stairs', count: 4 }], ['tonecurve', {}], ['surface', {}]],
    wires: [[1, 1, 3, 1], [2, 1, 3, 2], [3, 1, 4, 1]], rows: [[1, '+', 2, '→', 3]] },
  mapping: { caption: 'A Gradient wired into Blur’s ⚙ Radius: the radius follows the map point by point, so the cells are sharp at the left and soft at the right.',
    nodes: [['cells', { scale: 30 }], ['gradient', { angle: 0 }], ['blur', {}], ['surface', {}]],
    wires: [[1, 2, 3, 1], [2, 1, 3, 2], [3, 1, 4, 1]], rows: [[1, '+', 2, '→', 3]] },
  ranges: { caption: 'One number, two wire ranges. The first Waves sweeps its whole Frequency range; the second’s range is set to 16 down to 4, so the same number gives broader bands.',
    nodes: [['number', { value: 40 }], ['waves', {}], ['waves', { '~freq': '16,4' }], ['surface', {}]],
    wires: [[1, 1, 2, 2], [1, 1, 3, 2], [2, 1, 4, 1]], rows: [[1, 2], [1, 3]], labels: { 1: 'Number 0.4', 2: 'Waves (whole range)', 3: 'Waves (16 to 4)' } },
  masks: { caption: 'Blend lays a layer over a base only where its mask is white: here a Spectrum over a colored noise, inside a Shape Mask’s circle.',
    nodes: [['perlin', { scale: 40 }], ['gradmap', {}], ['spectrum', { angle: 45 }], ['shape', { form: 'circle', size: 60, soft: 20 }], ['blend', {}], ['surface', { ground: 'colour' }]],
    wires: [[1, 1, 2, 1], [2, 1, 5, 1], [3, 1, 5, 2], [4, 1, 5, 3], [5, 1, 6, 1]], rows: [[2, '+', 3, '+', 4, '→', 5]], labels: { 2: 'Base', 3: 'Layer', 4: 'Mask' } },
  blendmodes: { caption: 'The same two layers in three modes. Multiply only darkens, Screen only lightens, Overlay does both, keeping the base’s middle tones.',
    nodes: [['perlin', { scale: 40 }], ['gradmap', {}], ['waves', { freq: 10, angle: 45 }], ['blend', { mode: 'multiply' }], ['blend', { mode: 'screen' }], ['blend', { mode: 'overlay' }], ['surface', { ground: 'colour' }]],
    wires: [[1, 1, 2, 1], [2, 1, 4, 1], [3, 1, 4, 2], [2, 1, 5, 1], [3, 1, 5, 2], [2, 1, 6, 1], [3, 1, 6, 2], [4, 1, 7, 1]], rows: [[2, '+', 3, '→', 4, ' ', 5, ' ', 6]],
    labels: { 2: 'Base', 3: 'Layer', 4: 'Multiply', 5: 'Screen', 6: 'Overlay' } },
  heights: { caption: 'A gray map read as heights: the Light Engine raises the white and sinks the black, lights the slopes from the dial and lets the peaks cast shadows.',
    nodes: [['cells', { scale: 22, jitter: 70 }], ['material', { relief: 200, shadow: 85, ambient: 20 }], ['surface', {}]],
    wires: [[1, 1, 2, 2], [2, 1, 3, 1]], rows: [[1, 2]], labels: { 1: 'Cells (as heights)' } },
  seeds: { caption: 'The same Perlin Noise with Variation 0 and Variation 37: the same kind of pattern, a different draw. The page’s seed changes every part at once.',
    nodes: [['perlin', { scale: 40 }], ['perlin', { scale: 40, variation: 37 }], ['surface', {}]],
    wires: [[1, 1, 3, 1]], rows: [[1], [2]], labels: { 1: 'Variation 0', 2: 'Variation 37' } },
};
 
function wkFigureHtml(key){
  const F = WIKI_FIGURES[key]; if(!F) return '';
  const label = n => (F.labels || {})[n] || ((STEPS[(F.nodes[n - 1] || [])[0]] || {}).label || '');
  const row = r => { let out = '', prev = false;
    for(const x of r){ if(x === '+' || x === '→' || x === ' '){ out += `<span class="wk-fig-op" aria-hidden="true">${x === ' ' ? '' : x}</span>`; prev = false; continue; }
      if(prev) out += '<span class="wk-fig-op" aria-hidden="true">→</span>';
      out += `<span class="wk-fig-step"><canvas data-n="${x}" width="112" height="112"></canvas><small>${wkEsc(label(x))}</small></span>`; prev = true; }
    return `<div class="wk-fig-row">${out}</div>`; };
  return `<figure class="wk-fig" data-fig="${wkEsc(key)}">${F.rows.map(row).join('')}<figcaption>${wkEsc(F.caption)}</figcaption></figure>`;
}
 
function wkLinks(html, ctx){
  return html.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, id, words) => `<a href="#" data-wiki="${wkEsc(id)}">${wkEsc(words || wikiTitle(id))}</a>`)
    .replace(/\{\{k:(\w+)\}\}/g, (m, t) => wkKindChip(t)).replace(/\{\{nodes\}\}/g, String((ctx && ctx.nodes) || 64))
    .replace(/\{\{fig:(\w+)\}\}/g, (m, k) => wkFigureHtml(k));
}
 
function wkPartHtml(k, ctx){
  const S = STEPS[k], W = WIKI_PARTS[k] || {}; if(!S) return '<p>No such part.</p>';
  const cat = S.cat, catName = ctx && ctx.catName ? ctx.catName(cat) : cat;
  const ins = S.ins.slice(0, S.dataIns), inT = S.inTypes || [], outT = S.outTypes || [], req = S.required || [];
  const word = n => String(n).replace(/colour/g, 'color').replace(/\bgrey\b/g, 'gray').replace(/^field$/, 'map').replace(/^image$/, 'picture');
  const row = (name, kind, text, extra = '') => `<tr><td><b>${wkEsc(word(name))}</b>${extra}</td><td>${wkKindChip(kind)}</td><td>${wkLinks(wkEsc(text || ''), ctx)}</td></tr>`;
  let h = `<p class="wk-kicker"><a href="#" data-wiki="cat:${wkEsc(cat)}">${wkEsc(catName)}</a> · part</p>`;
  h += `<p class="wk-lead">${wkEsc(W.line || '')}</p>`;
  if(W.about) h += `<p>${wkLinks(wkEsc(W.about), ctx)}</p>`;
  if(ins.length) h += `<h3>Inputs</h3><table class="wk-table">` + ins.map((n, i) => row(n, inT[i] || 'field', (W.ins || {})[n], req.includes(i + 1) ? ' <span class="wk-req" title="Required: see Required inputs">required</span>' : '')).join('') + `</table>`;
  if(S.outs.length) h += `<h3>Outputs</h3><table class="wk-table">` + S.outs.map((n, i) => row(n, outT[i] || 'field', (W.outs || {})[n])).join('') + `</table>`;
  const params = S.params || [];
  if(params.length){
    h += `<h3>Settings</h3><table class="wk-table">` + params.map(p => {
      const [key, label, type, def, o] = p, gear = (S.paramPorts || []).includes(key), byPoint = (S.maps || []).includes(key);
      const range = type === 'range' ? `${o.min}–${o.max}, default ${def}` : type === 'select' ? (o.options || []).join(' · ') : 'text';
      return `<tr><td><b>${wkEsc(label)}</b>${gear ? ' <span class="wk-gear" title="Has a ⚙ port: a wire can drive it">⚙</span>' : ''}${byPoint ? ' <a href="#" class="wk-map" data-wiki="mapping" title="A gray map on its ⚙ sets it point by point">by point</a>' : ''}</td><td class="wk-range">${wkEsc(range)}</td><td>${wkLinks(wkEsc((W.set || {})[key] || ''), ctx)}</td></tr>`;
    }).join('') + `</table>`;
  }
  if((W.tips || []).length) h += `<h3>Try</h3><ul>` + W.tips.map(t => `<li>${wkLinks(wkEsc(t), ctx)}</li>`).join('') + `</ul>`;
  const see = (W.see || []).concat(['ports']);
  h += `<p class="wk-see">See also: ` + [...new Set(see)].map(id => `<a href="#" data-wiki="${wkEsc(id)}">${wkEsc(wikiTitle(id))}</a>`).join(' · ') + `</p>`;
  return h;
}
 
function wkCatHtml(cat, ctx){
  const parts = Object.entries(STEPS).filter(([, s]) => s.cat === cat).sort((a, b) => a[1].label.localeCompare(b[1].label));
  return `<p class="wk-lead">${wkEsc((ctx && ctx.catDoc && ctx.catDoc(cat)) || '')}</p><dl class="wk-gloss">`
    + parts.map(([k, s]) => `<dt><a href="#" data-wiki="part:${k}">${wkEsc(s.label)}</a></dt><dd>${wkEsc((WIKI_PARTS[k] || {}).line || '')}</dd>`).join('') + '</dl>';
}
 
const wkFirst = id => { const a = wkArticle(id); if(!a) return '';
  const t = a.body.replace(/\{\{[^}]*\}\}/g, '').replace(/<[^>]+>/g, ' ').replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (m, x, y) => y || wikiTitle(x)).replace(/\s+/g, ' ').trim();
  const m = /^(.{20,220}?[.!?])(\s|$)/.exec(t); return m ? m[1] : t.slice(0, 160); };
const wkLink = (id, text) => `<a href="#" data-wiki="${wkEsc(id)}">${wkEsc(text || wikiTitle(id))}</a>`;
 
function wkTrail(id, ctx){
  const pl = wikiPlace(id); if(!pl || !pl.sec) return '';
  const bits = [wkLink('sec:' + pl.sec.id, pl.sec.title)];
  if(pl.sub && pl.sub.title) bits.push(wkEsc(pl.sub.title));
  if(String(id).startsWith('part:')){ const c = (STEPS[String(id).slice(5)] || {}).cat; if(c) bits.push(wkLink('cat:' + c, ctx.catName ? ctx.catName(c) : c)); }
  return `<p class="wk-kicker">${bits.join(' › ')}</p>`;
}
 
function wkSectionHtml(sec, ctx){
  if(sec.parts){ const cats = ctx.categories || [];
    return `<p class="wk-lead">Every part, by what it does. Each part’s page lists its inputs, outputs and settings.</p>`
      + cats.map(c => { const parts = Object.entries(STEPS).filter(([, s]) => s.cat === c && !s.hidden).sort((a, b) => a[1].label.localeCompare(b[1].label));
        return `<h3>${wkLink('cat:' + c, ctx.catName ? ctx.catName(c) : c)}</h3><p class="wk-sec-doc">${wkEsc((ctx.catDoc && ctx.catDoc(c)) || '')}</p>`
          + `<p class="wk-chips">${parts.map(([k, s]) => wkLink('part:' + k, s.label)).join(' · ')}</p>`; }).join(''); }
  return (sec.subs || []).map(sub => (sub.title ? `<h3>${wkEsc(sub.title)}</h3>` : '')
    + `<dl class="wk-index">${sub.pages.map(p => `<dt>${wkLink(p)}</dt><dd>${wkEsc(wkFirst(p))}</dd>`).join('')}</dl>`).join('');
}
 
function wkSiblings(id){
  const pl = wikiPlace(id); if(!pl || !pl.sub || pl.sec.walk || pl.sub.pages.length < 2) return '';
  return `<p class="wk-see">${pl.sub.title ? 'More in ' + wkEsc(pl.sub.title) : 'More in ' + wkEsc(pl.sec.title)}: `
    + pl.sub.pages.map(p => p === id ? `<b>${wkEsc(wikiTitle(p))}</b>` : wkLink(p)).join(' · ') + '</p>';
}
 
function wikiArticleHtml(id, ctx = {}){
  id = String(id || 'welcome');
  if(id.startsWith('part:')) return wkTrail(id, ctx) + `<h2>${wkEsc(wkPartLabel(id.slice(5)))}</h2>` + wkPartHtml(id.slice(5), ctx);
  if(id.startsWith('cat:')){ const c = id.slice(4); return wkTrail(id, ctx) + `<h2>${wkEsc(ctx.catName ? ctx.catName(c) : c)}</h2>` + wkCatHtml(c, ctx); }
  if(id.startsWith('sec:')){ const sec = WIKI_TREE.find(t => 'sec:' + t.id === id); if(sec) return `<h2>${wkEsc(sec.title)}</h2>` + wkSectionHtml(sec, ctx); }
  const a = wkArticle(id) || wkArticle('welcome');
  return wkTrail(a.id, ctx) + `<h2>${wkEsc(a.title)}</h2>` + wkLinks(a.body, ctx) + wkSiblings(a.id);
}
 
function wikiWalks(id){ const pl = wikiPlace(id); return !!(pl && pl.sec && pl.sec.walk && pl.sub); }
 
function wikiWalkNeighbors(id){
  const pl = wikiPlace(id); if(!pl || !pl.sec || !pl.sec.walk) return { prev: null, next: null };
  const pages = (pl.sec.subs || []).flatMap(sub => sub.pages), i = pages.indexOf(String(id)), after = WIKI_TREE[WIKI_TREE.indexOf(pl.sec) + 1];
  const at = p => p ? { id: p, title: String(p).startsWith('sec:') ? (WIKI_TREE.find(t => 'sec:' + t.id === p) || {}).title : wikiTitle(p) } : null;
  return { prev: at(pages[i - 1]), next: at(pages[i + 1] || (after ? 'sec:' + after.id : null)) };
}


function wikiContentsHtml(ctx = {}){
  const cats = ctx.categories || [];
  const li = (id, t) => `<li><a href="#" data-wiki="${wkEsc(id)}">${wkEsc(t || wikiTitle(id))}</a></li>`;
  return WIKI_TREE.map(sec => {
    let h = `<h3 class="wk-nav-sec"><a href="#" data-wiki="sec:${wkEsc(sec.id)}">${wkEsc(sec.title)}</a></h3>`;
    if(sec.parts) return h + cats.map(c => { const parts = Object.entries(STEPS).filter(([, s]) => s.cat === c && !s.hidden).sort((a, b) => a[1].label.localeCompare(b[1].label));
      return `<details class="wk-nav-cat"><summary>${wkEsc(ctx.catName ? ctx.catName(c) : c)}</summary><ul>${li('cat:' + c, 'All ' + (ctx.catName ? ctx.catName(c) : c))}${parts.map(([k, s]) => li('part:' + k, s.label)).join('')}</ul></details>`; }).join('');
    return h + (sec.subs || []).map(sub => (sub.title ? `<h4>${wkEsc(sub.title)}</h4>` : '') + `<ul>${sub.pages.map(p => li(p)).join('')}</ul>`).join('');
  }).join('');
}


function wikiSearch(q){
  q = String(q || '').trim().toLowerCase(); if(q.length < 2) return [];
  const plain = s => String(s).replace(/\{\{[^}]*\}\}/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (m, a, b) => b || wikiTitle(a)).replace(/\s+/g, ' ').trim();
  const snipOf = t => { const k = t.toLowerCase().indexOf(q); if(k < 0) return ''; const a = Math.max(0, t.lastIndexOf(' ', Math.max(0, k - 50)) + 1), b = Math.min(t.length, k + q.length + 70);
    return (a > 0 ? '…' : '') + t.slice(a, b).trim() + (b < t.length ? '…' : ''); };
  const hits = [];
  for(const a of WIKI_ARTICLES){ const t = a.title.toLowerCase(), body = plain(a.body), heads = [...a.body.matchAll(/<h[34]>([^<]*)<\/h[34]>/g)].map(m => m[1].toLowerCase());

    const lb = body.toLowerCase(), times = q.length > 1 ? lb.split(q).length - 1 : 0, start = (wikiPlace(a.id) || {}).sec && wikiPlace(a.id).sec.walk ? 0.6 : 0;
    const score = t === q ? 7 : t.startsWith(q) ? 6 : t.includes(q) ? 5 : heads.some(h => h.includes(q)) ? 3 + start : times ? 1.5 + Math.min(1, times/6) + start : 0;
    if(score) hits.push({ id: a.id, title: a.title, score, snip: score < 5 ? snipOf(body) : snipOf(body) || '' }); }
  for(const [k, s] of Object.entries(STEPS)){ if(s.hidden) continue; const W = WIKI_PARTS[k] || {}, t = s.label.toLowerCase(), body = plain([W.line, W.about, ...Object.values(W.set || {})].join(' '));
    const score = t === q ? 6.5 : t.startsWith(q) ? 4.5 : t.includes(q) ? 4 : body.toLowerCase().includes(q) ? 1 : 0;
    if(score) hits.push({ id: 'part:' + k, title: s.label, score, snip: score < 4 ? snipOf(body) : (W.line || '') }); }
  return hits.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, 30);
}


/* ==== forge.js ==== */
const FORGE_DF_JS  = 'https://cdn.jsdelivr.net/npm/drawflow@0.0.60/dist/drawflow.min.js';
const FORGE_DF_CSS = 'https://cdn.jsdelivr.net/npm/drawflow@0.0.60/dist/drawflow.min.css';



const FORGE_NODES = Object.fromEntries(Object.entries(STEPS).map(([k, s]) => [k, { cat: s.cat, label: s.label, doc: (WIKI_PARTS[k] || {}).line || '', ins: s.ins, outs: s.outs, params: s.params,
  inTypes: s.inTypes, outTypes: s.outTypes, dataIns: s.dataIns, paramPorts: s.paramPorts, required: s.required || [], maps: s.maps || [], mapsSince: s.mapsSince || {}, hidden: !!s.hidden }]));
const FORGE_CATEGORIES = STEP_CATEGORIES;







const FORGE_TYPE_NAMES = { field: 'a gray map', image: 'a picture', colour: 'one color', value: 'one number', curve: 'a curve' };


const forgePartColour = N => !N ? '#999' : N.cat === 'Output' ? FORGE_CAT_COLOURS.Output : `var(--t-${(N.outTypes && N.outTypes[0]) || 'field'})`;
const FORGE_CAT_COLOURS = { 'Inputs': '#E9C46A', 'Noise': '#AE8CFF', 'Marks': '#FF8FB4', 'Textures': '#5ED6C3', 'Shape': '#80B9FF', 'Curves': '#93D98A', 'Combine': '#E6A8D7', 'Light & Color': '#FFB070', 'Output': '#F3ECF8' };
 
function forgeTouch(){ try { return !!(document.body && document.body.classList.contains('is-mobile')) || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches); } catch(e){ return false; } }
function forgeClick(cap){ const w = forgeTouch() ? 'tap' : 'click'; return cap ? w[0].toUpperCase() + w.slice(1) : w; }
function forgeHoldWord(){ return forgeTouch() ? 'Hold' : 'Right-click'; }
 
const FORGE_CAT_DOCS = {
  'Inputs': 'Page values (sliders, hues, accents, light, seed, the poem) and constants.',
  'Noise': 'Generators: noise, cells, patterns, gradients, masks.',
  'Marks': 'Strokes and objects drawn over the input: scatter, rain, hatching, cards.',
  'Textures': 'Larger techniques from the app\'s textures: weave, table, sky, any menu texture.',
  'Shape': 'Filters for gray maps: levels, blur, warp, distort.',
  'Curves': '0–1 curves, and parts that remap through them.',
  'Combine': 'Blending, mixing, switching, and channel split/merge.',
  'Light & Color': 'Coloring and lighting: gradient maps, tints, the Light Engine.',
  'Output': 'The Surface: whatever reaches it is the texture.',
};










const FORGE_CAT_GLYPHS = { 'Inputs': '🝆', 'Noise': '🝢', 'Marks': '𝀶', 'Textures': '⎐', 'Shape': '🜂', 'Curves': 'ᘓ', 'Combine': 'ᛯ', 'Light & Color': '🜚', 'Output': '🜉' };
const FORGE_CAT_NAMES = { 'Inputs': 'Page Inputs', 'Noise': 'Noise & Pattern', 'Marks': 'Drawn Marks', 'Textures': 'Whole Textures', 'Shape': 'Shape & Transform', 'Curves': 'Curves', 'Combine': 'Combine & Mask', 'Light & Color': 'Light & Color', 'Output': 'Output' };
const forgeCatName = cat => FORGE_CAT_NAMES[cat] || cat;
const forgeCatClass = cat => 'forge-' + cat.toLowerCase().replace(/[^a-z]+/g, '-');




const forgeEsc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));


const forgeWord = s => String(s).replace(/colour/g, 'color').replace(/Colour/g, 'Color').replace(/\bgrey\b/g, 'gray').replace(/^field$/, 'map').replace(/^image$/, 'picture');





function forgeGroupPart(mod, data = {}){
  const G = FORGE_NODES.group, P = groupPorts(mod), inner = (mod && mod.data) || {};
  const R = Object.values(inner).find(n => n && n.name === 'groupout');
  const outTypes = Array.from({ length: P.outs }, (_, k) => { const c = R && (((R.inputs || {})['input_' + (k + 1)] || {}).connections || [])[0], src = c && inner[String(c.node)];
    const N = src && (src.name === 'group' ? null : FORGE_NODES[src.name]); return (N && N.outTypes[(parseInt(String(c.input).slice(7), 10) || 1) - 1]) || 'image'; });
  return { ...G, label: String(data.name || G.label).slice(0, 32), group: true,
    ins: P.ins.map(m => m.name), inTypes: P.ins.map(m => m.kind), dataIns: P.ins.length, paramPorts: [], required: [],
    outs: Array.from({ length: P.outs }, (_, k) => P.outs > 1 ? 'result ' + (k + 1) : 'result'), outTypes };
}
function forgeNodeHtml(type, lists = {}, data = {}, part = null){
  const N = part || FORGE_NODES[type]; if(!N) return '';
  const ctl = ([key, label, kind, def, x]) => {

    const v = data[key];
    if(typeof v === 'string' && v[0] === '@') return `<label class="forge-param forge-bound" data-p="${key}" title="Bound to a page slider (@k1–@k8) or the light dial (@dial); [lo,hi] sets its range"><span>${forgeEsc(label)}</span><input type="text" df-${key} value="${forgeEsc(v)}"></label>`;
    if(kind === 'range') return `<label class="forge-param" data-p="${key}"><span>${forgeEsc(label)}</span><input type="range" df-${key} min="${x.min}" max="${x.max}" value="${def}"><output>${def}</output></label>`;
    if(kind === 'select') return `<label class="forge-param" data-p="${key}"><span>${forgeEsc(label)}</span><select df-${key}>${x.options.map(o => `<option value="${forgeEsc(o)}">${forgeEsc(forgeWord(o))}</option>`).join('')}</select></label>`;
    if(kind === 'texture' || kind === 'stitch'){ const opts = (kind === 'texture' ? lists.textures : lists.stitches) || [def];
      return `<label class="forge-param" data-p="${key}"><span>${forgeEsc(label)}</span><select df-${key}>${opts.map(o => `<option value="${forgeEsc(o)}">${forgeEsc(o)}</option>`).join('')}</select></label>`; }
    return `<label class="forge-param" data-p="${key}"><span>${forgeEsc(label)}</span><input type="text" df-${key} value="${forgeEsc(def)}"></label>`;
  };
  const rows = Math.max(N.ins.length, N.outs.length), byKey = Object.fromEntries(N.params.map(p => [p[0], p]));

  let html = `<div class="forge-node-title"><span class="forge-node-glyph" aria-hidden="true">${FORGE_CAT_GLYPHS[N.cat] || ''}</span><span class="forge-node-name">${forgeEsc(N.label)}</span>`
    + `<button type="button" class="forge-node-btn forge-pin" data-act="pin" title="Pin in place" aria-label="Pin in place">${lists.lock || '⌖'}</button>`
    + `<button type="button" class="forge-node-btn" data-act="menu" title="This part’s menu" aria-label="This part’s menu">⋯</button></div><div class="forge-rows">`;

  for(let i = 0; i < rows; i++){
    const left = i < N.dataIns ? `<span class="fp-in" data-t="${N.inTypes[i]}">${forgeEsc(forgeWord(N.ins[i]))}</span>` : i < N.ins.length ? ctl(byKey[N.paramPorts[i - N.dataIns]]) : '<span></span>';
    const right = i < N.outs.length ? `<span class="fp-out" data-t="${N.outTypes[i]}">${forgeEsc(forgeWord(N.outs[i]))}</span>` : '';
    html += `<div class="forge-row">${left}${right}</div>`;
  }

  html += N.params.filter(p => !N.paramPorts.includes(p[0])).map(p => `<div class="forge-row extra"${p[4] && p[4].when ? ` data-when="${forgeEsc(p[4].when)}"` : ''}>${ctl(p)}</div>`).join('');

  if(N.group) html += `<div class="forge-row extra"><button type="button" class="forge-node-btn forge-open-group" data-act="open" title="Open the group to see and edit its parts">Open the group ▸</button></div>`;
  return html + `</div><canvas class="forge-node-preview" width="64" height="64" aria-hidden="true"></canvas>`;
}





function forgeHelpHtml(){
  return `<div class="fd-head"><b>The Athanor · Wiki</b><span class="wk-tools"><input type="search" class="wk-search" placeholder="Search the wiki…" aria-label="Search the wiki" autocomplete="off" spellcheck="false">`
    + `<button type="button" class="fd-close wk-contents-btn" data-doc="contents" aria-label="Contents">☰ Contents</button><button type="button" class="fd-close wk-back" data-doc="back" aria-label="Back" disabled>‹ Back</button>`
    + `<button type="button" class="fd-close" data-doc="close" aria-label="Close the wiki">✕ Close</button></span></div>`
    + `<div class="wk-body"><nav class="wk-nav" aria-label="Contents">${wikiContentsHtml(forgeWikiCtx())}</nav><div class="wk-page" tabindex="-1"></div></div>`
    + `<nav class="wk-pager" aria-label="Previous and next page"></nav>`;
}
 
function forgePagerHtml(id){
  const { prev, next } = wikiWalkNeighbors(id);
  const side = (p, dir) => p ? `<a href="#" class="wk-${dir}" data-wiki="${forgeEsc(p.id)}"><small>${dir === 'prev' ? '‹ Previous' : 'Next ›'}</small><span>${forgeEsc(p.title)}</span></a>` : '<span></span>';
  return side(prev, 'prev') + side(next, 'next');
}
 
function forgeWikiCtx(){ return { catName: forgeCatName, catDoc: c => FORGE_CAT_DOCS[c] || '', categories: FORGE_CATEGORIES.slice(), nodes: ATHANOR_LIMITS.nodes }; }
 
function forgeNodeData(type){
  const N = FORGE_NODES[type]; if(!N) return {};
  return Object.fromEntries(N.params.map(p => [p[0], p[3]]));
}

 
function describeForge(json){
  try {
    const g = typeof json === 'string' ? JSON.parse(json || '{}') : json;
    const nodes = Object.values(((g.drawflow || {}).Home || {}).data || {});
    if(!nodes.length) return 'Empty — open the Athanor to begin.';
    let wires = 0; for(const n of nodes) for(const o of Object.values(n.outputs || {})) wires += (o.connections || []).length;
    const out = nodes.find(n => n.name === 'surface');

    const B = athanorBudget(g);
    const load = B.tooMany ? ` — too many nodes (${ATHANOR_LIMITS.nodes} at most): not drawn` : B.scale > 1.05 ? ' — heavy: drawn at reduced detail' : '';
    return `${nodes.length} node${nodes.length === 1 ? '' : 's'}, ${wires} wire${wires === 1 ? '' : 's'}` + (out ? ` → “${(out.data || {}).name || 'Surface'}”` : ' (no Surface yet)') + load;
  } catch(e){ return 'The saved graph could not be read.'; }
}


let forgeLoad = null;
function loadDrawflow(){
  if(typeof Drawflow === 'function') return Promise.resolve(true);
  if(forgeLoad) return forgeLoad;
  forgeLoad = new Promise(resolve => {
    try {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = FORGE_DF_CSS; document.head.appendChild(css);
      const js = document.createElement('script'); js.src = FORGE_DF_JS; js.async = true;
      js.onload = () => resolve(typeof Drawflow === 'function'); js.onerror = () => { forgeLoad = null; resolve(false); };
      document.head.appendChild(js);
    } catch(e){ forgeLoad = null; resolve(false); }
  });
  return forgeLoad;
}


function forgeReadSurfaces(text, validate){
  let data; try { data = typeof text === 'string' ? JSON.parse(text.trim()) : text; } catch(e){ return null; }
  const raw = Array.isArray(data) ? data : data && Array.isArray(data.surfaces) ? data.surfaces
    : data && typeof data.graph === 'string' ? [data] : data && data.drawflow ? [{ name: '', graph: JSON.stringify(data) }] : null;
  if(!raw) return null;
  const surfaces = []; let bad = 0;
  for(const r of raw){
    if(!r || typeof r.graph !== 'string'){ bad++; continue; }
    let v; try { v = validate ? validate(r.graph) : { ok: true, graph: JSON.parse(r.graph) }; } catch(e){ v = { ok: false }; }
    if(!v.ok || !v.graph){ bad++; continue; }
    const name = String((typeof r.name === 'string' && r.name.trim()) || forgeSurfaceNameOf(v.graph) || 'Surface').trim().slice(0, 60);
    surfaces.push({ name, graph: JSON.stringify(forgeNameSurface(v.graph, name)), savedAt: r.savedAt || new Date().toISOString() });
  }
  return { surfaces, bad };
}

























async function openForge(deps){
  const { $ } = deps;
  const veil = $('forgeVeil'), area = $('forgeCanvas'), palette = $('forgePalette'), status = $('forgeStatus');
  if(!veil || !area) return;
  veil.hidden = false;
  if(document.body && document.body.classList) document.body.classList.add('forge-open');
  const ok = await loadDrawflow();
  if(!ok){ if(status) status.textContent = 'The node editor couldn’t load (are you offline?). Try again once connected.'; return; }
  const F = openForge;
  F.deps = deps;
  const sound = name => { if(F.quiet || !deps.sound) return; try { deps.sound(name); } catch(e){} };
  const ask = o => deps.ask ? deps.ask(o) : Promise.resolve(true);
  const promptFor = o => deps.prompt ? deps.prompt(o) : Promise.resolve(null);
  if(!F.editor){



    if(typeof Element !== 'undefined' && !Element.prototype.querySelectorAll.__forgeSafe){
      const qsa = Element.prototype.querySelectorAll;
      const safe = function(sel){ const m = typeof sel === 'string' && /^\[df-(.+)\]$/.exec(sel);
        if(m && /[^\w-]/.test(m[1]) && typeof CSS !== 'undefined' && CSS.escape) sel = '[df-' + CSS.escape(m[1]) + ']';
        return qsa.call(this, sel); };
      safe.__forgeSafe = true; Element.prototype.querySelectorAll = safe;
    }
    const ed = F.editor = new Drawflow(area);

    ed.reroute = true; ed.curvature = 0.4; ed.zoom_min = 0.12; ed.zoom_max = 1.8; ed.zoom_value = 0.04;
    ed.draggable_inputs = false;
    ed.start();
    const lists = { textures: deps.textures || [], stitches: deps.stitches || [], lock: deps.lock || '' };

    const nodesOf = () => ((ed.export().drawflow || {})[ed.module] || {}).data || {};
    const rawNodes = () => ((ed.drawflow.drawflow || {})[ed.module] || {}).data || {};
    const mods = () => ((ed.drawflow || {}).drawflow) || {};

    const partOf = n => !n ? null : n.name === 'group' ? forgeGroupPart(mods()[String((n.data || {}).module || '')], n.data || {}) : FORGE_NODES[n.name];
    const nodeOf = id => rawNodes()[id];
    const labelOf = id => { const n = nodeOf(id); return n ? ((partOf(n) || {}).label || n.name) : '?'; };
    const isPinned = id => { const n = nodeOf(id); return !!(n && n.data && n.data._pin); };

    const paintNode = id => {
      const el = area.querySelector('#node-' + id), n = ed.getNodeFromId(id), N = n && partOf(n); if(!el || !N) return;
      el.style.setProperty('--cat', forgePartColour(N));
      el.classList.toggle('pinned', !!(n.data && n.data._pin));
      el.querySelectorAll('[data-when]').forEach(r => { const [k, vals] = r.dataset.when.split(':'), P = N.params.find(p => p[0] === k);
        r.hidden = !vals.split('|').includes(String((n.data || {})[k] ?? (P ? P[3] : ''))); });
      const pin = el.querySelector('.forge-pin'); if(pin){ pin.classList.toggle('locked', !!(n.data && n.data._pin)); pin.title = n.data && n.data._pin ? `Pinned — ${forgeClick()} to unpin` : 'Pin in place'; }
      el.querySelectorAll('.inputs .input').forEach((d, j) => { d.dataset.t = N.inTypes[j] || 'field'; d.classList.toggle('pp', j >= N.dataIns);

        const need = (N.required || []).includes(j + 1) && !(((n.inputs || {})['input_' + (j + 1)] || {}).connections || []).length;
        d.classList.toggle('req', need); const lab = el.querySelectorAll('.fp-in')[j]; if(lab) lab.classList.toggle('req', need);
        d.title = forgeWord(N.ins[j] || '') + ': an input that takes ' + (FORGE_TYPE_NAMES[N.inTypes[j]] || '') + (need ? ' (required: the part needs it to work)' : ''); });
      el.querySelectorAll('.outputs .output').forEach((d, j) => { d.dataset.t = N.outTypes[j] || 'field'; d.title = forgeWord(N.outs[j] || '') + ': an output that gives ' + (FORGE_TYPE_NAMES[N.outTypes[j]] || ''); });
      el.querySelectorAll('.forge-param output').forEach(o => { const inp = o.parentElement.querySelector('input'); if(inp) o.textContent = inp.value; });
      N.paramPorts.forEach((key, j) => { const wired = ((n.inputs['input_' + (N.dataIns + j + 1)] || {}).connections || []).length > 0;
        const row = el.querySelector(`.forge-param[data-p="${key}"]`); if(!row) return; row.classList.toggle('wired', wired);
        const own = n.data && n.data['~' + key], o = row.querySelector('output');
        if(o && wired) o.textContent = own ? String(own).replace(/\s*,\s*/, '–') : 'all'; });
    };

    const paintWires = () => area.querySelectorAll('svg.connection').forEach(svg => {
      const c = svg.getAttribute('class') || '', a = /node_out_node-(\d+)/.exec(c), o = /output_(\d+)/.exec(c); if(!a || !o) return;
      const n = ed.getNodeFromId(a[1]), N = n && partOf(n); svg.dataset.t = (N && N.outTypes[+o[1] - 1]) || 'field';
      const vis = svg.children[0]; if(!vis) return;
      let hit = svg.querySelector('.forge-hit');
      if(!hit){ hit = document.createElementNS('http://www.w3.org/2000/svg', 'path'); hit.setAttribute('class', 'main-path forge-hit'); svg.appendChild(hit); }
      hit.setAttribute('d', vis.getAttribute('d') || '');
    });
    const paintAll = () => { Object.keys(nodesOf()).forEach(paintNode); paintWires(); };
    F.paintAll = paintAll;
    area.addEventListener('input', e => { const o = e.target.parentElement && e.target.parentElement.querySelector('output'); if(o && e.target.type === 'range') o.textContent = e.target.value; });

    let thumbT = 0, stepsT = 0;
    const previews = () => {
      clearTimeout(thumbT); thumbT = setTimeout(() => { const c = $('forgePreview'); if(c && deps.preview) try { deps.preview(deps.bench(), c, ($('forgeChannel') || {}).value || 'final'); } catch(e){} }, 250);
      clearTimeout(stepsT);


      const many = (() => { try { return athanorBudget(deps.bench()).nodes > ATHANOR_LIMITS.previews; } catch(e){ return false; } })();
      area.classList.toggle('steps-many', many);
      if(area.classList.contains('steps-on') && deps.steps && !many) stepsT = setTimeout(() => { try { deps.steps(deps.bench(), paintSteps); } catch(e){} }, 450);
    };
    const paintSteps = (sheet, ids, t, cols) => ids.forEach((id, i) => { const cv = area.querySelector(`#node-${id} .forge-node-preview`); if(!cv) return;
      const x = cv.getContext('2d'); x.imageSmoothingEnabled = true; x.clearRect(0, 0, cv.width, cv.height); x.drawImage(sheet, (i % cols)*t, Math.floor(i/cols)*t, t, t, 0, 0, cv.width, cv.height); });





    const slim = () => { const g = ed.export(), df = g.drawflow || {};
      for(const M of Object.values(df)) for(const n of Object.values((M || {}).data || {})) n.html = '';
      const keep = new Set(['Home', ed.module]), walk = m => { for(const n of Object.values((df[m] || {}).data || {})) if(n && n.name === 'group'){ const k = String((n.data || {}).module || ''); if(df[k] && !keep.has(k)){ keep.add(k); walk(k); } } };
      walk('Home'); for(const k of Object.keys(df)) if(!keep.has(k)) delete df[k];
      g.v = F.version || ATHANOR_VERSION; return athanorNamed(g); };

    const syncOutputs = data => { for(const n of Object.values(data)) for(const o of Object.values(n.outputs || {})) o.connections = [];
      for(const [id, n] of Object.entries(data)) for(const [k, v] of Object.entries(n.inputs || {})){
        v.connections = (v.connections || []).filter(c => { const src = data[String(c.node)], o = parseInt(String(c.input).slice(7), 10); if(!src || !(o >= 1)) return false;
          ((src.outputs ||= {})[c.input] ||= { connections: [] }).connections.push({ node: String(id), output: k }); return true; }); } };
    const faces = g => { F.version = athanorVersion(g);
      const df = g.drawflow || {};
      for(const M of Object.values(df)) for(const n of Object.values((M || {}).data || {})){
        const P = n.name === 'group' ? forgeGroupPart(df[String((n.data || {}).module || '')], n.data || {}) : FORGE_NODES[n.name]; if(!P) continue;
        n.html = forgeNodeHtml(n.name, lists, n.data || {}, n.name === 'group' ? P : null); n.class = forgeCatClass(P.cat);

        if(n.name === 'group'){ for(const k of Object.keys(n.inputs || {})) if(+k.slice(6) > P.ins.length) delete n.inputs[k];
          for(const k of Object.keys(n.outputs || {})) if(+k.slice(7) > P.outs.length) delete n.outputs[k]; }

        n.inputs = n.inputs || {}; n.outputs = n.outputs || {};
        P.ins.forEach((_, j) => { n.inputs['input_' + (j + 1)] = n.inputs['input_' + (j + 1)] || { connections: [] }; });
        P.outs.forEach((_, j) => { n.outputs['output_' + (j + 1)] = n.outputs['output_' + (j + 1)] || { connections: [] }; });



        const ordered = (o, pre) => Object.fromEntries(Object.keys(o).sort((a, b) => (+a.slice(pre.length) || 0) - (+b.slice(pre.length) || 0)).map(k => [k, o[k]]));
        n.inputs = ordered(n.inputs, 'input_'); n.outputs = ordered(n.outputs, 'output_'); }
      for(const M of Object.values(df)) syncOutputs((M || {}).data || {});
      return g; };
    F.faces = faces;
    const save = () => { const json = JSON.stringify(slim()); deps.setBench(json); if(deps.onSave) deps.onSave(json); if(status){ status.textContent = describeForge(json); status.title = status.textContent; } previews(); snapshot(); };
    F.save = save;



    const hist = F.hist || (F.hist = { stack: [], at: -1, timer: 0, applying: false });
    const paintHist = () => { const u = $('forgeUndo'), r = $('forgeRedo'); if(u) u.disabled = hist.at <= 0; if(r) r.disabled = hist.at >= hist.stack.length - 1; };
    const pushNow = () => { const j = JSON.stringify(slim()); if(hist.stack[hist.at] === j) return;
      hist.stack = hist.stack.slice(0, hist.at + 1); hist.stack.push(j); if(hist.stack.length > 100) hist.stack.shift(); hist.at = hist.stack.length - 1; paintHist(); };
    function snapshot(){ if(hist.applying || F.quiet) return; clearTimeout(hist.timer); hist.timer = setTimeout(pushNow, 300); }
    const stepHist = d => { clearTimeout(hist.timer); pushNow(); const to = hist.at + d;
      if(to < 0 || to >= hist.stack.length){ sound('nothingToUndo'); return; }
      hist.at = to; hist.applying = true; try { load(JSON.parse(hist.stack[to]), true, ed.module); F.dirty = true; } finally { hist.applying = false; } paintHist(); sound(d < 0 ? 'undo' : 'redo'); };
    F.undo = () => stepHist(-1); F.redo = () => stepHist(1); F.pushHist = pushNow; F.paintHist = paintHist;

    const touched = () => { F.dirty = true; };
    ed.on('nodeCreated', id => { paintNode(id); save(); touched(); sound('nodeAdd'); });
    ed.on('nodeRemoved', () => { save(); touched(); sound('nodeRemove'); });
    ed.on('connectionCreated', c => { paintNode(c.input_id); paintWires(); save(); touched(); sound('wireConnect'); });
    ed.on('connectionRemoved', c => { paintNode(c.input_id); save(); touched(); sound('wireDisconnect'); hideCut(); });
    ed.on('nodeMoved', id => { if(F.snapNode) F.snapNode(id); paintWires(); save(); });
    ed.on('nodeDataChanged', id => { save(); touched(); if(id != null) paintNode(id); });
    ed.on('import', () => setTimeout(paintAll, 0));



    const redrawWires = () => { try { for(const id of Object.keys(rawNodes())) ed.updateConnectionNodes('node-' + id); paintWires(); } catch(e){} };
    const redrawSoon = () => { redrawWires(); requestAnimationFrame(() => { redrawWires(); setTimeout(redrawWires, 250); }); };
    F.redrawWires = redrawSoon;
    if(document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { if(!veil.hidden) redrawSoon(); });

    const load = (g, keepDirty, module) => { const was = F.dirty; F.quiet = true;
      const gn = athanorIsNamed(g) ? athanorNumbered(g) : g; if(!gn.drawflow || !gn.drawflow.Home) gn.drawflow = { ...(gn.drawflow || {}), Home: { data: {} } };
      const at = module && gn.drawflow[module] ? module : 'Home';
      if(at === 'Home') F.path = []; else F.path = (F.path || []).filter(p => gn.drawflow[p.module]);
      ed.module = 'Home'; ed.clear(); ed.module = at; ed.import(faces(gn));

      if(at === 'Home' && !Object.values(rawNodes()).some(n => n.name === 'surface')) add('surface', 900, 120);
      F.quiet = false; paintAll(); save(); F.dirty = keepDirty ? was : false; redrawSoon(); if(F.fillOpen) F.fillOpen(); if(F.paintCrumb) F.paintCrumb(); };
    F.load = load;

    const reface = id => {
      const n = nodeOf(id), box = area.querySelector('#node-' + id + ' .drawflow_content_node'); if(!n || !box) return;
      n.html = forgeNodeHtml(n.name, lists, n.data || {}); box.innerHTML = n.html;
      for(const [k, v] of Object.entries(n.data || {})) box.querySelectorAll('[df-' + CSS.escape(k) + ']').forEach(el => { el.value = v; });
      paintNode(id);
    };

    const setData = (id, patch) => {
      const n = nodeOf(id); if(!n) return;
      const d = Object.assign({}, n.data || {}, patch); for(const k of Object.keys(patch)) if(patch[k] === undefined) delete d[k];
      n.data = d; reface(id); save(); touched();
    };
    const add = (type, x, y, data) => {
      const N = FORGE_NODES[type]; if(!N) return null;


      const id = ed.addNode(type, N.ins.length, N.outs.length, x ?? 0, y ?? 0, forgeCatClass(N.cat), Object.assign(forgeNodeData(type), data || {}), forgeNodeHtml(type, lists, data || {}));
      if(x === undefined && id){ const el = document.getElementById('node-' + id);

        const at = freeSpot(el ? el.offsetWidth : 210, el ? el.offsetHeight : 260, el);
        const n = nodeOf(id); if(n){ n.pos_x = at.x; n.pos_y = at.y; }
        if(el){ el.style.left = at.x + 'px'; el.style.top = at.y + 'px'; if(ed.updateConnectionNodes) ed.updateConnectionNodes('node-' + id); }
        if(at.pan){ const r = area.getBoundingClientRect(), s = toScreen(at.x + (el ? el.offsetWidth/2 : 105), at.y + 80); ed.canvas_x += r.left + r.width/2 - s.x; ed.canvas_y += r.top + r.height/2 - s.y;
          ed.precanvas.style.transform = `translate(${ed.canvas_x}px, ${ed.canvas_y}px) scale(${ed.zoom})`; }
        if(el && el.classList){ el.classList.add('forge-new'); setTimeout(() => el.classList.remove('forge-new'), 1400); } }
      return id;
    };
    const freeSpot = (NW, NH, self) => {
      const r = area.getBoundingClientRect();
      const boxes = [...area.querySelectorAll('.drawflow-node')].filter(el => el !== self).map(el => { const x0 = parseFloat(el.style.left) || 0, y0 = parseFloat(el.style.top) || 0;
        return [x0 - 24, y0 - 24, x0 + el.offsetWidth + 24, y0 + el.offsetHeight + 24]; });
      const dock = $('forgeDock'), dr = dock && !dock.hidden && dock.getBoundingClientRect ? dock.getBoundingClientRect() : null;
      const free = (gx, gy) => !boxes.some(b => gx < b[2] && gx + NW > b[0] && gy < b[3] && gy + NH > b[1]);
      const seen = (gx, gy) => { const a = toScreen(gx, gy), b = toScreen(gx + NW, gy + Math.min(NH, 160));
        if(a.x < r.left + 4 || a.y < r.top + 4 || b.x > r.right - 4 || b.y > r.bottom - 4) return false;
        return !(dr && b.x > dr.left && a.x < dr.right && b.y > dr.top && a.y < dr.bottom); };
      const c = toGrid(r.left + r.width/2, r.top + r.height/2), cx = c.x - NW/2, cy = c.y - NH/2;
      for(let ring = 0; ring < 16; ring++){ const n = Math.max(1, ring*8);
        for(let k = 0; k < n; k++){ const a = k/n*Math.PI*2, gx = cx + Math.cos(a)*ring*48, gy = cy + Math.sin(a)*ring*40; if(free(gx, gy) && seen(gx, gy)) return { x: gx, y: gy }; } }

      const right = boxes.length ? Math.max(...boxes.map(b => b[2])) : cx, top = boxes.length ? Math.min(...boxes.map(b => b[1])) + 24 : cy;
      return { x: right, y: top, pan: true };
    };

    const toGrid = (cx, cy) => {
      const r = area.getBoundingClientRect(), z = ed.zoom || 1, mx = r.width/2, my = r.height/2;
      return { x: (cx - r.left - ed.canvas_x - mx)/z + mx, y: (cy - r.top - ed.canvas_y - my)/z + my };
    };

    const toScreen = (gx, gy) => {
      const r = area.getBoundingClientRect(), z = ed.zoom || 1, mx = r.width/2, my = r.height/2;
      return { x: (gx - mx)*z + mx + ed.canvas_x + r.left, y: (gy - my)*z + my + ed.canvas_y + r.top };
    };

    const finePointer = typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches;
    if(palette){


      palette.innerHTML = `<input type="search" class="forge-find" id="forgeFind" placeholder="Find a part…" aria-label="Find a part" autocomplete="off">`
        + FORGE_CATEGORIES.filter(cat => cat !== 'Output').map(cat => `<details class="forge-cat" open style="--cat:var(--fg-dim)"><summary><span class="forge-cat-glyph" aria-hidden="true">${FORGE_CAT_GLYPHS[cat] || ''}</span> ${forgeEsc(forgeCatName(cat))}</summary>`
        + `<p class="forge-cat-doc">${forgeEsc(FORGE_CAT_DOCS[cat] || '')}</p>`
        + Object.entries(FORGE_NODES).filter(([, n]) => n.cat === cat && !n.hidden).sort((a, b) => a[1].label.localeCompare(b[1].label)).map(([type, n]) => `<button type="button" class="forge-part"${finePointer ? ' draggable="true"' : ''} data-type="${type}" style="--cat:${forgePartColour(n)}" title="${forgeEsc(n.doc)}"><span class="fpart-name">${forgeEsc(n.label)}</span><span class="fpart-doc">${forgeEsc(n.doc)}</span></button>`).join('') + `</details>`).join('');
      const find = palette.querySelector('#forgeFind');
      if(find) find.addEventListener('input', () => { const q = find.value.trim().toLowerCase();
        palette.querySelectorAll('.forge-cat').forEach(c => { let any = 0;
          c.querySelectorAll('.forge-part').forEach(b => { const hit = !q || b.textContent.toLowerCase().includes(q); b.hidden = !hit; if(hit) any++; });
          c.hidden = !any; if(q && any) c.open = true; }); });
      palette.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.forge-part'); if(b){ add(b.dataset.type); setParts(false); } });
      palette.addEventListener('dragstart', e => { const b = e.target.closest && e.target.closest('.forge-part'); if(b && e.dataTransfer) e.dataTransfer.setData('text/forge', b.dataset.type); });
    }

    const partsBtn = $('forgePartsBtn');


    const phoneNow = () => !!(document.body && document.body.classList && document.body.classList.contains('is-mobile'));
    const onlyThis = keep => { if(!phoneNow()) return; if(keep !== 'parts') setParts(false); if(keep !== 'doc' && F.showDoc && doc0 && !doc0.hidden) F.showDoc(false);
      if(keep !== 'menu' && F.closeMenu) F.closeMenu(); if(keep !== 'open' && F.openCh) F.openCh.close(); };
    const doc0 = $('forgeDoc');
    const setParts = open => { if(!partsBtn) return; if(open) onlyThis('parts'); veil.classList.toggle('parts-open', open); partsBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    F.onlyThis = onlyThis;
    if(partsBtn) partsBtn.addEventListener('click', () => setParts(!veil.classList.contains('parts-open')));
    area.addEventListener('dragover', e => e.preventDefault());
    area.addEventListener('drop', e => { e.preventDefault(); const type = e.dataTransfer && e.dataTransfer.getData('text/forge'); if(!type) return;
      const p = toGrid(e.clientX, e.clientY); add(type, p.x, p.y); });




    if(area.classList[0] !== 'parent-drawflow'){ const cls = [...area.classList].filter(c => c !== 'parent-drawflow'); area.className = ['parent-drawflow', ...cls].join(' '); }

    area.addEventListener('dragstart', e => e.preventDefault());
    area.addEventListener('selectstart', e => { if(!(e.target.closest && e.target.closest('input, textarea'))) e.preventDefault(); });

    let spaceHeld = false, panFrom = null;
    document.addEventListener('keydown', e => { if(e.code === 'Space' && !veil.hidden && !(e.target && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName))){ spaceHeld = true; e.preventDefault(); } });
    document.addEventListener('keyup', e => { if(e.code === 'Space') spaceHeld = false; });
    area.addEventListener('pointerdown', e => {
      if(e.pointerType !== 'mouse' || !(e.button === 1 || (e.button === 0 && spaceHeld))) return;
      e.preventDefault(); e.stopImmediatePropagation();
      panFrom = { x: e.clientX, y: e.clientY, cx: ed.canvas_x, cy: ed.canvas_y }; area.classList.add('panning');
      try { area.setPointerCapture(e.pointerId); } catch(_){}
    }, true);
    area.addEventListener('mousedown', e => { if(panFrom || e.button === 1){ e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    area.addEventListener('pointermove', e => { if(!panFrom) return; e.stopImmediatePropagation();
      ed.canvas_x = panFrom.cx + e.clientX - panFrom.x; ed.canvas_y = panFrom.cy + e.clientY - panFrom.y;
      ed.precanvas.style.transform = `translate(${ed.canvas_x}px, ${ed.canvas_y}px) scale(${ed.zoom})`; }, true);
    for(const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) area.addEventListener(ev, () => { if(panFrom){ panFrom = null; area.classList.remove('panning'); } }, true);
    area.addEventListener('auxclick', e => { if(e.button === 1) e.preventDefault(); });

    let ptrKind = 'mouse';
    area.addEventListener('pointerdown', e => { ptrKind = e.pointerType || 'mouse'; }, true);
    ed.on('clickEnd', e => {
      const t = e && e.target; if(!t || !t.closest) return;
      const nodeEl = t.closest('.drawflow-node'); if(!nodeEl) return;
      if(t.closest('.forge-node-btn')){ ed.drag = false; return; }
      if(t.closest('.forge-node-title')){ if(isPinned(nodeEl.id.slice(5))) ed.drag = false; return; }


      if(ptrKind === 'mouse' && !isPinned(nodeEl.id.slice(5)) && !t.closest('input, select, textarea, button, .input, .output, output, label')) return;
      ed.drag = false;
      if(!t.closest('input, select, textarea, button, .input, .output, output')) ed.editor_selected = true;
    });

    area.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('.forge-node-btn'); if(!b) return;
      const nodeEl = b.closest('.drawflow-node'); if(!nodeEl) return; const id = nodeEl.id.slice(5);
      e.preventDefault(); e.stopPropagation();
      if(b.dataset.act === 'pin'){ setData(id, { _pin: isPinned(id) ? undefined : true }); }
      else if(b.dataset.act === 'open'){ if(F.openGroup) F.openGroup(id); }
      else { const r = b.getBoundingClientRect(); openMenu(r.left, r.bottom, nodeMenu(id)); }
    });

    const carries = id => { const n = ed.getNodeFromId(id); if(!n) return false; const N = partOf(n);
      const wired = [...Object.values(n.inputs || {}), ...Object.values(n.outputs || {})].some(p => (p.connections || []).length);
      const changed = N && N.params.some(p => n.data && n.data[p[0]] !== undefined && String(n.data[p[0]]) !== String(p[3]));
      return wired || changed; };
    const isSurface = id => ((nodeOf(id) || {}).name === 'surface');
    const removeAsked = async id => {

      if(isSurface(id)){ if(deps.warn) deps.warn(['the Surface stays: every graph ends in one. To start over, cut its wires or use Clear the grid']); sound('nothingToUndo'); return; }
      if(F.dirty && carries(id)){
        const label = labelOf(id);
        if(!await ask({ title: `Delete ${label}?`, body: 'Its wires go too. Undo brings it back.', confirmLabel: 'Delete', danger: true })) return;
      }
      ed.removeNodeId('node-' + id);
    };

    const cut = $('forgeCut'), body = area.parentElement;
    let lastPt = { x: 0, y: 0 };
    area.addEventListener('pointerdown', e => { lastPt = { x: e.clientX, y: e.clientY }; }, true);
    function hideCut(){ if(cut) cut.hidden = true; area.querySelectorAll('svg.connection .main-path.selected').forEach(p => p.classList.remove('selected')); }
    const wireOf = svg => { const c = svg.getAttribute('class') || '';
      const i = /node_in_node-(\d+)/.exec(c), o = /node_out_node-(\d+)/.exec(c), oc = /\b(output_\d+)\b/.exec(c), ic = /\b(input_\d+)\b/.exec(c);
      return i && o && oc && ic ? { inId: i[1], outId: o[1], output: oc[1], input: ic[1] } : null; };
    const cutWire = w => { if(w) ed.removeSingleConnection(w.outId, w.inId, w.output, w.input); hideCut(); };
    ed.on('connectionSelected', () => {
      const p = ed.connection_selected; if(!p || !cut || !body) return;
      p.parentElement.querySelectorAll('.main-path').forEach(x => x.classList.add('selected'));
      const r = body.getBoundingClientRect();
      cut.style.left = Math.round(lastPt.x - r.left + 10) + 'px'; cut.style.top = Math.round(lastPt.y - r.top - 38) + 'px'; cut.hidden = false;
      F.cutWire = wireOf(p.parentElement);
    });
    ed.on('connectionUnselected', hideCut);

    let frontZ = 2;
    const toFront = id => { const el = area.querySelector('#node-' + id); if(el) el.style.zIndex = String(++frontZ); };
    ed.on('nodeSelected', id => { hideCut(); toFront(id); });
    area.addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest('.drawflow-node'); if(el && el.id) toFront(el.id.replace('node-', '')); }, true);
    if(cut) cut.addEventListener('click', () => { cutWire(F.cutWire); });
    document.addEventListener('keydown', e => {
      if(veil.hidden) return;
      if(e.key === 'Escape' && menu && !menu.hidden){ e.preventDefault(); closeMenu(); return; }
      if(e.key === 'Escape' && pending){ e.preventDefault(); stopWire(); return; }
      const t = e.target, typing = t && ((t.tagName === 'INPUT' && t.type !== 'range') || t.tagName === 'TEXTAREA' || t.isContentEditable), mod = e.ctrlKey || e.metaKey, k = (e.key || '').toLowerCase();

      if(mod && k === 'z' && !typing){ e.preventDefault(); e.stopImmediatePropagation(); e.shiftKey ? stepHist(1) : stepHist(-1); return; }
      if(mod && k === 'y' && !typing){ e.preventDefault(); e.stopImmediatePropagation(); stepHist(1); return; }
      if(mod && k === 'd' && !typing && ed.node_selected){ e.preventDefault(); e.stopImmediatePropagation(); const id = String(ed.node_selected.id).replace('node-', ''), n = nodeOf(id);
        if(!n) return; if(n.name === 'surface' || n.name === 'groupout'){ sound('blocked'); if(deps.warn) deps.warn([n.name === 'surface' ? 'a graph has one Surface' : 'a group has one Group Result']); return; }
        if(n.name === 'group'){ F.dupGroup(id); return; }
        const d = JSON.parse(JSON.stringify(n.data || {})); delete d._pin; add(n.name, n.pos_x + 30, n.pos_y + 40, d); return; }
      if(!mod && !e.altKey && k === 'f' && !typing && !(t && t.tagName === 'SELECT')){ e.preventDefault(); fitView(); return; }
      if(!(e.key === 'Delete' || e.key === 'Backspace')) return;
      if(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if(ed.connection_selected){ e.preventDefault(); e.stopImmediatePropagation(); cutWire(wireOf(ed.connection_selected.parentElement)); return; }
      if(ed.node_selected){ e.preventDefault(); e.stopImmediatePropagation(); removeAsked(String(ed.node_selected.id).replace('node-', '')); }
    }, true);
    for(const evName of ['mousedown', 'touchstart']) area.addEventListener(evName, e => {
      const d = e.target.closest && e.target.closest('.drawflow-delete'); if(!d) return;
      const nodeEl = d.closest('.drawflow-node'); if(!nodeEl) return;
      e.preventDefault(); e.stopImmediatePropagation(); removeAsked(nodeEl.id.replace('node-', ''));
    }, true);


    const menu = $('forgeMenu');
    let menuStack = [];
    const closeMenu = () => { if(menu){ menu.hidden = true; menu.innerHTML = ''; } menuStack = []; };
    F.closeMenu = closeMenu;
    const drawMenu = () => {
      const m = menuStack[menuStack.length - 1]; if(!m || !menu) return;
      menu.innerHTML = `<div class="forge-menu-head">${menuStack.length > 1 ? '<button type="button" class="forge-menu-back" aria-label="Back">‹</button>' : ''}<span>${forgeEsc(m.title)}</span>`
        + `<button type="button" class="forge-menu-x" aria-label="Close">✕</button></div>`
        + (m.hint ? `<p class="forge-menu-hint">${forgeEsc(m.hint)}</p>` : '')
        + m.items.map((it, i) => it.sep ? '<hr>' : `<button type="button" class="forge-menu-item${it.danger ? ' danger' : ''}${it.sub ? ' has-sub' : ''}" data-i="${i}"${it.disabled ? ' disabled' : ''}`
          + `${it.colour ? ` style="--mc:${it.colour}"` : ''}><span class="mi-glyph" aria-hidden="true">${forgeEsc(it.glyph || '')}</span>`

          + `<span class="mi-text"><span class="mi-label">${forgeEsc(it.label)}</span>${it.hint ? `<small>${forgeEsc(it.hint)}</small>` : ''}</span></button>`).join('');
      const first = menu.querySelector('.forge-menu-item:not([disabled])'); if(first && finePointer) first.focus();
    };
    const openMenu = (x, y, m) => {
      if(!menu || !m) return; F.onlyThis('menu'); menuStack = [m]; menu.hidden = false; drawMenu();

      const r = veil.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
      menu.style.left = Math.max(6, Math.min(r.width - w - 6, x - r.left + 4)) + 'px';
      menu.style.top = Math.max(6, Math.min(r.height - h - 6, y - r.top + 4)) + 'px';
    };
    if(menu){
      menu.addEventListener('click', e => {
        const b = e.target.closest && e.target.closest('button'); if(!b) return;
        if(b.classList.contains('forge-menu-x')){ closeMenu(); return; }
        if(b.classList.contains('forge-menu-back')){ menuStack.pop(); drawMenu(); return; }
        const it = (menuStack[menuStack.length - 1] || { items: [] }).items[+b.dataset.i]; if(!it || it.disabled) return;
        if(it.sub){ menuStack.push(typeof it.sub === 'function' ? it.sub() : it.sub); drawMenu(); return; }
        closeMenu(); if(it.act) it.act();
      });
      document.addEventListener('pointerdown', e => { if(!menu.hidden && !menu.contains(e.target)) closeMenu(); }, true);
    }

    const N_ = id => partOf(nodeOf(id)) || null;
    const wireDesc = w => { const a = N_(w.outId), b = N_(w.inId); const oi = +w.output.slice(7) - 1, ii = +w.input.slice(6) - 1;
      return { label: `${labelOf(w.outId)} → ${labelOf(w.inId)}`, hint: `${forgeWord((a && a.outs[oi]) || '')} into ${forgeWord((b && b.ins[ii]) || '')}`, colour: `var(--t-${(a && a.outTypes[oi]) || 'field'})`, glyph: '〰' }; };

    let pending = null;
    const pendBar = (() => { let el = $('forgePending'); if(!el && body){ el = document.createElement('div'); el.id = 'forgePending'; el.className = 'forge-pending'; el.hidden = true; el.setAttribute('role', 'status'); body.appendChild(el); } return el; })();
    const portInfo = (id, side, j) => { const N = N_(id); return N ? { name: forgeWord(side === 'out' ? N.outs[j] : N.ins[j]), t: (side === 'out' ? N.outTypes[j] : N.inTypes[j]) || 'field' } : { name: '?', t: 'field' }; };
    const showPending = () => { if(!pendBar) return;
      if(!pending){ pendBar.hidden = true; pendBar.innerHTML = ''; return; }
      const j = +pending.port.replace(/\D+/g, '') - 1, P = portInfo(pending.id, pending.from, j);
      pendBar.innerHTML = `<i style="background:var(--t-${P.t})"></i><span>${pending.from === 'out'
        ? `Wiring from ${forgeEsc(labelOf(pending.id))}\u2019s <b>${forgeEsc(P.name)}</b>: ${forgeClick()} the part it should feed.`
        : `Wiring into ${forgeEsc(labelOf(pending.id))}\u2019s <b>${forgeEsc(P.name)}</b>: ${forgeClick()} the part it should come from.`}</span><button type="button" class="forge-pending-x">Cancel</button>`;
      pendBar.hidden = false; };
    const startWire = (from, id, port) => { pending = { from, id: String(id), port }; showPending(); area.classList.add('wiring'); hideCut(); };
    const stopWire = () => { pending = null; showPending(); area.classList.remove('wiring'); };
    F.stopWire = stopWire; F.startWire = startWire; F.pending = () => pending;
    if(pendBar) pendBar.addEventListener('click', e => { if(e.target.closest && e.target.closest('.forge-pending-x')) stopWire(); });



    const bar = (id, cls) => { let el = $(id); if(!el && body){ el = document.createElement('div'); el.id = id; el.className = cls; el.hidden = true; el.setAttribute('role', 'status'); body.appendChild(el); } return el; };

    const crumb = bar('forgeCrumb', 'forge-pending forge-crumb');
    const paintCrumb = () => { if(!crumb) return; const path = F.path || [];
      const inside = ed.module !== 'Home' && path.length > 0; veil.classList.toggle('in-group', inside);
      if(!inside){ crumb.hidden = true; crumb.innerHTML = ''; return; }
      const top = path[path.length - 1], up = path.length > 1 ? path[path.length - 2].name : 'the graph';
      crumb.innerHTML = `<button type="button" class="forge-pending-x" data-act="close">‹ Back to ${forgeEsc(up)}</button><span>Inside <b>${forgeEsc(top.name)}</b><span class="fc-how">: its Group Inputs and Knobs are its inputs; whatever reaches its Group Result is its output.</span></span>`;
      crumb.hidden = false; };
    F.paintCrumb = paintCrumb;
    const openGroup = id => { const n = nodeOf(id); if(!n || n.name !== 'group') return; const mod = String((n.data || {}).module || ''); if(!mods()[mod]) return;
      stopWire(); stopPick(); closeMenu();
      F.path = (F.path || []).concat({ module: mod, from: ed.module, name: labelOf(id) }); load(slim(), true, mod); setTimeout(fitView, 30); sound('graphLoad'); };
    const closeGroup = () => { const path = F.path || []; if(!path.length) return; const top = path[path.length - 1];
      stopWire(); stopPick(); F.path = path.slice(0, -1); load(slim(), true, top.from); setTimeout(fitView, 30); sound('graphLoad'); };
    F.openGroup = openGroup; F.closeGroup = closeGroup;
    if(crumb) crumb.addEventListener('click', e => { if(e.target.closest && e.target.closest('[data-act="close"]')) closeGroup(); });

    let picking = null;
    const pickBar = bar('forgePick', 'forge-pending forge-pick');
    const paintPick = () => {
      area.querySelectorAll('.drawflow-node').forEach(el => el.classList.toggle('picked', !!picking && picking.has(el.id.slice(5))));
      area.classList.toggle('picking', !!picking);
      if(!pickBar) return;
      if(!picking){ pickBar.hidden = true; pickBar.innerHTML = ''; return; }
      pickBar.innerHTML = `<span><b>${picking.size}</b> ${picking.size === 1 ? 'part' : 'parts'} chosen. ${forgeClick(true)} parts to add or remove, or drag a box around them.</span>`
        + `<button type="button" class="forge-pending-x" data-act="make"${picking.size ? '' : ' disabled'}>Make the group</button><button type="button" class="forge-pending-x" data-act="cancel">Cancel</button>`;
      pickBar.hidden = false; };
    const startPick = id => { stopWire(); picking = new Set(id != null ? [String(id)] : []); paintPick(); };
    function stopPick(){ if(!picking) return; picking = null; paintPick(); }
    F.startPick = startPick; F.picking = () => picking;
    if(pickBar) pickBar.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-act]'); if(!b) return;
      if(b.dataset.act === 'make'){ const ids = [...(picking || [])]; stopPick(); makeGroup(ids); } else stopPick(); });
    { let at = null;
      area.addEventListener('pointerdown', e => { at = picking ? { x: e.clientX, y: e.clientY, t: Date.now() } : null; }, true);
      area.addEventListener('pointerup', e => { const t0 = at; at = null; if(!picking || !t0) return;
        if(Math.hypot(e.clientX - t0.x, e.clientY - t0.y) > 10 || Date.now() - t0.t > 500) return;
        const el = document.elementFromPoint(e.clientX, e.clientY), nodeEl = el && el.closest && el.closest('.drawflow-node'); if(!nodeEl || el.closest('input, select, textarea, button')) return;
        const id = nodeEl.id.slice(5), n = nodeOf(id); if(!n) return;
        if(n.name === 'surface' || n.name === 'groupout'){ sound('blocked'); return; }
        picking.has(id) ? picking.delete(id) : picking.add(id); paintPick(); e.preventDefault(); }, true);
      document.addEventListener('keydown', e => { if(e.key === 'Escape' && picking && !veil.hidden){ e.preventDefault(); stopPick(); } }, true); }


    { let box = null, boxEl = null, fingers = 0;
      const draw = () => { if(!boxEl){ boxEl = document.createElement('div'); boxEl.className = 'forge-box'; (body || area).appendChild(boxEl); }
        const r = (body || area).getBoundingClientRect(), x0 = Math.min(box.x0, box.x1), y0 = Math.min(box.y0, box.y1);
        Object.assign(boxEl.style, { left: (x0 - r.left) + 'px', top: (y0 - r.top) + 'px', width: Math.abs(box.x1 - box.x0) + 'px', height: Math.abs(box.y1 - box.y0) + 'px' }); boxEl.hidden = false; };
      const end = () => { box = null; if(boxEl) boxEl.hidden = true; };
      area.addEventListener('pointerdown', e => {
        if(e.pointerType === 'touch') fingers++;
        if(fingers > 1){ end(); return; }
        const onGrid = !(e.target.closest && e.target.closest('.drawflow-node, .forge-menu, input, select, button'));
        if(!onGrid || e.button > 0) return;
        if(!picking && !(e.shiftKey && e.pointerType === 'mouse')) return;
        if(!picking) startPick(null);
        box = { x0: e.clientX, y0: e.clientY, x1: e.clientX, y1: e.clientY, id: e.pointerId };
        e.preventDefault(); e.stopImmediatePropagation(); try { area.setPointerCapture(e.pointerId); } catch(_){}
      }, true);

      for(const ev of ['mousedown', 'touchstart']) area.addEventListener(ev, e => { if(box){ e.stopImmediatePropagation(); if(e.cancelable) e.preventDefault(); } }, { capture: true, passive: false });
      area.addEventListener('pointermove', e => { if(!box || e.pointerId !== box.id) return; e.stopImmediatePropagation(); box.x1 = e.clientX; box.y1 = e.clientY;
        if(Math.hypot(box.x1 - box.x0, box.y1 - box.y0) > 6) draw(); }, true);
      const lift = e => { if(e.pointerType === 'touch') fingers = Math.max(0, fingers - 1); if(!box || e.pointerId !== box.id) return;
        const b = box; end(); if(Math.hypot(b.x1 - b.x0, b.y1 - b.y0) <= 6 || !picking) return;
        const x0 = Math.min(b.x0, b.x1), x1 = Math.max(b.x0, b.x1), y0 = Math.min(b.y0, b.y1), y1 = Math.max(b.y0, b.y1);
        area.querySelectorAll('.drawflow-node').forEach(el => { const r = el.getBoundingClientRect(), id = el.id.slice(5), n = nodeOf(id);
          if(!n || n.name === 'surface' || n.name === 'groupout') return;
          if(r.right >= x0 && r.left <= x1 && r.bottom >= y0 && r.top <= y1) picking.add(id); });
        paintPick(); sound('nodeAdd'); };
      area.addEventListener('pointerup', lift, true); area.addEventListener('pointercancel', e => { if(e.pointerType === 'touch') fingers = Math.max(0, fingers - 1); end(); }, true); }

    const nextId = df => { let next = 1; for(const m of Object.values(df)) for(const id of Object.keys((m || {}).data || {})) next = Math.max(next, (+id || 0) + 1); return next; };
    const bare = (id, name, data, x, y) => ({ id, name, data, class: forgeCatClass(FORGE_NODES[name].cat), html: '', typenode: false, inputs: {}, outputs: {}, pos_x: Math.round(x), pos_y: Math.round(y) });






    const makeGroup = ids => {
      const g = athanorNumbered(slim()), df = g.drawflow, here = ed.module, M = (df[here] || {}).data || {};
      const pick = new Set(ids.map(String).filter(id => M[id] && M[id].name !== 'surface' && M[id].name !== 'groupout'));
      if(!pick.size){ sound('blocked'); return; }

      const outKeys = new Set(); for(const [id, n] of Object.entries(M)) if(!pick.has(id)) for(const v of Object.values(n.inputs || {})) for(const c of v.connections || []) if(pick.has(String(c.node))) outKeys.add(c.node + '.' + c.input);
      if(outKeys.size > 4){ sound('blocked'); if(deps.warn) deps.warn([`a group has at most four outputs, but these parts send out ${outKeys.size}: choose fewer parts, or include the parts that read them`]); return; }
      let next = nextId(df), mod = 'g' + next; while(df[mod]) mod += 'x';
      const inner = {}; let x0 = Infinity, x1 = -Infinity, ys = 0;
      for(const id of pick){ const n = M[id]; inner[id] = n; delete M[id]; x0 = Math.min(x0, n.pos_x); x1 = Math.max(x1, n.pos_x); ys += n.pos_y; }
      const ym = ys/pick.size, gid = next++, rid = next++;
      const G = bare(gid, 'group', { name: 'Group', module: mod }, (x0 + x1)/2, ym), R = bare(rid, 'groupout', {}, x1 + ATHANOR_NODE.w + 80, ym);

      const ins = new Map();
      for(const n of Object.values(inner)) for(const v of Object.values(n.inputs || {})) v.connections = (v.connections || []).map(c => {
        if(pick.has(String(c.node))) return c;
        const key = c.node + '.' + c.input;
        if(!ins.has(key)){ const src = M[String(c.node)], SP = src && (src.name === 'group' ? forgeGroupPart(df[String((src.data || {}).module || '')], src.data || {}) : FORGE_NODES[src.name]);
          const o = (parseInt(String(c.input).slice(7), 10) || 1) - 1, name = SP ? (SP.outs.length > 1 ? SP.label + ' ' + forgeWord(SP.outs[o] || '') : SP.label) : 'Input';
          const id = next++; inner[id] = bare(id, 'groupin', { name: name.slice(0, 24), def: 50 }, x0 - ATHANOR_NODE.w - 80, 0); ins.set(key, { id: String(id), src: { node: String(c.node), input: c.input } }); }
        return { node: ins.get(key).id, input: 'output_1' }; });
      [...ins.values()].forEach((m, i) => { inner[m.id].pos_y = Math.round(ym + (i - (ins.size - 1)/2)*140); });

      const outs = new Map();
      for(const n of Object.values(M)) for(const v of Object.values(n.inputs || {})) v.connections = (v.connections || []).map(c => {
        if(!pick.has(String(c.node))) return c;
        const key = c.node + '.' + c.input;
        if(!outs.has(key)){ outs.set(key, outs.size + 1); R.inputs['input_' + outs.size] = { connections: [{ node: String(c.node), input: c.input }] }; }
        return { node: String(gid), input: 'output_' + outs.get(key) }; });
      inner[rid] = R;

      groupPorts({ data: inner }).ins.forEach((m, j) => { const hit = [...ins.values()].find(q => q.id === m.id); if(hit) G.inputs['input_' + (j + 1)] = { connections: [hit.src] }; });
      M[gid] = G; df[mod] = { data: inner };
      syncOutputs(M); syncOutputs(inner);
      load(g, true, here); touched(); sound('nodeAdd');
      setTimeout(() => toFront(String(gid)), 0);
    };
    F.makeGroup = makeGroup;

    const dupGroup = id => {
      const g = athanorNumbered(slim()), df = g.drawflow, here = ed.module, n = ((df[here] || {}).data || {})[id]; if(!n) return;
      const from = df[String((n.data || {}).module || '')]; if(!from) return;
      let next = nextId(df), mod = 'g' + next; while(df[mod]) mod += 'x';
      const map = {}, inner = {}; for(const oid of Object.keys(from.data || {})) map[oid] = String(next++);
      for(const [oid, m] of Object.entries(from.data || {})){ const c = JSON.parse(JSON.stringify(m)); c.id = +map[oid];
        for(const v of Object.values(c.inputs || {})) v.connections = (v.connections || []).filter(q => map[q.node]).map(q => ({ node: map[q.node], input: q.input }));
        c.outputs = {}; inner[map[oid]] = c; }
      syncOutputs(inner); df[mod] = { data: inner };
      const gid = next++, d = JSON.parse(JSON.stringify(n.data || {})); delete d._pin; d.module = mod;
      df[here].data[gid] = bare(gid, 'group', d, n.pos_x + 30, n.pos_y + 40);
      load(g, true, here); touched(); sound('nodeAdd');
    };
    F.dupGroup = dupGroup;





    const ungroup = id => {
      const g = athanorNumbered(slim()), df = g.drawflow, here = ed.module, M = (df[here] || {}).data || {}, G = M[id]; if(!G || G.name !== 'group') return;
      const mod = String((G.data || {}).module || ''), from = df[mod]; if(!from) return;

      const shared = Object.values(df).some(m => Object.values((m || {}).data || {}).some(n => n && n !== G && n.name === 'group' && String((n.data || {}).module || '') === mod));
      let next = nextId(df); const map = {}; for(const oid of Object.keys(from.data || {})) map[oid] = shared ? String(next++) : oid;
      const inner = {}; for(const [oid, m] of Object.entries(from.data || {})){ const c = JSON.parse(JSON.stringify(m)); c.id = +map[oid];
        for(const v of Object.values(c.inputs || {})) v.connections = (v.connections || []).filter(q => map[q.node]).map(q => ({ node: map[q.node], input: q.input })); inner[map[oid]] = c; }
      const redirect = (from_, src) => { for(const n of Object.values(inner)) for(const v of Object.values(n.inputs || {}))
        v.connections = (v.connections || []).flatMap(c => c.node !== from_ ? [c] : src ? [{ node: src.node, input: src.input }] : []); };
      groupPorts(from).ins.forEach((m, j) => { const I = map[m.id], src = (((G.inputs || {})['input_' + (j + 1)] || {}).connections || [])[0]; if(!inner[I]) return;
        if(src){ redirect(I, src); delete inner[I]; }
        else if(inner[I].name === 'groupin') inner[I] = { ...inner[I], name: 'number', class: forgeCatClass(FORGE_NODES.number.cat), data: { value: Math.max(0, Math.min(100, +((inner[I].data || {}).def ?? 50))) } }; });
      const R = Object.values(inner).find(n => n.name === 'groupout');
      for(const n of Object.values(M)) for(const v of Object.values(n.inputs || {})) v.connections = (v.connections || []).flatMap(c => {
        if(c.node !== String(id)) return [c];
        const s = R && (((R.inputs || {})['input_' + (parseInt(String(c.input).slice(7), 10) || 1)] || {}).connections || [])[0]; return s ? [{ node: s.node, input: s.input }] : []; });
      for(const n of Object.values(inner)) if(n.name !== 'groupout') M[n.id] = n;
      delete M[id]; if(!shared) delete df[mod];
      syncOutputs(M); load(g, true, here); touched(); sound('nodeRemove');
    };
    F.ungroup = ungroup;

    const connect = (outId, output, inId, input) => {
      const n = nodeOf(inId); if(!n) return;
      for(const c of [...(((n.inputs || {})[input] || {}).connections || [])]) ed.removeSingleConnection(c.node, inId, c.input, input);
      ed.addConnection(outId, inId, output, input); stopWire();
    };

    const connectMenu = id => {
      if(!pending) return null;
      const N = N_(id), n = nodeOf(id); if(!N || !n) return null;
      if(String(id) === pending.id) return { title: 'That is the same part', hint: 'A part can\'t be wired into itself. Choose another.', items: [{ glyph: '✕', label: 'Cancel wiring', act: stopWire }] };
      const j0 = +pending.port.replace(/\D+/g, '') - 1, from = portInfo(pending.id, pending.from, j0);
      const side = pending.from === 'out' ? 'in' : 'out', list = (side === 'in' ? N.ins : N.outs).map((name, j) => {
        const t = (side === 'in' ? N.inTypes[j] : N.outTypes[j]) || 'field', key = (side === 'in' ? 'input_' : 'output_') + (j + 1);
        const wired = side === 'in' && ((((n.inputs || {})[key] || {}).connections || []).length > 0);
        return { j, t, key, same: t === from.t, glyph: side === 'in' ? (j >= N.dataIns ? '⚙' : '▸') : '◂', label: forgeWord(String(name).replace(/^⚙\s*/, '')), colour: `var(--t-${t})`,
          hint: (FORGE_TYPE_NAMES[t] || '') + (t === from.t ? '' : ' (converted)') + (wired ? ' — replaces its wire' : ''),
          act: () => side === 'in' ? connect(pending.id, pending.port, String(id), key) : connect(String(id), key, pending.id, pending.port) }; });
      if(!list.length) return { title: labelOf(id), hint: side === 'in' ? 'This part has no inputs.' : 'This part has no outputs.', items: [{ glyph: '✕', label: 'Cancel wiring', act: stopWire }] };
      list.sort((a, b) => (b.same - a.same) || (a.j - b.j));
      return { title: side === 'in' ? `Into ${labelOf(id)}…` : `From ${labelOf(id)}…`, hint: `${from.name}: ${FORGE_TYPE_NAMES[from.t]}`, items: [...list, { sep: true }, { glyph: '✕', label: 'Cancel wiring', act: stopWire }] };
    };

    const wireStart = (id, side) => { const N = N_(id); if(!N) return null; const names = side === 'out' ? N.outs : N.ins;
      const go = j => startWire(side, id, (side === 'out' ? 'output_' : 'input_') + (j + 1));
      if(names.length === 1) return { act: () => go(0) };
      return { sub: () => ({ title: side === 'out' ? `Wire from ${labelOf(id)}: which output?` : `Wire into ${labelOf(id)}: which input?`, items: names.map((name, j) => { const t = (side === 'out' ? N.outTypes[j] : N.inTypes[j]) || 'field';
        return { glyph: side === 'out' ? '◂' : (j >= N.dataIns ? '⚙' : '▸'), label: forgeWord(String(name).replace(/^⚙\s*/, '')), hint: FORGE_TYPE_NAMES[t], colour: `var(--t-${t})`, act: () => go(j) }; }) }) }; };




    let tapAt = null;
    area.addEventListener('pointerdown', e => { const touch = e.pointerType === 'touch' || e.pointerType === 'pen';
      tapAt = pending || touch ? { x: e.clientX, y: e.clientY, t: Date.now(), touch, el: e.target } : null; }, true);
    area.addEventListener('pointerup', e => {
      const t0 = tapAt; tapAt = null; if(!t0 || answered) return;
      if(Math.hypot(e.clientX - t0.x, e.clientY - t0.y) > 10 || Date.now() - t0.t > 500) return;
      const th = t0.touch ? thingAt(t0.el) : null, N0 = th && N_(th.id);
      if(N0 && (th.kind === 'port' || th.kind === 'param') && !(t0.el.closest && t0.el.closest('.forge-param'))){
        const j = th.kind === 'port' ? th.j : N0.dataIns + N0.paramPorts.indexOf(th.p), side = th.kind === 'port' ? th.side : 'in';
        const key = (side === 'out' ? 'output_' : 'input_') + (j + 1);

        if(ed.connection){ ed.connection = false; if(ed.connection_ele){ ed.connection_ele.remove(); ed.connection_ele = null; } }
        if(!pending){ e.preventDefault(); startWire(side, th.id, key); return; }
        if(th.id !== pending.id && side !== pending.from){ e.preventDefault();
          if(side === 'in') connect(pending.id, pending.port, th.id, key); else connect(th.id, key, pending.id, pending.port); return; }
      }
      if(!pending) return;
      const el = document.elementFromPoint(e.clientX, e.clientY), nodeEl = el && el.closest && el.closest('.drawflow-node'); if(!nodeEl) return;
      if(el.closest('input, select, textarea')) return;
      const id = nodeEl.id.slice(5); if(id === pending.id) return;
      e.preventDefault(); const x = e.clientX, y = e.clientY; setTimeout(() => openMenu(x, y, connectMenu(id)), 0);
    }, true);

    const wireMenu = w => { const d = wireDesc(w); return { title: 'A wire', hint: d.label + ' (' + d.hint + ')', items: [
      { glyph: '✂', label: 'Cut this wire', act: () => cutWire(w) }] }; };


    const knobsBySlot = () => { const by = {}; for(const [id, m] of Object.entries(rawNodes())) if(m.name === 'knob'){ const sl = String((m.data || {}).slot || '1'); (by[sl] ||= []).push(id); } return by; };
    const moveSlot = (a, b) => { const by = knobsBySlot(); for(const id of by[a] || []) setData(id, { slot: b }); for(const id of by[b] || []) setData(id, { slot: a }); sound('nodeAdd'); };
    const orderSpec = () => { const by = knobsBySlot(), name = sl => (by[sl] || []).map(id => String((nodeOf(id).data || {}).name || 'Knob')).filter((v, i, a) => a.indexOf(v) === i).join(', ');
      return { title: 'Order of the sliders', hint: 'The Knobs’ sliders appear in this order under Surface Texture on the page. Choose one to move it.', items: ['1', '2', '3', '4', '5', '6'].map(sl => {
        const used = !!(by[sl] || []).length, k = +sl;
        return { glyph: sl, label: used ? name(sl) : '(no Knob)', disabled: !used, hint: used ? `slider ${sl}` : 'no Knob uses this slider yet',
          sub: () => ({ title: name(sl), hint: `now slider ${sl}`, items: [
            { glyph: '↑', label: k > 1 ? `Move up, to slider ${k - 1}` : 'Already first', disabled: k <= 1, hint: by[String(k - 1)] ? `${name(String(k - 1))} moves down in its place` : '', act: () => moveSlot(sl, String(k - 1)) },
            { glyph: '↓', label: k < 8 ? `Move down, to slider ${k + 1}` : 'Already last', disabled: k >= 8, hint: by[String(k + 1)] ? `${name(String(k + 1))} moves up in its place` : '', act: () => moveSlot(sl, String(k + 1)) }] }) }; }) }; };
    const nodeMenu = id => { const n = nodeOf(id), N = N_(id); if(!n || !N) return null;
      const wires = [...Object.values(n.inputs || {}), ...Object.values(n.outputs || {})].reduce((a, p) => a + ((p.connections || []).length), 0);
      const from = N.outs.length ? wireStart(id, 'out') : null, into = N.ins.length ? wireStart(id, 'in') : null;
      const groupable = n.name !== 'surface' && n.name !== 'groupout';
      return { title: labelOf(id), hint: N.doc || forgeCatName(N.cat), items: [
        { glyph: '?', label: 'About this part', hint: 'its wiki page: what it does, and each input, output and setting', act: () => F.goWiki && F.goWiki('part:' + n.name) },
        { sep: true },
        ...(n.name === 'group' ? [{ glyph: '▸', label: 'Open the group', hint: 'see and edit the parts inside it', act: () => openGroup(id) },
          { glyph: '⊟', label: 'Ungroup', hint: 'put its parts back on the grid, wired as before', act: () => ungroup(id) }, { sep: true }] : []),
        ...(from ? [{ glyph: '⟿', label: 'Connect its output…', hint: (N.outs.length === 1 ? `${forgeWord(N.outs[0])}: ` : 'choose an output, then ') + `${forgeClick()} the part it should feed`, ...from }] : []),
        ...(into ? [{ glyph: '⟾', label: 'Connect an input…', hint: `choose an input, then ${forgeClick()} the part it should come from`, ...into }] : []),
        ...(from || into ? [{ sep: true }] : []),
        ...(n.name === 'surface' && Object.keys(knobsBySlot()).length ? [{ glyph: '☰', label: 'Order of the sliders…', hint: 'which page slider each Knob controls; reorder them', sub: orderSpec }, { sep: true }] : []),
        { glyph: '⌖', label: isPinned(id) ? 'Unpin it' : 'Pin it in place', hint: isPinned(id) ? 'it can be moved and tidied again' : 'it can’t be dragged, and Tidy leaves it in place', act: () => setData(id, { _pin: isPinned(id) ? undefined : true }) },
        { glyph: '⧉', label: 'Duplicate', disabled: n.name === 'surface' || n.name === 'groupout', hint: n.name === 'surface' ? 'a graph has exactly one Surface' : n.name === 'groupout' ? 'a group has exactly one Group Result' : n.name === 'group' ? 'a copy of the group and everything inside it, without wires' : 'a copy with the same settings, without wires',
          act: () => { if(n.name === 'group'){ dupGroup(id); return; } const d = JSON.parse(JSON.stringify(n.data || {})); delete d._pin; add(n.name, n.pos_x + 30, n.pos_y + 40, d); } },
        ...(groupable ? [{ glyph: '▣', label: 'Make a group…', hint: `${forgeClick()} parts or drag a box around them, then Make the group`, act: () => startPick(id) }] : []),
        { glyph: '↺', label: 'Reset all settings', hint: 'every setting back to its default', disabled: !N.params.length, act: () => { const d = forgeNodeData(n.name); const patch = {};
            for(const k of Object.keys(n.data || {})) if(k[0] !== '_') patch[k] = undefined; Object.assign(patch, d); setData(id, patch); } },
        { glyph: '✂', label: wires ? `Disconnect all wires (${wires})` : 'No wires connected', hint: wires ? 'removes its wires; the part stays' : '', disabled: !wires, act: () => { ed.removeConnectionNodeId('node-' + id); paintNode(id); save(); touched(); } },
        { sep: true },
        n.name === 'surface' ? { glyph: '✕', label: 'The Surface can’t be deleted', hint: 'every graph ends in exactly one', disabled: true }
          : { glyph: '✕', label: 'Delete this part', hint: 'its wires go with it', danger: true, act: () => removeAsked(id) }] }; };
    const portMenu = (id, side, j) => { const n = nodeOf(id), N = N_(id); if(!n || !N) return null;
      const key = (side === 'in' ? 'input_' : 'output_') + (j + 1), p = (side === 'in' ? n.inputs : n.outputs)[key] || { connections: [] }, cnt = (p.connections || []).length;
      const name = forgeWord(side === 'in' ? N.ins[j] : N.outs[j]), t = side === 'in' ? N.inTypes[j] : N.outTypes[j];
      return { title: `${labelOf(id)}: ${name}`, hint: `${side === 'in' ? 'An input: takes' : 'An output: gives'} ${FORGE_TYPE_NAMES[t] || ''}`, items: [
        side === 'out' ? { glyph: '⟿', label: 'Connect to…', hint: `then ${forgeClick()} the part it should feed`, act: () => startWire('out', id, key) }
          : { glyph: '⟾', label: cnt ? 'Replace its connection…' : 'Connect from…', hint: `then ${forgeClick()} the part it should come from`, act: () => startWire('in', id, key) },
        { glyph: '?', label: `What is ${FORGE_TYPE_NAMES[t] || 'this'}?`, hint: 'in the wiki', act: () => F.goWiki && F.goWiki(({ field: 'graymap', image: 'picture', colour: 'color', value: 'number', curve: 'curve' })[t] || 'kinds') },
        { glyph: '✂', label: cnt ? (cnt === 1 ? 'Disconnect' : `Disconnect all ${cnt}`) : 'Nothing connected', disabled: !cnt, act: () => {
          for(const c of [...p.connections]) side === 'in' ? ed.removeSingleConnection(c.node, id, c.input, key) : ed.removeSingleConnection(id, c.node, key, c.output); } }] }; };
    const paramMenu = (id, key) => {
      const n = nodeOf(id), N = N_(id); if(!n || !N) return null;
      const P = N.params.find(p => p[0] === key); if(!P) return null;
      const [, label, kind, def, x] = P, v = (n.data || {})[key], bound = typeof v === 'string' && v[0] === '@';
      const port = N.paramPorts.indexOf(key) >= 0 ? N.dataIns + N.paramPorts.indexOf(key) + 1 : 0;
      const wired = port && (((n.inputs || {})['input_' + port] || {}).connections || []).length > 0;
      const items = [];
      if(kind === 'range'){
        const lo = x.min, hi = x.max;
        if(wired){
          items.push({ glyph: '↔', label: 'Set wire range…', hint: 'how much of the setting’s range the wire sweeps: ' + (n.data['~' + key] ? String(n.data['~' + key]).replace(',', ' to ') : `now all of it, ${lo} to ${hi}`), act: async () => {

            const cur = n.data['~' + key] ? String(n.data['~' + key]).split(',').map(Number) : [lo, hi];
            const r = await promptFor({ title: `${label}: wire range`, body: `What the setting is when the wire is at its lowest (0) and at its highest (1).`, range: { lo, hi, a: cur[0], b: cur[1], low: 'Wire at 0', high: 'Wire at 1' }, confirmLabel: 'Set' });
            if(!Array.isArray(r)) return; const a = Math.max(lo, Math.min(hi, r[0])), b = Math.max(lo, Math.min(hi, r[1]));
            setData(id, { ['~' + key]: (a === lo && b === hi) ? undefined : `${a},${b}` }); } });

          { const cur = n.data['~' + key] ? String(n.data['~' + key]).split(',').map(Number) : [lo, hi];
            items.push({ glyph: '⇄', label: 'Reverse the wire', hint: `its lowest now gives ${cur[1]}, its highest ${cur[0]}`, act: () => setData(id, { ['~' + key]: cur[1] === lo && cur[0] === hi ? undefined : `${cur[1]},${cur[0]}` }) }); }
          if(n.data['~' + key]) items.push({ glyph: '⟷', label: 'Use the full range again', hint: `${lo} to ${hi}`, act: () => setData(id, { ['~' + key]: undefined }) });
          items.push({ glyph: '?', label: 'About wire ranges', hint: 'in the wiki', act: () => F.goWiki && F.goWiki('ranges') });
          items.push({ glyph: '✂', label: 'Disconnect the wire', hint: 'the setting’s own slider takes over again', act: () => { const p = n.inputs['input_' + port]; for(const c of [...(p.connections || [])]) ed.removeSingleConnection(c.node, id, c.input, 'input_' + port); } });
        } else {
          const bindTo = (src, range) => setData(id, { [key]: '@' + src + (range ? `[${range[0]},${range[1]}]` : '') });
          const curRange = bound ? (/\[([^\]]+)\]/.exec(v) || [])[1] : null;
          items.push({ glyph: '◐', label: 'Bind to a page slider', hint: 'it follows one of the eight sliders under Surface Texture, without a wire', sub: () => ({ title: `${label}: bind to a slider`, hint: 'The slider moves it across its range.', items:
            [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => ({ glyph: String(k), label: `Slider ${k}`, act: () => bindTo('k' + k, curRange && curRange.split(',')) })) }) });
          items.push({ glyph: '☼', label: 'Bind to the light dial', hint: 'it follows the dial\'s direction', act: () => bindTo('dial', curRange && curRange.split(',')) });
          if(port){
            items.push({ glyph: '⟾', label: 'Connect from…', hint: `then ${forgeClick()} the part that should drive it`, act: () => startWire('in', id, 'input_' + port) });
            items.push({ glyph: '☽', label: 'Add a Knob for it', hint: 'a page slider, wired in and named after this setting', act: () => wireIn(id, key, port, 'knob') });
            items.push({ glyph: '☼', label: 'Add a Light Dial for it', hint: 'the light\'s direction drives it', act: () => wireIn(id, key, port, 'dial') });
            items.push({ glyph: '?', label: 'About ⚙ settings', hint: 'in the wiki', act: () => F.goWiki && F.goWiki('ports') });
          }
          if(bound){
            items.push({ glyph: '↔', label: 'Set its range…', hint: 'the values at the slider\'s two ends: ' + (curRange ? curRange.replace(',', ' to ') : `now ${lo} to ${hi}`), act: async () => {
              const cur = curRange ? curRange.split(',').map(Number) : [lo, hi];
              const r = await promptFor({ title: `${label}: range`, body: `What the setting is with the slider (or dial) at its lowest and at its highest.`, range: { lo, hi, a: cur[0], b: cur[1], low: 'Slider at its lowest', high: 'Slider at its highest' }, confirmLabel: 'Set' });
              if(!Array.isArray(r)) return;
              const a = Math.max(lo, Math.min(hi, r[0])), b = Math.max(lo, Math.min(hi, r[1]));
              setData(id, { [key]: v.replace(/\[.*$/, '') + `[${a},${b}]` }); } });
            items.push({ glyph: '⊘', label: 'Unbind', hint: 'a plain setting again', act: () => setData(id, { [key]: def }) });
          }
        }
      }
      items.push({ glyph: '↺', label: `Reset to default (${def})`, act: () => setData(id, { [key]: def }) });


      const byPoint = (N.maps || []).includes(key) && (F.version || ATHANOR_VERSION) >= ((N.mapsSince || {})[key] || 3) ? '; a gray map on its ⚙ sets it point by point' : port ? '; a map on its ⚙ gives it the map’s average' : '';
      return { title: `${label}`, hint: `a setting of ${labelOf(id)}` + (wired ? ', driven by a wire' : bound ? `, bound to ${v.slice(1).replace(/\[.*$/, '').replace(/^k/, 'slider ')}` : '') + byPoint, items };
    };

    const wireIn = (id, key, port, kind) => {
      const n = nodeOf(id); if(!n) return;
      const P = (N_(id).params.find(p => p[0] === key) || []), x = P[4] || { min: 0, max: 100 };
      const cur = parseFloat(n.data[key]); const at = isFinite(cur) ? Math.round((cur - x.min)/((x.max - x.min) || 1)*100) : 50;
      const used = new Set(Object.values(rawNodes()).filter(m => m.name === 'knob').map(m => String((m.data || {}).slot || '1')));
      const slot = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].find(s => !used.has(s)) || '1';
      const nid = add(kind, n.pos_x - 250, n.pos_y + 10 + (port - 1)*22, kind === 'knob' ? { slot, name: P[1] || 'Amount', def: Math.max(0, Math.min(100, at)) } : {});
      if(nid != null) ed.addConnection(nid, id, 'output_1', 'input_' + port);
    };
    const canvasMenu = (cx, cy) => { const g = toGrid(cx, cy); return { title: 'The grid', items: [
      { glyph: '＋', label: 'Add a part here', sub: () => ({ title: 'Add a part here', items: FORGE_CATEGORIES.map(cat => ({ glyph: FORGE_CAT_GLYPHS[cat] || '', label: forgeCatName(cat), colour: FORGE_CAT_COLOURS[cat],
        sub: () => ({ title: forgeCatName(cat), items: Object.entries(FORGE_NODES).filter(([, nn]) => nn.cat === cat && !nn.hidden).map(([type, nn]) => ({ glyph: FORGE_CAT_GLYPHS[cat] || '', label: nn.label, colour: forgePartColour(nn), act: () => add(type, g.x, g.y) })) }) })) }) },
      { glyph: '⌖', label: 'Fit everything in view', act: () => fitView() },
      { glyph: '▦', label: 'Tidy into columns', hint: 'left to right, in the order data flows; pinned parts stay put', act: () => tidy() }] }; };

    const thingAt = el => {
      if(!el || !area.contains(el)) return null;
      if(el.classList && el.classList.contains('main-path')){ const w = wireOf(el.parentElement); return w ? { kind: 'wire', key: 'w' + w.outId + w.output + w.inId + w.input, w } : null; }
      const nodeEl = el.closest && el.closest('.drawflow-node'); if(!nodeEl) return null; const id = nodeEl.id.slice(5);
      const port = el.closest('.input, .output');
      if(port){ const side = port.classList.contains('input') ? 'in' : 'out'; const j = [...port.parentElement.children].indexOf(port);
        const N = N_(id); if(side === 'in' && N && j >= N.dataIns){ return { kind: 'param', key: 'p' + id + N.paramPorts[j - N.dataIns], id, p: N.paramPorts[j - N.dataIns] }; }
        return { kind: 'port', key: 'o' + id + side + j, id, side, j }; }
      const row = el.closest('.forge-param'); if(row) return { kind: 'param', key: 'p' + id + row.dataset.p, id, p: row.dataset.p };
      return { kind: 'node', key: 'n' + id, id };
    };
    const thingsNear = (x, y, r) => {
      const found = new Map(), pts = [[0, 0]];
      if(r) for(let a = 0; a < 8; a++) pts.push([Math.cos(a*Math.PI/4)*r, Math.sin(a*Math.PI/4)*r]);
      for(const [dx, dy] of pts){ const d = Math.hypot(dx, dy);
        for(const el of document.elementsFromPoint(x + dx, y + dy)){ const t = thingAt(el); if(!t) continue;
          if(!found.has(t.key) || found.get(t.key).d > d) found.set(t.key, { ...t, d }); break; } }
      const rank = { param: 0, port: 1, wire: 2, node: 3 };
      return [...found.values()].sort((a, b) => (a.d - b.d) || (rank[a.kind] - rank[b.kind]));
    };
    const menuFor = (t, x, y) => t.kind === 'wire' ? wireMenu(t.w) : t.kind === 'node' ? nodeMenu(t.id) : t.kind === 'port' ? portMenu(t.id, t.side, t.j) : t.kind === 'param' ? paramMenu(t.id, t.p) : canvasMenu(x, y);
    const describe = t => {
      if(t.kind === 'wire') return wireDesc(t.w);
      const N = N_(t.id), colour = N ? forgePartColour(N) : '';
      if(t.kind === 'node') return { glyph: N ? FORGE_CAT_GLYPHS[N.cat] : '', label: labelOf(t.id), hint: 'part', colour };
      if(t.kind === 'param'){ const P = N.params.find(p => p[0] === t.p) || []; return { glyph: '⚙', label: P[1] || t.p, hint: `a setting on ${labelOf(t.id)}`, colour: 'var(--t-value)' }; }
      const name = t.side === 'in' ? N.ins[t.j] : N.outs[t.j], ty = t.side === 'in' ? N.inTypes[t.j] : N.outTypes[t.j];
      return { glyph: t.side === 'in' ? '▸' : '◂', label: `${labelOf(t.id)}’s ${forgeWord(name)}`, hint: `${t.side === 'in' ? 'takes' : 'gives'} ${FORGE_TYPE_NAMES[ty]}`, colour: `var(--t-${ty})` };
    };

    const menuAt = (x, y, touch) => {
      if(touch){ ed.drag = false; ed.editor_selected = false; if(ed.connection){ ed.connection = false; if(ed.connection_ele){ ed.connection_ele.remove(); ed.connection_ele = null; } } }
      hideCut();
      const all = thingsNear(x, y, touch ? 18 : 5);

      if(pending){ const t = all.find(q => q.id && q.id !== pending.id);
        openMenu(x, y, t ? connectMenu(t.id) : { title: 'Wiring', hint: `${forgeClick(true)} the part to wire to.`, items: [{ glyph: '✕', label: 'Cancel wiring', act: stopWire }] }); return; }
      const own = all.length > 1 && all[0].kind !== 'node' ? all.filter(t => !(t.kind === 'node' && t.id === all[0].id)) : all;
      if(!own.length){ openMenu(x, y, canvasMenu(x, y)); return; }
      if(own.length === 1){ const m = menuFor(own[0], x, y); if(m && own[0].kind !== 'node' && own[0].id){ m.items.push({ sep: true }, { glyph: '◇', label: `The ${labelOf(own[0].id)} node`, sub: () => nodeMenu(own[0].id) }); } openMenu(x, y, m); return; }
      openMenu(x, y, { title: 'Which did you mean?', hint: 'Several things are close together here. Choose one.', items: own.slice(0, 6).map(t => ({ ...describe(t), sub: () => menuFor(t, x, y) })) });
    };
    F.menuAt = menuAt;


    let pressT = 0, pressAt = null, answered = false;
    area.addEventListener('contextmenu', e => {
      if(e.target.closest && e.target.closest('input[type=text], textarea')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if(answered) return;
      answered = true; clearTimeout(pressT); menuAt(e.clientX, e.clientY, F.lastTouch);
    }, true);
    area.addEventListener('pointerdown', e => {
      answered = false;
      F.lastTouch = e.pointerType === 'touch' || e.pointerType === 'pen';
      if(!F.lastTouch || (e.target.closest && e.target.closest('input, select, textarea'))) return;
      pressAt = { x: e.clientX, y: e.clientY }; clearTimeout(pressT);
      pressT = setTimeout(() => { if(answered || !pressAt) return; answered = true; menuAt(pressAt.x, pressAt.y, true); }, 560);
    }, true);
    area.addEventListener('pointermove', e => { if(pressAt && Math.hypot(e.clientX - pressAt.x, e.clientY - pressAt.y) > 10) clearTimeout(pressT); }, true);
    for(const ev of ['pointerup', 'pointercancel']) area.addEventListener(ev, () => { clearTimeout(pressT); pressAt = null; }, true);

    const fitView = () => {
      const els = [...area.querySelectorAll('.drawflow-node')]; const r = area.getBoundingClientRect(); if(!r.width) return;
      if(!els.length){ ed.zoom = 1; ed.zoom_last_value = 1; ed.canvas_x = 0; ed.canvas_y = 0; }
      else {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for(const el of els){ const x = parseFloat(el.style.left) || 0, y = parseFloat(el.style.top) || 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + el.offsetWidth); y1 = Math.max(y1, y + el.offsetHeight); }
        const dock = $('forgeDock'), dw = dock && !dock.hidden ? dock.offsetWidth + 16 : 0, pad = 24;

        const W = r.width - dw, H = r.height, zMin = forgeTouch() ? Math.max(ed.zoom_min, 0.6) : ed.zoom_min, z = Math.max(zMin, Math.min(1, (W - pad*2)/(x1 - x0), (H - pad*2)/(y1 - y0)));
        const mx = r.width/2, my = r.height/2;
        ed.zoom = z; ed.zoom_last_value = z;

        const fx = pad + Math.max(0, (W - pad*2 - (x1 - x0)*z)/2), fy = pad + Math.max(0, (H - pad*2 - (y1 - y0)*z)/2);
        ed.canvas_x = fx - mx - (x0 - mx)*z; ed.canvas_y = fy - my - (y0 - my)*z;
      }
      ed.precanvas.style.transform = `translate(${ed.canvas_x}px, ${ed.canvas_y}px) scale(${ed.zoom})`;
    };
    F.fitView = fitView;



    area.addEventListener('wheel', e => {
      if(e.target.closest && e.target.closest('input, select, textarea, .forge-menu')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const r = area.getBoundingClientRect(), mx = r.width/2, my = r.height/2, sx = e.clientX - r.left, sy = e.clientY - r.top, z0 = ed.zoom || 1;

      const dy = e.deltaY*(e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
      const z = Math.max(ed.zoom_min, Math.min(ed.zoom_max, z0*Math.exp(-Math.max(-60, Math.min(60, dy))*0.0022)));
      const px = (sx - ed.canvas_x - mx)/z0 + mx, py = (sy - ed.canvas_y - my)/z0 + my;
      ed.zoom = z; ed.zoom_last_value = z; ed.canvas_x = sx - mx - (px - mx)*z; ed.canvas_y = sy - my - (py - my)*z;
      ed.precanvas.style.transform = `translate(${ed.canvas_x}px, ${ed.canvas_y}px) scale(${ed.zoom})`;
    }, { capture: true, passive: false });
    const tidy = (spread = 1) => {
      const g = athanorNumbered(slim()), data = (g.drawflow[ed.module] || g.drawflow.Home).data, pins = {};
      for(const [id, n] of Object.entries(data)) if(n.data && n.data._pin) pins[id] = [n.pos_x, n.pos_y];
      layoutAthanor(data, spread); for(const [id, p] of Object.entries(pins)){ data[id].pos_x = p[0]; data[id].pos_y = p[1]; }
      load(g, true, ed.module); touched(); setTimeout(fitView, 30);
    };



    { const fingers = new Map(); let pinch = null, held = false;
      const between = () => { const [a, b] = [...fingers.values()]; return { x: (a.x + b.x)/2, y: (a.y + b.y)/2, d: Math.hypot(a.x - b.x, a.y - b.y) }; };
      area.addEventListener('pointerdown', e => { if(e.pointerType !== 'touch') return; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if(fingers.size === 2){ const m = between(); pinch = { d: Math.max(24, m.d), z: ed.zoom || 1, cx: ed.canvas_x, cy: ed.canvas_y, x: m.x, y: m.y }; held = true; e.stopImmediatePropagation(); } }, true);
      area.addEventListener('pointermove', e => {
        if(!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if(!pinch || fingers.size < 2){ if(held) e.stopImmediatePropagation(); return; }
        e.stopImmediatePropagation(); e.preventDefault();
        const m = between(), r = area.getBoundingClientRect(), W2 = r.width/2, H2 = r.height/2, z = Math.max(ed.zoom_min, Math.min(ed.zoom_max, pinch.z*m.d/pinch.d));

        const px = (pinch.x - r.left - pinch.cx - W2)/pinch.z + W2, py = (pinch.y - r.top - pinch.cy - H2)/pinch.z + H2;
        ed.zoom = z; ed.zoom_last_value = z; ed.canvas_x = m.x - r.left - W2 - (px - W2)*z; ed.canvas_y = m.y - r.top - H2 - (py - H2)*z;
        ed.precanvas.style.transform = `translate(${ed.canvas_x}px, ${ed.canvas_y}px) scale(${ed.zoom})`; }, true);
      const lift = e => { fingers.delete(e.pointerId); if(fingers.size < 2) pinch = null; if(!fingers.size) held = false; };
      for(const ev of ['pointerup', 'pointercancel']) area.addEventListener(ev, lift, true);
      area.addEventListener('touchmove', e => { if(held || e.touches.length > 1){ e.stopImmediatePropagation(); if(e.cancelable) e.preventDefault(); } }, { capture: true, passive: false }); }

    const SNAP_KEY = 'uv.forge.snap', SNAP = 24;
    const snapOn = () => { try { return localStorage.getItem(SNAP_KEY) === '1'; } catch(e){ return false; } };
    const snapNode = id => { const n = (((ed.drawflow || {}).drawflow || {})[ed.module] || {}).data, d = n && n[id]; if(!d) return;
      const x = Math.round(d.pos_x/SNAP)*SNAP, y = Math.round(d.pos_y/SNAP)*SNAP; if(x === d.pos_x && y === d.pos_y) return;
      d.pos_x = x; d.pos_y = y; const el = area.querySelector('#node-' + id); if(el){ el.style.left = x + 'px'; el.style.top = y + 'px'; } ed.updateConnectionNodes('node-' + id); };
    F.snapNode = id => { if(snapOn()) snapNode(id); };

    const count = () => Object.keys(nodesOf()).length;
    const clearAll = async () => {
      if(count() && F.dirty && !await ask({ title: 'Clear the whole graph?', body: 'Every part and wire is removed. Undo or Revert can bring them back.', confirmLabel: 'Clear', danger: true })) return;
      F.quiet = true; ed.module = 'Home'; F.path = []; ed.clear(); add('surface', 420, 90); F.quiet = false; F.version = ATHANOR_VERSION; save(); F.dirty = false; sound('nodeRemove'); if(F.paintCrumb) F.paintCrumb();
    };
    const revert = async () => {
      if(!F.opened) return;
      if(F.dirty && !await ask({ title: 'Revert to how it was?', body: 'Every change since the Athanor opened is undone.', confirmLabel: 'Revert', danger: true })) return;
      load(JSON.parse(F.opened)); sound('graphLoad'); setTimeout(fitView, 30);
    };


    const openGraph = async (g, label, teach, asked) => {
      if(!asked && count() && (F.dirty || (deps.unkept && deps.unkept())) && !await ask({ title: `Replace this graph with “${label}”?`, body: 'The graph on the grid is replaced. Undo or Revert can bring it back.', confirmLabel: 'Replace', danger: true })) return false;
      stopWire(); load(g); sound('graphLoad'); setTimeout(fitView, 30); showNote(label, teach); return true;
    };
    F.openGraph = openGraph;

    const note = (() => { let el = $('forgeNote'); if(!el && body){ el = document.createElement('div'); el.id = 'forgeNote'; el.className = 'forge-note'; el.hidden = true; body.appendChild(el); } return el; })();
    const showNote = (label, teach) => { if(!note) return; if(!teach){ note.hidden = true; veil.classList.remove('note-open'); return; }
      note.innerHTML = `<b>${forgeEsc(label)}</b><p>${forgeEsc(teach)}</p><p class="forge-note-how">${forgeHoldWord()} any part for its menu; <b>About this part</b> opens its page in the wiki.</p><button type="button" class="forge-note-x" aria-label="Close">✕</button>`;
      note.hidden = false; veil.classList.add('note-open'); };
    F.showNote = showNote;


    const hideNote = () => { if(note && !note.hidden){ note.hidden = true; veil.classList.remove('note-open'); } };
    if(note) note.addEventListener('click', e => { if(e.target.closest && e.target.closest('.forge-note-x')) hideNote(); });
    veil.addEventListener('pointerdown', e => { if(note && !note.hidden && !(e.target.closest && e.target.closest('.forge-note'))) hideNote(); }, true);




    const openSel = $('forgeOpenSelect'), openActs = new Map(), openWords = new Map();
    let openCh = null;
    const fillOpen = () => { if(!openSel) return;
      openSel.innerHTML = ''; openActs.clear(); openWords.clear();

      const now = document.createElement('option'); now.value = ''; now.hidden = true; now.textContent = phoneNow() ? surfaceName() : fill(FORGE_BAR.openNow, surfaceName()); openSel.appendChild(now);
      const group = (glyph, label, items) => { if(!items.length) return; const g = document.createElement('optgroup'); g.label = glyph + ' ' + label;
        for(const [v, text, act, words] of items){ const o = document.createElement('option'); o.value = v; o.textContent = text; g.appendChild(o); openActs.set(v, act); openWords.set(v, words || ''); }
        openSel.appendChild(g); };
      const starter = (k, S) => async () => { const g = athanorStarter(k); if(g) await openGraph(g, S.label, S.teach); };
      const chained = TEXTURE_GROUPS.map(g => [g, g.types.filter(t => TEXTURE_CHAINS[t]).sort((p, q) => TEXTURE_CHAINS[p].label.localeCompare(TEXTURE_CHAINS[q].label))]).filter(([, ts]) => ts.length);
      group('🜉', FORGE_BAR.yours, forgeShelf().slice().reverse().map(rec => ['kept:' + encodeURIComponent(rec.name), rec.name, () => openKept(rec)]));
      group(ATHANOR_BASICS.glyph, FORGE_BAR.basics, ATHANOR_BASICS.types.filter(t => TEXTURE_CHAINS[t]).map(k => [k, TEXTURE_CHAINS[k].label, starter(k, TEXTURE_CHAINS[k]), TEXTURE_CHAINS[k].teach]));


      const tries = name => (STUDY_GROUPS[name] || []).map(key => { const [kind, k] = key.split(':'), S = (kind === 'study' ? ATHANOR_STUDIES : ATHANOR_STARTERS)[k];
        return S ? [key, fill(kind === 'study' ? FORGE_BAR.studyMark : FORGE_BAR.starterMark, S.label), starter(k, S), S.teach] : null; }).filter(Boolean).sort((p, q) => p[1].localeCompare(q[1]));
      for(const [g, ts] of chained) group(g.glyph, g.name, [...ts.map(k => [k, TEXTURE_CHAINS[k].label, starter(k, TEXTURE_CHAINS[k]), TEXTURE_CHAINS[k].teach]), ...tries(g.name)]);
      for(const g of TEXTURE_GROUPS) if(!chained.some(([c]) => c === g)) group(g.glyph, g.name, tries(g.name));
      group(STUDY_GROUP_EXTRA.glyph, STUDY_GROUP_EXTRA.name, tries(STUDY_GROUP_EXTRA.name));
      openSel.value = ''; if(openCh) openCh.refresh(); };
    F.fillOpen = fillOpen;

    const paintPage = () => { const b = $('forgePageBtn'); if(!b) return; const on = !!(deps.onPage && deps.onPage());

      const phone = !!(document.body && document.body.classList.contains('is-mobile')), txt = on ? FORGE_BAR.onPage : FORGE_BAR.toPage;
      b.textContent = phone ? txt.split(' ')[0] : txt; b.title = on ? FORGE_BAR.onPageHint : FORGE_BAR.toPageHint; b.setAttribute('aria-label', txt.slice(2));
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    const toPage = () => { if(deps.use && !(deps.onPage && deps.onPage())){ deps.use(); sound('nodeAdd'); } paintPage(); };
    F.paintPage = paintPage;
    if($('forgePageBtn')) $('forgePageBtn').addEventListener('click', toPage);

    if($('forgeMoreBtn')) $('forgeMoreBtn').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(), onPage = !!(deps.onPage && deps.onPage());
      openMenu(r.left, r.bottom + 4, { title: FORGE_BAR.more, items: [
        ...(onPage ? [] : [{ glyph: '⇱', label: FORGE_BAR.toPageItem, hint: FORGE_BAR.toPageHint, act: toPage }]),
        { glyph: '⧉', label: KEPT.copy, hint: KEPT.copyHint, act: () => copyKept(onGrid()) },
        ...(canShare() ? [{ glyph: '⇗', label: KEPT.share, act: () => shareKept(onGrid()) }] : []),
        { glyph: '🜉', label: FORGE_BAR.shelf, hint: FORGE_BAR.shelfHint, sub: shelfMenu },
        { sep: true },
        { glyph: '▦', label: FORGE_BAR.tidy, hint: FORGE_BAR.tidyHint, act: () => tidy() },
        { glyph: '⇹', label: FORGE_BAR.spread, hint: FORGE_BAR.spreadHint, act: () => tidy(2.2) },
        { glyph: '⌗', label: snapOn() ? FORGE_BAR.snapOff : FORGE_BAR.snapOn, hint: FORGE_BAR.snapHint,
          act: () => { try { localStorage.setItem(SNAP_KEY, snapOn() ? '0' : '1'); } catch(e){} } },
        { glyph: '↶', label: FORGE_BAR.revert, hint: FORGE_BAR.revertHint, act: revert },
        { glyph: '✕', label: FORGE_BAR.clear, hint: FORGE_BAR.clearHint, danger: true, act: clearAll },
        { sep: true },
        { glyph: '?', label: FORGE_BAR.help, hint: FORGE_BAR.helpHint, act: () => F.showDoc && F.showDoc(true) }] }); });

    const surfaceId = () => { const e = Object.entries(rawNodes()).find(([, n]) => n.name === 'surface'); return e ? e[0] : null; };
    const surfaceName = () => { const s = Object.values((mods().Home || {}).data || {}).find(n => n.name === 'surface'); return ((s && s.data && s.data.name) || 'My Surface').trim(); };

    const keep = async () => {
      if(!count()){ if(deps.warn) deps.warn(['there is nothing on the grid to keep']); return; }
      const name = await promptFor({ title: KEPT.keepAsk, body: KEPT.keepBody, input: true, defaultValue: surfaceName(), confirmLabel: KEPT.keep });
      const clean = String(name || '').trim().slice(0, 60); if(!clean) return;
      const at = forgeShelf().find(r => r.name.toLowerCase() === clean.toLowerCase());
      if(at && !await ask({ title: fill(KEPT.replaceAsk, at.name), body: KEPT.replaceBody, confirmLabel: KEPT.replace, danger: true })) return;
      const sid = surfaceId(); if(sid && surfaceName() !== clean) setData(sid, { name: clean });
      if(!forgeShelfPut({ name: clean, graph: JSON.stringify(slim()), savedAt: new Date().toISOString() })){ if(deps.warn) deps.warn(['this browser couldn’t save it (storage is full or blocked)']); return; }
      sound('nodeAdd'); if(deps.onShelf) deps.onShelf(); fillOpen();
    };

    const replaceKept = async rec => {
      if(!count()){ if(deps.warn) deps.warn(['there is nothing on the grid to keep']); return; }
      if(!await ask({ title: fill(KEPT.replaceWithAsk, rec.name), body: KEPT.replaceWithBody, confirmLabel: KEPT.replace, danger: true })) return;
      const sid = surfaceId(); if(sid && surfaceName() !== rec.name) setData(sid, { name: rec.name });
      forgeShelfPut({ name: rec.name, graph: JSON.stringify(slim()), savedAt: new Date().toISOString() }); sound('nodeAdd'); if(deps.onShelf) deps.onShelf();
    };
    const openKept = async rec => {
      const v = deps.validate ? deps.validate(rec.graph) : { ok: true, graph: JSON.parse(rec.graph), problems: [] };
      if(!v.ok){ if(deps.refuse) deps.refuse('That kept surface can’t be opened', v.problems.join('; ') + '. Nothing was changed.'); return; }
      if(v.problems.length && deps.warn) deps.warn(v.problems);
      await openGraph(forgeNameSurface(v.graph, rec.name), rec.name);
    };

    if(openSel){
      fillOpen();
      openCh = F.openCh = deps.chooser ? deps.chooser(openSel, { title: FORGE_BAR.openTitle, extra: v => openWords.get(v) || '' }) : null;
      openSel.addEventListener('change', async () => { const act = openActs.get(openSel.value); if(act) await act(); fillOpen(); });
      if(openCh && openCh.button){ openCh.button.classList.add('forge-open'); openCh.button.addEventListener('click', () => F.onlyThis && F.onlyThis('open'), true); }
    }
    const dropKept = async rec => {
      if(!await ask({ title: `Remove “${rec.name}” from the shelf?`, body: 'Looks that use it keep their own copy.', confirmLabel: 'Remove', danger: true })) return;
      forgeShelfWrite(forgeShelf().filter(r => r.name !== rec.name)); if(deps.onShelf) deps.onShelf(); fillOpen();
    };
    const copyKept = async rec => { const text = forgeWiringText([rec]);
      if(await forgeCopy(text)){ if(deps.toast) deps.toast(fill(KEPT.copied, rec.name)); }
      else await promptFor({ title: KEPT.copy, body: KEPT.copyFailed, input: true, rows: 8, defaultValue: text, confirmLabel: 'Done', alert: true }); };
    const shareKept = rec => { try { navigator.share({ title: rec.name, text: forgeWiringText([rec]) }).catch(() => {}); } catch(e){} };
    const canShare = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function';

    const onGrid = () => ({ name: surfaceName(), graph: JSON.stringify(slim()), savedAt: new Date().toISOString() });

    const takeIn = async (read) => {
      if(!read || !read.surfaces.length){ if(deps.refuse) deps.refuse(KEPT.pasteAsk, KEPT.pasteNone); return 0; }
      const have = new Set(forgeShelf().map(r => r.name.toLowerCase())), clash = read.surfaces.filter(r => have.has(r.name.toLowerCase()));
      if(clash.length && !await ask({ title: fill(KEPT.replaceAsk, clash.map(r => r.name).join('”, “')), body: KEPT.replaceBody, confirmLabel: KEPT.replace, danger: true })) return 0;
      for(const r of read.surfaces) forgeShelfPut(r);
      if(deps.onShelf) deps.onShelf();
      if(deps.warn) deps.warn([`${read.surfaces.length} surface${read.surfaces.length === 1 ? '' : 's'} put on the shelf` + (read.bad ? `, ${read.bad} left out (unreadable)` : '')]);
      return read.surfaces.length;
    };
    const pasteKept = async () => {
      const text = await promptFor({ title: KEPT.pasteAsk, body: KEPT.pasteBody, input: true, rows: 6, defaultValue: '', confirmLabel: 'Put it on the shelf' });
      if(text == null || !String(text).trim()) return;
      await takeIn(forgeReadSurfaces(String(text), deps.validate));
    };
    const exportShelf = () => {
      const blob = new Blob([JSON.stringify({ kind: 'unfixable-vellum-surfaces', surfaces: forgeShelf() }, null, 1)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'vellum-surfaces.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    const importShelf = () => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
      inp.addEventListener('change', async () => {
        const f = inp.files && inp.files[0]; if(!f) return;
        if(f.size > 4*1024*1024){ if(deps.refuse) deps.refuse('That file is too large', 'A shelf file is at most 4 MB. Nothing was changed.'); return; }
        const read = forgeReadSurfaces(await f.text(), deps.validate);
        if(!read){ if(deps.refuse) deps.refuse('That isn’t readable JSON', 'Nothing was changed.'); return; }
        await takeIn(read);
      });
      inp.click();
    };
    const shelfMenu = () => { const list = forgeShelf(); return { title: FORGE_BAR.shelf.replace('…', ''), hint: list.length ? 'Kept in this browser.' : 'Nothing kept yet. Keep, in the bar, saves the graph here.', items: [
      ...list.slice().reverse().map(rec => ({ glyph: '🜉', label: rec.name, hint: String(rec.savedAt || '').slice(0, 10), sub: () => ({ title: rec.name, items: [
        { glyph: '⇩', label: 'Open it in the editor', act: () => openKept(rec) },
        { glyph: '⟲', label: KEPT.replaceWith, danger: true, act: () => replaceKept(rec) },
        { glyph: '⧉', label: KEPT.copy, hint: KEPT.copyHint, act: () => copyKept(rec) },
        ...(canShare() ? [{ glyph: '⇗', label: KEPT.share, act: () => shareKept(rec) }] : []),
        { glyph: '✕', label: KEPT.drop, danger: true, act: () => dropKept(rec) }] }) })),
      { sep: true },
      { glyph: '⎘', label: KEPT.paste, act: pasteKept },
      { glyph: '⇪', label: 'Save the shelf as a file', hint: 'every kept surface, to back up or share', disabled: !list.length, act: exportShelf },
      { glyph: '⇣', label: 'Bring surfaces in from a file…', act: importShelf }] }; };

    if($('forgeKeepBtn')) $('forgeKeepBtn').addEventListener('click', () => keep());
    if($('forgeUndo')) $('forgeUndo').addEventListener('click', () => stepHist(-1));
    if($('forgeRedo')) $('forgeRedo').addEventListener('click', () => stepHist(1));
    if($('forgeZoomIn')) $('forgeZoomIn').addEventListener('click', () => ed.zoom_in());
    if($('forgeZoomOut')) $('forgeZoomOut').addEventListener('click', () => ed.zoom_out());
    if($('forgeFit')) $('forgeFit').addEventListener('click', () => fitView());

    const sp = $('forgeSteps');
    if(sp){ try { sp.checked = localStorage.getItem('uv.forge.steps') !== '0'; } catch(e){ sp.checked = true; }
      area.classList.toggle('steps-on', sp.checked);
      sp.addEventListener('change', () => { area.classList.toggle('steps-on', sp.checked); try { localStorage.setItem('uv.forge.steps', sp.checked ? '1' : '0'); } catch(e){} previews(); }); }

    const ch = $('forgeChannel'); if(ch && ch.addEventListener) ch.addEventListener('change', () => previews());

    const pv = $('forgePreview'); if(pv) pv.addEventListener('click', () => { const d = $('forgeDock'); if(d) d.classList.toggle('big'); });



    const doc = $('forgeDoc');


    const wiki = { at: 'welcome', back: [] };
    const page = () => doc && doc.querySelector('.wk-page');

    const paintFigures = root => { if(!deps.figure || !root || !root.querySelectorAll) return;
      root.querySelectorAll('.wk-fig[data-fig]').forEach(fig => { const spec = WIKI_FIGURES[fig.dataset.fig]; if(!spec) return;
        deps.figure(JSON.stringify(athanorGraphOf(spec)), fig.dataset.fig, (sheet, ids, T, cols) => {
          fig.querySelectorAll('canvas[data-n]').forEach(cv => { const i = ids.indexOf(String(cv.dataset.n)); if(i < 0) return;
            cv.getContext('2d').drawImage(sheet, (i % cols)*T, Math.floor(i/cols)*T, T, T, 0, 0, cv.width, cv.height); }); }); }); };
    const goWiki = (id, push = true) => { const pg = page(); if(!pg) return;
      if(push && wiki.at && wiki.at !== id) wiki.back.push(wiki.at); wiki.at = id;
      pg.innerHTML = wikiArticleHtml(id, forgeWikiCtx()); pg.scrollTop = 0; doc.scrollTop = 0; paintFigures(pg);

      const pager = doc.querySelector('.wk-pager'); if(pager){ const w = wikiWalks(id); pager.innerHTML = w ? forgePagerHtml(id) : ''; pager.hidden = !w; }
      doc.classList.remove('wk-show-nav');
      doc.querySelectorAll('.wk-nav a').forEach(a => a.classList.toggle('on', a.dataset.wiki === id));

      doc.querySelectorAll('.wk-nav details.wk-nav-cat').forEach(d => { if(d.querySelector(`a[data-wiki="${CSS.escape(id)}"]`)) d.open = true; });
      const b = doc.querySelector('.wk-back'); if(b) b.disabled = !wiki.back.length; };
    const showDoc = (on, id) => { if(!doc) return; if(on) F.onlyThis('doc'); if(on && !doc.dataset.built){ doc.innerHTML = forgeHelpHtml(); doc.dataset.built = '1'; goWiki(wiki.at, false); }
      doc.hidden = !on; if(on && id) goWiki(id);
      { const b = $('forgeHelpBtn'); if(b) b.setAttribute('aria-expanded', on ? 'true' : 'false'); } };
    F.showDoc = showDoc; F.goWiki = id => showDoc(true, id);
    if($('forgeHelpBtn')) $('forgeHelpBtn').addEventListener('click', () => showDoc(!!(doc && doc.hidden)));
    if(doc) doc.addEventListener('click', e => {
      const t = e.target.closest && e.target.closest('[data-doc]');
      if(t){ const d = t.dataset.doc; if(d === 'close') showDoc(false); else if(d === 'contents') doc.classList.toggle('wk-show-nav'); else if(d === 'back' && wiki.back.length) goWiki(wiki.back.pop(), false); return; }
      const j = e.target.closest && e.target.closest('[data-wiki]'); if(j){ e.preventDefault(); goWiki(j.dataset.wiki); } });
    if(doc) doc.addEventListener('input', e => {
      if(!e.target.classList || !e.target.classList.contains('wk-search')) return;
      const q = e.target.value, pg = page(); if(!pg) return;
      if(!q.trim()){ goWiki(wiki.at, false); return; }
      const hits = wikiSearch(q);
      { const pager = doc.querySelector('.wk-pager'); if(pager) pager.hidden = true; }
      pg.innerHTML = `<h2>Search: ${forgeEsc(q)}</h2>` + (hits.length ? '<ul class="wk-hits">' + hits.map(h => `<li><a href="#" data-wiki="${forgeEsc(h.id)}">${forgeEsc(h.title)}</a>${h.id.startsWith('part:') ? ' <span class="wk-tag">part</span>' : ''}${h.snip ? `<span class="wk-snip">${forgeEsc(h.snip)}</span>` : ''}</li>`).join('') + '</ul>' : '<p>Nothing found. Try another word, or browse the contents.</p>'); });

    if($('forgeSeedBtn') && deps.reseed) $('forgeSeedBtn').addEventListener('click', () => { deps.reseed(); previews(); });
    const lg = $('forgeLegend');
    if(lg) lg.innerHTML = VALUE_TYPES.map(t => `<span><i style="background:var(--t-${t})"></i>${forgeEsc(FORGE_TYPE_NAMES[t])}</span>`).join('')
      + `<span><i class="pp" style="background:var(--t-value)"></i>⚙ a setting that takes a wire</span>`;
  }

  const ed = F.editor;
  let saved = null; const raw = deps.bench() || '';
  if(raw){ const v = deps.validate ? deps.validate(raw) : { ok: true, graph: JSON.parse(raw), problems: [] };
    if(v.ok) saved = v.graph; if(v.problems && v.problems.length && deps.warn) deps.warn(v.problems); }
  if(saved && saved.drawflow) F.load(saved);
  else { F.quiet = true; ed.clear(); F.version = ATHANOR_VERSION; F.quiet = false;
    const add = (type, x, y, data) => { const N = FORGE_NODES[type], d = Object.assign(forgeNodeData(type), data || {}); return ed.addNode(type, N.ins.length, N.outs.length, x, y, forgeCatClass(N.cat), d, forgeNodeHtml(type, { textures: deps.textures || [], stitches: deps.stitches || [], lock: deps.lock || '' }, d)); };


    F.quiet = true; const a = add('noise', 40, 60), b = add('surface', 420, 90, { aa: 'edges only' }); if(a && b) ed.addConnection(a, b, 'output_1', 'input_1'); F.quiet = false; F.paintAll(); F.save(); }
  F.opened = JSON.stringify(ed.export());
  F.dirty = false;
  if(F.paintPage) F.paintPage();
  if(F.pushHist){ F.pushHist(); F.paintHist(); }
  setTimeout(() => { if(F.fitView) F.fitView(); if(F.redrawWires) F.redrawWires(); }, 40);
}
 
function closeForge(deps){
  const F = openForge, changed = !!(F.editor && F.opened && JSON.stringify(F.editor.export()) !== F.opened);
  const veil = deps.$('forgeVeil'); if(veil){ veil.hidden = true; veil.classList.remove('parts-open'); }
  if(openForge.closeMenu) openForge.closeMenu();
  if(openForge.stopWire) openForge.stopWire();
  if(document.body && document.body.classList) document.body.classList.remove('forge-open');
  return changed;
}

for(const [k, teach] of Object.entries({"plainnoise":"A soft cloudy ground. Value Noise makes the clouds: Scale sets how many across the page, Detail adds finer clouds over them (octaves). Levels sets the Contrast by moving its dark and light points toward each other. Try: wire this noise into another part's gray input, a Warp or a Color Ramp.","stripes":"Waves makes smooth bands of light and dark; Threshold cuts them into stripes. Where Threshold cuts sets the Stripe Width, and its Softness blurs the edges back toward waves. Angle turns the Waves. Try: wire a Value Noise into the Waves' Warp input to make the stripes wander like wood grain.","polka":"Polka dots, made from Cells. With no Jitter, Cells puts one point in the middle of every square of a grid; its first output is how far each spot is from the nearest point. Threshold keeps what is near: a round dot about every point. Spacing is Cells' Scale, Dot Size is where Threshold cuts, and Scatter is the Jitter that throws the points out of their rows. Try: wire the Cells' Edges output into the Surface instead.","checker":"Two Waves, one across and one down, are each cut into stripes by Threshold. Math, set to Difference, keeps a square where exactly one of the two stripes is light: that is a checkerboard. One Knob (Squares) sets both Waves' Frequency, Softness both Thresholds, and Turn both Angles, so the squares stay square. Try: set Math to Multiply for a grid of windows, or Max for a plaid.","softgradient":"A smooth fall from dark to light. There are two Gradient parts, one straight and one round (Invert turns the round one into a glow, light in the middle); Mix blends between them by Roundness, so the ramp can bend into a glow. Angle turns the straight one. Levels' Gamma is the Falloff: how quickly the light gives way. Try: wire a Value Noise into Mix's amount instead of the Knob.","cells":"Like pebbles, cobbles or a sponge. Cells gives the distance to each cell's middle and the lines between cells; Invert turns each the right way up (light in the middle). Mix blends the round domes into flat cells with crisp lines by Lines. The same picture goes into the Surface's Height, scaled by Relief, so the dial lights it. Try: turn the light dial on the page, then set Order to 0 for a grid of tiles.","rainstreaks":"The Light Dial sets the direction the rain comes from. The first Streaks part draws far, soft sheets of rain; the second draws near streaks over them. The two Knobs are this texture's sliders on the page (Rain Zoom and Gusts), wired into the settings they move. Try: turn the dial, then raise Gusts.","hatch":"Soft Forms makes a few large shapes that say where the drawing is dark. Hatching draws pencil strokes that gather in those dark places, along the dial's direction. Two Colors, mixed by the Age knob, make the ink, and a Color Ramp lays the ink over a gray ground. With Shape Aware ticked the strokes stop short of your words. Try: raise Cross-Hatching, then change Soft Forms' Size.","dappled":"Sunlight through leaves, to lay over a page: their shadows on a mid-grey ground, so Soft Light or Overlay lays them over anything. Three Scatters of a leaf (an Ellipse) make the foliage in clumps, far, middle and near; each is thrown along the light by a Motion Blur turned by the Light Dial’s direction and stretched by its height (a lower sun throws longer shadows), then softened by a Blur, the far ones most. Max gathers the shade; a Scatter of dots, blurred, makes the round spots of the sun between the leaves, kept to the gaps by the shade inverted. Map Range lays the shade below the middle and the spots above it, and a Gradient Map colours them Shade Hue, mid-grey, Light Hue. Try: Soft Light over a plain page, the dial low at one side.","windowlight":"The light of a window laid across the page, to lay over it on a mid-grey ground. Grid & Dots draws the bars, inverted into panes, cut to a window by a Shape; a Scatter of leaves, kept to one corner by another Shape, is a plant on the sill. Scale stretches it as the Light Dial’s height lowers the sun, Rotate turns it to the dial’s direction, Blur softens its edges; Map Range and a Gradient Map make the room dim and the light bright in your hues. Random Numbers, by the seed, choose how many panes, where the window falls and how leafy the plant. Try: Overlay on a warm page.","caustics":"Light focused by rippling water onto the floor of a pool, to lay over a page: a bright net on a mid-grey ground. Two Cells, warped by a slow Perlin swell, give the net (their edges); Levels thin the lines and, softer, their glow, which a Blur spreads; a second, finer net is screened over fainter, so the lines are brightest where they cross. Map Range and a Gradient Map put it on mid-grey in your hues. Try: Overlay on a teal page.","lightleaks":"The warm stains of light leaking into a film camera, on black for Screen. Soft Forms make the blooms, kept toward one edge by a Gradient whose way the seed picks; a second Gradient, folded at its middle, is the band of light dragged across. A Blur softens them all; a Gradient Map colours them from black through the Red, Orange and Gold Hues. Random Numbers choose the edge, the band’s way and how many blooms. Try: Screen over a dark page.","brushstrokes":"Paint Swipes lays a few fast swipes of gray paint and gives a second output, the paint's thickness. Before the Surface sits the oil-on-canvas module: Mix lays a little Canvas Weave into that thickness, and the Light Engine lights the paint by the dial. The Wetness knob goes to four places: the strokes (mixing, bleeding, drips) and the Light Engine's Relief, Gloss and Shine, because wet paint is flatter and shinier. Try: turn the light dial, then raise Wetness.","clouds":"Smoke makes a density map: haze in layers and wisps rising (Lift and Drag set how). A Light Shaft shines from the Light Dial's direction through that density, so the smoke glows inside the beam; its second output is the beam itself. Dust Motes draws specks that show only where the beam catches them. Try: wire a Value Noise into the Light Shaft instead of the Smoke.","stainedglass":"Panes lays out the window (random shards, a lattice, a rose window or a grid, chosen by Shape; Size Variety mixes big panes with small; Window draws a pointed lancet arch, a round window or an arcade of three lancets in heavier lead, with a border of glass in its own colors beyond) and hands on its maps: the lead, the distance from it, a number for each pane, each pane's color slot, where the window is, and the joints where cames meet. Stained Glass lights them from behind, toward the dial's sun, and from the front; its lead is flat, dark and soldered at the joints. Its Texture runs from smooth cathedral glass through hammered and seedy to milky opalescent glass. Scene colors each pane from a picture behind it, as Tiffany's landscape windows were made: here a Painted Sky with Painted Ridges. With Shape Aware ticked your words are set in clear glass, no lead across them. Try: raise Scene, or wire any texture into Stained Glass's Scene.","aurorasky":"Starfield lays Deep Field's stars on black; Aurora Curtains hangs curtains of light over them, each made of thousands of fine rays rising from a bright folded hem — green low down, red high up (the two colors oxygen glows at different heights), a pink fringe at the hem. The Light Dial goes into Field From: the rays lean along it and the hem bends. It is screened over the page, as Deep Field is. Try: raise Red Sky and Curtain Height for a rare red aurora.","moon":"One part makes it: Fractal Moon, a moon whose maria and craters are fractal noise, in the phase of the seed, under a night sky of faint stars and drifting cloud. Fractal Depth adds finer and finer detail; Clouds draws cloud across it; Night Sky darkens the sky around. Try: Clouds at 0 and Night Sky at 100, for a clear night.","aurora":"Ribbons of light hung in sheets. One part makes it: Silk Ribbons draws each ribbon as a filled sheet with a soft falloff. With two different hues the color blends across the page, from the side the Blend Direction dial points to toward the other; Bloom spills the brightest light into a grainy glow, as on film. Try: a red Curtain Hue and a blue Hem Hue, then turn the dial.","bokeh":"Lights out of focus, through a real lens. One part makes it: Dream Bloom places motes at real distances from a 50 mm lens at f/1.8 and blurs each by the thin-lens circle of confusion, so those near the Focal Plane stay small and sharp and the rest swell into discs the shape of the Aperture. Object Shape picks what the motes are. Try: Object Shape on the snowflake and Focal Plane low.","feathers":"Feathers drifting over the page, on a transparent ground, so they lie on the page’s colour or on another surface and blend with it. One part makes them: Feathers draws each one as a shaft with a vane each side made of fine barbs that lean toward the tip, held together where the vane is whole, parting into V-shaped gaps where it splits, and loose and wavy where it is down (always at the foot, and over the whole feather as Fluff rises). The seed picks how they lie (scattered, drifting one way, fanned, or fallen to the bottom) and each feather’s kind: a contour feather, broad and round-tipped; a flight feather, long, its leading vane narrow; a soft plume. The Light Dial lights each vane as a shallow roof over the shaft, and Lift casts their soft shadows away from it; Depth sets some farther off, smaller, fainter and out of focus. Markings runs from plain, through bars, to eyes near the tips, in the Tip Hue. Try: Multiply on a pale page, Fluff high and Depth high, for down drifting in the air. Its six hues colour everything it draws: the feathers and their tips, a faint sheen in two colours that turns with the light, the pale parts and the dark.","corvids":"The feathers of the crow family, on a transparent ground. One part makes them: Feathers, its Bird on the first slider: a crow’s, matte black with a faint sheen; a raven’s, long and glossy, its sheen strong; a magpie’s, black with a white inner web near the foot and a green-blue-purple sheen; a blue jay’s, blue, barred dark, tipped pale. Their sheen is structural colour, as a real feather’s is: it turns between the two Sheen Hues with the angle between each barb and the light, strongest where it faces the Light Dial. Every colour is a hue: Feather, Tip, the two Sheens, Pale and Dark. Try: Raven, Sheen high, and turn the light dial slowly.","skyring":"A ringworld seen from out in space, as a simple, cosmic picture to lay behind a poem (Ruby: \"that simplified, but cosmic\"). Starfield lays the stars. Ring in the Sky paints the ring round its star as a solid band in flat blocks: across the far side its land, facing the star, land, sea and white cloud, striped with the nights the shadow squares cast, between the rim walls that hold its air; across the near side its hull, passing in front of the star; the air it holds glowing faintly about it; the nebula's washes and the air of your Sky Hue rising from below. The Camera Dial moves the ring: Turn spins it, View raises your eye from edge-on to looking down into it, Zoom sizes it; Star Height raises or lowers it on the page. The Light Dial shades the hull. Paint lays Oil Paint over it with the Brush you choose; at 0 it stays flat. Try: wire Land of Shapes after Ring in the Sky for a land under it, or turn View down for the ring edge-on across the star.","flowfield":"One part makes it: Flow Lines, which grows evenly spaced ink lines along a current and stops each one short of the others. The Light Dial goes into Flow From, so the current runs the way the dial points; Turbulence bends it into eddies. The two Hues are the inks. With Shape Aware ticked the lines flow round your words, as water round stones. Try: wire a Terrain or a Value Noise into Angle Map, then turn Turbulence up.","snow":"One part makes it: Particles, set to flakes. The Light Dial goes into Wind From, so the wind blows from where the dial points, and the Wind knob says how hard. The flakes are colored by the Snow Hue (or anything wired into Color A). Try: turn the dial with Wind up, then set Kind to sparks.","embers":"One part makes it: Particles, set to sparks, each flung out and bent down by gravity, white-hot at the head. The two Hues color the sparks (they follow the page's accents until you set them). Hue Drift lets each spark's color stray. Try: wire a Texture into Over to rain sparks on it.","magicparticles":"One part makes it: Particles, set to motes. The two Hues color them (they follow the page's accents until you set them). Chaos gathers the dust into trails at 0, scatters it at 50 and bursts it at 100. Try: set Chaos to 0, then 100.","landscape":"Painted Sky paints the time of day, a sun or a moon, and clouds. Painted Ridges paints the seed's country over whatever sky comes in, band behind band. Watercolor Bleed bleeds the painting (Wetness). Oil Paint repaints it in brushstrokes with the paint's heights, and the Light Engine lights those by the dial; the Impasto knob drives both (0: no strokes, as it used to be). Notice that one Knob can drive two parts: Distance, Tilt and Color each go to both the sky and the ridges, so they agree. Try: set the Ridges' Country, then raise Color.","metalleaf":"Flakes lays translucent flakes of leaf, in the Leaf Hue, over whatever comes into its Base (here nothing, so a gray ground). Shape makes them polygons of every kind, Sheen tilts each toward the dial's light, and Glitter speckles them. Its Mask output shows where the flakes lie, so Mix can lay them onto another picture. Try: wire a Value Noise into Base.","coldpress":"Watercolor paper, and what the felt it was pressed between left on it. One part makes it: Cold Press raises the tooth as heights (rounded hills and hollows over a gentle swell), so a low light fills the hollows with shadow, and lays the fibers as a normal map, too fine to cast shadows but still catching the light. Press runs from hot press (smooth) to rough. Try: pull the Light Dial out past its rim, and the tooth stands up in long shadows.","cupring":"Where a mug of coffee stood on paper. One part makes it: Cup Ring draws each ring the way coffee dries, carried to the edge so the band darkens to a crisp outer line, pooled on the downhill side, mottled where the paper drank it, with drips and a second, offset ring. The Stain Hue is the coffee; the dial gives only a faint sheen where the film is thick. Try: raise Spill for drips and a pale wash inside the rings.","oldpaper":"What time and handling do to a sheet. One part makes it: Old Paper folds the sheet as it was folded to be carried (the seed decides how) and crinkles it, as heights the Light Dial lights; then Age yellows it from the edges, gathers foxing in the margins and mildew in colonies, and at the end scorches it. Age Hue colors the yellowing, Mold Hue the mildew. Try: Folds at 100, and the folds tear in from the edge.","ash":"The ash a burnt page leaves, as it lies. One part makes it: Burnt Letter scatters curled flakes (many small, a few large), each charred black at its heart and pale at its rim, crazed with the lines of the page it was, lifting at its ends so the Light Dial lights one side and throws a shadow; soot and soft piles of powder lie between them. Char moves the flakes from pale ash to black; Embers keeps some burning along their edge. Try: Char at 20 and Embers at 80.","frost":"Frost ferns across a pane. One part makes it: Hoarfrost grows them the way branching things grow toward the room they have (space colonization): from seeds along the frame inward, each crystal turning by sixty degrees, twigs feathering into needles, a matte rime toward the edges. The ice glints in the Light Dial’s light. Try: Feathering at 0 for bare branches, then raise it.","glassrain":"Rain on a window, simulated. One part makes it: Rain on Glass lets drops sit until they are heavy, then slide, sweep up droplets, merge and leave beaded trails, wiping the fog as they go; each drop is a small dome the Light Dial lights, and through them you see the page behind the glass. Condensation is the fog and the fine droplets between. Try: Condensation at 100, Rain low: a fogged pane with a few clear runs.","water":"Looking down into a pool. One part makes it: Scrying Pool lays waves on the surface, refracts what lies below through them (more the deeper it is) and focuses the light into caustics on the floor; the seed picks the pool: a koi pond, a pebbled stream, or a wishing well. The Camera Dial is the camera, wired into Turn, View and Camera Zoom: View tips it toward the horizon, where the water mirrors the sky; Turn walks round the pool; Zoom is the lens. Try: the camera dial at its middle and Turbulence low, then press ⟳ Seed.","dunes":"A field of wind-blown sand. One part makes it: Dune Ripples builds the dunes the seed picks (ridges across the wind, crescents, or long dunes along it), each with a gentle windward slope and a steep slip face, then covers the slopes with ripples where the wind works. The Light Dial is the sun; the Camera Dial is the camera, wired into Turn, View and Camera Zoom: View tips it toward the horizon, Turn walks round the dunes (the sun stays where the light dial points), Zoom is the lens. Try: Dune Height at 0 for ripples alone, then lower the sun.","moss":"Stone, and moss where moss grows. One part makes it: Moss on Stone raises rough stone as heights and lays moss where the stone dips below its surroundings and where it is flat, as soft raised clumps, each lit by the Light Dial with its own gloss. Dampness darkens and shines the stone. The Camera Dial is the camera, wired into Turn, View and Camera Zoom: View tips it toward the horizon, the far stone in haze. Try: Moss at 100 and Dampness at 80, for a wet forest floor.","kintsugi":"A glazed vessel broken and mended with gold. One part makes it: Kintsugi breaks the glaze along some edges of a warped cell network, fills each crack with a raised seam of gold, and curves the whole wall away toward the sides, so the Light Dial draws one long highlight down it. Glaze Hue and Gold Hue color the two materials. Try: Fractures at 400, Seam Width at 50.","spangle":"Metal that crystallized as it cooled: the spangle on galvanized zinc, the stepped hollows of bismuth. One part makes it: Metal Spangle grows grains, each tilted its own way, with feathered dendrites, so turning the Light Dial flashes them one by one. Terraces steps them down into bismuth’s colored hollows; Brushing lays fine lines across them. Try: Terraces at 100, then turn the dial slowly.","crystal":"Looking into a crystal druse, close up, lit from its maps (Ruby: \"reflectance, albedo, displacement, distortion\"). Crystal Druse cuts the points (six-sided pyramids with growth lines across their faces) and hands on what each map holds: the Albedo, what the eye sees inside the stone (its hue deepening inward, the crystals behind seen through the face that bends them, phantoms of the smaller points it once was, and the Inclusions, needles and bubbles seen through the faces); the Height; the Gloss of the polish; the Veil, where it is milky; and the Fire, light split into its colors on the inner planes. A Light Engine lights the albedo from the Normals (each face's facing, so every face turns to the Light Dial on its own), the Height (the shadows between the points) and the Gloss (the shine on the polish), the Veil turned over is its Translucency, and the Fire is screened on as light of its own. Try: Clarity at 100 and Fire at 100, then turn the Light Dial.","suminagashi":"Japanese floating ink. One part makes it: Suminagashi drops ink and clear water in turn on still water (each drop pushing the rings before it outward), lets a breath move them, and lifts the pattern onto paper. It is exact mathematical marbling: every pixel is traced back through each drop and stroke to the drop it came from. The Light Dial is the breath’s direction. Try: Breath at 0, then raise it slowly.","wax":"Pours makes the pools (pools that touch merge); Splatter flings drops away from where the dial points, so it becomes a spatter of paint or ink. Meniscus gives the pools a flat top and a rounded edge. The wax is lighter where it is thin (Hue & Saturation brightens it, Mix lays it in by Thin), and the Light Engine lights it with Translucency, the way light sinks into wax and comes back out. The Glow Hue is screened in where the wax is thick, as if a candle were inside it. Try: Splatter 80 and Viscosity 0 for spilt ink, Sheen 100 for wet paint.","contour":"A survey of an imagined land. Terrain makes the land's heights. The Light Engine lights a plain gray picture by those heights (the hillshade), and Mix fades it toward plain gray by the Hillshade knob. Contour Lines draws the lines of equal height, every fifth heavier; the last Mix inks them over the hillshade in the Ink color. With Shape Aware ticked the land under your words is levelled, so the contours ring the poem. Try: wire another texture, or a Gradient, into Contour Lines instead of the Terrain.","watercolour":"Washes lays the shapes of two pigments, each a blob drawn forty times over, a little differently each time, so its edges go soft. Each Pigment part lays one of them on the paper as watercolor does: darker at the drying edge, settling in the paper's tooth, running toward where the dial points. The second Pigment paints over the first, so where they overlap the colors mix. Try: wire a Cells or a Plain Noise into a Pigment's Density instead.","underglass":"A sheet of glass laid over the page. It is made to go over another surface: choose it as the Upper of Two Surfaces (Screen adds only the light it catches; Overlay also darkens), or in a graph put Texture from the Menu into the Glass Pane's Picture. Window Reflection mirrors a window's bright bands about where the light's own reflection falls; Scratches are hairlines in bunches or wiped in swirls, and its Glints are those lying across the way to the light; Smudges are fingerprints, smears, water spots and dust; Shatter breaks it, with a gray for each piece. A soft Perlin Noise is old glass's waviness: it ripples the reflection (and in a graph bends whatever is under it). The Glass Pane puts it together, adding light as light adds, so clean glass that catches nothing is exactly mid-gray and leaves the page alone. Try: turn the light dial and watch the glints ring the light, then raise Cracks.","crackedglaze":"Crazing makes four maps of cracked glaze: its heights, the glaze, grime in the cracks, and the finest cracks. Brushwork says how thickly the glaze was painted. Glaze lights and colors all of these with two Hues. Try: raise Enameling to see the glaze age and peel.","crackle":"Spreading Cracks lets cracks run across the glaze: each runs until it meets another, and then a new one starts from a crack already there, at right angles, so the first are long and each after shorter, as real crackle is. From One Point makes the first cracks burst from where the dial points, like an impact. It hands Glaze four maps: heights, where the glaze is, grime in the cracks and the finest cracks; Brushwork says how thick the glaze was painted. Glaze lights it all with your two Hues. Try: Chipping up, or From One Point at 100.","sigils":"One part makes it: Sigils, which inscribes sigils with a broad nib (thick across the nib's angle, thin along it), ink pooling where each stroke ends. The dark ones are cut into the ground, the light ones raised from it, and the Light Dial lights that relief: a lit wall and a shadowed one in every cut. Chaos is the hand: steady at 0, then trembling, the nib skipping into scratches. Try: raise Chaos to 80, then turn the dial.","inkbleed":"One part makes it: Ink Blot, which drops ink on one half of a folded sheet and presses it, so the blot is mirrored. Wetness makes it bleed: pooled rims, pale mottled middles, wicking and drips. Color lets red join the black, then whole pastel figures, in your Ink Hue and Accent Hue. Try: set Color to 100, then press ⟳ Seed until you see something.","tessellate":"One part makes it: Facet Field, a field of cut facets (a Voronoi of flat planes) each tilted its own way, so the Light Dial catches some and leaves others dark. Irregularity breaks the even cells apart. The Light Hue colors the light; the Facet Hue is the stone itself; the Glow Hue fills the seams with molten light. With Shape Aware ticked the facets near your words are ground flat. Try: raise Irregularity, then lower the dial toward the horizon.","blackhole":"One part makes it: Black Hole, which ray-traces a black hole against a starry sky: every pixel follows a ray bent by the hole's gravity, so the sky behind is lensed into rings and a disc of hot matter wraps over and under it. The Camera Dial is where you look from: its Turn turns the disc in the sky, its View tips it from face-on at the middle to edge-on at the rim, its zoom brings it closer. The Light Dial places the hole: its way from the page’s middle, and its height how far out (in the middle, the hole stands at the page’s middle). Chaos stirs the disc, Particles fills it, Jets fires beams from the poles. The seed chooses the rest: how wide and turbulent the disc, which way it spins, hot spots orbiting in it, how much nebula and dust lies behind, and sometimes a galaxy right behind the hole, bent into arcs and a ring. Try: draw the camera dial slowly from the rim to the middle, and watch the disc open.","cityscape":"A city at night across the water. One part makes it: Night City raises a skyline of mostly dark windows (the few lit ones are what make a city look awake), reflected in rippling streaks below; the seed decides what lies at its feet. Window Hue is the lamplight, Water Hue the river. Try: Lit Windows at 0, then raise it slowly.","flowers":"Flowers floating on water. One part makes it: Lotus Pond draws each bloom ring by ring, its petals shaded on their far halves and its shadow thrown on the water away from the Light Dial; Form runs through bell bud, cherry, day lily, lotus, daisy, rosette and hydrangea. Its ground is clear, so the page’s backdrop is the water. Try: Form at 100 for hydrangea, then 50 for lotus.","summoning":"A transmutation circle, built from the rim inward as a stack of bands. One part makes it: Transmutation Circle lays rings of glyphs, polygrams and planets, more of them as Complexity rises; Organic ↔ Tech moves its making from hand-drawn vines and moons to machined ticks, circuit traces and hex digits. The Position dial places it: at the dial’s center it sits in the middle of the page. Try: drag the dial out, then raise Complexity.","chladni":"Sand on a metal plate set ringing by a bow (Ernst Chladni, 1787). One part makes it: Chladni Sand. The plate vibrates in a standing wave; the sand is thrown off everything that moves and gathers on the nodal lines, where nothing does. Mode picks how complex the wave is (a few lines, or many), and the seed picks which. Each grain is a lit speck with a small shadow away from the Light Dial. Try: wire a Perlin Noise into the part's Where, and the sand gathers where the noise is white instead.","guilloche":"The engraved rosettes of banknotes and watch dials, made the way a rose engine makes them. One part does it: Guilloché lays a field of fine interlaced waves, then rosettes over it, each many copies of one wavy loop turned a little each time, so the lines weave into lace, with a spirograph at its heart. The lines are cut into the plate as grooves, lit by the Light Dial. Its second output is the lines alone. Try: wire the Lines output into a Light Engine's height, with a Gradient Map as the picture.","mathnoise":"One part makes it: Bit Grid, a grid of small marks (filled and empty squares, dashes and bars, mostly dark, some light) that surface wherever a soft noise rises past a gate. Glyph Zoom is the size of a cell, Emergence how low the gate sits: more of the grid shows as it rises. Try: wire a Gradient into Bit Grid's Where, so the marks surface from one side of the page.","turing":"Turing Pattern grows the marks of an animal's skin or a coral (Pattern slides from spots to holes). Map Range turns it into a picture, the marks a little lighter than the skin between, and the Light Engine raises the marks by Relief and lights them by the dial. With Shape Aware ticked the pattern grows up to your words and follows their edges. Try: wire the Turing Pattern into a Color Ramp first, or set Pattern to Maze.","halftone":"A Value Noise with one octave makes a soft, slow tone; Halftone Screen prints it as dots, each as big as the tone is bright there. Dot Scale is the screen's cell size and Dot Weight how heavy the dots print. With Shape Aware ticked the dots give way round your words, leaving each line on clean paper. Try: wire another texture into the Halftone Screen's tone, or turn its Screen Angle.","grain":"One part makes it: Film Grain, whose Kind slides from silver halide through film and paper to a digital sensor, blending neighbours in between. The Knobs are the texture's sliders: Grain Size, Contrast and Grain (the Kind). Try: set Kind to 66 for paper, then blend the grain over another texture with Blend.","circuit":"A circuit board drawn on the page itself. Circuit Traces routes it the way boards are routed by hand: chips first, then buses of parallel traces that run straight and turn together (Bends: square corners, or 45° chamfers), ending in vias and pads. Page Backdrop makes the board of your backdrop's colors; Blend lays the copper, the tinned pads, the chips and the silkscreen on it. Every trace has its own grey (Each Trace), so three Thresholds driven by Charge decide which are powered: colored in your Trace Hue first, then (the grey dimmed by Math, so Charge reaches it later) glowing, then sparking. The Light Engine raises and lights the board; then the light it gives off is screened over (Blend in Screen): the glow, the Glow Hue's aura, data running along the powered traces in your Data Hue, and sparks from Scatter. Era (slider 7) turns the board, chip by chip, toward the future's, then quantum ones, then the atomic (brass gears and valves), then magitech: crystals set in the board, light guides curving to their pins, summoning circles, holograms, and their own light (Arcana) glowing and sparking where Charge reaches it; Markings (slider 8) stamps it with names, revisions and the odd little picture. The Poem keeps it clear of your words: Circuit Traces cuts away what lies under the lines after the board is routed, so the rest stays where it was as you write. With Shape Aware ticked it is routed round your words instead. Try: Charge at 100, then Bends at 0 for square corners.","pixelspace":"Space in pixel art, after the generators pixel artists use (Deep-Fold’s Pixel Space and Pixel Planets): a nebula, worlds and stars on a coarse grid of square pixels, every colour from the six hues and the seed choosing the scene. The seed picks the nebula’s form (Random Numbers into a Map Switch): a torn band across the page at the seed’s angle, drifting clouds, a veil of filaments (the ridges of a Perlin Noise), or a galaxy twisted round a point, alone or lying in the band. Every grey map is cut into square cells by Pixelate (Pixel Size), stepped by Posterize (Bands) with Dither where two steps meet, and coloured by a Gradient Map from the Deep Sky through the Mid Sky and the Nebula Hue to Starlight. The rim on the side toward the light is a Smudge of the nebula toward the dial’s handle, less the nebula itself. Stars are two Scatters: dust (Stars) and four-point sparkles (Sparkles) with a halo, each cell taking its brightest point so the smallest star still lights a pixel; some take the Rim or World Hue. Orbs makes the worlds: the seed frames them (none, one, a close one cropped by the page, a horizon, an eclipse with its corona, a belt of rocks, a little system), with bands, continents, ice, craters or lava, rings and moons, each lit by the Light Dial. Try: turn the dial and watch the rims and every world’s terminator follow it.","webb":"Deep space as the Webb telescope sees it, in infrared made visible: dust lit by the stars inside it, telescope stars with six long spikes and two short ones, galaxies everywhere behind; every colour from the six hues, the seed choosing the scene. The seed picks the dust (Random Numbers into a Map Switch): globules streaming away from the light (soft blobs Scattered where a broad noise allows, each Smudged into a tail away from the dial’s handle), cosmic cliffs (a Gradient at the seed’s angle raised by the ridges of a Perlin Noise, steam drifting off them along the light), a shell round a dying star (an Ellipse’s rim torn by the noise’s ridges), soft smoke, or a deep field with hardly any dust, a cluster of galaxies and the arcs of light it lenses round itself. A fine noise breaks all of it into clumps. Simple Lighting from the Light Dial shades the dust; a Gradient Map colours it smooth from the Deep Sky through the Dust Shadow and Dust Hues to Dust Light, its lit edges screened brighter; a blue haze of ionized gas (the last hue) glows where it thins. Diffraction Spikes makes the stars, seen through the dust as Webb sees into it; their spikes’ outer halves redden, and a Glow blooms round them. Try: Spiked Stars low and Spike Length high for a few great stars over the dust.","knotwork":"The interlaced knots of Celtic manuscripts, made the way Peter Cromwell described them. Knotwork lays a plait: diagonal strands crossing at every point of a grid, over then under then over. Breaks turn some strands back instead of crossing them, and that is what makes a knot; the outline (a circle, a square, a cross…) is a ring of breaks. The heights go through Blur, which rounds the ribbon, and the Light Engine raises it from the page. With Shape Aware ticked the knot weaves round your words. Try: Breaks 0 for a plain plait, or raise Strands for a finer knot.","lichtenberg":"The branching path high voltage burns through a surface. Discharge grows the path: each step goes where the electric potential is highest, so it forks and reaches; Strike Angle is where it enters. The Camera Dial is the camera, wired into Wood, Ground Coordinates and Discharge alike, so the plank and its figure turn, tip and zoom together; the Light Dial is only the light. Material chooses the plank through Map Switch: Wood's grain in your two hues, a slate (Noise at Coordinates on the plank, in slate's own grays), brushed brass (the same noise stretched along the plank) or a clear acrylic block. Burn chars the channels into wood, etches them pale into slate and brass, or lights them inside the acrylic; Depth sinks them and raises the relief; the Light Engine lights it, and Glow makes the channels give off your Glow Hue (black: none). Try: Material on Brass with a Glow Hue, then pull the camera low across the plank.","growth":"Differential growth: Differential Growth starts as small loops whose points push each other apart, follow their neighbours and split where they stretch, so the loops ruffle and fold the way lettuce, coral and brains do. The Light Dial goes into Sun: the line grows toward it. Its body becomes a raised surface (Mix makes the picture, the relief goes to the Light Engine). Try: raise Seeds, or wire the line itself into Burn over a Wood.","rainwater":"Rain falling on still water. Raindrops makes every drop that has fallen in the last moment: a ring wave spreading from where it struck, a short packet of ripples that weakens as it widens, the newest still splashing. It hands on three maps: the ripples as heights, the splashes, and how far off each point of the water lies. Tint colors the water by that distance (your Water Hue near, the Sky Hue it reflects toward the horizon), and Displace bends that reflection through the ripples; the Light Engine raises the ripples and catches the light on them; Glow makes the splashes sparkle. View looks from overhead (0) across the water toward the horizon, where the rings grow small and the water calms. Try: Spread at 100 for wide old rings, or wire Raindrops' Ripples into a Displace to see the poem through the water.","brokenglass":"Broken glass lying on nothing: choose it as the Upper of Two Surfaces to scatter it over another (Screen keeps only the light it catches; Hard Light also lays its shadows), or in a graph wire Texture from the Menu into the Glass Shards' Picture to see it through the glass. Glass Shards cuts each shard as a sharp polygon, sized as broken glass breaks (a few big, many small), heaped about where it fell; Slivers draws them out long. Each lies a little tilted: where a face lies just right for the light it flashes whole, and its edges catch the light on the side toward it, each colour a little apart (glass bends each its own way). The light through a shard falls beside it, gathered into a bright caustic inside a pale shadow. The Light Dial is the light (its height: overhead at the middle, the shadows and caustics short; at the rim and past it, long), and the Camera Dial lays the glass on a plane you can turn and tip. It knows where the poem is (Text Aware): a shard that falls on a line of the words is a small one, so the line reads; blended into the letters (Shape Aware) it lies only on the lines, sized to them. With Shape Aware ticked the shards are swept off your words. Try: pull the Light Dial past its rim for long caustics, then raise Colored Glass.","dewwebs":"Spider webs at dawn, beaded with dew. Dewy Webs strings orb webs across the page: anchor threads, a frame, spokes from the hub, and the sticky spiral wound out between them, sagging a little (Sag), torn here and there (Torn). Dew gathers on the spiral the way a wet thread breaks into beads: a drop, a smaller one between, larger low in the web. Each drop is a tiny lens, with a point of light toward the Light Dial and a bright crescent on its far side. The silk glints only where it runs across the light's way, and Iridescence colours those glints as thin silk does. Silk and dew are screened onto mid-gray; the drops are a little darkened round so they read on a light page; the glints get a soft bloom. It knows where the poem is (Text Aware): no web's hub sits on the words; blended into the letters (Shape Aware) a web is strung across each line. With Shape Aware ticked the webs keep to the room between your words. Try: Dew at 0 and Iridescence at 100 for a dry web shimmering in colors.","imprints":"Flowers printed, drawn or pressed onto the page (docs/prior-art/floral-imprints.md), in fifteen media: a cyanotype’s Prussian blue with the plant left pale where it lay; a lumen print’s mauve; white chalk on a dark page, sitting on the paper’s tooth; a crayon rubbing; graphite with its sheen; charcoal’s smudge; the flower itself, pressed and taped as on a herbarium sheet; a blind emboss and gold foil the light dial lights; letterpress pressed into the paper; a nature print in the leaf’s own veins; an eco-print’s tannin and iron halo; a rubber stamp; a risograph’s two drums off register; a watercolour wash. Specimen lays whole plants of the Species on the page, root down, as a collector lays them on a sheet (docs/prior-art/botanical-specimens.md): each with its root, bulb or cut end, its own leaves and how they grow, its flowers in several views among buds and seed (Prints: how many plants; Print Size: how tall; Turn: how they lean); its maps (layers, part, height) are merged into one picture; Imprint develops them in the Medium, on the page beneath under Normal or on the blend’s own neutral under any other blend (so Multiply lays only ink, Screen only chalk); the Light Engine lights its height and gloss from the dial. Try: Medium Blind Emboss with the light dial low, or White Chalk with Screen on a dark page.","bouquets":"Flowers gathered (docs/prior-art/florals.md §4): a posy seen from above in its creased paper, a crown circling the page, or a bundle laid across a cloth; the seed chooses which, and where it lies. Bloom draws four sheets: the main flower (its species on the first slider), a second flower, a filler of Queen Anne’s lace, and leaves; four Scatters throw them inside the arrangement’s shape (an Ellipse, its ring, or a long one, chosen by a Map Switch), the leaves in a halo round it (Grow), the largest heads on top. Their heights, the leaves lowest and the heads highest, go to the Light Engine, which lights it all from the dial and lays its shadows (Shadow). The wrap shows round a posy only, creased in rings (Polar Coordinates on Waves). Try: a low dial for long shadows across the cloth.","petals":"Flowers past their best (docs/prior-art/florals.md §5), as the vanitas painters showed them: heads drooping and browning, petals fallen round them, fresh ones beside aged ones. Bloom draws a sheet of wilted flowers (Wilting their stage) and a sheet of single petals, in the Petal Hue ageing to the Aged Petal Hue; Scatters throw the flowers (Fallen Flowers) and, clumped round them, the petals. They lie on wood, linen or stone, the seed’s (a Map Switch of Waves warped by noise, Canvas Weave, Perlin Noise; Surface how much it shows); their heights go to the Light Engine, which casts their shadows from the dial (Shadow). Try: Wilting high and Petals high, the dial low.","meadow":"A meadow on a summer day (docs/prior-art/florals.md §6), after Monet’s and Van Gogh’s poppy fields and Kazuo Oga’s soft greens: a high warm sky of cumulus, rolling land fading into the distance, grass leaning with one wind, flowers near and far, petals in the air. The Light Dial is the sun: it lights the clouds (Simple Lighting on their blurred shape), the grass blades, every flower, and a warm glow where it stands. The land is a Threshold of a Gradient raised by a broad noise (Horizon); its colour runs from the far land’s hue, faded toward the sky, to the grass’s. Grass is a Scatter of dashes leaning with the seed’s wind, larger near; far flowers are clumped dabs; near ones are two of Bloom’s sheets (the Species slider’s, and a habitat’s mix in the second hue) thrown larger nearer, the largest on top; petals are diamonds smeared along the wind (Wind). Now and then (about one seed in six) a Fairy Light drifts over the grass. Try: the dial low behind the field.","macro":"One flower close, through a real lens (docs/prior-art/florals.md §8e). The camera dial frames it: Zoom from the whole flower in its setting to its heart filling the page, View tips it from face-on to the side, Turn says which way it tips and sets it toward that side’s third. Bloom draws it as maps, unlit, and the Light Engine lights them from the light dial: its heights, gloss, Facing and thinness, so light comes through thin petals (Translucency). Everything is painted sharp beside a depth map (the lights and the wash behind farthest, more flowers of its kind, the flower, a flower near the lens), and one Lens Blur focuses the whole scene as a lens does: Aperture how wide it is open, Focus where the plane of focus lies (its middle on the flower). Points of light behind (Lights Behind) become discs. Dew drops are little lenses; pollen dusts the heart. Draw order is depth order, and the same depth gives the shadows: read as heights (nearer higher) and lit twice by the Light Engine, with its shadow march and without, their ratio is the cast shadow alone, as a depth buffer gives it; a leaf crossing near the lens shadows the petals, a visitor the petal it stands on. The seed says whether the flower has its stem, and whether a blade of grass or leaves stand between the sun and it: out of the frame only their shadow falls; in it they cross near the lens, blurred. Now and then an insect visits, small, on a petal, lit with the flower: Visitors says how often (rare at its default, never more than two). Try: Aperture high and Focus low, to see the flower melt.","ditsy":"A small floral print all over cloth, as the cotton day dresses of the 1930s and Liberty’s Tana Lawn have it (docs/prior-art/florals.md §8): tiny flowers at random, never in rows, a sprig of leaf between. Bloom draws a sheet of sixteen heads face on and pressed flat (a print has no depth), once in each of three colours; Scatter throws each sheet over the cloth (Flowers, Flower Size, Clustering, Turn), cut out by black; Colors says how many of the three print, and a Threshold of it lets the second and third in. Bloom’s single leaves are the sprigs. Canvas Weave, through a Map Range, gives the cloth its weave (Cloth). Try: a dark ground and Colors high.","botline":"Flowers drawn in a fine ink line, with a loose wash of colour or none (docs/prior-art/florals.md §8): the line art of a field guide’s margin, clean confident outlines, no shading, the paper left to breathe. Bloom draws a sheet of four whole plants from the side, stems and leaves; Scatter throws a few, large (Plants, Plant Size). Edges of the plants’ shape is the outline; edges of their colours (Detail) the lines between petals and leaves. Blur and Threshold set the pen (Line). The wash is the plants’ own colour, multiplied in under the line and slipped off it by an Offset (Wash, Wash Slip). Split HSB finds the green, so leaves and stems take the second ink. Try: Plants low, Plant Size high, Wash at nothing.","linen":"Cloth laid flat under the poem, remade on the cloth parts and lit from its maps. Drape lays a sheet down (Hang on Laid Flat) and lets it settle with as many soft creases as Creases asks, as stiff or as supple as its Fabric. Weave Maps lays the threads along it, over and under as the fabric's loom lays them (silk and satin fine and smooth, linen slubbed, denim twilled, canvas in pairs, tweed in a herringbone, burlap open), and hands on their height, gloss, tone and gaps. The Fabric Hue is coloured by the threads' Tone (Blend, Soft Light); Detail Normals lays the threads over the creases' facing; a Light Engine lights it all from the Light Dial in the Light Hue, satin shining and burlap not. Try: Fabric on Burlap, Weave Scale high, the dial low.","veins":"A network running through stone, sand, fibre or skin: not a tree but a web with loops, like a leaf's veins, a slime mould's tubes, a street plan or a circuit. Growth Medium makes the material (Material picks it, or the seed) and its ways. Network throws nodes along those ways, takes hubs from the poem's pauses (else the seed's), joins them by the Weave, widens each line by the flow it carries from the hubs (Hierarchy), and routes it from organic curves to circuit traces at 45° and 90° (Organic ↔ Circuit), with pads, buses and pulses. Blend lays the lines and pads into the material and inlays some of its closed loops with the second material; Math cuts the lines in as channels or raises them as wire; the Light Engine lights it from the dial; Glow lets the network shine into the lit grain, more as the dial's light sinks. Try: Weave at Streets, then Organic ↔ Circuit up.","drapery":"A sheet of cloth, simulated: Drape hangs it (from a rod in gathers, from two corners, from one, twisted, or seen from above over a hidden form, crumpled, or laid flat) and lets it settle under its own weight as real cloth does, its stiffness by the Fabric (silk makes many small folds, canvas and burlap a few broad ones). It hands on maps, not a picture: the Height of every fold, the Normals (which way each point faces), and U and V, where each point of the cloth came from on the flat sheet. Weave Maps lays threads over and under along U and V, so the weave bends round every fold and fades where a fold's wall turns it too fine to see; its Tone colours the warp and the weft through a Gradient Map from your two hues. Detail Normals lays the threads' relief over the folds' facing, and a Light Engine lights it all from the Light Dial, its Gloss from the threads (satin and silk shine, burlap does not), its gaps letting the light through. Try: Fabric on Satin and Hang on From Two Corners, then turn the Light Dial.","liminal":"An empty place made for passing through, after the liminal spaces of the internet (the Backrooms, the poolrooms, Kane Pixels’ found footage, Jared Pike’s Dream Pools, The Exit 8): nobody there, everything familiar and a little off, the end of it lost in the dark. The Room Caster builds it and casts it as a ray-caster does. The seed picks the kind of place (a lobby of stripes and drop ceiling, a concrete warehouse, maintenance tunnels, the poolrooms, a hotel corridor, a school hallway after hours, a hospital corridor, a subway passage of white tile, a parking garage, a dead mall, an office after hours), lays it out (a long corridor with doors and a turn into the dark, an open plan of stubs and pillars, a maze, a hall of pools), hangs its lights (some missing, some dead) and stands the camera in it. It hands on grey maps, as a renderer does: which surface each point is, how far, the light reaching it, each surface’s pattern, the lamps, the water, each face’s shade. A Gradient Map in bands colours each surface its own hue; Blend multiplies in the pattern and the light (a Gradient Map from the Dark Hue to the Light Hue) and lays the water in the Accent Hue; the lamps are screened in and bloom (Glow); a haze swallows the far end; Film Grain and a Chromatic Offset (the seed’s, now and then) give it a camcorder’s grade. The Camera Dial turns the camera from where the seed looks, tips it down, and zooms. Try: Failing Lights high and Haze high, for a corridor nobody has walked in years.","windsea":"A sea and sky in the cel-shaded look of the great sailing games (docs/prior-art/cel-shaded.md): light in a few flat bands, never a gradient. The seed picks the weather (clear, fair, overcast, now and then a storm: a slate sky, a choppy sea, wind everywhere); Weather leans it fairer or stormier. The Light Engine lights the clouds’ and islands’ heights from the dial, and a Posterize of its light (Toon Bands) with a Gradient Map gives each band a hue: shadow, key, bright edge. The clouds are Scatter’s domes heaped above the horizon, curled by two Twirls (Swirls). The wind is not painted on the sky: Streamers sweeps ribbons through the scene, gusts that end in tightening curls, near ones large and far ones small, lit in the same bands, their back faces a shade darker (Wind). The sea is three colours: a Gradient Map of the depth, and foam in flattened rounds and the waves’ long lines, thrown smaller the farther they lie (Foam, Waves). Islands rise where a Perlin reaches above the horizon (Islands). The sun stands where the dial lays it, and sets into the sea as its height sinks. Now and then (about one seed in six) a Fairy Light drifts over the sea. Try: the dial low and behind, the Sky Hue orange.","inkscroll":"A land painted in ink on old paper, in the cel-shaded ink-wash look of the brush-painted games and the painters they loved (docs/prior-art/cel-shaded.md §7). Mountains stand band behind band, as in a mountain-and-water painting: each ridge a noise laid along the page (a Curve’s noise through a Profile Gradient), the far ones folded into sharp crags (Peaks). Each is a flat wash of ink, diluted by distance and tinted toward the Mountain Hue by Wash, lit by the Light Engine in bands (Toon Bands), its foot fading back to paper as mist (Mist), its ridge brushed in ink, thick and thin, broken by dry-brush streaks (Ink). The sky is graded across the top as a woodblock print’s straight-line gradation; a red sun stands where the dial lays it and sinks behind the mountains; long bands of mist with rounded ends drift across the sky, outlined (Clouds); cherry petals drift over all (Blossoms); the paper darkens at its edges with age (Age). The land is the seed’s, or Land’s: Scroll Lands reads the bands’ masks and stands its things on their crests, hidden by the bands in front: towers out of the mist, a coast with a great curling wave and its claws of foam, the snowy north (snow left bare under every crest, the sky dark down to the hills), a bamboo grove in three depths, a village with its gate and pagoda, a great tree with its rope over terraced fields, or a cursed land under a rising miasma; each map laid in its hue by a Blend (wash in the Mountain Hue, water in the Sky Hue, gates and miasma in the Sun Hue, blossom in the Blossom Hue, snow and foam in the Paper Hue, lines in the Ink Hue). Try: Wash at nothing for bare ink; or Land on Coast.","cards":"Table draws a table top under a lamp, and a Blend lays it over the Page Backdrop in Overlay, so the table always takes the page's own colors; Card Deal lays a card game on it, flat, and hands its Height and Gloss to a Light Engine, which lights the cards and coins from the Light Dial (each card's shadow on the ones beneath, the coins' domes and rims, gilt and metal shining). The menus left at “seed” let the seed choose (the game, the table, the cards, the coins); pick one to fix it. The four suits are the page's two Accents and the texture's two Hues. The Knobs are this texture's sliders: Cards in Play, Scatter, Stakes, Clutter (what else is on the table) and Wear (how damaged the cards are). Try: set Game to “ring”, then press ⟳ Seed. A Table Objects part lays the same candles, cups and letters on any picture."})) TEXTURE_CHAINS[k].teach = teach;

packIn('editor');
