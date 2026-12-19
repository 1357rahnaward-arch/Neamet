## Cross-Platform & Browser Compatibility

This website is built as a responsive, standards-compliant web app and works on:

- **Devices:** Android phones/tablets, iPhone/iPad, Windows 10/11, macOS, Linux, laptops/desktops
- **Browsers:** Google Chrome, Safari, Microsoft Edge, Mozilla Firefox, and other modern browsers
- **Input:** touch and mouse/trackpad

### Compatibility features included

- Responsive layouts for mobile, tablet, laptop, and desktop (Tailwind responsive design)
- Mobile-friendly navigation (hamburger menu + large tap targets)
- Touch-friendly buttons/inputs (minimum 44px tap height)
- Viewport + safe-area support (including iPhone notch safe area)
- Standards-compliant HTML/CSS/JavaScript (React + Vite build)
- Lazy-loaded product images and optimized image display (`object-cover`, responsive grids)
- No browser extensions required
- No customer app install required

### PWA (Progressive Web App)

The project includes practical PWA support:
- `public/manifest.webmanifest`
- App icons (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`)
- `public/sw.js` service worker (lightweight app-shell caching for faster repeat visits / basic offline shell)
- Service worker registration in `src/main.tsx`

On supported devices/browsers, customers can optionally “Add to Home Screen” / install the website. It still works normally as a regular website.

### HTTPS Public URL

When deployed with **GitHub Pages** (instructions below), the site is served over a public **HTTPS** URL automatically (e.g. `https://your-username.github.io/your-repo/`).
