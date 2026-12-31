const browser = [
  "addEventListener",
  "clearInterval",
  "document",
  "matchMedia",
  "navigator",
  "ResizeObserver",
  "setInterval",
];

export default [
  {
    files: ["**/*.js"],
    languageOptions: {
      sourceType: "script",
      globals: Object.fromEntries(browser.map((name) => [name, "readonly"])),
    },
    rules: {
      "no-undef": "error",
      "no-unused-vars": ["error", { caughtErrors: "none" }],
      "no-const-assign": "error",
      "no-dupe-keys": "error",
      "no-redeclare": "error",
      "no-unreachable": "error",
    },
  },
];
