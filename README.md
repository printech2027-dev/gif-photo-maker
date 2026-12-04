# MotionGIF Studio

An offline, single-page animated **GIF editor**. Open `index.html` in any modern
browser (Chrome, Edge, Firefox) — no build step, no install, no internet.

It reads and writes the project format below, so the included `Hello World`
project opens straight away.

```json
{
  "app": "MotionGIF Studio",
  "version": "1.0",
  "project": { "width": 800, "height": 600, "fps": 24, "loop": 0, "background": "transparent" },
  "layers": [
    {
      "id": "layer_1", "type": "text", "name": "Title",
      "text": "Hello World", "x": 100, "y": 100,
      "fontSize": 48, "color": "#0066FF"
    }
  ],
  "frames": [{ "id": "frame_1", "duration": 100, "visibleLayers": ["layer_1"] }]
}
```

## Getting started

1. Double-click `index.html` (or drag it into a browser tab).
2. The project above loads automatically. From there:

| Step | What to do |
| --- | --- |
| Start from a design | Click **Templates** (top bar) and pick a ready-made design |
| Set the canvas size | Click **New** (top bar) to open the New project dialog — pick a preset or type any width and height |
| Add content | **+ Text**, **+ Image**, **+ Shape**, **+ Icon** in the left panel |
| Add a shape | **+ Shape** opens the picker — 25 vector shapes, searchable |
| Add an icon | **+ Icon** opens the picker — phone, social media, shopping, payment and interface icons |
| Make a GIF from photos | **+ Photos** — pick several photos, set the delay, then create the project |
| Move something | Drag it on the canvas, or type X / Y in the Inspector |
| Resize something | Drag any corner of the blue selection box (keeps the aspect ratio), or type Scale % |
| Fit to the artboard | Select a layer and press **Fit** next to **Transform** |
| Animate it | Move the playhead, then drag or edit the layer — a keyframe is created automatically |
| Apply an animation | Pick a preset from **Animation** in the Inspector — see below |
| Control timing | Set each frame's duration (ms) in the **Frames** bar; add / duplicate / delete frames |
| Resize the frames | Drag the **Frame size** slider at the bottom-right of the timeline (or use − / +); the frames grow or shrink and scroll sideways |
| Show or hide | Click the eye next to a layer to toggle it in the current frame |
| Check it | Press **Play** or the **space bar** |
| Export | **Export GIF** (frame rate, scale, quality, matte / transparency) |

## Features

- **Design templates.** Eleven ready-made animated designs — titles, promos, lower thirds, quotes, outros,
  countdowns, logo stings and vertical stories — available from the **Templates** button.
- **Canvas editor** at true project resolution with drag-to-move, corner-handle resizing and a live selection box.
- **Fit to artboard.** One click scales and centers the selected layer inside the project canvas (rotation-aware).
- **Text, image, shape and icon layers.** Images are embedded into the project (downscaled to 1600 px max).
  A library of 25 vector shapes (star, heart, badge, chat bubble, price tag, arrow and more) and
  189 icons (phone, social media, shopping, payment, interface, media) can be
  added, recoloured and animated like any other layer.
  Nine Bengali webfonts are bundled: Hind Siliguri, Noto Sans Bengali, Noto Serif Bengali, Anek Bangla,
  Baloo Da 2, Galada, Atma, Mina and Tiro Bangla — see **Fonts** below.
- **Keyframe animation.** X, Y, scale, rotation and opacity interpolate with smooth easing.
- **Animation presets.** Give any text, image or shape a ready-made animation in one click: Fade In / Out,
  Slide In, Grow, Shrink, Zoom, Pop, Pulse, Bounce, Swing, Spin In and Tada. Applying a preset creates
  the keyframes across the whole timeline; **Clear** removes them and returns the layer to rest.
- **Canvas size.** **New** opens a dialog where the width and height are set independently — type any size
  from 16 to 4096 px, click one of the presets (Square post, Story / Reel, Landscape HD, YouTube, Logo,
  Facebook cover, X / Twitter, Banner, Avatar, Pinterest), and choose to start blank or with the
  Hello World sample. A live preview shows the shape and aspect ratio as you type. You can also change the
  size of the current project any time under **Project** in the left panel.
- **Frame timeline.** Each frame has a duration and its own set of visible layers; thumbnails update live. The timeline keeps a fixed height and scrolls horizontally, so adding frames never changes the window layout. A **Frame size** slider (bottom-right) scales the frame cards from 90 to 190 px.
- **Photo slideshow.** **+ Photos** (or dropping photos onto the app) turns a set of images into a project where each photo is one frame. Choose a transition (fade, slide, zoom, pop, wipe or random), transition time and a Ken Burns effect, set the delay per photo, pick cover/contain fit and a background colour, then create the project and export a GIF.
- **Auto-animate a design.** **+ Design** splits a design image (shapes, text, a character or a product on a plain background) into separate pieces and adds staggered entrance animations to the timeline — automatically, or as plain layers for you to animate by hand. After detection you can include/exclude individual pieces, drag your own boxes and split a word into its individual letters.
- **GIF export** in the browser with adjustable FPS, output scale, color quality, dithering and either
  a transparent background or a matte color. PNG export for the current frame.
- **Project JSON** open / save, matching the format above.
- **Undo / redo**, keyboard nudging, and **autosave** to browser storage between sessions.

## Animation presets

Select a layer, then choose a preset under **Animation preset** in the Inspector. It is applied instantly
and saved with the project. **Clear** removes the keyframes.

| Group | Presets |
| --- | --- |
| Fade | Fade In, Fade Out, Fade In → Out, Fade Up, Fade Down |
| Slide | Slide In ← / → / ↑ / ↓, Slide + Fade |
| Zoom | Grow In, Shrink Out, Zoom In (from big) |
| Fun | Pop, Pulse, Bounce, Swing, Spin In, Tada |

Presets span the whole timeline, so make the frames longer (or add frames) for a slower animation.
GIF only supports one-bit transparency, so fade presets appear partway through in an exported GIF;
the motion presets are tuned to stay visible.

## Design templates

Click **Templates** in the top bar to open a gallery of ready-made, animated designs. Each card
shows a live preview; click one to load it. Applying a template replaces the current project, so
use **Undo** (`Ctrl + Z`) if you change your mind — the previous project comes straight back.

| Category | Templates |
| --- | --- |
| Intro | Bold Title, Countdown |
| Promo | Neon Sale, Feature List |
| Overlay | Lower Third |
| Social | Quote Card, Photo Caption, Vertical Story |
| Outro | Thanks Outro |
| Brand | Minimal Logo |
| Fun | Birthday |

Every template ships with its own canvas size, colours and layers, and each layer already has a
keyframe animation applied — press **Play** to watch it. Edit any text, move layers around, then
export to GIF.

## Fonts

The **Font** dropdown in the Inspector is split into **System** and **Bengali** groups. The Bengali
fonts are Google Fonts vendored into `vendor/fonts/` and declared in `css/fonts.css`, so they work
**fully offline** and over `file://` — no internet needed.

| Font | Style |
| --- | --- |
| Hind Siliguri | Clean UI sans (weights 400–700) |
| Noto Sans Bengali | Neutral sans |
| Noto Serif Bengali | Classic serif |
| Anek Bangla | Contemporary sans |
| Baloo Da 2 | Rounded and friendly |
| Galada | Decorative display |
| Atma | Playful display |
| Mina | Light modern sans |
| Tiro Bangla | Elegant text serif |

Bengali text is drawn with proper conjuncts and matras, and works in GIF exports. Each family ships
its Bengali and Latin subsets, so mixed Bangla + English lines render consistently.

## Shapes

Click **+ Shape** in the left panel to open the shape picker. All shapes are drawn as live vectors on the
canvas and export cleanly to PNG and GIF. Pick one and it becomes its own layer — move, resize, rotate,
recolour (**Color**), keyframe it, or apply an animation preset. Swap the shape any time with the **Shape**
dropdown in the Inspector.

| Group | Shapes |
| --- | --- |
| Basic | Rectangle, Squircle, Ellipse, Pill, Triangle, Diamond |
| Polygons | Pentagon, Hexagon, Octagon |
| Decorative | Star, Sparkle, Starburst, Badge / Seal, Heart, Shield, Moon, Cloud, Blob, Plus, Ring |
| Bubbles & tags | Chat bubble, Price tag, Banner |
| Arrows | Arrow, Chevron |

The **Corner** field rounds the Rectangle; shapes such as the Heart, Star and Ring keep their own outline.

### Custom shapes

Click **+ Shape → ✎ Custom shape…** to make your own. There are two ways:

- **Draw** — drag on the pad to draw any outline; it closes automatically. Use **Clear** to start over.
- **SVG / path** — upload an `.svg` file (paths, polygons, rects, circles and ellipses are read), or paste
  raw SVG path data (`d`). A live preview shows the result.

Set a **Name** and **Color**, then click **Add shape**. The custom shape becomes a normal layer with the
same geometry controls, keyframes, animation presets and PNG/GIF export as the built-in shapes. Its path
is stored in the project JSON (`layer.custom`) so it survives save/reload and works fully offline.

## Photo slideshow

Turn a folder of photos into an animated GIF without building frames by hand:

1. Click **+ Photos** (or drag image files anywhere onto the app). The **Photo slideshow** dialog opens.
2. Add more photos by dragging them into the dialog or clicking **Choose photos…**. Use the **‹ ›**
   buttons to reorder and **✕** to remove; the number badge shows the playback order.
3. Set **Delay per photo** (0.1–5 s) — this becomes each frame's duration.
4. Pick a **Transition** — how one photo hands over to the next:

   | Transition | What it does |
   | --- | --- |
   | **Fade** | Cross-dissolve between the two photos (the default). |
   | **Slide / Push** | The next photo pushes the current one out. Directions alternate right, left, down, up. |
   | **Zoom** | The next photo zooms in from large while the old one shrinks away. |
   | **Pop / Bounce** | The next photo pops in with a slight overshoot. |
   | **Wipe** | The next photo is revealed left-to-right over the old one. |
   | **Random** | Each boundary gets a different transition. |
   | **None** | Hard cut. |

   **Transition time** (0.1–1 s) controls how long the change takes; it is capped at 45 % of the
   delay so every photo still has a moment on screen.
5. Add a **Photo effect** for a slow Ken Burns move while a photo is on screen: **Zoom in** (default),
   **Zoom out**, **Pan**, **Random** (one per photo) or **None**.
6. Choose **Photo fit**:
   - **Cover** fills the canvas (crops the edges) — best when photos have different shapes.
   - **Contain** shows the whole photo and uses the **Background** colour for the empty space.
7. Click **Create slideshow**. The canvas takes the first photo's size and every photo becomes one frame
   with its own layer, so you can still move, scale, keyframe or restyle any photo before exporting.

Transitions and Ken Burns moves are written as ordinary keyframes, so they keep working after reload and
you can edit or clear them in the Inspector like any other animation. The whole slideshow is undoable and
the project autosaves. Press **Export GIF** when you're happy.

> Tip: transitions are sampled from the timeline, so a higher export frame rate makes them smoother.
> If the GIF is too large, lower the frame rate or scale in the Export dialog.

## Auto-animate a design

Give the app a single design — a promo card, a logo lockup, a character or a product shot on a flat
background — and it cuts the image into pieces and animates them for you:

1. Click **+ Design** (or drag an image into the dialog). The image is analysed in the browser; nothing
   is uploaded anywhere.
2. The preview draws a coloured box around every piece it found, with the count and canvas size above
   the controls. You are not stuck with them — see **Selecting pieces by hand** below.
3. Choose an **Animation**:
   - **Auto — smart mix** cycles through pop, fade-up, grow and slide for a lively stagger (default).
   - **Pop in**, **Fade in**, **Slide from sides**, **Zoom in** — one consistent style.
   - **Entrance + float** — pieces settle in, then drift gently for the rest of the clip.
   - **Random per piece** — a different entrance for every piece.
   - **None — just add pieces** — no keyframes; you animate each layer yourself.
4. Tune how quickly the pieces arrive (**Delay between pieces**, **Entrance speed**). The last piece is
   held on screen before the timeline loops.
5. If detection isn't right, adjust the **Background** mode, **Colour tolerance**, **Remove pieces
   smaller than** and **Merge pieces closer than**. The preview and piece count update live.
6. Click **Create animated project**. Each piece becomes its own image layer with transparent edges, one
   frame holds them all, and the entrances are written as ordinary keyframes.

### Selecting pieces by hand

Automatic detection can grab more (or smaller) parts than you want. Keep only what you need:

- **Exclude / Include** — after auto-detection every piece is included. Select a piece and press
  **Exclude piece** to leave it out of the project (the box stays visible, dimmed with a cross), or
  **Include piece** to bring it back. **Include all** restores every excluded piece at once.
- **Double-click** a box, **Ctrl+click** it, or press `Space` with a box selected to toggle it instantly.
  Excluded pieces are never deleted, so you can change your mind any time.
- The preview badge and summary show the included count, e.g. **5 of 7 pieces (2 excluded)**; the
  timeline length is recalculated from the included pieces only, and **Create** is disabled if every
  piece is excluded.

Drawing boxes yourself:

- **Drag on the preview** to draw a box around any shape, word, letter or product. A box becomes a
  piece; draw as many as you like.
- **Click a box** to select it (a hand-drawn box wins over automatic pieces, then the smallest box
  under the pointer), then use **Delete piece** (or the `Delete` key) to remove it permanently.
- **Split into letters** takes the selected box and breaks it into its connected parts - perfect for
  turning a box around the word *HELLO* into the five letters *H E L L O*. Select the word box first.
- **Deselect** (or click empty space, or press `Esc`) unselects the current box without deleting it.
- **Undo** / **Redo** (`Ctrl+Z` / `Ctrl+Shift+Z`) step through drawing, deleting, excluding, splitting,
  clearing and auto-detection. A run of detection-slider tweaks collapses into a single undo step, so
  you can always get back to the pieces you had before.
- **Clear all** empties the list so you can start from scratch; **Auto detect** re-runs detection and
  includes every detected piece again.
- The count and timeline length update as you work. Hand-drawn boxes and excluded pieces are preserved
  when you move the detection sliders — only **Auto detect** re-runs detection.

The chosen animation is applied to every piece. To animate one piece differently, create the project and
edit that layer in the Inspector, or pick **None — just add pieces** and keyframe each layer yourself.

The result is a normal project: select any piece to move, resize, recolour, replace, re-keyframe or
clear its animation in the Inspector; use **Undo** to get the previous project back; then press
**Export GIF**. The detected background colour is reused as the project background so the finished clip
looks like the original artwork.

> Tip: segmentation works best on flat, solid or transparent backgrounds with clear spacing between
> parts. On a busy photo it falls back to a single animated piece. Pixel cut-outs are not editable text
> or vectors — for crisp editable text, add a **+ Text** layer instead.

## Icons

Click **+ Icon** in the left panel to open the icon picker. Icons are grouped and searchable:

| Group | Examples |
| --- | --- |
| Contact | Phone, WhatsApp, email, chat, location, clock, headset, mobile |
| Social | Facebook, Instagram, X (Twitter), YouTube, LinkedIn, Telegram, TikTok, Pinterest, Snapchat, Discord |
| Shopping | Cart, bag, tag, gift, percent, box, barcode, truck / delivery, star, heart, crown |
| Payments | Credit card, wallet, banknote, Taka / Rupee / Dollar, Visa, Mastercard, PayPal, Stripe, Apple / Google / Amazon Pay |
| Interface | Search, user, home, bell, settings, check, arrows, download, share, lock and more |
| Media | Camera, image, video, film, music, microphone, headphones |

Each icon becomes its own layer: move, resize, rotate, recolour (**Color** in the Inspector), keyframe it,
or apply an animation preset. Swap the glyph with the **Icon** dropdown in the Inspector. Icons are vector
glyphs, so they stay sharp at any size and export cleanly to GIF and PNG.

The icon fonts and glyph data are vendored locally (`vendor/fonts/fa-*.woff2`, `js/icons.js`) and work
offline. Font Awesome Free: fonts under SIL OFL 1.1, icons under CC BY 4.0 — see
`vendor/fonts/ICONS-LICENSE.txt`.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `Space` | Play / pause |
| `←` `→` `↑` `↓` | Nudge selected layer 1 px (`Shift` = 10 px) |
| `Delete` / `Backspace` | Delete selected layer |
| `Ctrl + Z` / `Ctrl + Shift + Z` | Undo / redo |
| `Ctrl + S` | Save project JSON |
| `Ctrl + O` | Open project JSON |
| `Ctrl + E` | Open the GIF export dialog |
| `Esc` | Close the export or templates dialog |

## Project format

| Field | Meaning |
| --- | --- |
| `project.width`, `project.height` | Canvas size in pixels |
| `project.fps` | Default export frame rate |
| `project.loop` | `0` = loop forever, `1` = play once |
| `project.background` | `"transparent"` or a `#RRGGBB` color |
| `layer.type` | `text`, `image`, `shape` or `icon` |
| `layer.shape` | Shape id for `shape` layers (`rect`, `heart`, `custom`, …) |
| `layer.custom` | For `shape: "custom"` — `{ d, bx, by, bw, bh }` holding the SVG path and bounding box |
| `layer.icon` | Icon id for `icon` layers (e.g. `phone`, `instagram`, `cart-shopping`) |
| `layer.x`, `layer.y` | Top-left position of the layer box |
| `layer.keyframes` | Optional array of `{ t, x, y, scale, rotation, opacity }`, `t` in milliseconds |
| `layer.animPreset` | Optional id of the applied preset (for the Inspector label) |
| `frame.duration` | How long the frame lasts, in milliseconds |
| `frame.visibleLayers` | Layer ids shown during that frame |

`x`, `y`, `fontSize` and frame duration are in project pixels / milliseconds.
Keyframe times are milliseconds from the start of the whole timeline.

## Notes

- GIF frames use a 1-bit alpha channel (a pixel is either fully opaque or fully transparent),
  and GIF frame delays snap to 10 ms, so very high frame rates are approximated.
- Exporting caps at 600 frames to keep the browser responsive.
- Opening `index.html` straight from disk (`file://`) works fully. Browsers block Web
  Workers on `file://` pages, so MotionGIF Studio then encodes the GIF on the main thread
  instead — **Export GIF** still succeeds (it just may briefly use more CPU).
- All processing happens locally; nothing is uploaded anywhere.

## Files

```
index.html                  app shell and layout
css/styles.css              editor styling
js/app.js                   editor, renderer and GIF export
vendor/gif.js               GIF encoder (MIT) — https://github.com/jnordberg/gif.js
vendor/gif.worker.js        encoder worker (used when served over http/https)
vendor/gif.worker.embedded.js  worker source inlined as a string — used for a Blob-URL worker and for the file:// main-thread fallback
```
