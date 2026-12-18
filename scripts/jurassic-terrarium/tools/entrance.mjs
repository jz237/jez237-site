// Drawn at build time so the opening artwork never competes with the model downloads.
const rays = Array.from({ length: 27 }, (_, i) => {
  const a = i * 6 - 78;
  return `<path transform="rotate(${a} 128 86)" d="M128 11v${i % 3 ? 3 : 7}"/>`;
}).join('');
const crest = `<svg class="jt-dawn" viewBox="0 0 256 157" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="jt-gold" x2="0" y2="1">
      <stop stop-color="#fff0b5"/><stop offset="1" stop-color="#cd8743"/>
    </linearGradient>
    <clipPath id="jt-rise"><circle cx="128" cy="86" r="61"/></clipPath>
    <path id="jt-flight" d="M0 0Q6-1 12 1L18-1 16 1 22 0 15 3Q12 5 10 3L5 1Z"/>
    <g id="jt-frond" fill="currentColor">
      <path d="M0 0Q4-17 11-37Q4-30 0-18L-4 0"/>
      <path d="M11-36Q-5-51-17-28Q-13-32-9-33L-11-30Q-6-35-2-35L-4-32Q1-36 11-34M10-36Q3-52-12-49L-6-48 -7-46Q-4-47 0-44L-3-44Q5-41 10-34M10-36Q15-55 29-50L22-48 26-48Q20-46 18-44L21-44Q15-41 11-34M10-36Q32-49 38-29L33-33 34-30Q31-34 25-37L27-34Q22-38 10-34M11-37Q25-37 23-19L21-26 20-23Q20-29 15-32L16-28Z"/>
    </g>
  </defs>
  <g fill="none" stroke="#e5bc74" stroke-width=".8" opacity=".77">
    <path d="M47 86A81 81 0 0 1 209 86" opacity=".65"/>${rays}
  </g>
  <g clip-path="url(#jt-rise)">
    <path d="M65 20H191V130H65Z" fill="url(#jt-gold)"/>
    <path d="M61 90 86 75 96 80 119 67 139 84 156 73 175 83 202 66V125H60" fill="#af814f"/>
    <path d="M63 86 87 95 111 80 130 89 167 73 181 78 201 89V134H60" fill="#5e6950"/>
    <g fill="#fff8cb" opacity=".69"><path d="M61 70H100L77 68ZM140 63H194L163 61ZM110 50H143L122 49Z"/></g>
    <g fill="#45503c"><use href="#jt-flight" transform="translate(90 51) rotate(-11)"/><use href="#jt-flight" transform="translate(108 58) scale(.7)"/></g>
  </g>
  <use href="#jt-frond" color="#788765" transform="translate(61 121) scale(.86)"/>
  <use href="#jt-frond" color="#718262" transform="translate(194 120) scale(-.95 .95)"/>
  <path fill="#405e4b" d="M19 119Q47 107 77 108L103 105Q131 110 151 106Q192 97 237 119"/>
  <g fill="#132c25">
    <path d="M112 96Q110 103 115 116H108Q108 110 102 103L103 94M138 89Q133 95 133 102L130 115H123L125 101 122 89"/>
    <path d="M37 110C69 101 72 88 101 81C110 79 119 76 126 76C139 74 139 50 152 39Q157 35 163 36Q168 38 169 42Q169 44 167 45L160 45Q158 45 156 44C147 54 151 78 146 88C145 91 143 92 143 96L144 111Q149 115 146 117H137L135 101 133 95Q119 103 108 98L104 104Q100 107 101 113Q105 116 103 117H94L95 104 97 93C76 94 65 110 37 110Z"/>
    <circle fill="#f4cd8d" cx="161.5" cy="39.7" r=".94"/>
    <use href="#jt-frond" color="#132c25" transform="translate(181 119) scale(-.64 .64)"/>
    <path d="M14 119Q45 114 77 116Q112 113 143 115Q202 111 242 119L199 127H59Z"/>
  </g>
  <path d="M30 119H226M57 124H95M110 124H201M117 129H156M86 129H107M117 135H138M105 135H110M163 129H171" fill="none" stroke="#ecc482" stroke-linecap="round" stroke-width="1.3"/>
</svg>`;

export const entrance = `${crest}
  <div class="veil-title">Jurassic Terrarium</div>
  <div class="jt-trail" aria-hidden="true"><div></div></div>
  <div class="veil-sub" role="status">Shaping the valley…</div>`;

export const entranceStyle = `<style>
  #veil {background:radial-gradient(ellipse at 50% 44%,#20392e,#101f1c 49%,#0a1413 90%)}
  .veil-inner{width:100%;padding:14px;color:#ffefd2}
  #veil .veil-inner a{display:inline-block;min-height:44px;padding:14px 4px;margin-top:10px;font-size:14px;text-underline-offset:4px;color:#ffda93}
  #veil{overflow:auto}
  .jt-dawn{display:block;width:min(55vw,35vh,242px);height:auto;margin:0 auto clamp(4px,1.2vh,12px)}
  .veil-title{color:inherit;font-size:clamp(20px,min(8vw,9vh),46px);letter-spacing:.034em;line-height:1.1}
  .jt-trail{width:min(50vw,196px);height:2px;margin:clamp(14px,3.6vh,32px) auto 15px;background:#f5d69238;border-radius:2px}
  .jt-trail div{height:100%;width:100%;border-radius:inherit;transform-origin:left;transform:scaleX(var(--jt-step,.1));background:#ebc78a;transition:transform .35s ease}
  .veil-sub{animation:none;letter-spacing:.14em;font-size:clamp(10px,2.8vw,12px);line-height:1.6;font-weight:500;color:#d5ddc9}
  #fatal{background:#132622;color:#fff2dc;border:1px solid #ffdf9161;box-shadow:0 16px 64px #0008;width:min(420px,calc(100vw - 32px));max-height:90vh;overflow:auto;pointer-events:auto}
  #fatal h2{margin:0 0 8px;font:normal 25px/1.2 var(--serif);color:#ffdaa0}
  #fatal a,#fatal button{display:inline-flex;align-items:center;min-height:44px;margin:14px 10px 0 0;padding:8px 14px;border-radius:10px;border:1px solid #ffd98a;color:#ffd98a;background:none;font:inherit;text-decoration:none;cursor:pointer}
  #fatal a:first-of-type{background:#ffda93;color:#16271c}
  #fatal :is(a,button):focus-visible{outline:2px solid white;outline-offset:3px}
  @media(prefers-reduced-motion:reduce){.jt-trail div,#veil{transition:none}}
</style>`;
