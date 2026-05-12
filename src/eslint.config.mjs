import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  eslint.configs.recommended,
  tseslint.configs.recommended,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname
      },
    },
    rules: {
      // TODO: Необходимо добавить пакет @stylistic и подключить проверку для этих правил
      // "@stylistic/ts/semi": "error",
      // "@stylistic/ts/type-annotation-spacing": "error",

      "@typescript-eslint/array-type": "error",
      "@typescript-eslint/no-array-constructor": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-redeclare": "error",
      "@typescript-eslint/no-unused-vars": ["error", {
        "caughtErrors": "all",
        "caughtErrorsIgnorePattern": "^_",
        "varsIgnorePattern": "^_"
      }],

      "no-await-in-loop": "error",
      "no-compare-neg-zero": "error",
      "no-console": "error",
      "no-constant-condition": "error",
      "no-control-regex": "error",
      "no-debugger": "error",
      "no-dupe-args": "error",
      "no-dupe-keys": "error",
      "no-duplicate-case": "error",
      "no-empty": "error",
      "no-empty-character-class": "error",
      "no-ex-assign": "error",
      "no-extra-boolean-cast": "error",
      "no-extra-semi": "error",
      "no-func-assign": "error",
      "no-invalid-regexp": "error",
      "no-irregular-whitespace": "error",
      "no-obj-calls": "error",
      "no-regex-spaces": "error",
      "no-sparse-arrays": "error",
      "no-unexpected-multiline": "error",
      "no-unreachable": "error",
      "no-unsafe-finally": "error",
      "use-isnan": "error",
      "valid-typeof": "error",
      "curly": ["error", "multi-line"],
      "no-caller": "error",
      "no-case-declarations": "error",
      "no-empty-pattern": "error",
      "no-extend-native": "error",
      "no-extra-bind": "error",
      "no-fallthrough": "error",
      "no-invalid-this": "error",
      "no-multi-spaces": "error",
      "no-new-wrappers": "error",
      "no-octal": "error",
      "id-denylist": ["error", "delete", "default"],
      "no-self-assign": "error",
      "no-throw-literal": "error",
      "no-unused-labels": "error",
      "no-with": "error",
      "prefer-promise-reject-errors": "error",
      "no-delete-var": "error",
      "no-unused-vars": ["error", { "args": "none" }],
      "array-bracket-spacing": ["error", "never"],
      "brace-style": "error",
      "comma-style": "error",
      "computed-property-spacing": "error",
      "eol-last": "error",
      "func-call-spacing": "error",
      "func-style": ["error", "declaration", {
        "allowArrowFunctions": false
      }],
      "indent": ["error", 2, {
        "SwitchCase": 1
      }],
      "key-spacing": "error",
      "keyword-spacing": "error",
      "max-len": ["error", {
        "code": 120,
        "tabWidth": 2,
        "ignoreUrls": true,
        "ignoreTemplateLiterals": true,
        "ignoreStrings": true,
        "ignoreComments": true
      }],
      "no-array-constructor": "error",
      "no-mixed-spaces-and-tabs": "error",
      "no-multiple-empty-lines": ["error", { "max": 2 }],
      "no-tabs": "error",
      "no-trailing-spaces": "error",
      "one-var": ["error", {
        "var": "never",
        "let": "never",
        "const": "never"
      }],
      "operator-linebreak": ["error", "before"],
      "padded-blocks": ["error", "never"],
      "quotes": ["error", "double", {
        "allowTemplateLiterals": false
      }],
      "semi-spacing": "error",
      "space-before-blocks": "error",
      "space-before-function-paren": ["error", {
        "asyncArrow": "always",
        "anonymous": "never",
        "named": "never"
      }],
      "spaced-comment": ["error", "always", {
        markers: ["/"]
      }],
      "switch-colon-spacing": "error",
      "arrow-parens": ["error", "always"],
      "constructor-super": "error",
      "generator-star-spacing": ["error", "after"],
      "no-new-symbol": "error",
      "no-this-before-super": "error",
      "prefer-rest-params": "error",
      "prefer-spread": "error",
      "require-yield": "error",
      "rest-spread-spacing": "error",
      "yield-star-spacing": ["error", "after"],
      "space-in-parens": ["error", "never"],
      "comma-spacing": ["error", {
        "before": false,
        "after": true
      }],
      "no-prototype-builtins": "error",
      "block-spacing": ["error", "always"],
      "no-loop-func": "error",

      "@typescript-eslint/ban-ts-comment": "off",
      "@typescript-eslint/no-empty-object-type": "off",
      "@typescript-eslint/no-wrapper-object-types": "off"
    }
  },
);