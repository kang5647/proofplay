# ProofPlay

**A playable prototype for prepaid game-completion rewards.**

A host reserves a reward for one invited wallet. The game checks that player’s moves on MagicBlock, then settles the result to Solana before payout. The courier puzzle is the sample game: four deliveries, a 40-move budget and a return to the depot.

The prototype demonstrates a reward rule enforced alongside game rules. It does not establish that players or hosts want this particular puzzle.

[Play the demo](https://kang5647.github.io/proofplay/) · [Watch the 65-second walkthrough](https://kang5647.github.io/proofplay/demo.html) · [MagicBlock documentation](https://docs.magicblock.gg/pages/ephemeral-rollups-ers/how-to-guide/anchor) · [Solana Blitz V10](https://luma.com/hedv5sgh)

## The problem and the scope

A host who accepts a client-submitted score must trust the client or operate a validation server. A player who earns a reward still relies on the host to pay it. Moving every gameplay action to the base layer adds transaction fees and, without a session, repeated signing friction.

ProofPlay binds a prepaid reward to published rules and an invited wallet. It validates the route in the same Solana program that controls the reward. The browser never submits a score. The initial customer hypothesis is a builder running wallet-based game quests who wants the game result and payout rule enforced together. No customer interviews or demand validation have been completed.

The challenge: visit four delivery stops on a 7×7 map and return to the depot within 40 moves. One funded invitation gives one attempt. An optimal route is 28 moves; the public puzzle is automatable. **Valid play is not proof of human identity or human skill.**

## Try it in a minute

1. Open the demo and start practice. No wallet is needed.
2. Use arrow keys, WASD, the touch controls or adjacent streets. Visit A–D, then return home.
3. Finish the route. Practice is explicitly local and has no payout.
4. Inspect the recorded run for integration evidence, or create a funded **devnet** invitation to execute your own run.

For a live run, connect Phantom/Solflare or create a temporary test wallet from the wallet panel. Fund it with devnet SOL from [the Solana faucet](https://faucet.solana.com). Temporary wallet keys exist only in tab memory and are lost on reload; use an extension for durable access. Never send real assets to a temporary wallet.

Create an invitation with a player address and a test reward. The invited player starts a MagicBlock session, plays, settles and claims. An invitation link contains the public challenge address, never a key. A temporary session key can move or end that one challenge; it cannot claim a reward. Reloading loses the session key, but the invited wallet can still settle the delegated run.

## Live integration proof

The recorded public devnet run completed on 26 November 2026 (Singapore): 28 ER moves, settlement, exact 0.01 test SOL payout, and eight rejected adversarial transactions. `npm run verify` independently rechecks finalized state and payout.

[Challenge account](https://explorer.solana.com/address/AJaeHeu8QwAgBFyG5CvxU4VNuqEP5D8kBD3noJuXt8vW?cluster=devnet) · [Reward payout](https://explorer.solana.com/tx/3EXUQZzdL8mksen43Mke8UZiaLnw6tLBGpXCNw3etwMBU29iZFUB9RakV9FPohvGEWqfqrRS38UABL9RXZYx64EC?cluster=devnet)

## What is implemented

- Rust/Anchor program: funded invitations, recipient authorization, scoped session key, legal movement, exact sequence checks, 40-move limit, completion calculation, MagicBlock delegation and commit/undelegation, payout and refund rules.
- Responsive React application: practice, keyboard/touch play, route display, manifest, invitation funding/loading, browser wallet and temporary devnet wallet, live state reads, settlement, claim, refund and transaction links.
- Read-only verifier: derived challenge address, finalized program-owned state, independent move replay, exact payout amount and recipient, rejection transactions and MagicBlock delegation invocation.
- Tests: JavaScript game invariants; compiled SBF execution in LiteSVM; a full local MagicSVM lifecycle with real delegation and settlement programs. Payout isolation tests label injected settled fixtures explicitly.

Public-network proof is recorded in `public/evidence/live.json` only after a complete successful run. `npm run verify` fails if evidence is absent or incomplete. A source program address alone does not establish deployment.

## Run and test

Node 22.12+ is required. The checked compiled artifact lets the JS/SBF tests run without installing the Solana toolchain:

```sh
npm ci
npm test
npm run dev
npm run build
npm run verify
```

`npm test` uses a fresh local program build when available, otherwise `artifacts/proofplay.so`. `artifacts/build-manifest.json` binds the recorded binary and source hashes. It does not assert cross-platform byte identity. `npm run verify` is a network check; unlike local tests it requires the public devnet evidence and reachable RPC history.

To rebuild the contract, install Agave/Solana CLI 3.1.9 (platform tools v1.52), then:

```sh
cargo build-sbf --manifest-path program/Cargo.toml
cargo +stable test --manifest-path program/integration/Cargo.toml -- --nocapture
```

The lockfiles pin Anchor 1.0.2 and compatible macro packages. Do not independently upgrade the macros: newer macros can generate APIs absent from the pinned runtime.

To reproduce a separate public devnet run, first deploy the compiled program to the declared address using its private program key, or replace the declared ID/client ID and build for your own program. Then:

```sh
DEPLOYER_KEY=/absolute/private/devnet-key.json \
DEMO_KEYS=/absolute/private/demo-wallets \
node scripts/live-demo.mjs
npm run verify
```

The script spends devnet tokens only, preserves transaction IDs as it runs, and refuses to overwrite completed evidence. Do not commit wallet keys. See [architecture and rules](docs/ARCHITECTURE.md) and [validation](docs/VALIDATION.md).

## What MagicBlock does here

The challenge account is created on Solana, delegated to the MagicBlock Asia devnet validator, and updated by the exact same SBF program on the ER. Every move is a signed, rule-checked transaction. A final commit-and-undelegate returns the result to Solana before the reward can be claimed.

Normal ER transactions currently have zero transaction fees. This does **not** make the lifecycle free: base-layer transactions, account rent, delegation deposits and settlement/session charges still apply. [MagicBlock fee documentation](https://docs.magicblock.gg/pages/ephemeral-rollups-ers/introduction/fees-and-commit-economics)

Privacy and randomness are not needed for this fixed public puzzle. We deliberately do not claim VRF, private play or the MagicBlock Session Keys SDK; the program implements its own narrowly scoped session authority.

## Review and demo provenance

The interface and pitch were reviewed in separate AI judge and UI/UX roles on 27 November 2026. This was an internal critique, not a human user study, official judging panel or external audit. See [review findings](docs/REVIEW.md). The recorded onchain runs occurred on 26 November; refreshing the interface does not turn those records into new transactions. See [demo provenance](docs/DEMO.md).

## Limits

Devnet only. No cash value, entry fees, gambling, tradeable token or real-money promises. The upgrade authority is retained during development, so the code is not immutable against its administrator. The program is unaudited. RPC reads are trusted, not light-client proofs. MagicBlock availability is required to settle delegated state. A public deterministic puzzle is bot-solvable; invitation gating is not Sybil resistance.

Play and settle before the 24-hour invitation deadline. An earned reward remains claimable for another 24 hours after that deadline; after the grace period the sponsor can reclaim it. An unsuccessful settled run can be refunded immediately. Fees and account rent are not returned as part of the reward refund.

Built for Solana Blitz V10, 20–27 November 2026, with AI coding assistance. [Attribution](docs/ATTRIBUTION.md) · MIT.


## Hosting and demo media

Canonical source: https://github.com/kang5647/proofplay . The `main` branch contains source, tests and submission documentation. GitHub Pages serves the built `gh-pages` branch. Demo video binaries are GitHub Release assets under `demo-v2`, outside Git history and outside the source checkout.

Run `npm ci`, `npm test`, and `npm run build` before publishing the generated `dist/` contents to `gh-pages`. `deployment/pages-workflow.yml` preserves the Actions workflow template; it is not active because the current GitHub authorization lacks workflow-write scope. If enabling Actions later, move it to `.github/workflows/pages.yml` with appropriate authorization and switch Pages to workflow deployment.
