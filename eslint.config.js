import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

// DEF-20 (D-26: hard-coded strings are an error from v0.4): user-visible text in src/ui comes from src/i18n, never from
// the JSX. Flags JSX text and the props a learner hears or sees (aria-label, title, placeholder, alt, aria-description)
// when they hold a letter. Symbols, numbers, punctuation and i18n keys pass.
const SHOWN_PROPS = new Set(['aria-label', 'aria-description', 'aria-roledescription', 'aria-valuetext', 'title', 'placeholder', 'alt']);
const hasLetter = (s) => /\p{L}/u.test(s);
// an i18n key handed to a component that translates it (Page title="screen.today") is not text
const isKey = (s) => /^[a-z][A-Za-z0-9]*(\.[A-Za-z0-9_]+)+$/.test(s);
const i18n = {
  rules: {
    'no-hardcoded-strings': {
      meta: {
        type: 'problem',
        docs: { description: 'User-visible text must come from src/i18n (en.json, it.json)' },
        messages: {
          text: 'Hard-coded text "{{text}}": move it to src/i18n/en.json and it.json and use t().',
          prop: 'Hard-coded {{prop}} "{{text}}": move it to src/i18n/en.json and it.json and use t().',
        },
        schema: [],
      },
      create(context) {
        const short = (s) => s.trim().replace(/\s+/g, ' ').slice(0, 40);
        const literalText = (node) => {
          if (!node) return null;
          if (node.type === 'Literal' && typeof node.value === 'string') return node.value;
          if (node.type === 'TemplateLiteral') return node.quasis.map((q) => q.value.cooked ?? '').join(' ');
          if (node.type === 'JSXExpressionContainer') return literalText(node.expression);
          if (node.type === 'ConditionalExpression') return [literalText(node.consequent), literalText(node.alternate)].filter(Boolean).join(' ') || null;
          if (node.type === 'LogicalExpression') return literalText(node.right);
          return null;
        };
        return {
          JSXText(node) {
            if (hasLetter(node.value)) context.report({ node, messageId: 'text', data: { text: short(node.value) } });
          },
          'JSXElement > JSXExpressionContainer'(node) {
            const s = literalText(node.expression);
            if (s && hasLetter(s)) context.report({ node, messageId: 'text', data: { text: short(s) } });
          },
          JSXAttribute(node) {
            const name = node.name.type === 'JSXIdentifier' ? node.name.name : null;
            if (!name || !SHOWN_PROPS.has(name)) return;
            const s = literalText(node.value);
            if (s && hasLetter(s) && !isKey(s)) context.report({ node, messageId: 'prop', data: { prop: name, text: short(s) } });
          },
        };
      },
    },
  },
};

export default tseslint.config(
  { ignores: ['dist', 'dev-dist', 'coverage', 'test-results', 'playwright-report', 'src-tauri', 'node_modules', 'docs'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { ecmaVersion: 2022, globals: { ...globals.browser } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['src/ui/**/*.tsx'],
    plugins: { i18n },
    rules: { 'i18n/no-hardcoded-strings': 'error' },
  },
  {
    files: ['tools/**/*.{js,mjs}', '*.config.{js,ts}', 'tests/e2e/**/*.ts'],
    languageOptions: { globals: { ...globals.node } },
    extends: [js.configs.recommended],
  },
);
