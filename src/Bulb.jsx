export function Bulb() {
  return (
    <svg className="bulb" viewBox="0 0 80 112" fill="none">
      <defs>
        <linearGradient id="socket">
          <stop stopColor="#0e0d17" />
          <stop offset=".23" stopColor="#555361" />
          <stop offset=".47" stopColor="#383745" />
          <stop offset=".86" stopColor="#14121d" />
          <stop offset="1" stopColor="#33303b" />
        </linearGradient>
        <linearGradient id="brass">
          <stop stopColor="#8a471d" />
          <stop offset=".28" stopColor="#ffdb86" />
          <stop offset=".63" stopColor="#f39d42" />
          <stop offset="1" stopColor="#8d4819" />
        </linearGradient>
        <radialGradient id="warm" cx=".46" cy=".56" r=".57">
          <stop stopColor="#fffef1" />
          <stop offset=".42" stopColor="#fff6a6" />
          <stop offset=".77" stopColor="#ffd551" />
          <stop offset="1" stopColor="#f79c2e" />
        </radialGradient>
        <radialGradient id="cool" cx=".64" cy=".58" r=".68">
          <stop stopColor="#1c213c" />
          <stop offset=".58" stopColor="#343e66" />
          <stop offset=".86" stopColor="#7085af" />
          <stop offset="1" stopColor="#b7c4ed" />
        </radialGradient>
        <path id="globe" d="M25 28h30c0 17 18 21 18 45a33 33 0 1 1-66 0c0-24 18-28 18-45Z" />
      </defs>
      <use href="#globe" fill="url(#cool)" stroke="#cadbff" strokeWidth="1.5" />
      <use className="lit" href="#globe" fill="url(#warm)" stroke="#eda72b" strokeWidth="1.5" />
      <path
        className="filament"
        d="m34 31-1 19-7 26m20-45 1 19 7 26M26 76q4-14 9-4t10 0q5-10 9 4"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 70q1-9 9-17"
        stroke="white"
        strokeWidth="5.5"
        strokeLinecap="round"
        opacity=".8"
      />
      <path
        d="M63 87q-4 8-14 11"
        stroke="#fff"
        strokeWidth="3"
        opacity=".45"
        strokeLinecap="round"
      />
      <g stroke="#171622" strokeWidth="1.4">
        <rect x="33" y="1" width="14" height="10" rx="3" fill="url(#socket)" />
        <rect x="23" y="8" width="34" height="24" rx="5" fill="url(#socket)" />
        <path d="M24 16h32m-32 5h32" opacity=".75" />
        <rect x="21" y="25" width="38" height="8" rx="3" fill="url(#brass)" />
      </g>
    </svg>
  )
}
