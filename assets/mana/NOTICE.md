http.js bundles the HTTP runtime and AbortController shim from
[@mana-app/types](https://www.npmjs.com/package/@mana-app/types) 0.1.1.
Its license is in MANA-LICENSE.

The bundle entry exports the contents of `dist/runtime/http/index.js` and
`dist/runtime/http/abort.js` from that package. It is built with esbuild
0.28.2 using `--bundle --target=es2020 --format=iife --global-name=ManaHTTP`.

moment.min.js is Moment.js 2.30.1. Its license is in MOMENT-LICENSE.
