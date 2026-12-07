---
tags:
  - form-signature
  - form
  - question
  - signature
  - svg
  - ux
  - typeform
  - flownet
  - reference

summary: |
  The reference for `@fnet/form-signature`: the Flownet form for a question that is answered
  with a signature. The person draws it with a finger, a pen or the mouse, or types the name
  instead. A drawing is given to the flow as the text of an SVG picture, a typed name as
  text. The document covers drawing and typing, the step in a flow and its result, every key
  of `input`, what the answer is and how to show or keep it, the size of the place to sign on
  a phone and a desk, the limits and the symptoms.

queries:
  # Questions
  - "How do I ask for a signature in a flow?"
  - "What is @fnet/form-signature?"
  - "What does a signature question give back to the flow?"
  - "How do I show a signature that was drawn in a form?"
  - "How do I keep a drawn signature?"
  - "Can a signature be given without a mouse or a finger?"
  - "How do I let people only type their name as a signature?"
  - "Why is the drawn signature an SVG and not a PNG?"
  - "Which Typeform question type does form-signature cover?"
  - "Is the signature still there when a person goes back to the signature question?"

  # Noun/keyword phrases
  - "@fnet/form-signature"
  - "form: npm:@fnet/form-signature"
  - "signature question"
  - "input modes draw type"
  - "answer kind drawn svg strokes"
  - "answer kind typed text"
  - "svgOf pathOf"

  # Imperative/task forms
  - "Ask someone to sign with a finger"
  - "Show a drawn signature on a later screen"
  - "Tell whether a signature was drawn or typed"

  # Symptoms
  - "Please sign."
  - "the page scrolls when I try to sign"
  - "the signature is black on a dark page"
  - "the answer of the signature is undefined"
---

# `@fnet/form-signature`

The reference for `@fnet/form-signature` 0.1.3, on
`@fnet/react-layout-asya` 0.2.5, built with the Flownet CLI after 1.28.0. Each statement
about what the form does is a test in `tests/signature.test.mjs`, which draws with pointer
events and types in a DOM. Drawing with a real pointer was tried in Chrome with the mouse
(see "Looking at it"); a finger on a real phone was not.

## What it is for

A question that is answered by signing: for a delivery, for an agreement. The form is the
frame of a screen (`@fnet/react-layout-asya`) with a place to sign in it.

There are two ways to sign, and unless the flow says otherwise the person has both:

- **Drawing**, with a finger, a pen or the mouse, on a line as on paper. `Clear` takes the
  drawing away.
- **Typing** the name, shown in a handwriting typeface where the device has one. After
  `Type instead` the keyboard is in the field of the name, so the person goes on typing.

Drawing needs a pointer and typing does not. With both, a person who uses the keyboard
only, or a screen reader, can sign as well; that is the reason the default is both.

## In a flow

```yaml
main:
  steps:
    - sign:
        form: npm:@fnet/form-signature
        props:
          title: Please sign
          description: With your finger, or type your name.
          input:
            required: true
        result: signature

    - finish:
        return:
          how: e::v::signature.kind
          signature: v::signature
```

The person signs, then sends with the button (`OK` unless `controls` says otherwise) or with
Enter from the field of the typed name. The answer is the result of the step (`result:`,
from the Flownet CLI after 1.28.0).

## `input`

| Key | Is |
| --- | --- |
| `modes` | the ways to sign, in order: `draw`, `type`. Both unless said otherwise; the first is the one shown |
| `required` | `true`: an empty signature cannot be sent |
| `value` | the answer this form gave before: the signature is there to start with (from 0.1.3; see "A signature to start with") |
| `labels` | the words the form says itself: `draw` (`Draw instead`), `type` (`Type instead`), `clear` (`Clear`), `here` (`Sign here`), `name` (`Your full name`) |
| `messages` | the words to say: `required` (`Please sign.`) |
| `hint` | the words beside the button, or `false` for none |
| `onChange` | called with `{ value }`, the answer, when it changes |

The other props are those of the frame: `title`, `description`, `controls`, `progress` and
so on.

## The answer

An object that says how it was signed:

| Signed by | The answer |
| --- | --- |
| drawing | `{ kind: 'drawn', svg: '<svg ...>...</svg>', strokes: 3 }` |
| typing | `{ kind: 'typed', text: 'Ada Lovelace' }` |

- **`svg` is the drawing as the text of an SVG picture**: black lines on nothing, in a box
  600 wide. It is sharp at any size and plain text, so it goes through a flow, into JSON and
  into a database as it is. Its length grows with the length of the lines that were drawn.
- **`strokes`** is how often the pointer was set down.
- **The way that is on the screen is the one that is sent.** A drawing is kept while the
  person looks at typing and comes back; what is sent is what is shown when sending.
- **Without `required`**, an empty signature can be sent: the answer is `undefined`.
- A typed name is sent without the spaces around it.

### A signature to start with

`input.value` takes the answer this form gave before, so that a person who comes back to
the question finds the signature. A flow with `features: back: true` gives it back that
way.

- **A typed name** is in its field again, and typing is the way that is shown.
- **A drawing** is shown in the place to sign as it was, in the colour of the words of the
  page. Sending sends it as it is: the same answer. Drawing starts a new signature in its
  place; `Clear` takes it away.
- A way that the flow does not offer (`modes`) is not opened by an answer of before: the
  form then starts empty.

### Showing or keeping a drawing

As a picture on a page:

```jsx
<img alt="Signature" src={`data:image/svg+xml;utf8,${encodeURIComponent(signature.svg)}`} />
```

The lines are black, so give the picture a light background where the page is dark. To keep
it as a file, write `signature.svg` to a file named `.svg`. A PNG, where one is needed, is
made from the SVG by whatever draws pictures in the flow's surroundings; the form does not
make one.

The package also exports `svgOf(strokes, high)` and `pathOf(points)`, which make that text
from lists of points.

## The place to sign

- **Three times as wide as high** where there is room (at a desk).
- **Never lower than 9rem**, so on a phone it is higher in proportion and a finger has
  room. The box of the drawing takes the shape the place has on the screen when the person
  starts to draw, so a drawing is not stretched.
- **The words `Sign here`** stand above the line until something is drawn. They are words
  of the page, at the size of words, not part of the drawing.
- **Touching the place does not scroll the page** (`touch-action: none`): a finger that
  moves there draws.

## What a screen reader hears

The place to sign is a picture named `Sign here`; it cannot be drawn on with a keyboard. The
button `Type instead` leads to a field named `Your full name`. With `modes: [draw]` there is
no such way, so a form that has to be usable without a pointer keeps both.

Read from the markup; a screen reader was not run.

## Limits

- **Not a proof of who signed.** The form gives what was drawn or typed, nothing about the
  person, the time or the device. What a signature has to prove is the flow's business.
- **No uploaded picture** as a signature, and no colours or widths of the line to choose.
- **No undo of one stroke**: `Clear` takes all of them.
- **A drawing made in one shape of the place** keeps its box when the screen is turned
  afterwards; it is then shown stretched until it is cleared.
- Not measured: a finger or a pen on a real phone or tablet, a screen reader, dark mode on a
  device.

## Symptoms

| Symptom | Cause | Do |
| --- | --- | --- |
| `Please sign.` | `required: true` and nothing is drawn or typed in the way that is shown | sign; a drawing does not count while the typing is shown, and the other way round |
| the answer is `undefined` | nothing was signed, and nothing asked for it | `required: true` |
| the signature cannot be seen on a later screen | black lines on a dark background | give the picture a light background |
| a step expects a text and gets an object | the answer says how it was signed | read `signature.kind`, then `signature.svg` or `signature.text` |
| after `Type instead` what is typed goes nowhere, and a space leads back to drawing | `@fnet/form-signature` 0.1.1: the keyboard stayed on the button | 0.1.2 or later |

## Looking at it

`frun look` builds the demo page and serves it: `?show=sign` has both ways, `?show=draw` and
`?show=type` one each. After sending, the page shows the answer as a picture, and `Again`
shows the question once more with that answer to start with. Looked at in
Chrome at 390×844, 320×568 and 1280×800; three strokes were drawn with the mouse, sent, and
came back as the same picture.

The fault of 0.1.1 was found by going through a flow by hand in Chrome (`damage-report`):
the tests gave the name to the field, a person types where the keyboard is. In 0.1.2 a test
holds where the keyboard is after `Type instead`, and in Chrome, in that flow built with
0.1.2, `Type instead` with the mouse, the name typed at once and Enter sent the typed name.

A signature to start with (0.1.3) was looked at in Chrome with this page: three strokes
drawn and sent, then `Again`, which shows the question with the answer it had: the drawing
was in its place, and `Clear` could be pressed.

## Tests

`fnode build`, then `frun test`: `tests/signature.test.mjs` runs on the built package with
React and a DOM (jsdom) from the workspace of the project, where `frun test` runs them.
