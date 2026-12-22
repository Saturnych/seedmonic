import { Buffer } from 'buffer';
import { hmac } from '@noble/hashes/hmac.js';
import { sha256, sha512 } from '@noble/hashes/sha2.js';

type Bytes = Uint8Array | string;

function toBytes(value: Bytes): Uint8Array {
	if (typeof value === 'string') return new TextEncoder().encode(value);
	return value;
}

class HashStream {
	private chunks: Uint8Array[] = [];

	constructor(private readonly hash: 'sha256' | 'sha512') {}

	update(value: Bytes): this {
		this.chunks.push(toBytes(value));
		return this;
	}

	digest(): Buffer {
		const size = this.chunks.reduce((sum, chunk) => sum + chunk.length, 0);
		const data = new Uint8Array(size);
		let offset = 0;
		for (const chunk of this.chunks) {
			data.set(chunk, offset);
			offset += chunk.length;
		}
		const hashed = this.hash === 'sha256' ? sha256(data) : sha512(data);
		return Buffer.from(hashed);
	}
}

class HmacStream {
	private chunks: Uint8Array[] = [];

	constructor(
		private readonly hash: 'sha256' | 'sha512',
		private readonly key: Uint8Array
	) {}

	update(value: Bytes): this {
		this.chunks.push(toBytes(value));
		return this;
	}

	digest(): Buffer {
		const size = this.chunks.reduce((sum, chunk) => sum + chunk.length, 0);
		const data = new Uint8Array(size);
		let offset = 0;
		for (const chunk of this.chunks) {
			data.set(chunk, offset);
			offset += chunk.length;
		}
		const hashed =
			this.hash === 'sha256' ? hmac(sha256, this.key, data) : hmac(sha512, this.key, data);
		return Buffer.from(hashed);
	}
}

export function createHash(algorithm: string): HashStream {
	if (algorithm !== 'sha256' && algorithm !== 'sha512') {
		throw new Error(`unsupported hash ${algorithm}`);
	}
	return new HashStream(algorithm);
}

export function createHmac(algorithm: string, key: Bytes): HmacStream {
	if (algorithm !== 'sha256' && algorithm !== 'sha512') {
		throw new Error(`unsupported hmac ${algorithm}`);
	}
	return new HmacStream(algorithm, toBytes(key));
}

export function randomBytes(size: number): Buffer {
	const bytes = new Uint8Array(size);
	crypto.getRandomValues(bytes);
	return Buffer.from(bytes);
}

const nodeCrypto = { createHash, createHmac, randomBytes };

export default nodeCrypto;
