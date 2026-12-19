/** @type {import('expo/metro-config').MetroConfig} */
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Numbered migration files are plain SQL. Treat .sql as a source module and
// convert it to a JavaScript string at bundle time so migrations stay in one place.
config.resolver.sourceExts.push('sql');
// expo-sqlite web worker imports its wasm module as an asset.
config.resolver.assetExts.push('wasm');
config.transformer.babelTransformerPath = require.resolve('./scripts/sql-transformer.js');

module.exports = config;