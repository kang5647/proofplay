# Dependencies and attribution

MagicBlock's official counter example informed the delegation and commit/undelegation integration pattern, not the game or product concept:
https://github.com/magicblock-labs/magicblock-engine-examples/tree/main/counter/anchor

The Rust program uses `ephemeral-rollups-sdk` 0.16.2 and Anchor 1.0.2. The small client-side PDA derivations in `src/chain.mjs` match the public seed conventions in MagicBlock's MIT-licensed TypeScript SDK 0.14.3. Constants are public network addresses. The game, reward state machine, interface, tests and submission materials were created for this project with AI coding assistance.

MagicBlock SDK license: https://github.com/magicblock-labs/ephemeral-rollups-sdk

React, Vite, Solana web3.js, noble hashes, Buffer, LiteSVM and MagicSVM retain their respective dependency licenses. Google Fonts supplies DM Sans and Manrope (SIL Open Font License). No competitor code, branding, artwork or private research is included.
