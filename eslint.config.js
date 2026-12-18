import ts from 'typescript-eslint'
export default [
  {
    files: ['backend/**/*.ts', 'public/*.js', 'scripts/*.mjs', 'cypress/**/*.js'],
    languageOptions: { parser: ts.parser },
    rules: {
      'no-unreachable': 'error',
      'no-dupe-keys': 'error',
      'no-constant-binary-expression': 'error',
      'no-unsafe-finally': 'error',
      'no-debugger': 'error',
    },
  },
]
