# Seedmonic

BIP39 wordlists and browser tools for [seedmonic.ru](https://seedmonic.ru/).

Russian version: [README.ru.md](README.ru.md).

Phrase checks, entropy conversion, address derivation, phrase generation, last-word recovery, and scam signals run in the browser. A mnemonic is not sent to a Seedmonic server and is not written into the URL.

## Tools

| Path | Purpose |
| --- | --- |
| `/bip39` | Search the 2048-word lists |
| `/phrase` | Validate a mnemonic and show entropy and 11-bit indexes |
| `/entropy` | Convert hex entropy and a mnemonic |
| `/derive` | Show the seed and the first BTC and ETH addresses |
| `/generate` | Create a 12- or 24-word phrase |
| `/recover` | List valid last words |
| `/scam` | Phrase signals, list checks, and optional network history |

The header shows whether the browser is online or offline. While it is online, the site warns not to enter a funded phrase.

## Privacy

- Calculations are client-side.
- Yandex Metrika session replay is disabled.
- Domain and address lists are downloaded, then matched locally.
- Network history is optional. It sends derived addresses, not the phrase, to public chain APIs.

Do not enter a funded seed phrase on an online, shared, or untrusted device.

## Development

```bash
yarn
yarn dev
yarn test
yarn check
yarn build
```

`yarn dev` serves the app at `http://localhost:3300`.

More detail: [docs/en.md](docs/en.md). Agent notes: [AGENTS.md](AGENTS.md). Site summary for language models: [llms.txt](llms.txt).

## License

MIT. See [LICENSE.md](LICENSE.md).
