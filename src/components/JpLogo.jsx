export default function JpLogo({ className = '', variant = 'brand' }) {
  const isWatermark = variant === 'watermark';
  const textColor = isWatermark ? '#f3f3f8' : '#2d2a73';
  const cyanColor = isWatermark ? '#eef7fc' : '#0284c7';
  const magentaColor = isWatermark ? '#fbf0f6' : '#b81d7e';

  return (
    <svg className={className} viewBox="0 0 130 100" aria-hidden="true">
      <text
        x="34"
        y="72"
        fontFamily="'Segoe UI', 'Arial Black', Arial, sans-serif"
        fontWeight="900"
        fontSize="60"
        letterSpacing="-4"
        fill={textColor}
      >
        JP
      </text>
      <path
        d="M 56 16 C 14 2, 4 28, 22 56 C 40 84, 86 96, 118 78"
        fill="none"
        stroke="#ffffff"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 60 19 C 24 6, 12 28, 28 53 C 44 78, 86 90, 118 75 C 88 83, 49 69, 34 48 C 20 27, 30 13, 60 19 Z"
        fill={magentaColor}
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M 56 16 C 14 2, 4 28, 22 56 C 40 84, 86 96, 118 78"
        fill="none"
        stroke={cyanColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M 60 19 C 24 6, 12 28, 28 53 C 44 78, 86 90, 118 75 C 88 83, 49 69, 34 48 C 20 27, 30 13, 60 19 Z"
        fill={magentaColor}
      />
    </svg>
  );
}
