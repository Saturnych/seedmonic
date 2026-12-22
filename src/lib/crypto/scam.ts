import './polyfill';
import * as bitcoin from 'bitcoinjs-lib';
import { isValidAddress, toChecksumAddress } from 'ethereumjs-util';

const PHISHING_URL =
	'https://raw.githubusercontent.com/MetaMask/eth-phishing-detect/main/src/config.json';
const OFAC_ETH_URL =
	'https://raw.githubusercontent.com/0xB10C/ofac-sanctioned-digital-currency-addresses/lists/sanctioned_addresses_ETH.json';
const OFAC_BTC_URL =
	'https://raw.githubusercontent.com/0xB10C/ofac-sanctioned-digital-currency-addresses/lists/sanctioned_addresses_XBT.json';

type PhishingConfig = {
	blacklist?: string[];
	whitelist?: string[];
};

export type ListCache = {
	blacklist: Set<string>;
	whitelist: Set<string>;
	eth: Set<string>;
	btc: Set<string>;
};

let cache: ListCache | null = null;
let pending: Promise<ListCache> | null = null;

async function readJson<T>(url: string): Promise<T> {
	const response = await fetch(url, { headers: { Accept: 'application/json' } });
	if (!response.ok) throw new Error(`list ${response.status}`);
	return (await response.json()) as T;
}

export async function loadLists(): Promise<ListCache> {
	if (cache) return cache;
	if (!pending) {
		pending = Promise.all([
			readJson<PhishingConfig>(PHISHING_URL),
			readJson<string[]>(OFAC_ETH_URL),
			readJson<string[]>(OFAC_BTC_URL)
		]).then(([phishing, eth, btc]) => {
			cache = {
				blacklist: new Set((phishing.blacklist ?? []).map((item) => item.toLowerCase())),
				whitelist: new Set((phishing.whitelist ?? []).map((item) => item.toLowerCase())),
				eth: new Set(eth.map((item) => item.toLowerCase())),
				btc: new Set(btc)
			};
			return cache;
		});
	}
	try {
		return await pending;
	} catch (error) {
		pending = null;
		throw error;
	}
}

export function hostnameFromInput(raw: string): string | null {
	const trimmed = raw.trim();
	if (!trimmed || /\s/.test(trimmed)) return null;
	try {
		const url = trimmed.includes('://') ? new URL(trimmed) : new URL(`https://${trimmed}`);
		const host = url.hostname.replace(/\.$/, '').toLowerCase();
		return host.includes('.') ? host : null;
	} catch {
		return null;
	}
}

function hostChain(host: string): string[] {
	const parts = host.split('.').filter(Boolean);
	const chain = [host];
	for (let index = 1; index < parts.length - 1; index += 1) {
		chain.push(parts.slice(index).join('.'));
	}
	return chain;
}

export function matchDomain(host: string, lists: ListCache): 'whitelist' | 'blacklist' | 'clear' {
	const chain = hostChain(host);
	if (chain.some((item) => lists.whitelist.has(item))) return 'whitelist';
	if (chain.some((item) => lists.blacklist.has(item))) return 'blacklist';
	return 'clear';
}

export type AddressKind = 'eth' | 'btc' | null;

export function detectAddress(raw: string): AddressKind {
	const value = raw.trim();
	if (/^0x[0-9a-fA-F]{40}$/.test(value) && isValidAddress(value)) return 'eth';
	try {
		bitcoin.address.toOutputScript(value, bitcoin.networks.bitcoin);
		return 'btc';
	} catch {
		return null;
	}
}

export function ethChecksumOk(raw: string): boolean {
	const value = raw.trim();
	if (!isValidAddress(value)) return false;
	const body = value.slice(2);
	if (body === body.toLowerCase() || body === body.toUpperCase()) return true;
	return toChecksumAddress(value) === value;
}

export function matchAddress(raw: string, lists: ListCache): boolean {
	const value = raw.trim();
	if (detectAddress(value) === 'eth') return lists.eth.has(value.toLowerCase());
	if (detectAddress(value) === 'btc') {
		if (lists.btc.has(value)) return true;
		return lists.btc.has(value.toLowerCase()) || lists.btc.has(value.toUpperCase());
	}
	return false;
}

export type ChainStat = {
	label: string;
	address: string;
	txCount: number;
	balance: string;
	source: string;
};

async function btcStat(label: string, address: string): Promise<ChainStat> {
	const urls = [
		`https://mempool.space/api/address/${address}`,
		`https://blockstream.info/api/address/${address}`
	];
	let lastError: unknown;
	for (const url of urls) {
		try {
			const response = await fetch(url, { headers: { Accept: 'application/json' } });
			if (!response.ok) throw new Error(String(response.status));
			const data = (await response.json()) as {
				chain_stats?: { tx_count?: number; funded_txo_sum?: number; spent_txo_sum?: number };
				mempool_stats?: { tx_count?: number; funded_txo_sum?: number; spent_txo_sum?: number };
			};
			const chain = data.chain_stats ?? {};
			const mempool = data.mempool_stats ?? {};
			const txCount = (chain.tx_count ?? 0) + (mempool.tx_count ?? 0);
			const sats =
				(chain.funded_txo_sum ?? 0) -
				(chain.spent_txo_sum ?? 0) +
				(mempool.funded_txo_sum ?? 0) -
				(mempool.spent_txo_sum ?? 0);
			return {
				label,
				address,
				txCount,
				balance: `${sats} sat`,
				source: new URL(url).host
			};
		} catch (error) {
			lastError = error;
		}
	}
	throw lastError instanceof Error ? lastError : new Error('btc lookup failed');
}

async function ethRpc(method: string, address: string): Promise<string> {
	const response = await fetch('https://ethereum-rpc.publicnode.com', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
		body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: [address, 'latest'] })
	});
	if (!response.ok) throw new Error(String(response.status));
	const data = (await response.json()) as { result?: string; error?: { message?: string } };
	if (!data.result) throw new Error(data.error?.message ?? 'eth lookup failed');
	return data.result;
}

async function ethStat(address: string): Promise<ChainStat> {
	const [balanceHex, nonceHex] = await Promise.all([
		ethRpc('eth_getBalance', address),
		ethRpc('eth_getTransactionCount', address)
	]);
	const wei = BigInt(balanceHex);
	const txCount = Number(BigInt(nonceHex));
	return {
		label: 'ETH',
		address,
		txCount,
		balance: `${wei.toString()} wei`,
		source: 'ethereum-rpc.publicnode.com'
	};
}

export async function lookupChain(addresses: {
	btc44: string;
	btc49: string;
	btc84: string;
	eth: string;
}): Promise<ChainStat[]> {
	return Promise.all([
		btcStat('BTC BIP44', addresses.btc44),
		btcStat('BTC BIP49', addresses.btc49),
		btcStat('BTC BIP84', addresses.btc84),
		ethStat(addresses.eth)
	]);
}
