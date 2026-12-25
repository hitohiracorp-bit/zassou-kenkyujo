/* くさぐすり研究所 — 人物の絵（SVG 120×140）
   ex: n=ふつう smile=にっこり force=作り笑い（演技） wow=ほんとにうれしい sad=しょんぼり cry=泣く shock=びっくり */
(function () {
  const SK = { tan: '#E0A06C', fair: '#F7D3B4', pale: '#F3D9C4', old: '#EBC3A2' };

  function eyes(ex, o) {
    const L = 48, R = 72, Y = o.eyeY || 66, ink = '#2B211C';
    if (ex === 'smile') return `<path d="M${L - 5} ${Y + 1} Q${L} ${Y - 5} ${L + 5} ${Y + 1}" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${R - 5} ${Y + 1} Q${R} ${Y - 5} ${R + 5} ${Y + 1}" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    if (ex === 'cry') return `<path d="M${L - 5} ${Y - 1} Q${L} ${Y + 4} ${L + 5} ${Y - 1}" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${R - 5} ${Y - 1} Q${R} ${Y + 4} ${R + 5} ${Y - 1}" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${L - 2} ${Y + 4} Q${L - 4} ${Y + 14} ${L - 1} ${Y + 22}" stroke="#7CC4F0" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${R + 2} ${Y + 4} Q${R + 4} ${Y + 14} ${R + 1} ${Y + 22}" stroke="#7CC4F0" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    if (ex === 'shibu') return `<path d="M${L - 6} ${Y - 3} L${L + 5} ${Y + 1} L${L - 6} ${Y + 4}" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${R + 6} ${Y - 3} L${R - 5} ${Y + 1} L${R + 6} ${Y + 4}" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    if (ex === 'shock') return `<circle cx="${L}" cy="${Y}" r="5.5" fill="#fff" stroke="${ink}" stroke-width="1.6"/><circle cx="${L}" cy="${Y}" r="1.6" fill="${ink}"/><circle cx="${R}" cy="${Y}" r="5.5" fill="#fff" stroke="${ink}" stroke-width="1.6"/><circle cx="${R}" cy="${Y}" r="1.6" fill="${ink}"/>`;
    if (ex === 'force') return `<ellipse cx="${L}" cy="${Y}" rx="3.4" ry="4.2" fill="${ink}"/><path d="M${R - 6} ${Y} L${R + 6} ${Y - 1}" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/><path d="M${R - 5} ${Y - 7} l3 2 l3 -2 l3 2" stroke="${ink}" stroke-width="1.2" fill="none"/>`;
    if (ex === 'wow') return `<ellipse cx="${L}" cy="${Y}" rx="4.4" ry="5.4" fill="${ink}"/><circle cx="${L + 1.5}" cy="${Y - 2}" r="1.7" fill="#fff"/><ellipse cx="${R}" cy="${Y}" rx="4.4" ry="5.4" fill="${ink}"/><circle cx="${R + 1.5}" cy="${Y - 2}" r="1.7" fill="#fff"/>`;
    return `<ellipse cx="${L}" cy="${Y}" rx="3.4" ry="4.4" fill="${ink}"/><circle cx="${L + 1}" cy="${Y - 1.5}" r="1.1" fill="#fff"/><ellipse cx="${R}" cy="${Y}" rx="3.4" ry="4.4" fill="${ink}"/><circle cx="${R + 1}" cy="${Y - 1.5}" r="1.1" fill="#fff"/>`;
  }
  function brows(ex, o) {
    const Y = (o.eyeY || 66) - 10, c = o.brow || '#3A2A20', w = o.browW || 2.6;
    let l = `M41 ${Y} Q48 ${Y - 3} 54 ${Y}`, r = `M66 ${Y} Q72 ${Y - 3} 79 ${Y}`;
    if (ex === 'sad' || ex === 'cry') { l = `M41 ${Y + 1} L54 ${Y - 3}`; r = `M66 ${Y - 3} L79 ${Y + 1}`; }
    if (ex === 'shock' || ex === 'wow') { l = `M41 ${Y - 3} Q48 ${Y - 7} 54 ${Y - 3}`; r = `M66 ${Y - 3} Q72 ${Y - 7} 79 ${Y - 3}`; }
    if (ex === 'angry') { l = `M40 ${Y - 4} L55 ${Y + 2}`; r = `M65 ${Y + 2} L80 ${Y - 4}`; }
    if (ex === 'force') { l = `M41 ${Y - 2} Q48 ${Y - 5} 54 ${Y - 2}`; r = `M66 ${Y + 2} L79 ${Y - 4}`; }
    return `<path d="${l}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${r}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  }
  function mouth(ex, o) {
    const Y = o.mouthY || 84, ink = '#5A2A22';
    if (ex === 'smile') return `<path d="M51 ${Y - 1} Q60 ${Y + 8} 69 ${Y - 1} Z" fill="#B5473A" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>`;
    if (ex === 'wow') return `<path d="M50 ${Y - 2} Q60 ${Y + 11} 70 ${Y - 2} Z" fill="#B5473A" stroke="${ink}" stroke-width="1.6"/><path d="M54 ${Y + 3} Q60 ${Y + 7} 66 ${Y + 3}" fill="#F08A8A"/>`;
    if (ex === 'force') return `<rect x="48" y="${Y - 4}" width="24" height="9" rx="2" fill="#fff" stroke="${ink}" stroke-width="1.6"/><path d="M54 ${Y - 4} v9 M60 ${Y - 4} v9 M66 ${Y - 4} v9" stroke="#C9B8B0" stroke-width="1"/>`;
    if (ex === 'sad') return `<path d="M52 ${Y + 3} Q60 ${Y - 4} 68 ${Y + 3}" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    if (ex === 'cry') return `<path d="M50 ${Y + 2} q2.5 -4 5 0 t5 0 t5 0 t5 0" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    if (ex === 'shock') return `<ellipse cx="60" cy="${Y + 1}" rx="4.5" ry="6" fill="#7A2E28" stroke="${ink}" stroke-width="1.4"/>`;
    if (ex === 'angry') return `<path d="M49 ${Y - 3} Q60 ${Y - 7} 71 ${Y - 3} Q68 ${Y + 10} 60 ${Y + 10} Q52 ${Y + 10} 49 ${Y - 3}Z" fill="#7A2E28" stroke="${ink}" stroke-width="1.6"/>`;
    if (ex === 'shibu') return `<path d="M48 ${Y} q3 -4 6 0 t6 0 t6 0 t6 0" stroke="${ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M44 ${Y - 4} l-6 -3 M76 ${Y - 4} l6 -3" stroke="${ink}" stroke-width="1.6"/>`;
    return `<path d="M54 ${Y} Q60 ${Y + 4} 66 ${Y}" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }
  function sweat(ex) {
    if (ex === 'angry') return `<path d="M84 34 l8 -2 l-2 8 M92 30 l6 6" stroke="#D2412F" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (ex === 'shibu') return `<path d="M30 52 l8 4 M28 62 l8 1 M90 52 l-8 4 M92 62 l-8 1" stroke="#7A6A9A" stroke-width="2" stroke-linecap="round"/>`;
    if (ex !== 'force' && ex !== 'shock') return '';
    return `<path d="M88 50 q5 8 0 12 q-5 -4 0 -12Z" fill="#9ED6F5" stroke="#5AA6D6" stroke-width="1"/>` +
      (ex === 'force' ? `<path d="M30 58 q4 6 0 9 q-4 -3 0 -9Z" fill="#9ED6F5" stroke="#5AA6D6" stroke-width="1"/>` : '');
  }

  function human(o, ex) {
    ex = ex || 'n';
    const sk = o.skin;
    const glasses = o.glasses ? `<g fill="${o.glassFill || 'rgba(255,255,255,.18)'}" stroke="${o.glasses}" stroke-width="2"><circle cx="48" cy="${(o.eyeY || 66)}" r="9"/><circle cx="72" cy="${(o.eyeY || 66)}" r="9"/></g><path d="M57 ${(o.eyeY || 66)} h6" stroke="${o.glasses}" stroke-width="2"/>` : '';
    const cheek = o.cheek === false ? '' : `<ellipse cx="40" cy="78" rx="6" ry="3.4" fill="#F09A8C" opacity="${ex === 'force' ? .9 : .5}"/><ellipse cx="80" cy="78" rx="6" ry="3.4" fill="#F09A8C" opacity="${ex === 'force' ? .9 : .5}"/>`;
    return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${o.back || ''}
      ${o.body || ''}
      <rect x="52" y="92" width="16" height="14" fill="${sk}"/>
      <ellipse cx="29" cy="68" rx="6" ry="8" fill="${sk}"/><ellipse cx="91" cy="68" rx="6" ry="8" fill="${sk}"/>
      <ellipse cx="60" cy="64" rx="31" ry="34" fill="${sk}"/>
      ${o.under || ''}
      ${cheek}
      ${eyes(ex, o)}${brows(ex, o)}
      <path d="M58 ${(o.eyeY || 66) + 8} q2 4 4 0" stroke="${o.nose || '#B9785A'}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      ${mouth(ex, o)}
      ${glasses}
      ${o.front || ''}
      ${sweat(ex)}
    </svg>`;
  }

  /* ---------- 2年3組の3人 ---------- */
  const KIDS = {
    souma: { // 野生児。麦わら帽子・日焼け・鼻にばんそうこう・ランニング
      skin: SK.tan, brow: '#2A1D15', browW: 3.2,
      body: `<path d="M22 140 Q24 104 60 100 Q96 104 98 140Z" fill="#F7F4EC" stroke="#CFC7B6" stroke-width="1.5"/><path d="M40 104 Q42 126 46 140 M80 104 Q78 126 74 140" stroke="${SK.tan}" stroke-width="10"/><path d="M44 102 Q60 116 76 102" fill="none" stroke="#CFC7B6" stroke-width="1.5"/>`,
      under: `<path d="M34 50 Q36 36 60 34 Q84 36 86 50 Q74 44 60 44 Q46 44 34 50Z" fill="#2A1D15"/>`,
      front: `<ellipse cx="60" cy="38" rx="52" ry="11" fill="#E9C25B" stroke="#B88A2A" stroke-width="1.6"/><path d="M28 36 Q30 12 60 10 Q90 12 92 36 Q60 44 28 36Z" fill="#F0CE68" stroke="#B88A2A" stroke-width="1.6"/><path d="M29 33 Q60 41 91 33 L91 28 Q60 36 29 28Z" fill="#D2412F"/><path d="M40 22 l6 4 M52 16 l4 6 M70 16 l-3 6 M82 22 l-6 4" stroke="#C9A040" stroke-width="1.2"/><rect x="53" y="73" width="14" height="6" rx="2" fill="#F2D4A8" stroke="#C49A6C" stroke-width="1" transform="rotate(-12 60 76)"/><path d="M57 74 v4 M60 73.5 v4 M63 73 v4" stroke="#C49A6C" stroke-width=".8" transform="rotate(-12 60 76)"/>`
    },
    hina: { // 図鑑係。おかっぱ・丸めがね・水色のえり
      skin: SK.fair, glasses: '#7A4A2A', brow: '#1E1A1A',
      back: `<path d="M24 66 Q22 24 60 22 Q98 24 96 66 L96 96 Q78 100 60 98 Q42 100 24 96Z" fill="#1E1A1A"/>`,
      body: `<path d="M22 140 Q24 104 60 100 Q96 104 98 140Z" fill="#8FC9E8" stroke="#5E9DBF" stroke-width="1.5"/><path d="M44 102 L60 116 L76 102 L68 100 L60 108 L52 100Z" fill="#fff" stroke="#5E9DBF" stroke-width="1.2"/>`,
      front: `<path d="M28 60 Q28 28 60 28 Q92 28 92 60 L86 54 L80 58 L72 52 L64 57 L56 52 L48 57 L40 52 L34 58Z" fill="#1E1A1A"/><path d="M29 60 v30 M91 60 v30" stroke="#1E1A1A" stroke-width="8"/>`
    },
    momo: { // おまじない係。黄色い通学帽・ふたつむすび・ピンク
      skin: SK.pale, brow: '#5A3826',
      back: `<circle cx="22" cy="80" r="10" fill="#5A3826"/><circle cx="98" cy="80" r="10" fill="#5A3826"/><circle cx="28" cy="72" r="4" fill="#E0436A"/><circle cx="92" cy="72" r="4" fill="#E0436A"/>`,
      body: `<path d="M22 140 Q24 104 60 100 Q96 104 98 140Z" fill="#F4A6BE" stroke="#D5728F" stroke-width="1.5"/><circle cx="60" cy="122" r="5" fill="#fff" opacity=".8"/>`,
      under: `<path d="M30 58 Q30 32 60 31 Q90 32 90 58 Q80 48 70 50 Q62 44 56 50 Q44 46 30 58Z" fill="#5A3826"/>`,
      front: `<path d="M26 44 Q28 12 60 12 Q92 12 94 44 Q60 36 26 44Z" fill="#F5D24A" stroke="#C9A227" stroke-width="1.6"/><path d="M22 46 Q60 34 98 46 Q100 51 96 52 Q60 42 24 52 Q20 51 22 46Z" fill="#F0C531" stroke="#C9A227" stroke-width="1.4"/><circle cx="60" cy="13" r="3" fill="#C9A227"/>`
    }
  };

  /* ---------- 町の人たち ---------- */
  const PEOPLE = {
    jii: { skin: SK.old, brow: '#E8E4DA', browW: 4, cheek: false,
      back: `<path d="M27 70 Q24 52 32 44 M93 70 Q96 52 88 44" stroke="#E8E4DA" stroke-width="9" fill="none" stroke-linecap="round"/>`,
      body: `<path d="M20 140 Q22 104 60 100 Q98 104 100 140Z" fill="#8A7F6A" stroke="#5F5747" stroke-width="1.5"/><path d="M48 100 L60 124 L72 100" fill="#E9E2D2"/>`,
      under: `<path d="M38 50 q4 -2 8 0 M74 50 q4 -2 8 0 M40 92 q20 6 40 0" stroke="#C9977A" stroke-width="1.3" fill="none"/>`,
      front: `<path d="M50 90 Q60 96 70 90" stroke="#E8E4DA" stroke-width="3" fill="none"/><ellipse cx="60" cy="34" rx="18" ry="5" fill="#F7DDC4" opacity=".7"/>` },
    sensei: { skin: SK.fair, glasses: '#333', brow: '#2A2422',
      body: `<path d="M20 140 Q22 104 60 100 Q98 104 100 140Z" fill="#2F5FA8" stroke="#1F427A" stroke-width="1.5"/><path d="M60 100 v40" stroke="#fff" stroke-width="2"/><path d="M50 100 L60 112 L70 100" fill="#fff"/>`,
      under: `<path d="M41 76 q7 3 14 0 M65 76 q7 3 14 0" stroke="#A88A9C" stroke-width="2.2" fill="none" opacity=".8"/>`,
      front: `<path d="M28 58 Q26 26 60 26 Q94 26 92 58 Q86 42 72 40 Q66 46 56 40 Q38 40 28 58Z" fill="#2A2422"/><path d="M58 26 q4 -8 10 -6" stroke="#2A2422" stroke-width="3" fill="none"/>` },
    ane: { skin: SK.fair, brow: '#3A2418',
      back: `<path d="M86 40 Q112 40 104 96 Q98 80 90 60Z" fill="#3A2418"/>`,
      body: `<path d="M20 140 Q22 104 60 100 Q98 104 100 140Z" fill="#1F2E52" stroke="#121C35" stroke-width="1.5"/><path d="M34 104 L60 122 L86 104 L80 100 L60 112 L40 100Z" fill="#fff"/><path d="M54 116 l6 8 l6 -8Z" fill="#D9363E"/>`,
      front: `<path d="M28 60 Q26 26 60 26 Q94 26 92 60 Q80 40 60 42 Q44 44 28 60Z" fill="#3A2418"/><circle cx="88" cy="36" r="4" fill="#D9363E"/><circle cx="52" cy="46" r="2.2" fill="#E9766A"/><circle cx="66" cy="43" r="2" fill="#E9766A"/><circle cx="58" cy="50" r="1.6" fill="#E9766A"/>` },
    tou: { skin: SK.fair, glasses: '#4A4A4A', brow: '#2A2422',
      body: `<path d="M20 140 Q22 104 60 100 Q98 104 100 140Z" fill="#4C5566" stroke="#333A47" stroke-width="1.5"/><path d="M46 100 L60 116 L74 100" fill="#fff"/><path d="M57 108 L60 140 L63 108 L60 104Z" fill="#C8463C"/>`,
      front: `<path d="M30 62 Q28 50 34 44 M90 62 Q92 50 86 44" stroke="#2A2422" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M40 36 Q60 26 80 36 M42 32 Q60 24 78 32 M46 29 Q60 23 74 29" stroke="#2A2422" stroke-width="1.6" fill="none"/><ellipse cx="66" cy="38" rx="9" ry="3" fill="#fff" opacity=".45"/>` },
    baa: { skin: SK.old, glasses: '#B48A3A', brow: '#DAD6CE', cheek: true,
      back: `<circle cx="60" cy="22" r="13" fill="#DAD6CE" stroke="#B9B3A8" stroke-width="1.5"/>`,
      body: `<path d="M20 140 Q22 104 60 100 Q98 104 100 140Z" fill="#7E5A9A" stroke="#5B3F72" stroke-width="1.5"/><path d="M36 112 Q60 106 84 112 L82 140 L38 140Z" fill="#F4E9D2" stroke="#CDBE9E" stroke-width="1.4"/>`,
      under: `<path d="M38 88 q4 4 8 4 M74 92 q4 0 8 -4 M44 50 q4 -2 8 0" stroke="#C9977A" stroke-width="1.3" fill="none"/>`,
      front: `<path d="M28 60 Q26 28 60 28 Q94 28 92 60 Q88 42 60 40 Q32 42 28 60Z" fill="#DAD6CE" stroke="#B9B3A8" stroke-width="1.2"/>` },
    kaa: { skin: SK.fair, brow: '#4A2E22',
      back: `<path d="M24 74 Q16 34 60 22 Q104 34 96 74 Q100 90 88 96 L32 96 Q20 90 24 74Z" fill="#6A3A28"/>`,
      body: `<path d="M20 140 Q22 104 60 100 Q98 104 100 140Z" fill="#E7D7B8" stroke="#BFAA82" stroke-width="1.5"/><path d="M38 108 Q60 116 82 108 L80 140 L40 140Z" fill="#E36F5A"/>`,
      under: `<path d="M41 76 q7 3 14 0 M65 76 q7 3 14 0" stroke="#B49AA6" stroke-width="2" fill="none" opacity=".7"/>`,
      front: `<path d="M28 60 Q26 26 60 26 Q94 26 92 60 Q90 40 74 38 Q66 48 50 40 Q34 42 28 60Z" fill="#6A3A28"/><path d="M78 30 q8 -6 14 2" stroke="#6A3A28" stroke-width="5" fill="none"/>` }
  };

  // よその家の おばあちゃん（手ぬぐい・かっぽうぎ）
  PEOPLE.yoso = { skin: SK.old, brow: '#9A948A', cheek: true,
    body: `<path d="M20 140 Q22 104 60 100 Q98 104 100 140Z" fill="#F4F1E8" stroke="#C9C2AE" stroke-width="1.5"/><path d="M40 104 L46 140 M80 104 L74 140" stroke="#C9C2AE" stroke-width="1.5"/><circle cx="60" cy="118" r="3" fill="#C9C2AE"/>`,
    under: `<path d="M38 86 q4 4 8 4 M74 90 q4 0 8 -4" stroke="#C9977A" stroke-width="1.3" fill="none"/>`,
    front: `<path d="M26 58 Q24 24 60 24 Q96 24 94 58 Q86 40 60 38 Q34 40 26 58Z" fill="#3E6FB0"/><path d="M30 44 Q60 32 90 44" stroke="#fff" stroke-width="2" stroke-dasharray="3 4" fill="none"/><path d="M92 50 l12 6 l-4 -12Z" fill="#3E6FB0"/>` };

  /* ポチ（柴犬） */
  function dog(ex) {
    ex = ex || 'n';
    const ink = '#2B211C';
    let e = `<ellipse cx="46" cy="66" rx="4.6" ry="5.4" fill="${ink}"/><circle cx="47.6" cy="64" r="1.6" fill="#fff"/><ellipse cx="74" cy="66" rx="4.6" ry="5.4" fill="${ink}"/><circle cx="75.6" cy="64" r="1.6" fill="#fff"/>`;
    if (ex === 'smile' || ex === 'wow') e = `<path d="M40 67 Q46 59 52 67 M68 67 Q74 59 80 67" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (ex === 'sad') e = `<ellipse cx="46" cy="68" rx="4" ry="4.4" fill="${ink}"/><ellipse cx="74" cy="68" rx="4" ry="4.4" fill="${ink}"/><path d="M38 58 L52 62 M82 58 L68 62" stroke="${ink}" stroke-width="2.4"/>`;
    if (ex === 'force' || ex === 'shock') e = `<circle cx="46" cy="66" r="6" fill="#fff" stroke="${ink}" stroke-width="1.6"/><circle cx="46" cy="66" r="1.8" fill="${ink}"/><path d="M68 66 l12 -2" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
    const tongue = (ex === 'smile' || ex === 'wow') ? `<path d="M55 92 Q60 106 65 92Z" fill="#E8667A" stroke="#B9465A" stroke-width="1.2"/>` : '';
    const sw = (ex === 'force' || ex === 'shock') ? `<path d="M92 50 q5 8 0 12 q-5 -4 0 -12Z" fill="#9ED6F5" stroke="#5AA6D6"/><path d="M24 40 l6 4 M20 50 l7 1" stroke="#5A8A3C" stroke-width="2"/>` : '';
    return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M26 140 Q26 104 60 100 Q94 104 94 140Z" fill="#D98A3E"/><path d="M44 104 Q60 130 76 104Z" fill="#FBF3E6"/>
      <rect x="44" y="98" width="32" height="7" rx="3" fill="#D2412F"/><circle cx="60" cy="108" r="4" fill="#F2C94C"/>
      <path d="M26 54 L30 18 L50 38Z" fill="#D98A3E" stroke="#A9632A" stroke-width="1.5"/><path d="M94 54 L90 18 L70 38Z" fill="#D98A3E" stroke="#A9632A" stroke-width="1.5"/>
      <path d="M32 44 L33 26 L44 38Z M88 44 L87 26 L76 38Z" fill="#F3C9A0"/>
      <ellipse cx="60" cy="68" rx="36" ry="32" fill="#D98A3E"/>
      <path d="M34 72 Q36 96 60 98 Q84 96 86 72 Q74 80 60 78 Q46 80 34 72Z" fill="#FBF3E6"/>
      <ellipse cx="44" cy="56" rx="5" ry="2.4" fill="#FBF3E6"/><ellipse cx="76" cy="56" rx="5" ry="2.4" fill="#FBF3E6"/>
      ${e}
      <ellipse cx="60" cy="80" rx="6" ry="4.4" fill="${ink}"/>
      <path d="M60 84 v4 M52 90 Q56 94 60 88 Q64 94 68 90" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${tongue}${sw}
    </svg>`;
  }

  function portrait(id, ex) {
    if (id === 'pochi') return dog(ex);
    const o = KIDS[id] || PEOPLE[id];
    if (!o) return '';
    let svg = human(o, ex);
    if (id === 'souma_hurt') return portrait('souma', ex);
    return svg;
  }

  /* くすりのビン */
  function bottle(col, kind) {
    col = col || '#CFE6F2';
    return `<svg viewBox="0 0 60 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="22" y="4" width="16" height="10" rx="2" fill="#C9A06A" stroke="#8C6A3E" stroke-width="1.5"/>
      <path d="M24 14 h12 v8 Q50 28 50 44 V70 Q50 76 44 76 H16 Q10 76 10 70 V44 Q10 28 24 22Z" fill="rgba(255,255,255,.55)" stroke="#5B6B73" stroke-width="2"/>
      <path d="M12 46 Q30 40 48 46 V70 Q48 74 44 74 H16 Q12 74 12 70Z" fill="${col}" opacity=".92"/>
      <circle cx="20" cy="56" r="2" fill="#fff" opacity=".6"/><circle cx="36" cy="64" r="1.5" fill="#fff" opacity=".5"/>
      <rect x="16" y="48" width="28" height="14" rx="2" fill="#FFFDF5" stroke="#9A8B74" stroke-width="1" opacity=".95"/>
      <path d="M20 53 h20 M20 57 h14" stroke="#9A8B74" stroke-width="1.2"/>
      <path d="M16 30 Q14 40 15 60" stroke="#fff" stroke-width="2.4" opacity=".6" fill="none" stroke-linecap="round"/>
    </svg>`;
  }

  window.ART = { portrait, bottle, KIDS, PEOPLE };
})();
