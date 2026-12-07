# Jiten Reader in MangatanTV

`assets/jiten_reader/reader.js` builds the upstream MIT-licensed [Jiten
Reader](https://github.com/Sirush/JitenReader) at commit
`79f8fa3f11ed5e2cbbd7fde4b9773b91107c1881`. The bundle uses its parser,
word styles, popup, and review and mining handlers. The files here adapt
the extension transport and identify EPUB text blocks.

To regenerate the bundle, check out that commit in a separate directory
and run `npm ci --ignore-scripts`. Apply `webview-popup.patch` for the
WebView popup fixes and the Adjust lookup button.
Copy `entry.ts`, `transport.ts`, and
`webpack.cjs` from this directory into a new `mangatan-webview` directory at
the upstream checkout root. From the checkout root, run
`node node_modules/webpack-cli/bin/cli.js --config mangatan-webview/webpack.cjs`.
Strip trailing spaces and tabs from the webpack output before copying
`mangatan-build/reader.js` and the upstream `LICENSE.md` into
`assets/jiten_reader/` in MangatanTV.

```sh
node -e "const fs = require('node:fs'); const path = 'mangatan-build/reader.js'; fs.writeFileSync(path, fs.readFileSync(path, 'utf8').replace(/[\t ]+$/gm, ''));"
```

The EPUB reader loads the bundle after restoring its reading position. Manga
OCR and anime subtitles or frame OCR use Dart to parse visible text, then
open the same bundled popup on the selected word in a local WebView.
Each surface is opt-in. The app stores the account key in secure storage and
passes approved requests to the Jiten API from Dart. The WebView receives API
responses and never receives the key.

Adjust lookup searches the selected text through Jiten's dictionary endpoint.
The result uses the selected word ID and reading index in the same popup and
retains the original passage for grading and mining.
