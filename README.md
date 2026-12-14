# 12 CSS tricks from chatgpt.com

I read the CSS that chatgpt.com served on December 13, 2026, and picked out the twelve rules below. For each one there's a short clip and a demo page that runs the trick next to its CSS, with a switch that turns the key line off so you can see what it does.

![One frame from each of the twelve clips: a chat window on the left, its CSS on the right](media/overview.png)

The write-up with all the details is on dev.to: [12 CSS tricks I found in chatgpt.com's stylesheet](https://dev.to/leonardoelias/12-css-tricks-i-found-in-chatgptcoms-stylesheet-3196).

## Open the demos

Online: **[leonardoelias.github.io/chatgpt-css-tricks/demos](https://leonardoelias.github.io/chatgpt-css-tricks/demos/)**. Use a recent Chrome; some of these features aren't in other browsers yet.

Or locally:

```bash
git clone https://github.com/leonardoelias/chatgpt-css-tricks.git
open chatgpt-css-tricks/demos/index.html
```

Plain HTML and CSS, no build and no server. Each page has:

- the trick running inside a chat window, with its CSS printed beside it,
- a switch that comments out the key line (or swaps it for the broken version),
- a slow-motion control (1×, 0.5×, 0.25×, 0.1×) that sets `playbackRate` on every animation,
- a live readout of the values, from `getComputedStyle` and `document.getAnimations()`,
- notes on how it works and what I measured.

Everything was tested in Chrome 156. Some of these features are new; the index page lists what your browser supports.

## The tricks

"Seen live" means I watched the rule act on chatgpt.com. "Read in the CSS" means I found it in the stylesheet but didn't see it run, then rebuilt it in the demo to check it.

| # | Trick | On chatgpt.com | Demo |
|---|---|---|---|
| 1 | The "Thinking" shimmer: two copies moving in opposite directions | Seen live | [01-thinking-shimmer](demos/01-thinking-shimmer.html) |
| 2 | Label handoff: one `@keyframes`, the sign flipped by a variable | Read in the CSS | [02-label-handoff](demos/02-label-handoff.html) |
| 3 | `::marker` fades in by animating `color` | Seen live | [03-marker-fade](demos/03-marker-fade.html) |
| 4 | Typing dots with `steps()` | Seen live | [04-typing-dots](demos/04-typing-dots.html) |
| 5 | The composer grows to `height: auto` | Seen live | [05-composer-height](demos/05-composer-height.html) |
| 6 | The sidebar fade follows the scroll | Seen live | [06-sidebar-fade](demos/06-sidebar-fade.html) |
| 7 | A search highlight that fades out inside `::highlight()` | Read in the CSS | [07-search-highlight](demos/07-search-highlight.html) |
| 8 | An overlay pinned to a thumbnail, and a view transition on one element | Read in the CSS | [08-anchored-preview](demos/08-anchored-preview.html) |
| 9 | Codex's `superellipse(1.5)` with the radius ×1.25 | Read in the CSS | [09-superellipse](demos/09-superellipse.html) |
| 10 | A spring with `linear()` | Read in the CSS | [10-spring-linear](demos/10-spring-linear.html) |
| 11 | One variable pauses every decorative loop | Read in the CSS | [11-pause-variable](demos/11-pause-variable.html) |
| 12 | Code revealed left to right by a 300% strip | Read in the CSS | [12-code-wipe](demos/12-code-wipe.html) |

### 1. The "Thinking" shimmer

![Clip of trick 1](media/01-thinking-shimmer.gif)

A masked window moves right while a copy of the text inside it moves left by the same amount. The two transforms add up to zero, so the copy stays on top of the label and only the mask's band travels. `steps(48, end)` over 1 s caps it at 48 positions a second.

```css
.window { /* .ICUAVHxh */
  overflow: hidden;
  mask-image: linear-gradient(90deg,
    #0000 0%, #000 20%, #000 30%, #0000 50%);
  animation: window 1s steps(48, end);
}
.copy { /* .VcX29hwt */
  animation: copy 1s steps(48, end);
}
@keyframes window { from { transform: translate(-50%) } to { transform: translate(125%) } }
@keyframes copy   { from { transform: translate(50%) }  to { transform: translate(-125%) } }
```

### 2. Label handoff

![Clip of trick 2](media/02-label-handoff.gif)

The box and the text inside it run the same `@keyframes`, and a variable flips the sign: −108% on the box, +108% on the text. The text stays still and is revealed left to right. Without the child's value it inherits −108% and flies in from the left. Both elements need `display: inline-block`.

```css
.handoff { --handoff-offset: -108%; overflow: hidden; } /* .ZVNLcQH9 */
.handoff > .text { --handoff-offset: 108%; }            /* .YYrCRbkR */
.handoff, .handoff > .text { animation: handoff 1s linear both; }
@keyframes handoff {
  0%      { transform: translateX(var(--handoff-offset)) }
  74%, to { transform: translate(0) }
}
```

### 3. `::marker` fade

![Clip of trick 3](media/03-marker-fade.gif)

`::marker` doesn't accept `opacity`, but it accepts `color` and `animation`, so list numbers fade in from transparent while an answer streams.

```css
[data-d-component=list-item]:has([data-d-stream-run])::marker {
  animation: .11s ease-out backwards marker-in;
}
@keyframes marker-in { 0% { color: #0000 } }
```

### 4. Typing dots

![Clip of trick 4](media/04-typing-dots.gif)

The dots move 1.2 px down and 2 px up, in steps. The way up has its own `steps(6, end)`, because a timing function inside a keyframe applies to the segment that starts there.

```css
.dot { animation: bounce 1s steps(3, end) infinite; } /* .qgKugpg5 */
.dot:nth-child(2) { animation-delay: .1s; }
.dot:nth-child(3) { animation-delay: .2s; }
@keyframes bounce {
  0%, 10%, to { transform: translateY(0) }
  25% { animation-timing-function: steps(6, end); transform: translateY(1.2px) }
  55% { transform: translateY(-2px) }
  70% { transform: translateY(0) }
}
```

### 5. Composer height

![Clip of trick 5](media/05-composer-height.gif)

`interpolate-size` is inherited, so it's set once at the composer's root and turned back off with `numeric-only` while the text fits on one line. I measured the composer going from 52 px to 127 px in about 120 ms. Note that `auto` to `auto` never transitions on its own: something has to change the height in between.

```css
.composer { interpolate-size: allow-keywords; }                  /* .Zv4Pa4OX */
.rows { transition: height .22s cubic-bezier(.2, 0, 0, 1); }     /* .nq8fqxDa */
@media (min-width: 40rem) {
  .rows.single-line { interpolate-size: numeric-only; transition: none; } /* ._pUb6Ewh */
}
```

### 6. Sidebar fade

![Clip of trick 6](media/06-sidebar-fade.gif)

The chat list fades over its bottom 24 px and the fade shrinks to zero over the last 24 px of scrolling. Six stops draw an eased curve; `0%, 1%` and `99%, to` hold the ends.

```css
@property --bottom-fade { syntax: "<length>"; inherits: false; initial-value: 0; }
.sidebar-scroll { /* .rc_94n2l */
  animation: edge-fade linear both;
  animation-timeline: scroll(self y);
  animation-range: calc(100% - 24px) 100%;
  mask-image: linear-gradient(to bottom,
    #000      calc(100% - var(--bottom-fade)),
    #000000f5 calc(100% - var(--bottom-fade) * .875),
    #000000c7 calc(100% - var(--bottom-fade) * .7),
    #00000038 calc(100% - var(--bottom-fade) * .3),
    #0000000a calc(100% - var(--bottom-fade) * .125),
    transparent);
}
@keyframes edge-fade { 0%, 1% { --bottom-fade: 24px } 99%, to { --bottom-fade: 0 } }
```

### 7. Search highlight

![Clip of trick 7](media/07-search-highlight.gif)

A `::highlight()` can't be animated, so two registered numbers animate on the element and the highlight reads them in `color-mix()`. Without `@property` the highlight drops in two steps, at 0.85 s and 3.17 s. The app's color is yellow; the clip and demo use blue.

```css
@property --chatgpt-search-highlight-bg-alpha { syntax: "<number>"; inherits: true; initial-value: 0; }
.found { animation: hl-fade 4.5s ease-out both; } /* .x7OnzPCI */
.found::highlight(chatgpt-search-result) {
  background-color: color-mix(in srgb,
    var(--yellow-400) calc(var(--chatgpt-search-highlight-bg-alpha) * 100%), transparent);
}
@keyframes hl-fade {
  0%  { --chatgpt-search-highlight-bg-alpha: .52 }
  55% { --chatgpt-search-highlight-bg-alpha: .24 }
  to  { --chatgpt-search-highlight-bg-alpha: 0 }
}
```

(The real rule also animates a glow, `--chatgpt-search-highlight-glow-alpha`, from .42 to .22 to 0.)

### 8. Anchored preview

![Clip of trick 8](media/08-anchored-preview.gif)

A fixed overlay always has the thumbnail's box, with `anchor()` and `anchor-size()`. The image opens with a view transition scoped to one element. Without `position-anchor`, Chrome resolves the insets to `auto` and the empty overlay is 0 × 0.

```css
.thumb { anchor-name: --image-preview-thumbnail; } /* .vZA1VNeS */
.overlay { /* .fEgti8sy */
  position: fixed;
  position-anchor: --image-preview-thumbnail;
  left: anchor(left); top: anchor(top);
  width: anchor-size(width); height: anchor-size(height);
}
.preview::view-transition-image-pair(image-preview-card) { /* .ylqTkRXT */
  transform-origin: var(--image-preview-card-origin);
  animation: zoom var(--image-zoom-duration) var(--ease-enter-snappy) both;
}
```

### 9. Superellipse

![Clip of trick 9](media/09-superellipse.gif)

A squarer corner looks smaller at the same radius, so Codex raises it. At 45°, a round corner passes 0.293 × r from the box's corner, `superellipse(1.5)` 0.217 × r and the squircle 0.159 × r. Matching round would take ×1.35 and ×1.84; Codex uses ×1.25 and X uses ×1.8. Codex only: on chatgpt.com the corners are round.

```css
.button[data-squircle] { /* .efjyNM24 */
  border-radius: calc(var(--button-radius) * 1.25);
  corner-shape: superellipse(1.5);
}
```

### 10. Spring with `linear()`

![Clip of trick 10](media/10-spring-linear.gif)

Twenty evenly spaced points trace a spring that reaches 1 without overshooting.

```css
--ease-spring-snappy: linear(0, .086, .2539, .428, .5786, .698, .7879, .8534, .8998,
  .9323, .9546, .9697, .98, .9868, .9913, .9943, .9963, .9976, .9985, 1);
```

### 11. One variable pauses

![Clip of trick 11](media/11-pause-variable.gif)

Every decorative loop reads `animation-play-state` from a variable. When the tab is hidden, JavaScript sets `data-document-hidden` on `<html>` and one rule pauses them all.

```css
.loading-shimmer {
  animation: shimmer 2s steps(48, end) infinite;
  animation-play-state: var(--decorative-animation-play-state, running);
}
:where(:root[data-document-hidden]) .shimmer-host {
  --decorative-animation-play-state: paused;
}
```

### 12. Code wipe

![Clip of trick 12](media/12-code-wipe.gif)

A strip three times the block's width, painted with the code background, slides right in 0.5 s; its middle third is a soft edge as wide as the block. In my test, code blocks only faded in, so this may be an older path.

```css
.wipe { /* .MlyOu2fW */
  position: absolute; left: 0; width: 300%;
  background: linear-gradient(90deg, transparent 0%, transparent 33.33%,
    var(--smoothing-background-color) 66.66%, var(--smoothing-background-color) 100%);
  animation: wipe .5s linear forwards;
}
@keyframes wipe { 0% { transform: translate(-66%) } to { transform: translate(0%) } }
```

## How I read it

- chatgpt.com is built with Tailwind v4.3.3. Its CSS is 2.7 MB in 20 files: three load with the page and the rest arrive as parts of the UI open.
- Class names are hashes. The demos use readable names and keep the hash in a comment.
- Part of the bundle belongs to the Codex app (`--codex-*`, `[data-codex-window-type=electron]`) and doesn't run on chatgpt.com.
- For the "seen live" tricks I read `getComputedStyle` on the elements and recorded `document.getAnimations()` every 100 ms in a temporary chat while an answer streamed.

Values the CSS doesn't give, which the demos and clips fill in: the zoom duration and curve in 8, the 24 px button radius in 9, the 0.6 s duration in 10, and the shimmer gradient in 11. Demos 1 and 2 loop; in the app they run once.

## License

The demo code is MIT licensed (see [LICENSE](LICENSE)). The CSS excerpts are from chatgpt.com, © OpenAI, quoted here to explain how they work. This project isn't affiliated with OpenAI.

The same kind of write-up for x.com: [12 CSS tricks I found in the new x.com stylesheet](https://dev.to/leonardoelias/12-css-tricks-i-found-in-the-new-xcom-stylesheet-9n7).
