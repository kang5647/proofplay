# Validation

## Local checks

- Fifteen Node tests pass. Seven exercise browser-independent board rules; eight execute the compiled SBF artifact in LiteSVM.
- The full MagicSVM integration test passes: escrow -> recipient activation -> actual delegation -> 28 ER moves -> commit-and-undelegate -> base-layer claim with exact payout less transaction fee. This is local network emulation, not public devnet evidence.
- Production Vite build passes.
- Browser interaction: completed a 28-move practice route and then a separate real funded devnet route through UI controls. Browser run covered creation, activation/delegation, every move, settlement and claim; claimed state was correctly recovered on reload. The video and `browser-run.json` preserve that run. Practice completion explicitly says no tokens moved.

## What the tests demonstrate

Recipient and signer binding, no arbitrary score upload, legal adjacency and obstacles, sequence replay rejection, fixed move budget, deadline enforcement, protected earned rewards during the claim grace period, exact payout, duplicate-claim rejection, and sponsor refund rules.

Three payout-focused LiteSVM tests inject settled account fixtures to isolate payout guards. Their names explicitly say fixture. The separate MagicSVM test uses real delegation/settlement, without injected successful game state.

## Public devnet

Completed on 26 November 2026, Singapore time. The public run records 34 successful transactions (including funding, authorization, delegation, 28 ER moves, settlement and payout) and eight rejected transactions. The independent verifier passes: 28 legal moves, all deliveries, return to depot, finalized claimed state and an exact 10,000,000-lamport reward to the nominated player (fee accounted for separately).

Challenge: `AJaeHeu8QwAgBFyG5CvxU4VNuqEP5D8kBD3noJuXt8vW`.


The independent public run and refusal transactions are stored in `public/evidence/live.json` when complete. Run `npm run verify` to independently read finalized state, replay the route, inspect exact payout and base-layer rejection transactions, and check the delegation invocation. An absent or incomplete evidence file is a failure, never a successful offline fallback.

The public verifier trusts its RPC responses. It is not an independent validator or cryptographic light client. ER transaction history may have shorter retention than base-layer state; the verifier binds the durable final state and payout rather than claiming indefinite availability of every ER history entry.

## Dependencies and coverage limits

The production bundle uses Solana web3.js 1.98.4 for compatibility with the wallet transaction format. Its dependency tree currently reports moderate audit findings in legacy transitive RPC packages; the former high-severity Vite finding was removed by updating to 7.3.8. The app is a static devnet prototype, not an audited mainnet system. Do not infer security from the test count.

No user interviews, load testing, mainnet release, real-money economic review, external security audit or anti-bot proof has been completed. Responsive CSS includes mobile layout and touch controls; desktop UI was directly exercised. Additional small-screen browser QA should be distinguished from code review when recorded.

## UI revision — 27 November 2026

The contract and transaction instruction builders were unchanged. The game interface, host flow, evidence presentation and demo were revised after separate AI judge and UI/UX reviews (see REVIEW.md).

Executed through the browser at 1366×768 and 390×844 viewport overrides:
- Complete 28-move practice with keyboard input, automatic completion, four deliveries and no transaction claim.
- Touch-direction input, move counter updates and no horizontal page overflow at phone width.
- Early-end confirmation, cancellation, and distinct early-ended result.
- Invalid invitation error and successful full-URL loading of the existing finalized claimed account.
- Host rules/costs, direct evidence links, rejection disclosure and recorded/current-run separation.

`npm test` passed all 15 tests; production build passed. `npm run verify` re-read the finalized recorded account, legal route, exact payout and base-layer rejection evidence successfully. These checks do not constitute a fresh funded transaction run through the revised UI. Existing end-to-end onchain evidence and the original recording remain preserved.

The replacement film is a 51-second silent walkthrough. The earlier 74-second onchain film is labelled separately. See DEMO.md for provenance.
