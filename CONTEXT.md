# Portfolio template · One desk and a scrolling résumé

Copy this file into a new project. Attach the person's résumé, an optional portrait and any project images they want to share. Use this prompt with a coding assistant.

> Build the portfolio described in CONTEXT.md in this new project. Use the supplied résumé and assets to fill in the profile. Implement the single front desk, the pull-bulb light and dark modes, and the complete scrolling portfolio below the desk. Run it locally, test both themes on desktop and mobile, and tell me which details are missing.

This file is self-contained. If you also have the original repository, use Git revision `14ce639` for visual reference. It contains the day and night views in `docs/desktop.png` and `docs/night.png`, the model in `src/studio.js` and the switch in `src/lamp.js`. Inspect that revision without changing the original checkout. Leave out the old rotation gesture, rear surfaces and personal content.

## What to build

Build one page with two connected ways to read the same portfolio. Visitors can open the papers pinned above a seated character's desk or scroll through a conventional résumé. The first screen should feel like looking into a small, carefully lit model of a workspace.

Keep **one front-facing workstation**. The two angled felt panels belong to this one desk. Omit side and rear workstations, hobby displays, rotation controls, keyboard orbit shortcuts, desk height controls and hidden geometry for other views. Keep the camera facing forward except when focusing on a paper.

## Personalize once

Use one profile module for the header, paper artwork, dialogs, scrolling sections, footer and page metadata. Start with the following shape. Duplicate the example records as needed. Empty strings and empty records indicate missing information and should never appear on screen.

```json
{
  "name": "",
  "role": "",
  "location": "",
  "bio": "",
  "portrait": "",
  "resume": "",
  "email": "",
  "links": [{ "label": "", "url": "" }],
  "siteUrl": "",
  "experience": [
    {
      "organization": "", "role": "", "location": "", "logo": "",
      "start": "", "end": "", "highlights": []
    }
  ],
  "projects": [
    {
      "title": "", "summary": "", "stack": [],
      "image": "", "imageAlt": "", "url": "", "repository": ""
    }
  ],
  "skills": [{ "group": "", "items": [] }],
  "education": [
    { "school": "", "degree": "", "start": "", "end": "", "logo": "" }
  ]
}
```

- Use only facts provided by the new owner. Prefer their latest corrections over older résumé text. Write a short first-person bio covering their current work and specialties. Keep accomplishments and skills specific to them.
- Store known months as `YYYY-MM` and current employment as `present`. Display ranges as “Month YYYY – Month YYYY” or “Month YYYY – Present”. Keep year-only dates when that is all the person supplied.
- Use a supplied portrait or a neutral illustration. Use initials when a logo is missing. Omit unprovided links and downloads. Publish only approved contact details and a résumé intended for public download.
- For a missing section, keep its place in the data model and omit its note, menu entry, dialog and scrolling block together. Renumber the visible sections. Report missing information to the owner privately.
- Generate the page title, description, social preview, favicon and structured data for the new owner. Use their public URL for canonical links and sitemap entries when available. Check image textures, fallback images, accessible labels and metadata for leftover details from any example project.

## First screen · `#studio`

Fill the first viewport with a pale lavender backdrop and a transparent Three.js canvas. At a desktop size of 1152 × 720, frame the model roughly between 10% and 90% of the viewport width and 18% and 85% of its height. Leave breathing room for the header, hints and divider.

- **Header** — Place a small avatar, bold name and smaller role at top left. On the right, add a dark “Let’s talk ↗” pill that opens Contact when available and an outlined round menu with two horizontal strokes. The menu offers all available sections and a link to the scrolling view. Keep the compact header and bulb accessible while scrolling.
- **Bulb** — Hang a visible cord from the top edge around 65% of the desktop width. Draw a small socket, glass globe, filament and warm glow. Add a handwritten “Pull” hint with a curved arrow. Keep the entire bulb clear of the header and menu.
- **Desk** — Model a shallow, angled cream desktop with rounded edges, two drawer pedestals, grey felt partitions and a framed corkboard on the right. Use soft contact shadows under the drawers, chair and objects.
- **Character** — Seat an original stylized panda with orange headphones in a red-orange swivel chair slightly left of center. Show the back and a little of the side as it faces the screen. Animate gentle breathing and typing. A tap can make it glance back, then resume work. Use a different original avatar if the owner supplies one.
- **Props** — Place an ivory retro computer with a softly glowing green pixel smile just right of center, plus a keyboard and mouse. Group a cactus, succulent, books, puzzle cube and pencils on the left. Put a mug, local 24-hour desk clock, blue notebook, pencil and leafy plant on the right. Leave every paper unobstructed.
- **Navigation** — Point a hand-drawn “Click the notes!” arrow toward the left papers. Use “Tap the notes!” on touch screens. Place the owner's supplied social links at the lower left. Draw a thin horizontal divider near the bottom with a circular down arrow centered across the line. Make it an anchor to `#portfolio` with the accessible name “Explore portfolio”. Ordinary scrolling must work too.

### Six papers

Use the following order for the menu, dialog navigation and scrolling page. The placement column describes where the papers hang. Keep the physical arrangement independent of reading order.

| ID | Label | Placement | Artwork | Center (x, y) | Size (w × h) |
| --- | --- | --- | --- | --- | --- |
| `about` | About me | Left panel, far left | Taped portrait print with an ink caption | −5.42, 4.04 | 1.53 × 1.94 |
| `experience` | Work experience | Left panel, center | Cream résumé sheet, red pushpin, employer marks and short lines | −3.54, 4.03 | 1.83 × 2.02 |
| `projects` | Projects | Corkboard, left | Yellow paper with a hand-drawn folder | −1.21, 0.21 | 1.18 × 1.25 |
| `skills` | Skills | Left panel, near the seam | Blue sticky note with a skill-related symbol | −1.74, 4.46 | 1.20 × 1.16 |
| `education` | Education | Corkboard, middle | Lined sheet with a graduation cap | 0.10, 0.01 | 1.23 × 1.48 |
| `contact` | Contact | Corkboard, right | Pink paper with a simple envelope | 1.34, 0.16 | 1.06 × 1.06 |

Measure left-panel positions from the foot of the center seam, and corkboard positions from the board's center. Both use local X pointing right and Y pointing up. Vary the paper angles a few degrees. Add tape or colored pushpins, slight curls, handwritten labels and small shadows. Keep labels legible in both themes.

Use a shared section registry keyed by ID. Project the paper corners into screen coordinates to position accessible HTML buttons. Recalculate their positions after resizing or moving the camera. Lift a paper slightly on hover or keyboard focus.

Click, tap, Enter or Space should ease the camera toward the selected paper over about 540 ms. Open a centered paper-style HTML dialog with a dim backdrop, title, section number, close button and previous/next controls. Limit it to `min(93vw, 42rem)` wide and `85dvh` tall with internal scrolling. Keep focus inside. Left and Right cycle through available sections only while the dialog is open. Escape, close or a backdrop click restores the camera, scroll position and focus to the opener.

### Three.js framing guide

Use these starting dimensions to reproduce the proportions without reference images. World units use Y up, with the camera on the positive Z side.

| Element | Starting values |
| --- | --- |
| Camera | Target (0, 2.49, 0), distance 22, yaw 0, elevation 0.202 radians |
| Desktop | Top at Y 2.15, outer edges at X ±5.44 |
| Felt panels | Meet at (0, 0, −2.48), each 6.45 wide × 5.25 high × 0.15 thick, turning inward by 26.565° |
| Corkboard | 4.1 × 2.17, centered 4.19 along the right panel and 3.98 above the floor |
| Chair | Center near (−1.00, 0, 1.95), turned toward the computer |
| Computer | Base near (0.78, 2.15, −0.39), turned toward the chair |

For a responsive perspective camera, start with `height = max(6.05 / 0.635, (mobile ? 13.5 : 15.6) / aspect)` and `verticalFov = 2 * atan(height / 44) * 180 / π`. Fit the full desk and all six papers on resize. On portrait phones, move the composition up slightly to leave room for shortcuts.

## Pull the bulb to change theme

| Color | Light | Dark |
| --- | --- | --- |
| Studio backdrop | `#f4efff` | `#111329` |
| Scrolling paper | `#faf8f2` | `#191a2b` |
| Text and rules | `#191820` | `#f6f3ff` |
| Accent | `#f25220` | `#ff946c` |
| Focus ring | `#7047ff` | `#a9c8ff` |

1. Start in light mode on first visit. Read a saved `studio-theme` value before first paint. Apply it to `html[data-theme]` and update the browser theme color. Handle unavailable storage gracefully.
2. Use a real button with `role="switch"`, accessible name “Dark mode” and synchronized `aria-checked`. Support a normal click, tap, Enter and Space. Each activation changes the theme exactly once.
3. Capture the primary pointer on the bulb. Let `dx` and `dy` be travel in CSS pixels from the press. Stretch by `76 × tanh(max(0, dy) / 76)` pixels and swing by `−7 × tanh(dx / 70)` degrees. Restrict `touch-action: none` to the bulb.
4. Toggle on release when `dy >= 26 && dy > abs(dx)`. Suppress the extra click after movement beyond 6 px. Short drags, sideways pulls and canceled gestures should spring back without a change. Return the cord with a small elastic bounce over about 420 ms.
5. Transition the full page, dialog and existing scene lights together over around 440 ms. In daylight the bulb glows gold. At night it goes dim with cool glass, soft indigo fill, a warm rim on the character and a subtle green screen glow. Retain original logo colors. Keep the notes readable. Persist the selection without rebuilding the scene.

## Scrolling portfolio · `#portfolio`

Use a centered content width of `min(88%, 78rem)`, generous spacing and thin horizontal rules. Use DM Sans for body text, Kalam Bold for paper labels, Caveat Brush for handwritten hints and a monospace face for section numbers. Aim for 1.55 body line height and a reading width around 63 characters.

1. **About me** opens with the person's name in oversized type ending in an orange dot, their role, a two- or three-sentence bio and an optional résumé link. Reserve the right third for a numbered index linking to the remaining five sections.
2. **Work experience** lists roles newest first with company marks, employer, role, date range, location and concise achievements.
3. **Projects** pairs each project with its description, technologies, optional screenshot and supplied live or repository links.
4. **Skills** groups related skills under short headings. Adapt the groups to the owner's profession.
5. **Education** lists institution marks, qualifications, schools and dates.
6. **Contact** offers email and supplied professional links. End with the current year, the person's name and “Back to desk” linking to `#studio`.

Give each block its matching section ID. After About, use a 29% title column, 6% gap and flexible details column. Use `clamp(2.5rem, 5.5vw, 6rem)` vertical padding. Stack columns below 48rem. Offset anchor targets by the sticky header height.

## Implementation and checks

Use React, Vite and Three.js for a fresh implementation. Render the header, lamp, menu, divider and lower portfolio independently of the scene. Lazy-load the 3D code. Keep a loader confined to the desk until textures, labels and the first complete frame are ready. If WebGL fails, provide an accessible static desk or section list and keep the entire portfolio usable.

- On phones, center the bulb, shorten hints as needed and provide wrapped section shortcuts below the model. Preserve native vertical swipes and at least 44 × 44 px touch targets.
- Respect reduced motion by skipping zoom, bouncing, parallax and idle animation. Keep all navigation and theme controls functional.
- Pause rendering when offscreen or the tab is hidden. Cap pixel density, share geometries and materials, dispose of scene resources on unmount and cache fingerprinted assets.
- Verify at 1440 × 900, 1152 × 720 and 390 × 844 in both themes. Check every paper against its scrolling counterpart, the divider and return link, keyboard focus, a valid pull, a short drag, a tap, theme persistence after refresh and WebGL-disabled navigation.
- Run the production build. Confirm the site contains only the new owner's content, no broken links or images, and exactly one workstation.
