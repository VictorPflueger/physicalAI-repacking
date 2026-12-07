# Vici, copied into this prototype

These files come unchanged from Vici, Victor Pflüger's design system
(<https://victorpflueger.github.io/ViciDesign/index.html>), from its main branch at commit **`bc5a0e6`**
(`bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235`, 7 December 2026), Vici 2.0.0. No `v2.0.0` tag existed when
Repack Pilot 1.0.0 moved to it, so the whole batch of Victor's prototypes pins this one commit. `dist/` and
`assets/` are copied whole, as Vici's prototype brief says, with Vici's `LICENSE`. The prototype loads them
from here rather than from a CDN, so every page is served from this site alone.

| File here | What it is |
|---|---|
| `dist/*` | Vici's stylesheet (`vici.css`, `vici.min.css`), tokens (`vici-tokens.css`, `tokens.json`), icon sprite, theme script and behaviours (`vici-theme.js`, `vici.js`) |
| `assets/fonts/*` | Source Sans 3, Source Serif 4 and Source Code Pro, as the stylesheet loads them, with their SIL Open Font Licences |
| `assets/brand/*` | Victor's portrait for the byline, and his brand files |
| `assets/brand/icons/*` | Vici's app icons |
| `assets/marks/*` | LinkedIn's and GitHub's marks, as their owners publish them, with where they come from |
| `assets/logo/*` | Vici's logo files |
| `assets/logo/monogram/*` | Vici's monogram |
| `assets/logo/vertex/*` | Vici's vertex mark |
| `assets/logo/wordmark/*` | Vici's wordmark |
| `assets/logo/archive/facet/*` | Earlier concepts, kept by Vici |
| `assets/logo/archive/honeycomb/*` | Earlier concepts, kept by Vici |
| `assets/logo/archive/vertex-hex/*` | Earlier concepts, kept by Vici |
| `assets/docs/*` | The docs site's own files, part of Vici's `assets/` |
| `LICENSE` | Vici's licence |

Never edit these files; a fix belongs in Vici, and comes here with its next release. `tests/files.mjs`
compares every file with ViciDesign at the commit above, and the GitHub Actions workflow checks
ViciDesign out at the same commit to run Vici's own checks.

**Licence.** `LICENSE` covers all of it: Vici's code is MIT-licensed; the fonts are under the SIL Open
Font License; Victor Pflüger's name, portrait and logo are reserved for his own use; LinkedIn's and
GitHub's marks belong to them.

**Updating.** When Vici is tagged, copy `dist/` and `assets/` from that release over these whole, and
`LICENSE`, change the commit above and in `.github/workflows/tests.yml`, then run the tests and look at the
page in light and dark.
