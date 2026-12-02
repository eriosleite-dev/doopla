// PR CI mobile (autorizado pela fundadora, 02/12/2026) — primeira
// configuração de lint que o app mobile já teve. Flat config é o
// padrão oficial do Expo a partir do SDK 53 (confirmado contra a doc
// versionada antes de escrever isto, per AGENTS.md deste projeto).
const expoConfig = require('eslint-config-expo/flat');
const { defineConfig } = require('eslint/config');

module.exports = defineConfig([expoConfig]);
