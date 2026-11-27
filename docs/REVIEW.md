# Internal submission review — 27 November 2026

This review was performed by an AI agent assigned an independent, skeptical hackathon-judge role, separately from the implementation agent. A separate AI UI/UX role reviewed the interface. These are AI role reviews, not a human panel, official competition assessment, customer research or security audit. The findings below are the judge role’s findings; the UI/UX reviewer owns its own assessment.

## Verdict

The implementation has credible end-to-end evidence. The original consumer story was weaker: it did not explain why a host would pay someone to solve a fixed, publicly solvable puzzle. The defensible submission is a **playable prototype for prepaid game-completion rewards**, with the courier game as its example. No demand or anti-bot claim should be inferred.

## Priorities used for revision

| Priority | Finding | Required response |
|---|---|---|
| 0 | The opening hid the actual mechanism behind slogans. | State who funds, who plays, what is checked and when payout occurs. |
| 0 | The strongest evidence was buried behind practice. | Give reviewers a direct path to the recorded run, payout, demo and source. Keep recorded evidence separate from the visitor’s session. |
| 1 | Generic encouragement and repeated promises made the page feel manufactured. | Use concrete game instructions, progress, deadlines and outcomes. |
| 1 | Host, player and reviewer journeys competed. | Make practice, invitation creation/opening and evidence inspection distinct actions. |
| 1 | A list of transaction links required too much interpretation. | Explain funding, ER moves, settlement and claim as four checkable stages. |
| 1 | “Why MagicBlock is necessary” overstated what had been demonstrated. | Describe the actual ER execution and settlement role; do not imply an unmeasured latency advantage. |
| 2 | A refreshed interface can make existing demo captures misleading. | Label historical onchain footage and distinguish it from any new UI walkthrough. |

## Remaining limitations

The fixed public puzzle is bot-solvable. This verifies legal play, recipient authorization and payout rules, not human skill or identity. No interviews or customer adoption establish demand. The contract remains unaudited and upgradeable; the deployment is devnet only. Test counts do not establish production security.

## Acceptance checks

- A new visitor can understand the objective and start practice without a wallet.
- A reviewer can reach recorded funding, settlement and payout evidence without obtaining tokens.
- Every claim about transactions is tied to the recorded run or a newly recorded run, not to a UI simulation.
- Host instructions explain recipient, test reward, fees and deadlines before funding.
- Revised screenshots, demo labels and submission copy describe the same current product scope.
- Build, existing game/program tests and public deployment checks pass after the revision.

These checks are requirements, not a claim that this document independently executed all of them. See `VALIDATION.md` for executed verification.

## Follow-up review of the revised interface

The judge-role agent inspected the revised `src/main.jsx` and supplied desktop, mobile, host, evidence and claimed-account screenshots on 27 November. This was source and screenshot review, not an independently repeated funded transaction run.

The principal presentation findings are addressed:

- The game is visible immediately, with its objective, move budget and a clear practice action. The blocked-board marketing overlay and generic promise headlines are removed.
- Play, Host, Evidence and Rules are distinct destinations. The Host form exposes the recipient, reward, one-attempt rule and deadlines before funding.
- The Evidence page shows the recorded run's 28 moves, exact test reward and rejection count, followed by funding, delegation, settlement and payout links. It explicitly distinguishes this run from the visitor's practice.
- The source accepts an invitation URL or account address and completes practice automatically when the route finishes. The implementation agent reports browser verification of both behaviours; this reviewer did not independently execute those interactions.
- Desktop and mobile screenshots show concrete instructions and usable hierarchy without invented user, market or performance claims. The claimed-account view says that finalized state was loaded from Solana.

Both final source-level findings were addressed and rechecked in source: opening a different invitation clears the displayed receipts and latency; creating an invitation starts a new receipt list; returning to practice clears the challenge address and run evidence. The Host form now explicitly lists account rent alongside setup, delegation and transaction fees. This confirms the implemented changes, not an exhaustive concurrency or security review.

The replacement walkthrough is documented as 51 seconds, using current-UI practice and a separately identified historical devnet result. The original onchain recording remains separately labelled as the earlier interface. The refreshed recording is not presented as a new funded run. See `DEMO.md` for film provenance and `VALIDATION.md` for the implementation agent’s executed checks; this reviewer did not independently replay the finished film.

The prototype is now presented at a defensible scope. This review does not resolve the underlying customer-demand, bot-resistance or production-security limitations, and does not predict an official hackathon result.
