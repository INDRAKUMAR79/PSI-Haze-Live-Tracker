# Project Prompts

Chronological record of user prompts used to build **SG HazeWatch**.

---

## Prompt 1 — Frontend Singapore PSI & Haze Tracker

> 1. Build me a Singapore based hazed tracker that tracks live psi levels across Singapore.
> 2. Build just the front end for now, I will establish an api connection later.

---

## Prompt 2 — Serverless Data.gov.sg API Integration

> 1. add a serverless connection that pulls data from data.gov.sg using the following end points:
>
> https://api-open.data.gov.sg/v2/real-time/api/psi
>
> 2. store this in /api at project root level (not the src file)
> 3. include a /health.ts and /psi.ts within the same subfolder

---

## Prompt 3 — Vercel Build Dependency Fix

> fix this errors: 11:35:46.740 Running build in Washington, D.C., USA (East) – iad1
> 11:35:46.741 Build machine configuration: 2 cores, 8 GB
> 11:35:46.881 Cloning github.com/INDRAKUMAR79/PSI-Haze-Live-Tracker (Branch: main, Commit: 1db80e1)
> 11:35:46.882 Previous build caches not available.
> 11:35:47.144 Cloning completed: 263.000ms
> 11:35:48.314 Running "vercel build"
> 11:35:48.329 Vercel CLI 66.6.0
> 11:35:49.098 Installing dependencies...
> 11:35:49.851 npm warn Unknown env config "cache-dir". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
> 11:36:01.669 npm error code ERESOLVE
> 11:36:01.670 npm error ERESOLVE could not resolve
> 11:36:01.670 npm error
> 11:36:01.671 npm error Found: esbuild@0.25.12
> 11:36:01.671 npm error node_modules/esbuild
> 11:36:01.671 npm error   dev esbuild@"^0.25.0" from the root project
> 11:36:01.671 npm error
> 11:36:01.671 npm error Could not resolve dependency:
> 11:36:01.671 npm error peerOptional esbuild@"^0.27.0 || ^0.28.0" from vite@8.4.0
> 11:36:01.671 npm error node_modules/vite
> 11:36:01.672 npm error   vite@"^8.3.0" from the root project
> 11:36:01.672 npm error   peer vite@"^5.2.0 || ^6 || ^7 || ^8" from @tailwindcss/vite@4.3.5
> 11:36:01.672 npm error   node_modules/@tailwindcss/vite
> 11:36:01.672 npm error     @tailwindcss/vite@"^4.3.3" from the root project
> 11:36:01.673 npm error   1 more (@vitejs/plugin-react)
> 11:36:01.673 npm error
> 11:36:01.673 npm error Conflicting peer dependency: esbuild@0.28.2
> 11:36:01.673 npm error node_modules/tsx/node_modules/esbuild
> 11:36:01.673 npm error   peerOptional esbuild@"^0.27.0 || ^0.28.0" from vite@8.4.0
> 11:36:01.674 npm error   node_modules/vite
> 11:36:01.674 npm error     vite@"^8.3.0" from the root project
> 11:36:01.674 npm error     peer vite@"^5.2.0 || ^6 || ^7 || ^8" from @tailwindcss/vite@4.3.5
> 11:36:01.674 npm error     node_modules/@tailwindcss/vite
> 11:36:01.675 npm error       @tailwindcss/vite@"^4.3.3" from the root project
> 11:36:01.675 npm error     1 more (@vitejs/plugin-react)
> 11:36:01.675 npm error
> 11:36:01.675 npm error Fix the upstream dependency conflict, or retry this command with --force or --legacy-peer-deps to accept an incorrect (and potentially broken) dependency resolution.
> 11:36:01.676 npm error
> 11:36:01.676 npm error
> 11:36:01.676 npm error For a full report see:
> 11:36:01.676 npm error /vercel/.npm/_logs/2026-11-27T03_35_49_363Z-eresolve-report.txt
> 11:36:01.676 npm error A complete log of this run can be found in: /vercel/.npm/_logs/2026-11-27T03_35_49_363Z-debug-0.log
> 11:36:01.722 Error: [BUILD_UTILS_SPAWN_1] Command "npm install" exited with 1

---

## Prompt 4 — Collate Prompts

> Collate the prompts into PROMPTS.MD
