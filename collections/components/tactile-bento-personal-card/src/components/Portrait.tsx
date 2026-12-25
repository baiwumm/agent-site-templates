import { useId } from "react";
import { content } from "../content";

export default function Portrait() {
  const id = useId().replace(/:/g, "");
  const titleId = `${id}-portrait-title`;
  const descriptionId = `${id}-portrait-description`;
  const frameId = `${id}-portrait-frame`;
  const paperPatternId = `${id}-paper-pattern`;

  return (
    <svg
      className="block h-full w-full"
      viewBox="0 0 210 240"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-labelledby={`${titleId} ${descriptionId}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title id={titleId}>{content.hero.portraitTitle}</title>
      <desc id={descriptionId}>{content.hero.portraitDescription}</desc>
      <defs>
        <clipPath id={frameId}>
          <rect width="210" height="240" rx="20" />
        </clipPath>
        <pattern
          id={paperPatternId}
          width="11"
          height="11"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1.5" cy="1.5" r="0.65" fill="#75543f" opacity="0.11" />
        </pattern>
      </defs>

      <g clipPath={`url(#${frameId})`}>
        <rect width="210" height="240" fill="#efe2cc" />
        <rect width="210" height="240" fill={`url(#${paperPatternId})`} />

        {/* Quiet editorial backdrop. */}
        <path
          d="M38 163V91c0-45 29-75 69-75s71 30 71 75v72Z"
          fill="#f8f0e2"
        />
        <path d="M-13 38h42v150h-42Z" fill="#2852a3" />
        <path d="M-13 38h42v10h-42Z" fill="#1d3e80" />
        <circle cx="147" cy="55" r="42" fill="#ed7547" />
        <path d="M175 0h35v77l-18-12-17 12Z" fill="#dfc9a7" />
        <path
          d="M15 24h42M15 30h27"
          fill="none"
          stroke="#302a25"
          strokeWidth="1.4"
          opacity="0.55"
        />
        <g fill="#2852a3" opacity="0.48">
          <circle cx="181" cy="104" r="1.6" />
          <circle cx="190" cy="104" r="1.6" />
          <circle cx="199" cy="104" r="1.6" />
          <circle cx="181" cy="113" r="1.6" />
          <circle cx="190" cy="113" r="1.6" />
          <circle cx="199" cy="113" r="1.6" />
          <circle cx="181" cy="122" r="1.6" />
          <circle cx="190" cy="122" r="1.6" />
          <circle cx="199" cy="122" r="1.6" />
        </g>
        <path
          d="M176 141h20m-10-10v20"
          fill="none"
          stroke="#a55336"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Back of the bob and neck establish the portrait silhouette. */}
        <path
          d="M59 151c-9-18-13-48-8-77 5-34 26-52 56-52 34-1 54 22 56 55 2 28-5 58-15 77l-23 14-50-10Z"
          fill="#292724"
        />
        <path
          d="M55 78c-3 30 3 57 14 73l10-5c-12-26-13-53-7-79Z"
          fill="#3c3831"
        />
        <path
          d="M139 48c17 19 19 57 5 91l12-9c12-34 10-64-4-83Z"
          fill="#1e1d1b"
        />
        <path
          d="M87 127h41l2 37-22 23-25-22Z"
          fill="#d99470"
        />
        <path
          d="M111 130h17l2 34-13 13-14-17c7-8 9-18 8-30Z"
          fill="#bd7356"
        />

        {/* Ears, face, and planar shadows. */}
        <path
          d="M73 88c-9-5-15 2-12 13 2 9 8 14 15 11Zm66-2c9-5 14 2 11 13-2 9-8 13-14 10Z"
          fill="#d99470"
        />
        <path
          d="M72 69c3-25 20-36 41-32 22 3 33 22 29 49l-4 27c-4 22-19 35-35 33-18-1-29-15-32-35Z"
          fill="#e4a17d"
        />
        <path
          d="M113 39c20 6 31 23 28 47l-4 27c-4 20-16 32-30 33 11-11 15-24 14-39l-2-29c-1-16-3-28-6-39Z"
          fill="#d58d6c"
          opacity="0.72"
        />
        <path
          d="M79 103c4 5 10 7 16 6l-3 13c-7 0-12-4-15-10Z"
          fill="#efb392"
          opacity="0.72"
        />

        {/* A sweeping side part gives the geometric bob its character. */}
        <path
          d="M61 75c-2-28 12-48 34-53 27-6 52 7 62 30 4 9 5 18 4 28-14-8-27-22-34-40-12 18-34 30-66 35Z"
          fill="#292724"
        />
        <path
          d="M126 39c12 10 24 24 31 39l-5 32-12 8c7-24 4-49-14-79Z"
          fill="#24221f"
        />
        <path
          d="M72 53c12-15 28-22 47-21-17 4-30 12-40 25Z"
          fill="#50483c"
          opacity="0.75"
        />

        {/* Brows and eyes remain visible through the oversized glasses. */}
        <path
          d="M79 80c6-4 13-4 19-1m15-1c6-4 13-4 18-1"
          fill="none"
          stroke="#49352c"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M82 90c4 3 8 3 12 0m22-1c4 3 8 3 12 0"
          fill="none"
          stroke="#332923"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <g
          fill="#f8f0e2"
          fillOpacity="0.09"
          stroke="#2852a3"
          strokeWidth="2.6"
        >
          <circle cx="88" cy="89" r="12" />
          <circle cx="121" cy="88" r="12" />
        </g>
        <path
          d="M100 87c3-2 6-2 9 0M76 86l-10-3m67 1 9-4"
          fill="none"
          stroke="#2852a3"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="m106 91-4 20 8 2"
          fill="none"
          stroke="#a75f49"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M96 124c7 5 15 5 22-1"
          fill="none"
          stroke="#9e5146"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M101 130c4 1 8 1 11-1"
          fill="none"
          stroke="#efb392"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="68" cy="112" r="5" fill="#f2b544" />
        <circle cx="68" cy="112" r="2" fill="#ed7547" />
        <path d="m143 109 4 5-4 5-4-5Z" fill="#f2b544" />

        {/* Cobalt tailoring and a tangerine knit anchor the composition. */}
        <path
          d="M14 242c2-36 18-58 49-68l23-8 21 20 22-22 28 10c28 11 39 35 41 68Z"
          fill="#2852a3"
        />
        <path
          d="m86 162 21 23 21-24 14 81H71Z"
          fill="#ed7547"
        />
        <path
          d="m64 173 22-11 21 23-19 21 9 36H36c2-31 10-52 28-69Z"
          fill="#3764b2"
        />
        <path
          d="m129 162 28 12c18 17 25 39 27 68h-60l8-37-19-20Z"
          fill="#20458e"
        />
        <path
          d="m64 173 24 33-12 8m78-40-21 31 12 8"
          fill="none"
          stroke="#f8f0e2"
          strokeWidth="1.4"
          strokeOpacity="0.45"
          strokeLinejoin="round"
        />
        <path
          d="M107 185v57M46 230l-2-27m121 1 3 26"
          fill="none"
          stroke="#173673"
          strokeWidth="1.4"
          strokeOpacity="0.65"
        />
        <path
          d="M97 197h20M97 207h20M97 217h20"
          fill="none"
          stroke="#f49a70"
          strokeWidth="1"
          strokeOpacity="0.55"
        />
        <path
          d="m143 213 18 2-2 12-18-2Z"
          fill="#efe2cc"
          opacity="0.9"
        />
        <path
          d="m145 216 12 1"
          fill="none"
          stroke="#2852a3"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  );
}
