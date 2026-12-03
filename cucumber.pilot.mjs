// Pilot: load support/hook files + only these step files; no default paths.
export default {
  "import": [
    "tests/support/**/*.ts",
    "tests/user/user.steps.ts",
    "tests/shared/common.steps.ts"
  ]
};
