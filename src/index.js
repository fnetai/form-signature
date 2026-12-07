import React from "react";
import Layout from "@fnet/react-layout-asya";

/**
 * A question that is answered with a signature.
 *
 * It is the frame (@fnet/react-layout-asya) with a place to sign in it. The person draws
 * with a finger, a pen or the mouse, or types the name instead: drawing needs a pointer,
 * typing does not, so with both a signature can always be given.
 *
 * What is about the signature is under `input`:
 *
 *   modes     the ways to sign, in order: draw, type (both unless said otherwise)
 *   required  true: an empty signature cannot be sent
 *   labels    the words the form says itself: draw, type, clear, here, name
 *   messages  the words to say: required
 *   hint      the words beside the button, or false for none
 *
 * The answer is an object. Drawn: { kind: 'drawn', svg, strokes }, where svg is the drawing
 * as the text of an SVG picture. Typed: { kind: 'typed', text }.
 */

const LABELS = {
  draw: 'Draw instead',
  type: 'Type instead',
  clear: 'Clear',
  here: 'Sign here',
  name: 'Your full name'
};

const MESSAGES = {
  required: 'Please sign.'
};

// The drawing is kept in a box of its own, 600 wide, whatever the size on the screen. Its
// height follows the shape of the place to sign: 200 where that is three times as wide as
// high, more on a phone, where it is kept high enough for a finger.
const WIDE = 600;
const HIGH = 200;

const round = (n) => Math.round(n * 10) / 10;

// A stroke as the path of a line: through the points, rounded at the middles between them.
export function pathOf(points) {
  if (points.length === 0) return '';
  const [first, ...rest] = points;
  if (rest.length === 0) return `M${first[0]} ${first[1]}l0.1 0`;
  let d = `M${first[0]} ${first[1]}`;
  for (let i = 0; i < rest.length - 1; i++) {
    const [x, y] = rest[i];
    const [nx, ny] = rest[i + 1];
    d += `Q${x} ${y} ${round((x + nx) / 2)} ${round((y + ny) / 2)}`;
  }
  const last = rest[rest.length - 1];
  return `${d}L${last[0]} ${last[1]}`;
}

// The drawing as the text of an SVG picture, black on nothing.
export function svgOf(strokes, high = HIGH) {
  const paths = strokes.map(points => `<path d="${pathOf(points)}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDE} ${high}" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

export default (props) => {
  const input = props.input || {};
  const labels = { ...LABELS, ...input.labels };

  const modes = (Array.isArray(input.modes) ? input.modes : ['draw', 'type']).filter(mode => mode === 'draw' || mode === 'type');
  const ways = modes.length > 0 ? modes : ['draw', 'type'];
  // What the form answered before (input.value: its own answer). A typed name is in its
  // field again, a drawing is shown as it was. So a person who comes back to the question
  // finds the signature, and a flow that keeps its screens gives the answer back this way.
  const was = input.value;
  const wasTyped = was?.kind === 'typed' && typeof was.text === 'string' && ways.includes('type');
  const wasDrawn = was?.kind === 'drawn' && typeof was.svg === 'string' && ways.includes('draw');

  const [mode, setMode] = React.useState(wasTyped ? 'type' : (wasDrawn ? 'draw' : ways[0]));

  // What is drawn: the strokes, each a list of points in the box of the drawing.
  const [strokes, setStrokes] = React.useState([]);
  const [text, setText] = React.useState(wasTyped ? was.text : '');

  // The drawing of before: kept as it is until the person draws anew or clears it.
  const [kept, setKept] = React.useState(wasDrawn ? was : undefined);

  const pad = React.useRef(null);
  const drawing = React.useRef(false);

  // The person who asks to type goes on in the field of the name: the keyboard is put there,
  // not left on the button that was pressed. Only after that button; a form that starts with
  // typing leaves the first focus to the frame.
  const typed = React.useRef(null);
  const asked = React.useRef(false);
  React.useEffect(() => {
    if (!asked.current) return;
    asked.current = false;
    if (mode === 'type') typed.current?.focus?.();
  }, [mode]);

  // The height of the box of the drawing, from the shape of the place on the screen. It is
  // taken when the screen is drawn and when its size changes, as long as nothing is drawn.
  const [high, setHigh] = React.useState(HIGH);
  const measure = () => {
    const box = pad.current?.getBoundingClientRect?.();
    if (box?.width && box?.height) setHigh(Math.round((box.height / box.width) * WIDE));
  };
  const empty = strokes.length === 0 && !kept;
  React.useEffect(() => {
    if (mode !== 'draw' || !empty) return undefined;
    measure();
    if (typeof ResizeObserver !== 'function' || !pad.current) return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(pad.current);
    return () => observer.disconnect();
  }, [mode, empty]);

  // Where the pointer is, in the box of the drawing.
  const pointOf = (event) => {
    const box = pad.current?.getBoundingClientRect?.();
    if (!box || !box.width || !box.height) return [round(event.clientX), round(event.clientY)];
    return [round(((event.clientX - box.left) / box.width) * WIDE), round(((event.clientY - box.top) / box.height) * high)];
  };

  const onPointerDown = (event) => {
    if (event.button !== undefined && event.button > 0) return;
    drawing.current = true;
    pad.current?.setPointerCapture?.(event.pointerId);
    const point = pointOf(event);
    // Drawing over the signature of before starts a new one.
    setKept(undefined);
    setStrokes(now => [...now, [point]]);
  };

  const onPointerMove = (event) => {
    if (!drawing.current) return;
    const point = pointOf(event);
    setStrokes(now => {
      const last = now[now.length - 1] || [];
      const before = last[last.length - 1];
      // A point on top of the one before adds nothing.
      if (before && before[0] === point[0] && before[1] === point[1]) return now;
      return [...now.slice(0, -1), [...last, point]];
    });
  };

  const onPointerUp = () => { drawing.current = false; };

  // The answer: the same object until the signature changes.
  const answer = React.useMemo(() => {
    if (mode === 'type') return text.trim() === '' ? undefined : { kind: 'typed', text: text.trim() };
    if (strokes.length === 0) return kept;
    return { kind: 'drawn', svg: svgOf(strokes, high), strokes: strokes.length };
  }, [mode, strokes, text, high, kept]);

  React.useEffect(() => { input.onChange?.({ value: answer }); }, [answer]);

  const send = (value) => {
    if (typeof props.actionAnswer === 'function') props.actionAnswer(value);
    else props.actionClick?.();
  };

  const quiet = { inlineSize: 'auto', minBlockSize: '2.75rem', padding: '0.5rem 1rem' };

  return (
    <Layout
      {...props}
      answer={{ value: answer, required: input.required === true, messages: { required: MESSAGES.required, ...input.messages }, hint: input.hint }}
      actionAnswer={send}
    >
      {mode === 'draw'
        ? (
          <div style={{ position: 'relative' }}>
            <svg
              ref={pad}
              data-pad=""
              role="img"
              aria-label={labels.here}
              viewBox={`0 0 ${WIDE} ${high}`}
              preserveAspectRatio="none"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              // Three times as wide as high, and never lower than a finger needs to sign.
              style={{ display: 'block', inlineSize: '100%', aspectRatio: '3 / 1', minBlockSize: '9rem', borderRadius: 'var(--asya-radius)', background: 'var(--asya-quiet)', touchAction: 'none', cursor: 'crosshair' }}
            >
              {/* The line to sign on. */}
              <line x1="30" y1={high - 45} x2={WIDE - 30} y2={high - 45} stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
                {strokes.map((points, index) => <path key={index} d={pathOf(points)} />)}
              </g>
            </svg>
            {/* The drawing of before, in the colour of the page's ink (its own lines are black). */}
            {kept && strokes.length === 0 && (() => {
              const picture = `url("data:image/svg+xml;utf8,${encodeURIComponent(kept.svg)}")`;
              return (
                <span
                  data-kept=""
                  aria-hidden="true"
                  style={{ position: 'absolute', inset: 0, background: 'currentColor', WebkitMaskImage: picture, maskImage: picture, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', pointerEvents: 'none' }}
                />
              );
            })()}
            {/* The words are not part of the drawing, so they keep the size of words. */}
            {empty && (
              <span data-here="" aria-hidden="true" className="asya-label" style={{ position: 'absolute', insetInlineStart: '5%', insetBlockEnd: `${(45 / high) * 100 + 4}%`, margin: 0, fontWeight: 400, pointerEvents: 'none' }}>{labels.here}</span>
            )}
          </div>
        )
        : (
          <input
            ref={typed}
            className="asya-field"
            data-typed=""
            aria-label={labels.name}
            placeholder={labels.name}
            autoComplete="name"
            value={text}
            onChange={(event) => setText(event.target.value)}
            style={{ fontFamily: '"Snell Roundhand", "Segoe Script", "Brush Script MT", cursive', fontSize: '1.75rem' }}
          />
        )}

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
        {mode === 'draw' && (
          <button type="button" data-clear="" className="asya-option" disabled={empty} onClick={() => { setStrokes([]); setKept(undefined); }} style={quiet}>{labels.clear}</button>
        )}
        {ways.length > 1 && (
          <button type="button" data-switch="" className="asya-option" onClick={() => { asked.current = true; setMode(mode === 'draw' ? 'type' : 'draw'); }} style={quiet}>
            {mode === 'draw' ? labels.type : labels.draw}
          </button>
        )}
      </div>
    </Layout>
  );
};
