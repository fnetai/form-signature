import React from "react";
import Layout from "@fnet/react-layout-asya";

import Form from '../src';

// A page to look at the signature with: open it with ?show=<name>. After sending, Again shows
// the question once more with the answer it had (input.value), as a flow does when a person
// comes back to it.
const shows = {
  sign: { title: "Please sign", description: "With your finger, or type your name.", input: { required: true } },
  draw: { title: "Sign for the parcel", input: { modes: ["draw"], required: true } },
  type: { title: "Type your name to sign", input: { modes: ["type"], required: true } }
};

export default function App() {
  const name = new URLSearchParams(window.location.search).get("show") || "sign";
  const [answer, setAnswer] = React.useState();
  const [was, setWas] = React.useState();

  if (answer !== undefined) {
    return (
      <Layout title="Thank you" description={answer.kind === 'typed' ? `Typed: ${answer.text}` : `Drawn with ${answer.strokes} stroke(s); the picture below is the answer.`} controls={[{ title: "Again", action: () => { setWas(answer); setAnswer(undefined); } }]}>
        {answer.kind === 'drawn' && <img alt="The signature" src={`data:image/svg+xml;utf8,${encodeURIComponent(answer.svg)}`} style={{ inlineSize: '100%', background: '#fff', borderRadius: 'var(--asya-radius)' }} />}
      </Layout>
    );
  }

  const show = shows[name] || shows.sign;
  return <Form key={name} {...show} input={{ ...show.input, value: was }} actionAnswer={setAnswer} />;
}
