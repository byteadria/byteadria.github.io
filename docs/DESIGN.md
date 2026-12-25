# Design notes

December 2026. The reasons behind the structure, the look and the tools.

## What the site is for

One person offers one main service: taking over PHP applications that are already in use. The home page has to say that in the first screen. The other pages either explain a kind of job or let a visitor check the claim.

## Structure

| Page | Answers |
|---|---|
| `/` | What does this person do, and can I check it? |
| `/legacy-php/` | We have an old PHP application. How would you take it over? |
| `/integrations/` | Two systems have to talk to each other. What can go wrong? |
| `/databases/` | A query is slow, or the tables no longer fit. What will you do? |
| `/work/` | What have you made, and what kind of work was it? |
| `/workshop/` | What about the emulator, 3D and CNC years? |
| `/writing/` | How do you think? |
| `/about/` | What is your background? |
| `/contact/` | How do I reach you? |

Each job page can be sent as a link on its own, so it says what I need from the client and when to look elsewhere. Workshop and Writing are in the footer, because they support the main point but do not make it.

A page for another kind of work is added only when there is public work to show for it.

The home page keeps the anchors of the old single-page site (`#work`, `#services`, `#why-us`, `#stack`, `#about`, `#contact`).

## Look

One idea carries the pictures: **the old system is timber, the replaced part is wax green.** A wall with one block being exchanged, an adapter between two parts that do not fit, a cabinet with one open drawer. The green comes from the milled wax ring in the workshop, and the same two colors mean "before" and "after" in the diagrams.

- **Ground** `#eef1ee`. The renders end in exactly this color, so they have no visible edge.
- **Type:** Schibsted Grotesk in a few weights. Large headings, normal reading text, nothing in capitals.
- **One light theme.** A dark one would need a second set of pictures, for a site of a dozen pages.
- No logo walls, stock pictures, fake terminals, invented numbers or decorative animation.

### Where the pictures come from

| Picture | What it is |
|---|---|
| `model-wall`, `model-adapter`, `model-drawers` | Illustrations, modeled and rendered in Three.js for this site. No image generator. They show an idea, not a product. |
| `resort-model` | New render, December 2026, of the original 3D files of that project. The sign on the building was left out. |
| `wax-ring` | Old photograph. An AI upscaler removed noise and enlarged it, then color and crop were corrected by hand. The ring is unchanged. The caption says so. |
| `chip8-opcode-test.txt` | The emulator's framebuffer after running `test_opcode`. |

Diagrams in `src/components` are plain HTML. Captions say when one is simplified.

## Tools

- **Astro 7.** The site is Markdown and a dozen pages, so a static generator that ships no framework code still fits. The site was on version 5, two major versions behind, and Node 22 was already in use.
- **No Tailwind.** Its Astro integration stops at Astro 5, and one short stylesheet is easier to read than class lists for a site of this size.
- **No search.** The menu and the footer show everything there is.

## Behavior

- Every page works without JavaScript. The contact form then sends a normal POST.
- The contact form checks fields in the page, keeps the text when sending fails, and offers the email address instead.
- The test suite checks text contrast (WCAG AA) and widths from 320 to 1440 px.
