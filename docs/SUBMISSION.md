# Solana Blitz V10 submission package

Target: **Friday, 27 November 2026, 22:00 Singapore / 14:00 UTC**. Source: event 17 in the organizer's live public `/api/events` response. Submit at https://build.magicblock.app/?stage=blitz#submit .

## Form copy

**Project name:** ProofPlay

**Description:**
ProofPlay is a working prototype for prepaid game-completion rewards. A host reserves devnet SOL for an invited wallet. In the sample courier game, the player visits four stops and returns home within 40 moves. The same Solana program checks the moves on MagicBlock’s Ephemeral Rollup and controls the escrow. The client never uploads a score. After the result settles to Solana, the invited player can claim the reward. Practice requires no wallet. The public evidence includes a completed 28-move run, exact 0.01 test-SOL payout, rejected invalid actions and a read-only verifier. The fixed puzzle is bot-solvable: this demonstrates enforced game and payout rules, not human identity or bot resistance.

**Suggested categories:** Games, Infra.

**Project website:** https://kang5647.github.io/proofplay/

**GitHub:** https://github.com/kang5647/proofplay

**Pitch & demo:** https://kang5647.github.io/proofplay/demo.html

**Explorer integration proof:** https://explorer.solana.com/tx/CLUJYiSxSGeVL1Kge9AGnbzf8oyCA66SYCtvKe8AJj8bS9brAzSTHxR4f1vFNxj7eXErnL6qdcdQLpjMyQVpqpq?cluster=devnet

This is the real MagicBlock delegation transaction. The evidence file also records the settled result and payout.

**Program address:** `CDszfAGqEWTviKM6m49Gqy6D39BwDFwYDsrSYc49hw3R`

**Additional information:**
Built during Blitz V10 with AI coding assistance. Intended as a playable integration prototype for builders experimenting with wallet-based game rewards; customer demand has not been validated. MagicBlock integration is Ephemeral Rollups via the Rust SDK: delegation, per-move transactions, and commit-and-undelegate. The client uses an application-scoped session authority. No VRF, privacy or Session Keys SDK integration is claimed. Testnet only, upgrade authority retained, public puzzle is automatable. See README, exact evidence and verification commands.

## Evidence and demo provenance

The onchain runs were completed on 26 November 2026 (Singapore). The interface and submission copy were revised after internal AI role reviews on 27 November. These are separate facts: an updated walkthrough or interface does not represent a new onchain run. See `docs/DEMO.md` for which footage and receipts support each claim.

## Human fields to fill

Select the actual V10 event, lead first/last name, contact email, country, role(s), and the connected wallet chosen to receive any organizer prize. That payout wallet is a human choice: **do not use the temporary development wallet by default**. Optional: X account and teammate Telegram handles. The package does not invent identity, consent or payout details.

## Submission check

- Website loads signed out, and practice completes.
- Public repository is accessible and `npm ci && npm test` passes.
- Demo URL plays without private Site access.
- Real MagicBlock delegation proof is accessible, with program address entered.
- `npm run verify` passes against current finalized devnet data.
- Description remains within what is actually demonstrated.
- Human fields and any form consent are reviewed by the entrant.

Preparing and publishing this package does not submit the entry or accept organizer terms.
