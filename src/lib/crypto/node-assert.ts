function assert(value: unknown, message?: string): asserts value {
	if (!value) throw new Error(message || 'assertion failed');
}

function equal(actual: unknown, expected: unknown, message?: string): void {
	if (actual != expected) throw new Error(message || `${String(actual)} != ${String(expected)}`);
}

function strictEqual(actual: unknown, expected: unknown, message?: string): void {
	if (actual !== expected) throw new Error(message || `${String(actual)} !== ${String(expected)}`);
}

assert.equal = equal;
assert.strictEqual = strictEqual;
assert.ok = assert;

export { equal, strictEqual };
export default assert;
