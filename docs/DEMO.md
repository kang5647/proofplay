# Demo provenance

Public player page: https://kang5647.github.io/proofplay/demo.html

Primary MP4: https://github.com/kang5647/proofplay/releases/download/demo-v1/proofplay-demo.mp4

## Current interface walkthrough — 27 November 2026

51 seconds, 1920×1080 H.264, silent with embedded explanatory captions and an optional WebVTT track. Actual UI screenshots are edited into a walkthrough; timing is editorial, not a transaction-latency benchmark.

The sequence shows the game, host form, condensed local practice, and completion in 28 moves. It then explicitly switches to a separate finalized devnet result and its transaction evidence. Practice sends no transactions. Loading the recorded account is a fresh read, not a new payout.

The recorded account is `AJaeHeu8QwAgBFyG5CvxU4VNuqEP5D8kBD3noJuXt8vW`. Its separate sponsor/player/session/stranger run is preserved in `public/evidence/live.json`. Caption text, durations and screenshot labels are in `public/evidence/demo-edit.json`.

## Original onchain walkthrough — 26 November 2026

The original approximately 74-second video is retained at https://github.com/kang5647/proofplay/releases/download/demo-v1/proofplay-onchain-recording.mp4 and inside a labelled disclosure on the demo page. It shows the earlier interface, uses synthetic macOS Samantha narration, and contains actual app captures with edited timing. It is implementation evidence, not footage of the revised interface.

The filmed browser run uses one temporary wallet as sponsor and recipient, explicitly a self-funded test. Challenge `HTXraktf2MnKxKQNrF2GA3paLQ2asmeMPDAVCjKLLm6Z` was created, activated, played for 28 MagicBlock moves, settled and claimed through UI controls. Its receipts remain in `public/evidence/browser-run.json`; the original narration/edit manifest is `public/evidence/onchain-edit.json`.

Neither recording uses mainnet or real-value tokens. The fixed game is bot-solvable; valid play is not evidence of human identity or skill.
