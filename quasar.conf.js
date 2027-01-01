/* eslint-env node */

/*
 * This file runs in a Node context (it's NOT transpiled by Babel), so use only
 * the ES6 features that are supported by your Node version. https://node.green/
 */

// Configuration for your app
// https://v1.quasar.dev/quasar-cli/quasar-conf-js
/* eslint func-names: 0 */
/* eslint global-require: 0 */
require('dotenv').config();
const ESLintPlugin = require('eslint-webpack-plugin');
const { version: appVersion } = require('./package.json');

const getAppEnv = (ctx) => process.env.APP_ENV || (ctx.dev ? 'development' : 'production');
const getPrimaryColor = (appEnv) => (appEnv === 'test' ? '#2E7D32' : '#111111');
const getPwaIcons = (isTestEnv) => {
  const iconDir = isTestEnv ? 'icons-test' : 'icons';
  const iconType = isTestEnv ? 'image/svg+xml' : 'image/png';
  const iconExt = isTestEnv ? 'svg' : 'png';

  return [128, 192, 256, 384, 512].map((size) => ({
    src: `${iconDir}/icon-${size}x${size}.${iconExt}`,
    sizes: `${size}x${size}`,
    type: iconType,
  }));
};

module.exports = function (ctx) {
  const appEnv = getAppEnv(ctx);
  const primaryColor = getPrimaryColor(appEnv);
  const isTestEnv = appEnv === 'test';

  return {
    // https://v1.quasar.dev/quasar-cli/supporting-ts
    supportTS: false,

    // https://v1.quasar.dev/quasar-cli/prefetch-feature
    // preFetch: true,

    // app boot file (/src/boot)
    // --> boot files are part of "main.js"
    // https://v1.quasar.dev/quasar-cli/boot-files
    boot: [
      'favicon',
      'branding',
      'axios',
    ],

    // https://v1.quasar.dev/quasar-cli/quasar-conf-js#Property%3A-css
    css: [
      'app.scss',
    ],

    // https://github.com/quasarframework/quasar/tree/dev/extras
    extras: [
      // 'ionicons-v4',
      // 'mdi-v5',
      // 'fontawesome-v6',
      // 'eva-icons',
      // 'themify',
      // 'line-awesome',
      // 'roboto-font-latin-ext', // this or either 'roboto-font', NEVER both!

      'roboto-font', // optional, you are not bound to it
      'material-icons', // optional, you are not bound to it
    ],

    // Full list of options: https://v1.quasar.dev/quasar-cli/quasar-conf-js#Property%3A-build
    build: {
      // DIST_DIR permite compilar aparte, sin tumbar la app mientras tanto.
      // Sin DIST_DIR, Quasar usa dist/<modo> (spa, pwa, etc.).
      ...(process.env.DIST_DIR ? { distDir: process.env.DIST_DIR } : {}),
      vueRouterMode: 'hash', // available values: 'hash', 'history'
      env: {
        URL_API: ctx.dev ? process.env.URL_API : process.env.URL_API_PROD,
        LATEST_VERSION_APP: process.env.LATEST_VERSION_APP || appVersion,
        APP_ENV: appEnv,
      },
      // transpile: false,

      // Add dependencies for transpiling with Babel (Array of string/regex)
      // (from node_modules, which are by default not transpiled).
      // Applies only if "transpile" is set to true.
      // transpileDependencies: [],

      // rtl: false, // https://v1.quasar.dev/options/rtl-support
      // preloadChunks: true,
      // showProgress: false,
      // gzip: true,
      // analyze: true,

      // Options below are automatically set depending on the env, set them if you want to override
      // extractCSS: false,

      // https://v1.quasar.dev/quasar-cli/handling-webpack
      // "chain" is a webpack-chain object https://github.com/neutrinojs/webpack-chain
      chainWebpack(chain) {
        chain.plugin('eslint-webpack-plugin')
          .use(ESLintPlugin, [{ extensions: ['js', 'vue'] }]);
      },
      extendWebpack(cfg) {
        const HtmlWebpackPlugin = require('html-webpack-plugin');

        cfg.plugins.forEach((plugin) => {
          if (plugin instanceof HtmlWebpackPlugin) {
            const { templateParameters } = plugin.options;

            plugin.options.templateParameters = (compilation, assets, assetTags, options) => {
              const base = typeof templateParameters === 'function'
                ? templateParameters(compilation, assets, assetTags, options)
                : (templateParameters || {});

              return {
                ...base,
                isTestEnv,
              };
            };
          }
        });
      },
    },

    // Full list of options: https://v1.quasar.dev/quasar-cli/quasar-conf-js#Property%3A-devServer
    devServer: {
      https: false,
      host: '0.0.0.0',
      port: 8080,
      open: false,
      watchOptions: {
        poll: true,
      }
    },

    // https://v1.quasar.dev/quasar-cli/quasar-conf-js#Property%3A-framework
    framework: {
      iconSet: 'material-icons', // Quasar icon set
      lang: 'es', // Quasar language pack
      config: {
        dark: false,
        brand: {
          primary: primaryColor,
        },
      },

      // Possible values for "importStrategy":
      // * 'auto' - (DEFAULT) Auto-import needed Quasar components & directives
      // * 'all'  - Manually specify what to import
      importStrategy: 'auto',

      // For special cases outside of where "auto" importStrategy can have an impact
      // (like functional components as one of the examples),
      // you can manually specify Quasar components/directives to be available everywhere:
      //
      // components: [],
      // directives: [],

      // Quasar plugins
      plugins: [
        'Notify',
        'LocalStorage',
        'Dialog',
        'Loading',
      ],
      cssAddon: true
    },

    // animations: 'all', // --- includes all animations
    // https://v1.quasar.dev/options/animations
    animations: [],

    // https://v1.quasar.dev/quasar-cli/developing-ssr/configuring-ssr
    ssr: {
      pwa: false,
    },

    // https://v1.quasar.dev/quasar-cli/developing-pwa/configuring-pwa
    pwa: {
      workboxPluginMode: 'GenerateSW', // 'GenerateSW' or 'InjectManifest'
      workboxOptions: {
        skipWaiting: true,
      }, // only for GenerateSW
      manifest: {
        name: isTestEnv ? 'Control de Materiales [TEST]' : 'Control de Materiales',
        short_name: isTestEnv ? 'Materiales TEST' : 'Control de Materiales',
        description: isTestEnv ? 'Control de Materiales - Entorno de pruebas' : 'Control de Materiales',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffffff',
        theme_color: primaryColor,
        icons: getPwaIcons(isTestEnv),
      },
    },

    // Full list of options: https://v1.quasar.dev/quasar-cli/developing-cordova-apps/configuring-cordova
    cordova: {
      // noIosLegacyBuildFlag: true, // uncomment only if you know what you are doing
    },

    // Full list of options: https://v1.quasar.dev/quasar-cli/developing-capacitor-apps/configuring-capacitor
    capacitor: {
      hideSplashscreen: true,
    },

    // Full list of options: https://v1.quasar.dev/quasar-cli/developing-electron-apps/configuring-electron
    electron: {
      bundler: 'packager', // 'packager' or 'builder'

      packager: {
        // https://github.com/electron-userland/electron-packager/blob/master/docs/api.md#options

        // OS X / Mac App Store
        // appBundleId: '',
        // appCategoryType: '',
        // osxSign: '',
        // protocol: 'myapp://path',

        // Windows only
        // win32metadata: { ... }
      },

      builder: {
        // https://www.electron.build/configuration/configuration

        appId: 'quasar-project',
      },

      // More info: https://v1.quasar.dev/quasar-cli/developing-electron-apps/node-integration
      nodeIntegration: true,

      extendWebpack(/* cfg */) {
        // do something with Electron main process Webpack cfg
        // chainWebpack also available besides this extendWebpack
      },
    },
  };
};
