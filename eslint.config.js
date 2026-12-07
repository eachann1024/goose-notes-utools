import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'
import reactPlugin from 'eslint-plugin-react'
import jsxA11y from 'eslint-plugin-jsx-a11y'

const repoRoot = path.dirname(fileURLToPath(import.meta.url))

function collectZustandStoreHooks(dir, found = new Set()) {
  if (!fs.existsSync(dir)) return found
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue
      collectZustandStoreHooks(fullPath, found)
    } else if (/\.(?:ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
      const content = fs.readFileSync(fullPath, 'utf8')
      for (const match of content.matchAll(
        /(?:^|\n)\s*(?:export\s+)?const\s+(use[A-Z]\w*)\s*=\s*(?:createSelectorStore|create)\s*[<(]/g,
      )) {
        found.add(match[1])
      }
    }
  }
  return found
}

const zustandStoreHooks = collectZustandStoreHooks(path.join(repoRoot, 'src'))

const goosePlugin = {
  rules: {
    'require-zustand-selector': {
      meta: {
        type: 'problem',
        docs: {
          description:
            'Require an explicit selector on Zustand store hooks and reject ignored Zustand v5 second arguments',
        },
        schema: [],
      },
      create(context) {
        const localStoreAliases = new Map()
        const localEqualityHooks = new Set(['useStoreWithEqualityFn'])

        return {
          ImportDeclaration(node) {
            const source = node.source?.value
            for (const spec of node.specifiers ?? []) {
              if (spec.type !== 'ImportSpecifier') continue
              const importedName =
                spec.imported.type === 'Identifier' ? spec.imported.name : String(spec.imported.value)
              const localName = spec.local.name
              if (zustandStoreHooks.has(importedName)) {
                localStoreAliases.set(localName, importedName)
              }
              if (source === 'zustand/traditional' && importedName === 'useStoreWithEqualityFn') {
                localEqualityHooks.add(localName)
              }
            }
          },
          CallExpression(node) {
            if (node.callee.type !== 'Identifier') return
            const calleeName = node.callee.name

            if (localEqualityHooks.has(calleeName)) {
              if (node.arguments.length < 2) {
                context.report({
                  node,
                  message:
                    "Pass an explicit selector as the second argument to 'useStoreWithEqualityFn(store, selector, equalityFn)' to avoid subscribing to the entire store.",
                })
              }
              return
            }

            const canonicalStore = localStoreAliases.get(calleeName) ?? (
              zustandStoreHooks.has(calleeName) ? calleeName : null
            )
            if (!canonicalStore) return

            if (node.arguments.length === 0) {
              context.report({
                node,
                message: `Do not call '${calleeName}()' without a selector; it subscribes to the entire store and causes unnecessary re-renders. Pass a selector like ${calleeName}((s) => s.field), use useShallow(...) for multiple fields, or call ${calleeName}.getState() outside render.`,
              })
            } else if (node.arguments.length > 1) {
              context.report({
                node,
                message: `Zustand v5 ignores extra arguments to '${calleeName}(selector, equalityFn)'. Use useStoreWithEqualityFn(${calleeName}, selector, equalityFn) from 'zustand/traditional' or wrap the selector with useShallow.`,
              })
            }
          },
        }
      },
    },
  },
}

const hostDbOkNotFalseMessage =
  "Do not check '.ok !== false'; host/DB failures (e.g. uTools PouchDB '{ error: true }') and empty responses have 'ok === undefined' and are misread as success. Normalize at the host boundary (normalizeHostDbWriteResult) and check 'result.ok === true' or 'if (result.ok)'."

const hostDbOkNotFalseSelectors = [
  {
    selector:
      "BinaryExpression[operator=/^!==?$/][right.value=false][left.type='MemberExpression'][left.property.name='ok']",
    message: hostDbOkNotFalseMessage,
  },
  {
    selector:
      "BinaryExpression[operator=/^!==?$/][right.value=false][left.type='ChainExpression'][left.expression.type='MemberExpression'][left.expression.property.name='ok']",
    message: hostDbOkNotFalseMessage,
  },
]

const preloadDbOkFalseMessage =
  "Do not check '.ok === false' in preload scripts; uTools PouchDB errors return '{ error: true }' with 'ok === undefined'. Check 'Boolean(result && result.ok === true && !result.error)' instead."

const preloadDbOkFalseSelectors = [
  {
    selector:
      "BinaryExpression[operator=/^===?$/][right.value=false][left.type='MemberExpression'][left.property.name='ok']",
    message: preloadDbOkFalseMessage,
  },
  {
    selector:
      "BinaryExpression[operator=/^===?$/][right.value=false][left.type='ChainExpression'][left.expression.type='MemberExpression'][left.expression.property.name='ok']",
    message: preloadDbOkFalseMessage,
  },
]

export default defineConfig([
  globalIgnores([
    'dist',
    'dist-quicknote',
    'output',
    'node_modules',
    'scripts',
    '.claude',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    plugins: {
      react: reactPlugin,
      'jsx-a11y': jsxA11y,
      goose: goosePlugin,
    },
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      'goose/require-zustand-selector': 'error',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'zustand',
              importNames: ['create', 'useStore'],
              message:
                "Import createSelectorStore from '@/stores/shared/createSelectorStore' instead of zustand's create/useStore so every store hook requires an explicit selector.",
            },
          ],
        },
      ],
      'no-restricted-syntax': ['error', ...hostDbOkNotFalseSelectors],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/no-require-imports': 'warn',
      '@typescript-eslint/ban-ts-comment': 'warn',
      'react-refresh/only-export-components': 'warn',
      'react-hooks/rules-of-hooks': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/static-components': 'warn',
      'react-hooks/refs': 'warn',
      'prefer-const': 'warn',
      'no-case-declarations': 'warn',
      'no-useless-escape': 'warn',
      'no-empty': 'warn',
      'react/no-danger': 'warn',
      'jsx-a11y/aria-role': 'warn',
      'jsx-a11y/no-noninteractive-element-to-interactive-role': 'warn',
      // React Compiler 规则统一降为 warn：以下模式（callback ref 写 ref、
      // render 阶段同步赋值模块变量、动态依赖的 memo、useMemo 内取当前时间）
      // 均为编辑器/渲染层的有意设计或编译器过度保守误报，运行正确，
      // 不作为阻断性 error 处理，与项目其余规则惯例一致。
      'react-hooks/immutability': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
      'react-hooks/globals': 'warn',
      'react-hooks/purity': 'warn',
    },
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  {
    files: ['src/stores/shared/createSelectorStore.ts'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
  {
    files: ['preload/*.cjs'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
        ...globals.browser,
        utools: 'readonly',
      },
    },
    rules: {
      'no-restricted-syntax': [
        'error',
        ...hostDbOkNotFalseSelectors,
        ...preloadDbOkFalseSelectors,
      ],
    },
  },
])
