# Isaac Waithaka, crane bay portfolio

Live at **https://waithakar.github.io**

The site is a 3D machine shop at night with an overhead crane. Every project or section is a machine on the shop floor (a "station") and a section on the page. Visitors drive the crane with the yellow pendant, the arrow keys, or by tapping a machine, or they can just scroll. "Flat drawing" switches to the 2D elevation, which is also what loads on devices without 3D support.

## The one file you edit

**`content.js`** holds the words on the site. You never need to open the other files to change content.

| File | What it is | Edit it? |
|---|---|---|
| `content.js` | All your text, numbers, links, figures, and the resume sheet | Yes |
| `assets/` | Images, video, and your resume PDF | Add files here |
| `resume.html` | One page resume, built from `sheet` in `content.js` | No |
| `index.html` | Page frame and the pendant | Rarely |
| `css/site.css` | Colors, fonts, layout | Only for design changes |
| `js/bay3d.js` | The 3D shop and its machines | Only to add a new 3D machine |
| `js/scene.js` | The flat drawing and the small station icons | Only to add a new flat machine |
| `js/labs.js` | The interactive labs, including their numbers and notes | Only to change a lab |
| `js/diagrams.js` | The vector engineering drawings | Only to change a drawing |
| `js/part3d.js` | The 3D part viewer | Only to add a new 3D part |
| `js/boot.js`, `js/resume.js` | Saved light and view settings, and the resume layout | No |
| `js/app.js` | Builds the page and runs the crane | No |

To preview on your computer, double click `index.html`. It opens in your browser with no setup.

## Add a project

1. Open `content.js` and find the block for a project that looks like what you want (for example the `gearbox` block).
2. Copy the whole block, from its `{` to its closing `},`.
3. Paste it where you want the new station to sit. The crane visits stations in the order they appear.
4. Change `id` to a new short name with letters and numbers only, for example `turbine`.
5. Change the words. Delete any field you do not need.
6. Save and refresh the page.

## Add a new section

Same steps as a project. Give it a new `group` name, for example `group: "Research"`, and the header rail gets a new label automatically.

## Add photos

1. Put the image in the `assets` folder. Keep it under about 400 KB (export JPG at around 1600 px wide).
2. In the station block, add it to `figures`:

```js
figures: [
  { src: "assets/gearbox-printed.jpg", alt: "Printed PLA planetary stages on the bench", caption: "Stage 2 and 3 after the tolerance study." }
]
```

Add `half: true` to put two images side by side, and `cover: true` to fill the frame with a photo. Use `images: [...]` inside one figure for a row of small pictures (see the `hook` block). When the photos arrive, delete the `placeholder` line from that station.

## Add a video

Use `{ video: "assets/run.mp4", poster: "assets/run.jpg", alt: "...", caption: "..." }` as a figure. Keep the MP4 under about 5 MB.

## Update your resume

1. Edit the `sheet` block at the bottom of `content.js`.
2. Open `resume.html`, print it, and choose Save as PDF.
3. Save it over `assets/Isaac_Waithaka_Resume.pdf`.

Your phone number is left off on purpose, because this page is public.

## Labs

Add `lab: "name"` to a station to show one. Each lab was written for one project, so a new project usually needs a new lab.

| Name | What it does | Where the numbers come from |
|---|---|---|
| `hoist` | Sizes motor, rope, drum, and gear reduction | Generic example, not Alder Dam values |
| `mission` | Simulates the cube robot | Constants in the TME 441 milestone 4 README |
| `hook` | Hand calculated stress in the hook | TME 341 report, equations 1 to 6 |
| `gears` | Three planetary stages, 80:1 | Real total ratio and input, example stage split |
| `inspection` | Chart of the 28 inspected features | TME 345 inspection sheet |
| `sound` | Scope and synthesized tones | TME 311 band levels, illustration only |
| `flume` | Live 2D flow around the breakwater shapes | Simulation, not lab data |

## Every field a station can use

| Field | Example | What it does |
|---|---|---|
| `id` | `"gearbox"` | Link name for the section, letters and numbers only |
| `group` | `"Projects"` | Label on the header rail; stations in a row with the same group share one label |
| `station` | `"Gearbox"` | Short name under the machine and on the pendant |
| `machine` | `"gearbox"` | Which drawing to use (list below) |
| `tag` | `"TME 342"` | Course number or small label |
| `status` | `"In progress"` | Yellow badge |
| `title` | `"Planetary gearbox..."` | Section heading |
| `meta` | `"Mechanical Design II, team of 9"` | Line under the heading |
| `tiles` | `[["80:1", "reduction over 3 stages"]]` | Big numbers row, number first then label |
| `text` | `["Paragraph one.", "Paragraph two."]` | Paragraphs |
| `listTitle` | `"My part so far"` | Small heading above the list |
| `list` | `["Point one.", "Point two."]` | Bullet list |
| `note` | `"Model goes up in 2027."` | Highlighted note |
| `specs` | `[["Reduction", "80:1"]]` | Two column spec table |
| `figures` | see above | Images with captions |
| `placeholder` | `"Photos are coming."` | Dashed empty frame for photos you will add later |
| `lab` | `"hook"` | Shows an interactive lab (list above) |
| `story` | `{ title, intro, steps: [{ src, alt, title, text }] }` | Numbered picture steps above the lab (see `hook`) |
| `diagrams` | `["mission", "search"]` | Drawings from `js/diagrams.js`: `mission`, `search`, `align`, `tip`, `spool`, `grip`. Add `diagramsTitle` and `diagramsNote` for the heading |
| `part` | `{ name: "hook", still, alt, caption }` | A 3D part visitors can turn. `still` is the picture shown where 3D is not available |
| `cards` | `[{ tag, title, text, status }]` | Grid of small project cards |
| `entries` | `[{ when, title, org, text, list }]` | Dated rows for education or jobs |
| `groups` | `[{ title, text }]` | Two column skill grid |
| `contact` | `true` | Big email link and buttons |

## Machine drawings

`gantry`, `robot`, `hook`, `gearbox`, `mill`, `printer`, `flume`, `bench`, `desk`, `toolboard`, `locker`, `door`, `crate`

Any other name falls back to `crate`. Each machine is drawn twice, in `js/bay3d.js` and `js/scene.js`; ask Claude to draw one (for example a wind turbine nacelle or an electrolyzer stack).

## Publish changes

GitHub Pages serves this repo directly, so any change on the main branch is live within a minute or two.

1. On github.com, open the repo and click **Add file**, then **Upload files**.
2. Drag in the changed files, keeping the same folders (`content.js` at the top, images inside `assets`).
3. Click **Commit changes**.

## Check before you publish

1. Double click `index.html` and scroll to what you changed. A blank page nearly always means a missing comma or quote in `content.js`.
2. Look at it once on a phone width (narrow the browser window).
3. Photos: no faces, name tags, addresses, or student ID numbers. Export a fresh JPG rather than uploading the phone original, because originals can carry the GPS location where they were taken.
4. Do not post Tacoma Public Utilities drawings or the capstone model until the team and TPU have cleared them.
5. If something breaks after publishing, open the repo's **Commits** page on GitHub, open the bad commit, and use **Revert**.

## Security

1. Everything here is public, including the history. Never commit passwords, API keys, or private documents. Deleting a file later does not remove it from the history.
2. Each page has a Content Security Policy line near the top that only allows scripts, images, and fonts from this site. If you add something hosted elsewhere, such as a YouTube video, it will be blocked until that line allows it.
3. The site has no forms, no cookies, and no tracking. It only remembers the light and view settings in the visitor's own browser.

## Notes

1. Hyphens appear only inside standard names and file names (AGMA 2001-D04, 3/8-16 UNC), where removing them would make them wrong.
2. Fonts are Barlow, Barlow Condensed, and B612 Mono, stored in `assets/fonts` under the SIL Open Font License.
3. The pendant Stop button turns all animation off. The site also follows the visitor's reduced motion setting.
4. The 3D view uses three.js (MIT License), stored in `js/vendor`, so nothing loads from other sites.
5. The 3D shop and labs were built with AI assistance (Claude), as the footer says.
