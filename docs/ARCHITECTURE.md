# Architecture and invariant map

## State and authority

One PDA per invitation: `["challenge", sponsor, nonce_le_u64]`. Its fixed 173 bytes include discriminator, sponsor, recipient, session, nonce, reward, expiration, position, steps, delivered mask, status, bump and 40 direction bytes. The account holds its rent plus the escrowed reward. No shared reward pool or client score API exists.

| Status | Meaning | Allowed next transition |
|---|---|---|
| 0 | Funded | Recipient activates; sponsor refunds after play expiry |
| 1 | Active | Authorized step; authorized settlement, or permissionless settlement after expiry |
| 2 | Earned, settled | Recipient claim during grace; sponsor refund after grace |
| 3 | Unsuccessful, settled | Sponsor refund |
| 4 | Claimed | Terminal |
| 5 | Refunded | Terminal |

Account ownership also matters. A delegated account is owned on the base layer by the MagicBlock delegation program. Base-layer payout/refund instructions require an Anchor `Account<Challenge>` owned by ProofPlay, so they cannot consume unsettled delegated state.

Create requires the sponsor signature. Activate requires the nominated recipient. Delegate validates recipient, active status and expiry; the SDK checks PDA derivation. Step accepts only the recipient or the session key recorded in that challenge, before expiry, with an exact expected sequence number. The program derives adjacency, collision, delivery and remaining moves. A session key cannot change the recipient, reward, nonce, deadline or payout destination.

Settle accepts the recipient/session, or any caller after expiry for recovery. Only a complete route settled before expiry becomes earned. It serializes the state before scheduling commit-and-undelegate. Claim requires the nominated recipient and earned status; status changes to terminal before lamports move, atomically. Refund requires the sponsor and an unsuccessful result or an eligible expiry. No function resets an attempt or edits terms.

## Chain routing

- Solana base RPC: MagicBlock’s public base-layer devnet RPC, `https://rpc.magicblock.app/devnet`. This is distinct from the ER endpoint. The official public Solana RPC throttled bulk deployment during this build.
- ER: `https://devnet-as.magicblock.app`.
- Validator: `MAS1Dt9qreoRMQ14YQuhg8UTZMMzDdKhmkZMECCzk57`, obtained from that endpoint's `getIdentity`.
- Program: `CDszfAGqEWTviKM6m49Gqy6D39BwDFwYDsrSYc49hw3R`.

Base-layer creation/activation/delegation use the player's or sponsor's wallet. Normal moves and settlement use the in-memory scoped session. Each move awaits confirmation and re-reads authoritative account state; a UI update is not a substitute for transaction success. Failed RPC reads show an error, not a fabricated completion.

## Economic and recovery boundaries

The reward is 1 lamport–1 devnet SOL. Creation allows a deadline between one minute and seven days; the web interface selects 24 hours. Earned claims close at `expires + 86400`. Setup also pays rent, the delegation deposit and a small test-token balance for the temporary session payer. The session's remaining tiny balance is not currently reclaimed by the UI. The challenge account stays for auditability, so its rent is not closed out.

Reload loses the browser session key. The durable recipient wallet can settle; if the wallet itself was temporary and lost, permissionless settlement after expiry followed by sponsor refund is the recovery path. An ER outage can delay recovery; no base-layer bypass of delegated state is claimed.

## Threats and exclusions

Checked: wrong recipient, wrong session signer, illegal moves, replayed sequence, exceeding budget, premature refund, wrong claimant, duplicate payout, expired claim. Local tests and public-network tests are separately described.

Not solved: bots, copied optimal routes, Sybil identities, compromised browsers/extensions, malicious program upgrades, ER liveness, public RPC integrity, scalable matchmaking, human identity, real-money compliance or economic incentives for a public competition. No sensitive player content is stored.
