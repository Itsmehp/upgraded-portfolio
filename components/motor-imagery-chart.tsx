const results = [
  { side: "right", correct: 70 },
  { side: "left", correct: 43 },
];

/** Share of cues the classifier got right, from the evaluation run in the project's final paper. */
export function MotorImageryChart() {
  return (
    <figure className="results">
      <ul>
        {results.map(({ side, correct }) => (
          <li key={side}>
            <span>Thinking {side}</span>
            <strong>{correct}% recognised</strong>
            <div className="result-track" aria-hidden="true"><div style={{ inlineSize: `${correct}%` }} /></div>
          </li>
        ))}
      </ul>
      <figcaption>The dashed line marks 50%, the score from guessing.</figcaption>
    </figure>
  );
}
