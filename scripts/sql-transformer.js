// Metro transformer that turns a .sql file into a CommonJS string module.
// Everything else is handed to Expo's default Babel transformer unchanged.
const defaultTransformer = require('@expo/metro-config/build/babel-transformer.js');

module.exports.transform = (args) => {
  const { src, filename } = args;
  if (typeof filename === 'string' && filename.endsWith('.sql')) {
    // Expo's transformer must receive JavaScript and produce { ast, metadata }.
    // Returning only { code } makes Metro re-parse the raw SQL as JS and fail.
    return defaultTransformer.transform({
      ...args,
      src: `module.exports = ${JSON.stringify(src)};`,
    });
  }
  return defaultTransformer.transform(args);
};

module.exports.getCacheKey = defaultTransformer.getCacheKey;
