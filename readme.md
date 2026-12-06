# @fnet/form-signature

The Flownet form for a question that is answered with a signature, drawn or typed.

```yaml
- sign:
    form: npm:@fnet/form-signature
    props:
      title: Please sign
      input:
        required: true
    result: signature        # { kind: 'drawn', svg: '<svg ...>', strokes: 3 }
                             # or { kind: 'typed', text: 'Ada Lovelace' }
```

- The person draws with a finger, a pen or the mouse, or types the name instead. Drawing
  needs a pointer and typing does not, so a signature can always be given.
- A drawing is the text of an SVG picture: small, sharp at any size, and ready to show
  (`<img src="data:image/svg+xml;utf8,...">`) or to keep.
- `modes: [draw]` or `modes: [type]` leaves one way only.
- On a phone the place to sign stays high enough for a finger.

The reference:
[.justai/expert/reference/form-signature.md](https://github.com/fnetai/form-signature/blob/main/.justai/expert/reference/form-signature.md).
