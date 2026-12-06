---
tags:
  - form-signature
  - flownet
  - index
  - form
  - ux

summary: |
  The index for `@fnet/form-signature` (repo `fnetai/form-signature`): the Flownet form for a
  question answered with a signature, drawn or typed. It names the reference document, the
  tests and the demo page.

queries:
  # Questions
  - "What is the fnetai/form-signature repo?"
  - "Where is the documentation of @fnet/form-signature?"
  - "Which version of @fnet/form-signature do these documents describe?"

  # Noun/keyword phrases
  - "Index of @fnet/form-signature documents"
  - "fnetai/form-signature documents"

  # Imperative/task forms
  - "Find the document for a signature question"
---

# `@fnet/form-signature`

The Flownet form for a question that is answered with a signature. The person draws it with
a finger, a pen or the mouse, or types the name instead. A drawing is given to the flow as
the text of an SVG picture; a typed name as text. It is the frame of a screen
(`@fnet/react-layout-asya`) with a place to sign in it.

The documents describe `@fnet/form-signature` 0.1.1, the first release, on
`@fnet/react-layout-asya` 0.2.5, built with the Flownet CLI after 1.28.0.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/form-signature.md` | the reference: drawing and typing, the step in a flow and its result, every key of `input`, what the answer is and how to show or keep it, the size of the place to sign, limits, symptoms |

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `index.js`: the form, and `pathOf`, `svgOf` |
| `tests/` | `signature.test.mjs`: a signature drawn with pointer events and typed in a DOM, and sent |
| `app/` | a demo page with three forms |
