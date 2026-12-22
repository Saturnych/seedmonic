import './polyfill';
import HDKey from 'hdkey';
import bip39 from 'bip39';
import * as bitcoin from 'bitcoinjs-lib';
import { bufferToHex, privateToAddress, toChecksumAddress } from 'ethereumjs-util';
import type { Lang } from '#lib/types.ts';
import { canonicalPhrase } from './mnemonic';

export type DerivedWallet = {
	seed: string;
	btc44: string;
	btc49: string;
	btc84: string;
	eth: string;
};

function addressOf(node: HDKey, kind: '44' | '49' | '84'): string {
	const pubkey = node.publicKey;
	if (!pubkey) throw new Error('missing public key');
	if (kind === '44') {
		const payment = bitcoin.payments.p2pkh({ pubkey });
		if (!payment.address) throw new Error('btc address');
		return payment.address;
	}
	if (kind === '49') {
		const payment = bitcoin.payments.p2sh({
			redeem: bitcoin.payments.p2wpkh({ pubkey })
		});
		if (!payment.address) throw new Error('btc address');
		return payment.address;
	}
	const payment = bitcoin.payments.p2wpkh({ pubkey });
	if (!payment.address) throw new Error('btc address');
	return payment.address;
}

export function deriveWallet(phrase: string, lang: Lang, passphrase = ''): DerivedWallet {
	const mnemonic = canonicalPhrase(phrase, lang);
	const seed = bip39.mnemonicToSeedSync(mnemonic, passphrase);
	const root = HDKey.fromMasterSeed(seed);
	const ethNode = root.derive("m/44'/60'/0'/0/0");
	if (!ethNode.privateKey) throw new Error('missing eth key');
	const eth = toChecksumAddress(bufferToHex(privateToAddress(ethNode.privateKey)));
	return {
		seed: seed.toString('hex'),
		btc44: addressOf(root.derive("m/44'/0'/0'/0/0"), '44'),
		btc49: addressOf(root.derive("m/49'/0'/0'/0/0"), '49'),
		btc84: addressOf(root.derive("m/84'/0'/0'/0/0"), '84'),
		eth
	};
}
