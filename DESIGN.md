# Design notes: Makeready

## Idea

Makeready is the trade word for everything a press crew does before the first good sheet: setting ink, pressure and register. The name puts the care before the print run, which is what the company sells.

The page behaves like printed matter. Type is ink on a sheet, and finished pieces lie on top of it and cast shadows across it. The logo is an M made from one folded sheet.

## Colour

| Name | Value | Used for |
| --- | --- | --- |
| Ink | `#171717` | Text, finishing section, buttons |
| Paper | `#F2F0E9` | Page ground |
| Cobalt | `#234BE8` | Hero, selected states, focus ring |
| Red | `#EF3E36` | Main call to action, marketing |
| Yellow | `#F5C842` | Industries, job ticket |
| Grey | `#C8C8C3` | Commercial, guide plate, quote ground |

Colours are flat and used in full areas, as a spot ink would be. No gradients, glass or glow.

## Type

- **Sofia Sans Extra Condensed**, black weight, uppercase: headlines. It fills a sheet the way wood type does.
- **Schibsted Grotesk**: everything meant to be read.

Both are self-hosted.

## What makes it this site

- **Registration.** Headings arrive slightly out of register, with red and cyan edges, then settle. It happens once per heading.
- **The lamp.** Matte, gloss, laminate, emboss, foil and spot UV only differ in how they return light, so the finishing section gives visitors a light to move.
- **Press sheets.** Each industry shows its usual pieces laid out to scale on one sheet, the way a printer plans a run.
- **The job ticket.** The quote form draws the piece to scale beside something familiar: a bank card, an A4 sheet or a person.

## Imagery

The sample brands (Plumbline, Grist, Halfmoon, Long Grain, Nightswim, On Foot, Hall 9, The Long Table) were drawn for this page and rendered as physical objects. Stock photographs appear only where the subject is the workshop.

## Motion

Movement follows print: sheets slide in, pieces land, colours register. With `prefers-reduced-motion`, everything appears in its final state.

## Layout

- Twelve columns, with images allowed to run off the edge like a bleed.
- Each service has its own layout, because a business card and a banner should not get the same box.
- Below 900px the page becomes one column. Below 390px the header tightens so the quote button always fits.
