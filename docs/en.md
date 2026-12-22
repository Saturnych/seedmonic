# Seedmonic

Seedmonic is a static site with BIP39 wordlists and browser-only tools: [https://seedmonic.ru/](https://seedmonic.ru/).

Calculations stay in the browser. A phrase, passphrase, or seed is never placed in the URL and is never sent to the Seedmonic server. The production build is static GitHub Pages, so there is no application API.

## Tools

- `/bip39` — search the 2048-word lists. Display numbers are 1–2048.
- `/phrase` — length, wordlist membership, checksum, entropy, and 11-bit indexes. Phrase indexes are the BIP39 indexes, starting at 0.
- `/entropy` — hex entropy to mnemonic and back. Valid entropy sizes are 16, 20, 24, 28, and 32 bytes.
- `/derive` — optional passphrase, seed, and the first addresses:
  - BTC `m/44'/0'/0'/0/0`
  - BTC `m/49'/0'/0'/0/0`
  - BTC `m/84'/0'/0'/0/0`
  - ETH `m/44'/60'/0'/0/0`
- `/generate` — a new 12- or 24-word phrase from `crypto.getRandomValues`.
- `/recover` — valid last words when every other word is known. A 12-word phrase has 128 candidates. A 24-word phrase has 8.
- `/scam` — offline phrase signals, a short fraud guide, a domain or address list check, and an optional network-history check.

Wordlists: English, French, Czech, Chinese simplified, Chinese traditional, Italian, Japanese, Korean, Portuguese, Spanish.

## Network indicator

The header shows online or offline from `navigator.onLine`. It does not probe the network. While the browser is online, secret fields show a warning not to enter a funded phrase.

## Scam checks

Offline signals:

- unknown words, wrong length, bad checksum
- published test phrases, including `abandon` × 11 + `about`
- weak entropy: all zeros, one repeated byte, at most two unique bytes, or a sequential byte run

List checks download public lists and match locally:

- domains: MetaMask `eth-phishing-detect` `src/config.json`. A host or parent domain on the blacklist is reported. A whitelist entry wins. Fuzzy lookalike matching is not included. A miss does not mean the site is safe.
- addresses: OFAC ETH and BTC lists from `0xB10C/ofac-sanctioned-digital-currency-addresses`. This is a sanctions list, not a full scam database. ETH addresses are checked for format and EIP-55.

Network history runs only after a button press. It sends derived addresses, not the phrase, to `mempool.space` or `blockstream.info` and `ethereum-rpc.publicnode.com`. Only the first address of each standard path is checked. An empty history does not prove a phrase is safe. History on a phrase someone else provided usually means someone else can spend it.

List downloads and network history need a connection. Offline, those controls explain that the network is required.

## Privacy

Yandex Metrika session replay is off. Secret fields use `ym-hide-content` and `ym-disable-keys`. Do not log, store, or transmit mnemonics.

## Test vector

Phrase: `abandon` repeated 11 times, then `about`.

- entropy: `00000000000000000000000000000000`
- ETH: `0x9858EfFD232B4033E47d90003D41EC34EcaEda94`
- BTC BIP44: `1LqBGSKuX5yYUonjxT5qGfpUsXKYYWeabA`
- BTC BIP49: `37VucYSaXLCAsxYyAPfbSi9eh4iEcbShgf`
- BTC BIP84: `bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu`

## Development

```bash
yarn
yarn dev
yarn test
yarn check
yarn build
```

The dev server listens on port 3300.
