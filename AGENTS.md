# Agent notes for Seedmonic

Seedmonic is a SvelteKit static site. Production is GitHub Pages at https://seedmonic.ru/. There is no application backend in production.

## Safety rules

- Never send a mnemonic, passphrase, seed, or private key to a server, log, analytics event, URL, or fixture committed to git.
- Do not turn Yandex Metrika `webvisor` back on.
- Keep secret inputs marked with `ym-hide-content` and `ym-disable-keys`.
- Network calls may send derived public addresses only, and only after an explicit user action.
- Do not add server routes that accept a mnemonic. The old lookup API was removed for that reason.
- A missing hit on a phishing or sanctions list is not a safety verdict. Keep that wording in the UI.

## Layout

- `src/routes/(content)/` — prerendered pages.
- `src/lib/crypto/` — BIP39 inspection, derivation, list matching, chain lookup.
- `src/lib/wordlists/` — the 10 BIP39 lists used by the UI. Prefer these lists over the copies bundled inside `bip39`.
- `src/lib/i18n/` — Russian and English UI strings.
- `docs/en.md` and `docs/ru.md` — human documentation.
- `llms.txt` and `static/llms.txt` — short site summary. Keep them in sync.

## Crypto rules

- Phrase indexes in `/phrase` are BIP39 indexes starting at 0. The wordlist page still numbers words from 1 to 2048.
- Normalize input with NFKD and split on Unicode whitespace, including the Japanese ideographic space.
- Generate phrases with `crypto.getRandomValues`, never `Math.random`.
- Standard first-address paths:
  - BTC `m/44'/0'/0'/0/0`, `m/49'/0'/0'/0/0`, `m/84'/0'/0'/0/0`
  - ETH `m/44'/60'/0'/0/0`
- Browser bundles need the `buffer` polyfill from `src/lib/crypto/polyfill.ts`. Vite aliases `crypto` and `assert` to the browser shims in `src/lib/crypto/`, and aliases `stream` and `events` to browser polyfills.
- Last-word recovery supports a missing final word only. Expected candidate counts: 12 words → 128, 24 words → 8.

## Checks

```bash
yarn test
yarn check
yarn build
```

The known vector is `abandon` × 11 + `about`:

- ETH `0x9858EfFD232B4033E47d90003D41EC34EcaEda94`
- BTC BIP84 `bc1qcr8te4kr609gcawutmrza0j4xv80jy8z306fyu`

## UI

Keep the dark monospace shell. UI language is Russian or English, stored in `localStorage` under `seedmonic-locale`. The network badge uses `navigator.onLine` and must not make a connectivity request.
