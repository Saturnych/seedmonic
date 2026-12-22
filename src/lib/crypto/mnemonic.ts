import './polyfill';
import bip39 from 'bip39';
import type { Lang } from '#lib/types.ts';
import { wordlists } from '#lib/wordlists/index.ts';

export const LANGS: Lang[] = ['en', 'es', 'fr', 'it', 'pt', 'cz', 'jp', 'kr', 'cn', 'cnt'];

export const MNEMONIC_LENGTHS = [12, 15, 18, 21, 24] as const;

export type MnemonicLength = (typeof MNEMONIC_LENGTHS)[number];

export type WordRow = {
	word: string;
	index: number | null;
	bits: string | null;
};

export type PhraseInspection = {
	input: string;
	lang: Lang | null;
	words: string[];
	rows: WordRow[];
	unknown: string[];
	lengthOk: boolean;
	checksumOk: boolean;
	valid: boolean;
	entropy: string | null;
	bits: string | null;
};

const published = [
	'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
	'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon agent',
	'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon art',
	'legal winner thank year wave sausage worth useful legal winner thank yellow',
	'letter advice cage absurd amount doctor acoustic avoid letter advice cage above',
	'zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo zoo wrong',
	'void come effort suffer camp survey warrior heavy shoot primary clutch crush open amazing screen patrol group space point ten exist slush involve unfold'
].map((phrase) => phrase.normalize('NFKD'));

export function splitWords(input: string): string[] {
	return input
		.normalize('NFKD')
		.trim()
		.split(/[\s\u3000]+/)
		.filter(Boolean);
}

export function joinWords(words: string[], lang: Lang): string {
	return words.join(lang === 'jp' ? '\u3000' : ' ');
}

export function wordIndex(lang: Lang, word: string): number {
	const needle = word.normalize('NFKD');
	return wordlists[lang].findIndex((item) => item.normalize('NFKD') === needle);
}

export function detectLang(words: string[]): Lang | null {
	if (!words.length) return null;
	const matches = LANGS.filter((lang) => words.every((word) => wordIndex(lang, word) >= 0));
	if (matches.includes('en')) return 'en';
	return matches[0] ?? null;
}

export function inspectPhrase(input: string, preferred?: Lang | 'auto'): PhraseInspection {
	const words = splitWords(input);
	const detected = preferred && preferred !== 'auto' ? preferred : detectLang(words);
	const lang = detected;
	const rows: WordRow[] = words.map((word) => {
		if (!lang) return { word, index: null, bits: null };
		const index = wordIndex(lang, word);
		if (index < 0) return { word, index: null, bits: null };
		return { word, index, bits: index.toString(2).padStart(11, '0') };
	});
	const unknown = rows.filter((row) => row.index === null).map((row) => row.word);
	const lengthOk = (MNEMONIC_LENGTHS as readonly number[]).includes(words.length);
	let entropy: string | null = null;
	let checksumOk = false;
	if (lang && lengthOk && unknown.length === 0) {
		try {
			entropy = bip39.mnemonicToEntropy(joinWords(words, lang), wordlists[lang]);
			checksumOk = true;
		} catch {
			checksumOk = false;
		}
	}
	const bits = rows.every((row) => row.bits) ? rows.map((row) => row.bits).join('') : null;
	return {
		input,
		lang,
		words,
		rows,
		unknown,
		lengthOk,
		checksumOk,
		valid: Boolean(lang && lengthOk && unknown.length === 0 && checksumOk),
		entropy,
		bits
	};
}

export function entropyToPhrase(entropy: string, lang: Lang): string {
	const hex = entropy.trim().toLowerCase();
	if (!/^[0-9a-f]+$/.test(hex) || hex.length % 2 !== 0) {
		throw new Error('invalid entropy');
	}
	const bytes = hex.length / 2;
	if (![16, 20, 24, 28, 32].includes(bytes)) {
		throw new Error('invalid entropy length');
	}
	return bip39.entropyToMnemonic(hex, wordlists[lang]);
}

export function phraseToEntropy(input: string, lang: Lang): string {
	const words = splitWords(input);
	return bip39.mnemonicToEntropy(joinWords(words, lang), wordlists[lang]);
}

export function generatePhrase(words: 12 | 24, lang: Lang): { phrase: string; entropy: string } {
	const size = words === 12 ? 16 : 32;
	const bytes = new Uint8Array(size);
	crypto.getRandomValues(bytes);
	const entropy = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
	return { phrase: entropyToPhrase(entropy, lang), entropy };
}

export function lastWordCandidates(input: string, lang: Lang): string[] {
	const words = splitWords(input);
	const nextLength = words.length + 1;
	if (!(MNEMONIC_LENGTHS as readonly number[]).includes(nextLength)) {
		throw new Error('need all words except the last');
	}
	if (words.some((word) => wordIndex(lang, word) < 0)) {
		throw new Error('unknown word');
	}
	const found: string[] = [];
	for (const candidate of wordlists[lang]) {
		const phrase = joinWords([...words, candidate], lang);
		if (bip39.validateMnemonic(phrase, wordlists[lang])) found.push(candidate);
	}
	return found;
}

export function expectedLastWordCount(length: MnemonicLength): number {
	const checksumBits = (length * 11) / 33;
	return 2 ** (11 - checksumBits);
}

export function isPublishedPhrase(input: string): boolean {
	const normalized = splitWords(input).join(' ');
	return published.includes(normalized);
}

export type EntropyRisk = {
	weak: boolean;
	reasons: string[];
};

export function assessEntropy(entropy: string): EntropyRisk {
	const hex = entropy.toLowerCase();
	const bytes = hex.match(/.{2}/g)?.map((pair) => Number.parseInt(pair, 16)) ?? [];
	const reasons: string[] = [];
	if (!bytes.length) return { weak: false, reasons };
	const unique = new Set(bytes).size;
	if (bytes.every((byte) => byte === 0)) reasons.push('zero');
	else if (unique === 1) reasons.push('repeated');
	if (unique > 0 && unique <= 2 && bytes.length >= 16) reasons.push('low-unique');
	const sequential = bytes.every(
		(byte, index) => index === 0 || byte === (bytes[index - 1] + 1) % 256
	);
	if (sequential && bytes.length >= 16) reasons.push('sequential');
	return { weak: reasons.length > 0, reasons };
}

export function canonicalPhrase(input: string, lang: Lang): string {
	return joinWords(splitWords(input), lang);
}
