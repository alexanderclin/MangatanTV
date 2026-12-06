const path = require('node:path');
const { ProvidePlugin } = require('webpack');

const bridge = path.resolve('mangatan-webview');

module.exports = {
  mode: 'none',
  entry: path.join(bridge, 'entry.ts'),
  output: { path: path.resolve('mangatan-build'), filename: 'reader.js' },
  resolve: {
    extensions: ['.ts', '.js'],
    alias: {
      '@shared': path.resolve('src/shared'),
      '@reader': path.resolve('src'),
      '@optional': path.resolve('src/optional/youtube-transcription-stub'),
    },
  },
  module: {
    rules: [
      { test: /\.ts$/, loader: 'ts-loader', options: { transpileOnly: true } },
      { test: /\.scss$/, type: 'asset/source', use: 'sass-loader' },
    ],
  },
  plugins: [new ProvidePlugin({
    chrome: [path.join(bridge, 'transport.ts'), 'chrome'],
    fetch: [path.join(bridge, 'transport.ts'), 'jitenFetch'],
    structuredClone: [path.join(bridge, 'transport.ts'), 'cloneReaderData'],
    crypto: [path.join(bridge, 'transport.ts'), 'readerCrypto'],
  })],
};
