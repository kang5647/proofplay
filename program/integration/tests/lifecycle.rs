use anchor_lang::{prelude::Pubkey, InstructionData, ToAccountMetas, AccountDeserialize};
use magicsvm::{MagicSVM, TransactionTarget as Target};
use solana_address::Address;
use solana_instruction::{AccountMeta,Instruction};
use solana_keypair::Keypair;
use solana_message::Message;
use solana_signer::Signer;
use solana_transaction::Transaction;
use proofplay::{accounts, instruction, Challenge};
use ephemeral_rollups_sdk::{pda::*,consts::{MAGIC_CONTEXT_ID, MAGIC_PROGRAM_ID, DELEGATION_PROGRAM_ID}};
fn pk(a:Address)->Pubkey {Pubkey::new_from_array(a.to_bytes())}
fn addr(p:Pubkey)->Address {Address::new_from_array(p.to_bytes())}
fn ix(data:impl InstructionData, accounts:impl ToAccountMetas)->Instruction {
 Instruction{program_id:addr(proofplay::ID),data:data.data(),accounts:accounts.to_account_metas(None).into_iter().map(|m|AccountMeta{pubkey:addr(m.pubkey),is_signer:m.is_signer,is_writable:m.is_writable}).collect()}
}
fn send(s:&mut MagicSVM,t:Target,k:&Keypair,i:Instruction,label:&str){
 let tx=Transaction::new(&[k],Message::new(&[i],Some(&k.pubkey())),s.latest_blockhash_for(t));
 if let Err(e)=s.send_transaction_to(t,tx){panic!("{label}: {:?}\n{:?}",e.err,e.meta.logs)}
 s.expire_blockhash_for(t);
}
fn read(s:&MagicSVM,t:Target,a:Address)->Challenge{let ac=s.get_account_for(t,&a).unwrap();Challenge::try_deserialize(&mut &ac.data[..]).unwrap()}
#[test]
fn funded_route_delegates_plays_settles_and_pays(){
 let mut s=MagicSVM::new();let pid=addr(proofplay::ID);
 s.add_program_from_file(pid,std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../target/deploy/proofplay.so")).unwrap();
 let sponsor=Keypair::new();let player=Keypair::new();let session=Keypair::new();
 for k in [&sponsor,&player,&session]{s.airdrop(&k.pubkey(),2_000_000_000).unwrap();}
 let (pda,_)=Pubkey::find_program_address(&[b"challenge",player.pubkey().as_ref(),&1u64.to_le_bytes()],&proofplay::ID);
 // Use player as sponsor for a self-funded integration run. Separate identities are checked in LiteSVM.
 let a=addr(pda);let player_pk=pk(player.pubkey());
 let now=s.base().get_sysvar::<anchor_lang::prelude::Clock>().unix_timestamp;
 send(&mut s,Target::Base,&player,ix(instruction::Create{nonce:1,recipient:player_pk,reward:10_000_000,expires:now+3600},accounts::Create{challenge:pda,sponsor:player_pk,system_program:anchor_lang::system_program::ID}),"create");
 send(&mut s,Target::Base,&player,ix(instruction::Activate{session:pk(session.pubkey())},accounts::Activate{challenge:pda,recipient:player_pk}),"activate");
 let mut del=ix(instruction::Delegate{},accounts::DelegateChallenge{payer:player_pk,pda,buffer_pda:delegate_buffer_pda_from_delegated_account_and_owner_program(&pda,&proofplay::ID),delegation_record_pda:delegation_record_pda_from_delegated_account(&pda),delegation_metadata_pda:delegation_metadata_pda_from_delegated_account(&pda),owner_program:proofplay::ID,delegation_program:pk(DELEGATION_PROGRAM_ID),system_program:anchor_lang::system_program::ID});
 del.accounts.push(AccountMeta::new_readonly(s.validator_identity(),false));
 send(&mut s,Target::Base,&player,del,"delegate");
 assert_eq!(s.get_account_for(Target::Base,&a).unwrap().owner,DELEGATION_PROGRAM_ID);
 let route=[0,0,0,0,0,0,1,1,1,1,1,1,2,2,2,2,2,2,3,3,3,0,0,2,2,3,3,3];
 for (n,d) in route.into_iter().enumerate(){send(&mut s,Target::Ephemeral,&session,ix(instruction::Step{direction:d,expected_steps:n as u8},accounts::Play{challenge:pda,actor:pk(session.pubkey())}),"move");}
 let c=read(&s,Target::Ephemeral,a);assert_eq!((c.position,c.delivered,c.steps),(42,15,28));
 send(&mut s,Target::Ephemeral,&session,ix(instruction::Settle{},accounts::Settle{payer:pk(session.pubkey()),challenge:pda,magic_program:pk(MAGIC_PROGRAM_ID),magic_context:pk(MAGIC_CONTEXT_ID)}),"settle");
 assert_eq!(s.get_account_for(Target::Base,&a).unwrap().owner,pid);
 assert_eq!(read(&s,Target::Base,a).status,2);
 let before=s.get_account_for(Target::Base,&player.pubkey()).unwrap().lamports;
 send(&mut s,Target::Base,&player,ix(instruction::Claim{},accounts::Claim{challenge:pda,recipient:player_pk}),"claim");
 let after=s.get_account_for(Target::Base,&player.pubkey()).unwrap().lamports;
 assert_eq!(after-before,9_995_000);assert_eq!(read(&s,Target::Base,a).status,4);
 println!("PASS: funded -> delegated -> 28 ER moves -> undelegated -> 0.01 SOL payout; local MagicSVM, not public devnet");
}
