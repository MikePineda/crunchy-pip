export default {
  extends: ['@commitlint/config-conventional'],
  // Dependabot writes "Bump x from a to b" plus long release notes; its
  // messages are machine-generated and consistent, so they are not linted.
  ignores: [(message) => /^Signed-off-by: dependabot\[bot\]/m.test(message)],
};
