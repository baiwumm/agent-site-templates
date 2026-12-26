import type { SlideKind } from '../../content';

export default function SlideThumb({ kind, active }: { kind: SlideKind; active: boolean }) {
  const stroke = active ? '#BE5A3A' : '#3E6B48';
  return (
    <svg viewBox="0 0 220 122" className="w-full h-auto block rounded bg-cream" aria-hidden="true">
      <rect x="0" y="0" width="220" height="122" fill="#FBF8EF" />
      <rect x="0" y="0" width="220" height="122" fill="none" stroke="#DED5BF" strokeWidth="1.5" />

      {kind === 'specimen-cover' && (
        <g>
          <path d="M 52 104 C 62 72, 82 42, 108 20" fill="none" stroke="#223A2C" strokeWidth="3" strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i} fill="#5F8F55">
              <ellipse cx={62 + i * 8} cy={88 - i * 11} rx="14" ry="5" transform={`rotate(-32 ${62 + i * 8} ${88 - i * 11})`} />
              <ellipse cx={78 + i * 8} cy={90 - i * 11} rx="14" ry="5" transform={`rotate(24 ${78 + i * 8} ${90 - i * 11})`} />
            </g>
          ))}
          <circle cx="138" cy="56" r="26" fill="#E8EDDF" stroke="#B88B3A" strokeWidth="5" />
          <line x1="156" y1="76" x2="176" y2="98" stroke="#7A5C3E" strokeWidth="6" strokeLinecap="round" />
          <rect x="22" y="76" width="58" height="32" rx="2" fill="#EFE6CF" stroke="#B8A882" />
          <rect x="28" y="83" width="42" height="3" fill="#223A2C" />
          <rect x="28" y="90" width="34" height="3" fill="#7E9166" />
        </g>
      )}

      {kind === 'trail-agenda' && (
        <g>
          <ellipse cx="70" cy="64" rx="52" ry="38" fill="none" stroke="#DED5BF" strokeWidth="1.4" />
          <ellipse cx="70" cy="64" rx="34" ry="24" fill="none" stroke="#DED5BF" strokeWidth="1.4" />
          <ellipse cx="158" cy="52" rx="42" ry="28" fill="none" stroke="#DED5BF" strokeWidth="1.4" />
          <path d="M 30 96 C 62 104, 72 38, 108 42 C 146 46, 154 84, 190 30" fill="none" stroke="#7A5C3E" strokeWidth="3.5" strokeDasharray="7 5" strokeLinecap="round" />
          {[
            [30, 96, '#223A2C'],
            [108, 42, '#3E6B48'],
            [144, 62, '#D49B35'],
            [190, 30, '#BE5A3A'],
          ].map(([x, y, c], i) => (
            <circle key={i} cx={Number(x)} cy={Number(y)} r="10" fill={String(c)} stroke="#FBF8EF" strokeWidth="2.5" />
          ))}
        </g>
      )}

      {kind === 'leaf-key' && (
        <g>
          <path d="M 40 98 L 40 28 C 22 40, 22 76, 40 98 C 58 76, 58 40, 40 28 Z" fill="#7E9F6A" stroke="#3E6B48" />
          <path d="M 40 100 L 40 30 M 40 50 L 30 44 M 40 50 L 50 44 M 40 66 L 29 60 M 40 66 L 51 60" stroke={stroke} strokeWidth="1.8" fill="none" />
          <path d="M 110 98 L 110 28 L 98 36 L 104 44 L 94 50 L 102 58 L 92 66 L 102 74 L 110 98 M 110 28 L 122 36 L 116 44 L 126 50 L 118 58 L 128 66 L 118 74 Z" fill="#7E9F6A" stroke="#3E6B48" />
          <path d="M 180 98 C 162 88, 160 74, 170 70 C 160 62, 164 48, 174 50 C 170 36, 180 28, 180 28 C 180 28, 190 36, 186 50 C 196 48, 200 62, 190 70 C 200 74, 198 88, 180 98 Z" fill="#7E9F6A" stroke="#3E6B48" />
          <line x1="180" y1="98" x2="180" y2="30" stroke={stroke} strokeWidth="1.8" />
        </g>
      )}

      {kind === 'track-quiz' && (
        <g>
          <ellipse cx="66" cy="62" rx="48" ry="46" fill="#8E7758" />
          <ellipse cx="52" cy="44" rx="7" ry="9" fill="#5A4833" transform="rotate(-18 52 44)" />
          <ellipse cx="68" cy="37" rx="7.5" ry="10" fill="#5A4833" />
          <ellipse cx="84" cy="45" rx="7" ry="9" fill="#5A4833" transform="rotate(16 84 45)" />
          <ellipse cx="94" cy="60" rx="6" ry="8" fill="#5A4833" />
          <ellipse cx="70" cy="74" rx="14" ry="12" fill="#5A4833" />
          {[44, 66, 30, 22].map((w, i) => (
            <g key={i}>
              <rect x="128" y={26 + i * 20} width="74" height="12" rx="3" fill="#EFE6CF" />
              <rect x="128" y={26 + i * 20} width={w} height="12" rx="3" fill={i === 1 ? '#3E6B48' : '#BE5A3A'} opacity={i === 1 ? 1 : 0.6} />
            </g>
          ))}
        </g>
      )}

      {kind === 'quadrat-lab' && (
        <g>
          <rect x="14" y="14" width="96" height="96" fill="#E7ECDA" stroke="#7E9166" />
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={i} cx={24 + ((i * 23) % 78)} cy={24 + ((i * 31) % 78)} r="3" fill="#FBF8EF" stroke="#7E9166" strokeWidth="1" />
          ))}
          <path d="M 14 96 C 40 84, 62 98, 110 86" stroke="#DFD0AE" strokeWidth="12" fill="none" />
          {[
            [26, 24],
            [76, 38],
            [52, 66],
            [80, 80],
          ].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="16" height="16" fill="#FBF8EF" fillOpacity="0.6" stroke="#BE5A3A" strokeWidth="2" />
          ))}
          <line x1="126" y1="68" x2="206" y2="68" stroke="#C5B99C" strokeWidth="2" />
          <line x1="140" y1="56" x2="184" y2="56" stroke="#3E6B48" strokeWidth="4" strokeLinecap="round" />
          <line x1="140" y1="49" x2="140" y2="63" stroke="#3E6B48" strokeWidth="2.5" />
          <line x1="184" y1="49" x2="184" y2="63" stroke="#3E6B48" strokeWidth="2.5" />
          <line x1="166" y1="28" x2="166" y2="74" stroke="#223A2C" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="158" cy="56" r="5" fill="#BE5A3A" />
        </g>
      )}

      {kind === 'phenology' && (
        <g>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
            const start = (i * 30 - 90 + 2) * (Math.PI / 180);
            const end = ((i + 1) * 30 - 90 - 2) * (Math.PI / 180);
            const r1 = 52;
            const r0 = 34;
            const p1 = [70 + Math.cos(start) * r1, 62 + Math.sin(start) * r1];
            const p2 = [70 + Math.cos(end) * r1, 62 + Math.sin(end) * r1];
            const p3 = [70 + Math.cos(end) * r0, 62 + Math.sin(end) * r0];
            const p4 = [70 + Math.cos(start) * r0, 62 + Math.sin(start) * r0];
            return <path key={i} d={`M ${p1[0]} ${p1[1]} A ${r1} ${r1} 0 0 1 ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]} A ${r0} ${r0} 0 0 0 ${p4[0]} ${p4[1]} Z`} fill={i === 4 ? '#D49B35' : '#CFE0BE'} stroke="#FBF8EF" />;
          })}
          <circle cx="70" cy="62" r="22" fill="#FBF8EF" stroke="#C5B99C" />
          <rect x="136" y="24" width="68" height="12" rx="3" fill="#223A2C" />
          <rect x="136" y="44" width="54" height="9" rx="3" fill="#3E6B48" />
          <rect x="136" y="60" width="62" height="9" rx="3" fill="#7E9166" />
          <rect x="136" y="76" width="48" height="9" rx="3" fill="#BE5A3A" />
        </g>
      )}

      {kind === 'timer' && (
        <g>
          <circle cx="60" cy="62" r="44" fill="#D49B35" stroke="#8C6A26" strokeWidth="2" />
          <circle cx="60" cy="62" r="36" fill="#FBF8EF" />
          <path d="M 60 26 A 36 36 0 1 1 25 74" fill="none" stroke="#BE5A3A" strokeWidth="6" strokeLinecap="round" />
          <path d="M 60 62 L 60 34" stroke="#223A2C" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="62" r="4" fill="#B88B3A" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x="118" y={24 + i * 26} width="86" height="20" rx="4" fill={i === 1 ? '#E2EAD8' : '#EFE6CF'} stroke="#C5B99C" />
          ))}
        </g>
      )}

      {kind === 'lookalikes' && (
        <g>
          {[0, 1, 2, 3].map((i) => {
            const x = 14 + (i % 2) * 100;
            const y = 12 + Math.floor(i / 2) * 50;
            return (
              <g key={i}>
                <rect x={x} y={y} width="92" height="44" rx="4" fill="#F6F1E3" stroke="#C5B99C" />
                <ellipse cx={x + 24} cy={y + 20} rx="14" ry="11" fill={i === 0 ? '#7E9F6A' : i === 1 ? '#E9B44C' : i === 2 ? '#6E934E' : '#78A062'} />
                <ellipse cx={x + 68} cy={y + 20} rx="14" ry="11" fill={i === 0 ? '#8C9E68' : i === 1 ? '#E5853D' : '#86A96E'} />
                <line x1={x + 46} y1={y + 6} x2={x + 46} y2={y + 38} stroke="#BE5A3A" strokeDasharray="2 2" />
              </g>
            );
          })}
        </g>
      )}

      {kind === 'weather-quiz' && (
        <g>
          <rect x="2" y="2" width="216" height="118" fill="#E5EAE5" />
          <path d="M 36 48 C 66 40, 96 34, 124 30 C 150 26, 178 34, 196 46 L 170 52 L 176 76 C 140 82, 92 82, 58 76 L 64 52 Z" fill="#8E9B96" />
          <path d="M 50 76 L 182 76 C 162 86, 90 86, 50 76 Z" fill="#4E5A58" />
          <path d="M 0 104 L 52 76 L 112 98 L 170 80 L 220 100 L 220 122 L 0 122 Z" fill="#3E6B48" />
          {[90, 106, 122, 138].map((x) => (
            <line key={x} x1={x} y1="84" x2={x - 5} y2="98" stroke="#637572" strokeWidth="2" />
          ))}
        </g>
      )}

      {kind === 'kit-load' && (
        <g>
          <circle cx="70" cy="50" r="32" fill="#FBF8EF" stroke="#B88B3A" strokeWidth="6" />
          <line x1="70" y1="50" x2="54" y2="30" stroke="#BE5A3A" strokeWidth="3" strokeLinecap="round" />
          <line x1="70" y1="82" x2="70" y2="96" stroke="#7A5C3E" strokeWidth="3" />
          <path d="M 36 96 L 104 96 L 96 110 L 44 110 Z" fill="#EFE6CF" stroke="#7A5C3E" strokeWidth="1.6" />
          <rect x="124" y="24" width="80" height="14" rx="3" fill="#3E6B48" />
          <rect x="124" y="46" width="80" height="14" rx="3" fill="#D49B35" />
          <rect x="124" y="68" width="62" height="14" rx="3" fill="#EFE6CF" stroke="#C5B99C" />
        </g>
      )}

      {kind === 'field-log' && (
        <g>
          <rect x="14" y="10" width="192" height="102" rx="4" fill="#EFE6CF" stroke="#B8A882" />
          <line x1="110" y1="10" x2="110" y2="112" stroke="#C5B99C" strokeWidth="2" />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const x = 24 + (i % 3) * 62;
            const y = 20 + Math.floor(i / 3) * 44;
            return (
              <g key={i}>
                <rect x={x} y={y} width="54" height="36" rx="3" fill="#FBF8EF" stroke="#DED5BF" />
                <rect x={x + 5} y={y + 6} width="28" height="4" fill="#223A2C" />
                {i % 2 === 0 || i === 3 ? <rect x={x + 8} y={y + 18} width="24" height="11" rx="2" fill="none" stroke="#BE5A3A" strokeWidth="2" transform={`rotate(-6 ${x + 20} ${y + 23})`} /> : null}
              </g>
            );
          })}
        </g>
      )}

      {kind === 'closing' && (
        <g>
          <path d="M 46 16 L 102 16 L 102 108 L 74 94 L 46 108 Z" fill="#EFE6CF" stroke="#B8A882" strokeWidth="1.6" />
          <path d="M 74 86 C 64 70, 62 50, 74 32 C 86 50, 84 70, 74 86 Z" fill="#7E9166" />
          <rect x="120" y="26" width="82" height="8" rx="2" fill="#223A2C" />
          <rect x="120" y="42" width="70" height="6" rx="2" fill="#7E9166" />
          <rect x="120" y="64" width="84" height="18" rx="4" fill="#223A2C" />
          <rect x="120" y="88" width="84" height="18" rx="4" fill="#BE5A3A" />
        </g>
      )}
    </svg>
  );
}
