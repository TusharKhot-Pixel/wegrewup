# wegrewup

> Software you don’t outgrow.

Independent studio website for **wegrewup**, showcasing our Android & web software (`DOTe`, `NTO`, `GUTe`, and the `wegrewup` archive), interactive WebGL2 CRT specimens, writing, playground, and studio contact.

## Tech Stack
- **Framework**: React 19 + TypeScript
- **Bundler**: Vite 6
- **Styling**: Tailwind CSS v4 + custom design tokens
- **Motion & Graphics**: Framer Motion 12 + WebGL2 CRT shaders
- **Audio**: Web Audio API synthesized tactile feedback

## Local Development

```bash
pnpm install
pnpm run dev
```

## Production Build & Hosting

```bash
pnpm run build
```

Outputs a static, ready-to-host production bundle in `dist/` (compatible with Vercel, Netlify, Cloudflare Pages, or any static host).
