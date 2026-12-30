# harshil07.in

Portfolio of Harshil Patel. Next.js 16 exported as static files, React 19, three.js on WebGPU (WebGL 2 where WebGPU is missing) and plain CSS.

## Develop

```bash
pnpm install
pnpm dev
pnpm test && pnpm typecheck && pnpm lint
pnpm build   # writes the static site to out/
```

## Where things are

- `lib/portfolio.ts`: all text about projects, jobs, education and skills. Edit this to update the site.
- `lib/enclosure.ts`, `lib/enclosure-scene.ts`: panel sizes and the 3D shower enclosure.
- `lib/blink.ts`: simulated headset signal, blink detector and the small Tetris.
- `lib/retrieval.ts`: the search behind "Ask about me".

The Docker image serves `out/` with nginx on port 8080. See `DEPLOYMENT.md`.
