import { describe, expect, it } from 'vitest';
import {
	assessEntropy,
	entropyToPhrase,
	expectedLastWordCount,
	inspectPhrase,
	isPublishedPhrase,
	lastWordCandidates,
	phraseToEntropy
} from './mnemonic';
import { deriveWallet } from './derive';
import { detectAddress, ethChecksumOk, hostnameFromInput, matchDomain } from './scam';

const TEST_PHRASE =
	'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';

describe('bip39 tools', () => {
	it('accepts the published abandon phrase and recovers zero entropy', () => {
		const inspection = inspectPhrase(TEST_PHRASE, 'en');
		expect(inspection.valid).toBe(true);
		expect(inspection.entropy).toBe('00000000000000000000000000000000');
		expect(inspection.rows[0]).toMatchObject({ word: 'abandon', index: 0, bits: '00000000000' });
		expect(inspection.rows.at(-1)?.word).toBe('about');
		expect(isPublishedPhrase(TEST_PHRASE)).toBe(true);
		expect(assessEntropy(inspection.entropy ?? '').weak).toBe(true);
	});

	it('round-trips entropy and a mnemonic', () => {
		const entropy = '00000000000000000000000000000000';
		expect(entropyToPhrase(entropy, 'en')).toBe(TEST_PHRASE);
		expect(phraseToEntropy(TEST_PHRASE, 'en')).toBe(entropy);
	});

	it('derives the known first addresses', () => {
		const wallet = deriveWallet(TEST_PHRASE, 'en');
		expect(wallet.eth).toBe('0x9858EfFD232B4033E47d90003D41EC34EcaEda94');
		expect(wallet.btc44).toBe('1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA');
		expect(wallet.btc49).toBe('37VucYSaXLCAsxYyAPfbSi9eh4iEcbShgf');
		expect(wallet.btc84).toBe('bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu');
		expect(wallet.seed.startsWith('5eb00bbddcf069084889a8ab91555681')).toBe(true);
	});

	it('lists 128 last-word candidates for an 11-word prefix', () => {
		const prefix = TEST_PHRASE.split(' ').slice(0, 11).join(' ');
		const candidates = lastWordCandidates(prefix, 'en');
		expect(candidates).toHaveLength(expectedLastWordCount(12));
		expect(candidates).toContain('about');
	});

	it('rejects a bad checksum and an unknown word', () => {
		const bad = inspectPhrase(
			'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon',
			'en'
		);
		expect(bad.valid).toBe(false);
		expect(bad.checksumOk).toBe(false);
		const unknown = inspectPhrase('abandon abandon notaword', 'en');
		expect(unknown.unknown).toContain('notaword');
	});

	it('matches domains and addresses without a network call', () => {
		expect(hostnameFromInput('https://Claim.Example.com/path')).toBe('claim.example.com');
		const lists = {
			blacklist: new Set(['evil.example']),
			whitelist: new Set(['good.example']),
			eth: new Set<string>(),
			btc: new Set<string>()
		};
		expect(matchDomain('login.evil.example', lists)).toBe('blacklist');
		expect(matchDomain('good.example', lists)).toBe('whitelist');
		expect(detectAddress('0x9858EfFD232B4033E47d90003D41EC34EcaEda94')).toBe('eth');
		expect(ethChecksumOk('0x9858EfFD232B4033E47d90003D41EC34EcaEda94')).toBe(true);
		expect(detectAddress('bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu')).toBe('btc');
	});
});
