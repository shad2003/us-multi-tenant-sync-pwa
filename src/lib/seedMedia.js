function encodeSvg(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

export const SEED_PHOTOS = {
  sunset: encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F6F1EA"/>
          <stop offset="52%" stop-color="#EAD8C5"/>
          <stop offset="85%" stop-color="#DFC1A9"/>
          <stop offset="100%" stop-color="#FBF8F3"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#sky)"/>
      <circle cx="400" cy="312" r="108" fill="#FBF8F3" opacity="0.5"/>
      <circle cx="400" cy="312" r="68" fill="#C97D61" opacity="0.82"/>
      <path d="M0 392 Q190 336 375 388 T800 374 V600 H0 Z" fill="#A6826C" opacity="0.48"/>
      <path d="M0 432 Q220 380 440 428 T800 416 V600 H0 Z" fill="#5A4B43" opacity="0.82"/>
      <path d="M388 308 c-4-12-22-12-22 2 0 11 22 23 22 23 s22-12 22-23 c0-14-18-14-22-2z" fill="#FBF8F3" opacity="0.8" transform="translate(12,-14) scale(0.92)"/>
      <ellipse cx="215" cy="152" rx="68" ry="15" fill="#FFFFFF" opacity="0.42"/>
      <ellipse cx="585" cy="188" rx="88" ry="17" fill="#FFFFFF" opacity="0.38"/>
    </svg>
  `),
  coffeeDate: encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#F3ECE3"/>
      <ellipse cx="400" cy="482" rx="340" ry="88" fill="#E3D6C6" opacity="0.65"/>
      <!-- Left Cup -->
      <rect x="215" y="295" width="142" height="128" rx="28" fill="#FFFFFF"/>
      <path d="M357 325 h20 a24 24 0 0 1 0 48 h-20" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round"/>
      <ellipse cx="286" cy="296" rx="71" ry="17" fill="#B68B6F"/>
      <ellipse cx="286" cy="296" rx="57" ry="11" fill="#6F4C3B"/>
      <path d="M286 293 c-4-6-13-6-13 1 0 5 13 10 13 10 s13-5 13-10 c0-7-9-7-13-1z" fill="#FBF8F3"/>
      <ellipse cx="286" cy="432" rx="95" ry="19" fill="#EAE0D5"/>
      <!-- Right Cup -->
      <rect x="442" y="305" width="142" height="128" rx="28" fill="#FFFEFC"/>
      <path d="M442 335 h-20 a24 24 0 0 0 0 48 h20" fill="none" stroke="#FFFEFC" stroke-width="18" stroke-linecap="round"/>
      <ellipse cx="513" cy="306" rx="71" ry="17" fill="#B68B6F"/>
      <ellipse cx="513" cy="306" rx="57" ry="11" fill="#6F4C3B"/>
      <path d="M513 303 c-4-6-13-6-13 1 0 5 13 10 13 10 s13-5 13-10 c0-7-9-7-13-1z" fill="#FBF8F3"/>
      <ellipse cx="513" cy="442" rx="95" ry="19" fill="#EAE0D5"/>
      <!-- Steam & muted terracotta heart -->
      <path d="M270 250 q-14-24 0-48 q14-24 0-46" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.72"/>
      <path d="M302 246 q-12-22 0-44 q12-20 0-42" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.58"/>
      <path d="M498 256 q-14-24 0-48 q14-24 0-46" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="0.72"/>
      <path d="M530 252 q-12-22 0-44 q12-20 0-42" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.58"/>
      <path d="M400 172 c-10-20-38-18-38 5 0 21 38 40 38 40 s38-19 38-40 c0-23-28-25-38-5z" fill="#B85D43" opacity="0.9"/>
    </svg>
  `),
  moonlight: encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#27221F"/>
          <stop offset="58%" stop-color="#433B36"/>
          <stop offset="100%" stop-color="#806E62"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#night)"/>
      <circle cx="565" cy="175" r="90" fill="#F6F1EA" opacity="0.12"/>
      <circle cx="565" cy="175" r="56" fill="#F6F1EA"/>
      <circle cx="586" cy="158" r="49" fill="#37302C"/>
      <g fill="#FBF8F3" opacity="0.82">
        <circle cx="140" cy="120" r="3"/><circle cx="235" cy="85" r="2"/>
        <circle cx="320" cy="165" r="2.8"/><circle cx="415" cy="95" r="2.2"/>
        <circle cx="195" cy="240" r="2.4"/><circle cx="470" cy="260" r="2"/>
        <circle cx="685" cy="110" r="2.6"/><circle cx="715" cy="245" r="2.2"/>
        <circle cx="95" cy="310" r="1.8"/>
      </g>
      <path d="M0 445 Q190 385 405 445 T800 415 V600 H0 Z" fill="#2A2421" opacity="0.72"/>
      <path d="M0 495 Q240 445 480 495 T800 470 V600 H0 Z" fill="#1F1B18"/>
      <path d="M398 335 c-7-14-26-13-26 3 0 15 26 28 26 28 s26-13 26-28 c0-16-19-17-26-3z" fill="#C97D61" opacity="0.9"/>
    </svg>
  `),
  videoCall: encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#F6F1EA"/>
      <rect x="260" y="68" width="280" height="464" rx="44" fill="#FFFFFF" stroke="#DED3C4" stroke-width="4"/>
      <rect x="280" y="102" width="240" height="396" rx="26" fill="#FBF8F3"/>
      <rect x="358" y="80" width="84" height="9" rx="4.5" fill="#E3D9CD"/>
      <circle cx="348" cy="282" r="54" fill="#F6F1EA" stroke="#EDE6DC" stroke-width="2"/>
      <text x="348" y="298" text-anchor="middle" font-size="42">😊</text>
      <circle cx="452" cy="340" r="54" fill="#F6F1EA" stroke="#EDE6DC" stroke-width="2"/>
      <text x="452" y="356" text-anchor="middle" font-size="42">🥺</text>
      <path d="M388 264 c-6-11-21-10-21 3 0 12 21 22 21 22 s21-10 21-22 c0-13-15-14-21-3z" fill="#B85D43"/>
      <rect x="315" y="428" width="170" height="38" rx="19" fill="#FFFFFF" stroke="#EDE6DC" stroke-width="2"/>
      <text x="400" y="453" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="16" fill="#6E655E">02:14:36 call</text>
    </svg>
  `),
}
