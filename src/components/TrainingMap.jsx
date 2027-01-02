const torso = "M27 32 Q37 25 43 25 L43 20 H57 V25 Q68 26 73 32 L65 66 L69 88 L50 96 L31 88 L35 66Z";
const arm = "M27 32 Q18 32 16 56 L8 89 Q8 97 15 94 L26 66 L33 43Z";
const leg = "M31 81 Q25 96 33 126 Q29 139 37 165 L31 173 H45 L49 94Z";

function Figure({ trained, back }) {
  function muscle(area, d) {
    return <path d={d} fill={trained.includes(area) ? "currentColor" : "#64748b"} stroke="none"/>;
  }
  return <figure className="text-center">
    <svg className="h-44 w-full text-brass-400" viewBox="0 0 100 180" aria-hidden="true">
      <g fill="#334155" stroke="#94a3b8" strokeWidth=".8">
        <ellipse cx="50" cy="14" rx="9" ry="11"/>
        <path d={torso}/>
        {[false, true].map(mirror => <g key={String(mirror)} transform={mirror ? "translate(100 0) scale(-1 1)" : ""}>
          <path d={arm}/><path d={leg}/>
          {muscle("Shoulders", "M31 31 Q18 31 19 47 L27 44Z")}
          {muscle("Arms", "M19 49 L27 46 L23 64 L16 66Z")}
          {muscle(back ? "Back" : "Chest", back ? "M31 32 L49 29 V66 L37 59Z" : "M30 35 L49 31 V47 Q34 52 30 35")}
          {back ? muscle("Glutes", "M33 76 Q45 72 49 81 L48 93 Q27 96 33 76") :
            muscle("Core", "M34 51 L49 50 V79 L37 71Z")}
          {muscle(back ? "Hamstrings" : "Quads", "M32 95 L47 96 L43 123 L35 119Z")}
          {back && muscle("Calves", "M34 128 L44 128 L40 155 Q33 147 34 128")}
        </g>)}
      </g>
    </svg>
    <figcaption>{back ? "Back" : "Front"}</figcaption>
  </figure>;
}

export default function TrainingMap({ trained }) {
  return <div className="text-sm my-3">
    <div className="grid grid-cols-2"><Figure trained={trained}/><Figure trained={trained} back/></div>
    <p>Trained areas · {trained.length ? trained.join(", ") : "None recorded"}</p>
  </div>;
}
