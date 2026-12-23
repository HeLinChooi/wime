// react-scripts 5 was written for webpack-dev-server 4. This project overrides
// it with version 5, which fixes security problems but renamed three options.
// `npm start` runs this first, to write the new names into react-scripts'
// config. It does nothing when the config is already changed.
const fs = require("fs");

const file = require.resolve("react-scripts/config/webpackDevServer.config.js");
const original = fs.readFileSync(file, "utf8");

if (!original.includes("setupMiddlewares")) {
  const replacements = [
    [
      "https: getHttpsConfig(),",
      `server: (() => {
      const https = getHttpsConfig();
      if (!https) {
        return "http";
      }
      return {
        type: "https",
        options: https === true ? {} : https,
      };
    })(),`,
    ],
    [
      "onBeforeSetupMiddleware(devServer) {",
      "setupMiddlewares(middlewares, devServer) {",
    ],
    [
      /\n    \},\n    onAfterSetupMiddleware\(devServer\) \{/,
      "\n",
    ],
    [
      "devServer.app.use(redirectServedPath(paths.publicUrlOrPath));",
      "middlewares.push(redirectServedPath(paths.publicUrlOrPath));",
    ],
    [
      "devServer.app.use(noopServiceWorkerMiddleware(paths.publicUrlOrPath));",
      `middlewares.push(noopServiceWorkerMiddleware(paths.publicUrlOrPath));

      return middlewares;`,
    ],
  ];

  let updated = original;
  for (const [from, to] of replacements) {
    const next = updated.replace(from, () => to);
    if (next === updated) {
      throw new Error(`fix-dev-server: could not find ${from} in ${file}`);
    }
    updated = next;
  }
  fs.writeFileSync(file, updated);
}

// Version 5 also renamed close() to stop(). It runs when you press Ctrl+C.
const startFile = require.resolve("react-scripts/scripts/start.js");
const startSource = fs.readFileSync(startFile, "utf8");
fs.writeFileSync(
  startFile,
  startSource.replaceAll("devServer.close()", "devServer.stop()")
);
