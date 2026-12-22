/**
 * @param {unknown} value
 * @param {string} [message]
 * @returns {asserts value}
 */
function assert(value, message) {
	if (!value) throw new Error(message || 'assertion failed');
}

/**
 * @param {unknown} actual
 * @param {unknown} expected
 * @param {string} [message]
 */
function equal(actual, expected, message) {
	if (actual != expected) throw new Error(message || `${String(actual)} != ${String(expected)}`);
}

/**
 * @param {unknown} actual
 * @param {unknown} expected
 * @param {string} [message]
 */
function strictEqual(actual, expected, message) {
	if (actual !== expected) throw new Error(message || `${String(actual)} !== ${String(expected)}`);
}

assert.equal = equal;
assert.strictEqual = strictEqual;
assert.ok = assert;

module.exports = assert;
