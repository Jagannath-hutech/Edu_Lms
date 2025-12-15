module.exports = {
    env: {
        node: true,
        commonjs: true,
        es2021: true,
        jest: true,
    },
    extends: ['eslint:recommended', 'plugin:node/recommended', 'prettier'],
    plugins: ['prettier'],
    parserOptions: {
        ecmaVersion: 'latest',
    },
    rules: {
        'prettier/prettier': 'error',
        'no-unused-vars': 'warn',
        'node/no-unsupported-features/es-syntax': 'off',
        'node/no-missing-require': 'off' // Sometimes false positive with custom paths
    },
};
