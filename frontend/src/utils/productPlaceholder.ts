const PRODUCT_PLACEHOLDER_SVG = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" role="img" aria-label="IRONA product placeholder">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f7f2ec" />
        <stop offset="100%" stop-color="#eadfd4" />
      </linearGradient>
    </defs>
    <rect width="600" height="600" rx="48" fill="url(#bg)" />
    <rect x="156" y="188" width="288" height="232" rx="34" fill="#ffffff" stroke="#ccb9a6" stroke-width="14" />
    <path d="M224 232c0-42 34-76 76-76s76 34 76 76" fill="none" stroke="#8c6e55" stroke-linecap="round" stroke-width="18" />
    <text x="300" y="492" text-anchor="middle" fill="#5f4a39" font-family="Arial, sans-serif" font-size="34" font-weight="700">
      IRONA
    </text>
    <text x="300" y="532" text-anchor="middle" fill="#8c6e55" font-family="Arial, sans-serif" font-size="22">
      Product image coming soon
    </text>
  </svg>
`;

export const PRODUCT_PLACEHOLDER_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(PRODUCT_PLACEHOLDER_SVG)}`;
