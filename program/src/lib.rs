use anchor_lang::prelude::*;
use ephemeral_rollups_sdk::anchor::{commit, delegate, ephemeral};
use ephemeral_rollups_sdk::cpi::DelegateConfig;
use ephemeral_rollups_sdk::ephem::MagicIntentBundleBuilder;

declare_id!("CDszfAGqEWTviKM6m49Gqy6D39BwDFwYDsrSYc49hw3R");
pub const START: u8 = 42;
pub const LIMIT: u8 = 40;
pub const BLOCKED: [u8; 8] = [8,9,10,17,24,25,33,39];
pub const DROPS: [u8;4] = [2,13,31,48];

#[ephemeral]
#[program]
pub mod proofplay {
    use super::*;
    pub fn create(ctx: Context<Create>, nonce: u64, recipient: Pubkey, reward: u64, expires: i64) -> Result<()> {
        let now = Clock::get()?.unix_timestamp;
        require!(reward > 0 && reward <= 1_000_000_000, Fault::BadReward);
        require!(expires > now + 60 && expires <= now + 7 * 86400, Fault::BadExpiry);
        require!(recipient != Pubkey::default(), Fault::Unauthorized);
        let c = &mut ctx.accounts.challenge;
        c.sponsor = ctx.accounts.sponsor.key(); c.recipient = recipient;
        c.nonce = nonce; c.reward = reward; c.expires = expires; c.position = START;
        c.bump = ctx.bumps.challenge;
        anchor_lang::system_program::transfer(CpiContext::new(ctx.accounts.system_program.key(), anchor_lang::system_program::Transfer { from: ctx.accounts.sponsor.to_account_info(), to: c.to_account_info() }), reward)?;
        Ok(())
    }
    pub fn activate(ctx: Context<Activate>, session: Pubkey) -> Result<()> {
        let c = &mut ctx.accounts.challenge;
        require!(c.status == 0, Fault::BadStatus);
        require!(Clock::get()?.unix_timestamp < c.expires, Fault::Expired);
        require!(session != Pubkey::default(), Fault::Unauthorized);
        c.session = session; c.status = 1;
        Ok(())
    }
    pub fn delegate(ctx: Context<DelegateChallenge>) -> Result<()> {
        // The macro temporarily changes owner during its CPI; validate the original data here.
        let c = Challenge::try_deserialize(&mut &ctx.accounts.pda.data.borrow()[..])?;
        require_keys_eq!(c.recipient, ctx.accounts.payer.key(), Fault::Unauthorized);
        require!(c.status == 1, Fault::BadStatus);
        require!(Clock::get()?.unix_timestamp < c.expires, Fault::Expired);
        let nonce = c.nonce.to_le_bytes();
        ctx.accounts.delegate_pda(&ctx.accounts.payer, &[b"challenge", c.sponsor.as_ref(), &nonce], DelegateConfig { validator: ctx.remaining_accounts.first().map(|a| a.key()), ..Default::default() })?;
        Ok(())
    }
    pub fn step(ctx: Context<Play>, direction: u8, expected_steps: u8) -> Result<()> {
        let c = &mut ctx.accounts.challenge;
        require!(c.status == 1, Fault::BadStatus);
        require!(Clock::get()?.unix_timestamp < c.expires, Fault::Expired);
        require!(ctx.accounts.actor.key() == c.session || ctx.accounts.actor.key() == c.recipient, Fault::Unauthorized);
        require!(c.steps == expected_steps, Fault::StaleMove);
        require!(c.steps < LIMIT, Fault::OutOfMoves);
        let next = next_cell(c.position, direction).ok_or(Fault::IllegalMove)?;
        let index = c.steps as usize; c.moves[index] = direction; c.steps += 1; c.position = next;
        for (i, tile) in DROPS.iter().enumerate() { if next == *tile { c.delivered |= 1 << i; } }
        Ok(())
    }
    pub fn settle(ctx: Context<Settle>) -> Result<()> {
        let c = &mut ctx.accounts.challenge;
        require!(c.status == 1, Fault::BadStatus);
        let now = Clock::get()?.unix_timestamp;
        let authorized = ctx.accounts.payer.key() == c.session || ctx.accounts.payer.key() == c.recipient;
        require!(authorized || now >= c.expires, Fault::Unauthorized);
        // Permissionless expiry recovery cannot turn an unfinished run into a winner.
        c.status = if now < c.expires && c.delivered == 15 && c.position == START && c.steps <= LIMIT { 2 } else { 3 };
        c.exit(&crate::ID)?;
        MagicIntentBundleBuilder::new(ctx.accounts.payer.to_account_info(), ctx.accounts.magic_context.to_account_info(), ctx.accounts.magic_program.to_account_info())
            .commit_and_undelegate(&[c.to_account_info()]).build_and_invoke()?;
        Ok(())
    }
    pub fn claim(ctx: Context<Claim>) -> Result<()> {
        let c = &mut ctx.accounts.challenge;
        require!(c.status == 2, Fault::NotEarned);
        require!(Clock::get()?.unix_timestamp < c.expires + 86400, Fault::Expired);
        let amount = c.reward; c.status = 4;
        c.sub_lamports(amount)?; ctx.accounts.recipient.add_lamports(amount)?;
        Ok(())
    }
    pub fn refund(ctx: Context<Refund>) -> Result<()> {
        let c = &mut ctx.accounts.challenge;
        let now = Clock::get()?.unix_timestamp;
        require!(c.status != 4 && c.status != 5, Fault::BadStatus);
        require!(c.status == 3 || (c.status != 2 && now >= c.expires) || now >= c.expires + 86400, Fault::NotExpired);
        let amount = c.reward; c.status = 5;
        c.sub_lamports(amount)?; ctx.accounts.sponsor.add_lamports(amount)?;
        Ok(())
    }
}

pub fn next_cell(pos: u8, dir: u8) -> Option<u8> {
    if pos >= 49 { return None; }
    let p = match dir { 0 if pos >= 7 => pos-7, 1 if pos%7<6 => pos+1, 2 if pos<42 => pos+7, 3 if pos%7>0 => pos-1, _ => return None };
    if BLOCKED.contains(&p) { None } else { Some(p) }
}

#[derive(Accounts)]
#[instruction(nonce: u64)]
pub struct Create<'info> {
    #[account(init, payer=sponsor, space=8+Challenge::INIT_SPACE, seeds=[b"challenge", sponsor.key().as_ref(), &nonce.to_le_bytes()], bump)]
    pub challenge: Account<'info, Challenge>,
    #[account(mut)] pub sponsor: Signer<'info>,
    pub system_program: Program<'info, System>,
}
#[derive(Accounts)]
pub struct Activate<'info> {
    #[account(mut, has_one=recipient, seeds=[b"challenge", challenge.sponsor.as_ref(), &challenge.nonce.to_le_bytes()], bump=challenge.bump)]
    pub challenge: Account<'info, Challenge>,
    pub recipient: Signer<'info>,
}
#[delegate]
#[derive(Accounts)]
pub struct DelegateChallenge<'info> {
    #[account(mut)] pub payer: Signer<'info>,
    /// CHECK: owner, PDA seeds, recipient and status are validated by handler and delegation CPI.
    #[account(mut, del, owner=crate::ID)] pub pda: UncheckedAccount<'info>,
}
#[derive(Accounts)]
pub struct Play<'info> {
    #[account(mut, seeds=[b"challenge", challenge.sponsor.as_ref(), &challenge.nonce.to_le_bytes()], bump=challenge.bump)]
    pub challenge: Account<'info, Challenge>,
    pub actor: Signer<'info>,
}
#[commit]
#[derive(Accounts)]
pub struct Settle<'info> {
    #[account(mut)] pub payer: Signer<'info>,
    #[account(mut, seeds=[b"challenge", challenge.sponsor.as_ref(), &challenge.nonce.to_le_bytes()], bump=challenge.bump)]
    pub challenge: Account<'info, Challenge>,
}
#[derive(Accounts)]
pub struct Claim<'info> {
    #[account(mut, has_one=recipient, seeds=[b"challenge", challenge.sponsor.as_ref(), &challenge.nonce.to_le_bytes()], bump=challenge.bump)]
    pub challenge: Account<'info, Challenge>,
    #[account(mut)] pub recipient: Signer<'info>,
}
#[derive(Accounts)]
pub struct Refund<'info> {
    #[account(mut, has_one=sponsor, seeds=[b"challenge", challenge.sponsor.as_ref(), &challenge.nonce.to_le_bytes()], bump=challenge.bump)]
    pub challenge: Account<'info, Challenge>,
    #[account(mut)] pub sponsor: Signer<'info>,
}
#[account]
#[derive(InitSpace)]
pub struct Challenge {
    pub sponsor: Pubkey, pub recipient: Pubkey, pub session: Pubkey,
    pub nonce: u64, pub reward: u64, pub expires: i64,
    pub position: u8, pub steps: u8, pub delivered: u8, pub status: u8, pub bump: u8,
    pub moves: [u8;40],
}
#[error_code]
pub enum Fault {
    #[msg("Reward must be between 1 lamport and 1 test SOL")] BadReward,
    #[msg("Choose an expiry between 1 minute and 7 days")] BadExpiry,
    #[msg("This signer is not authorized for this challenge")] Unauthorized,
    #[msg("This challenge is not in the required state")] BadStatus,
    #[msg("The challenge has expired")] Expired,
    #[msg("Move sequence is stale; reload the authoritative state")] StaleMove,
    #[msg("All 40 moves have been used")] OutOfMoves,
    #[msg("That move crosses a wall or the edge of the board")] IllegalMove,
    #[msg("Complete and settle the route before claiming")] NotEarned,
    #[msg("The reward is still reserved for the player")] NotExpired,
}
#[cfg(test)] mod tests {
    use super::*;
    #[test] fn boundaries() { assert_eq!(next_cell(0,0),None);assert_eq!(next_cell(6,1),None);assert_eq!(next_cell(48,2),None);assert_eq!(next_cell(42,3),None);assert_eq!(next_cell(49,0),None); }
    #[test] fn walls() { assert_eq!(next_cell(7,1),None);assert_eq!(next_cell(16,1),None);assert_eq!(next_cell(42,0),Some(35)); }
    #[test] fn directions() { for p in 0..49 {if BLOCKED.contains(&p){continue;} for d in 0..4 {if let Some(n)=next_cell(p,d) {assert_eq!(next_cell(n,(d+2)%4),Some(p));}}} }
}
