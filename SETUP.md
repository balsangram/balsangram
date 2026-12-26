# Setup

Copy these files into your GitHub profile repository (balsangram/balsangram). Requires Node.js 22.

1. Run `npm install` to generate package-lock.json, then commit it along with package.json. The archive was prepared offline, so a verified npm lockfile is not included.
2. Edit `profile/config.json`. Add your photo at `profile/photo.jpg` (square crop recommended), four project objects, and your email link. Without a photo the header uses a generic pixel avatar. Example project: `{"name":"My API","url":"https://github.com/yourname/my-api","description":"A REST API for ...","language":"Go","tags":["Gin","PostgreSQL"]}`. Use `mailto:...` for email. Replace Portfolio with Instagram if desired.
3. `npm run fetch` (optional: set GITHUB_TOKEN in environment; never commit it).
4. `npm run render && npm run check`.
5. `npm run preview` then open http://127.0.0.1:4173 .
6. Commit README.md and profile/cards plus source files and lockfile. Enable Actions and allow workflow write permissions if your repository settings restrict them.

GitHub Actions uses the built-in token; public contributions are limited to GitHub's default contribution window. Stars and languages are currently aggregated over the first 100 public non-fork repositories; extend pagination if you have more. Private contribution counts depend on GitHub profile visibility and token access. Sample stats are labeled until fetched. The data cache is ignored; generated cards are committed. A failed fetch stops the workflow rather than overwriting real data.

SVGs use CSS only. GitHub image rendering may differ from the local browser; reduced-motion displays the completed card. Embedded font support depends on the SVG viewer. No remote badge services are used. No code has been pushed.
