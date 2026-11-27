import {Buffer} from 'buffer';
import {PublicKey,Connection,Transaction,TransactionInstruction,SystemProgram,Keypair} from '@solana/web3.js';
import {sha256} from '@noble/hashes/sha256';
// MagicBlock PDA conventions, matching ephemeral-rollups-sdk 0.14.3 (MIT).
export const DELEGATION_PROGRAM_ID=new PublicKey('DELeGGvXpWV2fqJUhqcF5ZSYMS4JTLjteaAMARRSaeSh');
const MAGIC_PROGRAM_ID=new PublicKey('Magic11111111111111111111111111111111111111');
const MAGIC_CONTEXT_ID=new PublicKey('MagicContext1111111111111111111111111111111');
const delegationRecordPdaFromDelegatedAccount=p=>PublicKey.findProgramAddressSync([Buffer.from('delegation'),p.toBytes()],DELEGATION_PROGRAM_ID)[0];
const delegationMetadataPdaFromDelegatedAccount=p=>PublicKey.findProgramAddressSync([Buffer.from('delegation-metadata'),p.toBytes()],DELEGATION_PROGRAM_ID)[0];
const delegateBufferPdaFromDelegatedAccountAndOwnerProgram=(p,owner)=>PublicKey.findProgramAddressSync([Buffer.from('buffer'),p.toBytes()],owner)[0];
export {PublicKey,Keypair};
export const PROGRAM=new PublicKey('CDszfAGqEWTviKM6m49Gqy6D39BwDFwYDsrSYc49hw3R');
export const BASE_URL='https://rpc.magicblock.app/devnet',ER_URL='https://devnet-as.magicblock.app';
export const base=new Connection(BASE_URL,'confirmed'),er=new Connection(ER_URL,'processed');
export const VALIDATOR=new PublicKey('MAS1Dt9qreoRMQ14YQuhg8UTZMMzDdKhmkZMECCzk57');
export const disc=name=>Buffer.from(sha256(new TextEncoder().encode(name)).slice(0,8));
export function u64(x){const b=Buffer.alloc(8);b.writeBigUInt64LE(BigInt(x));return b;}
export function i64(x){const b=Buffer.alloc(8);b.writeBigInt64LE(BigInt(x));return b;}
export function challengePda(sponsor,nonce){return PublicKey.findProgramAddressSync([Buffer.from('challenge'),sponsor.toBuffer(),u64(nonce)],PROGRAM)[0];}
const meta=(pubkey,isSigner=false,isWritable=false)=>({pubkey:new PublicKey(pubkey),isSigner,isWritable});
export function instruction(name,keys,data=[]){return new TransactionInstruction({programId:PROGRAM,keys,data:Buffer.concat([disc(`global:${name}`),...data])});}
export function createIx(sponsor,recipient,nonce,reward,expires){return instruction('create',[meta(challengePda(sponsor,nonce),false,true),meta(sponsor,true,true),meta(SystemProgram.programId)],[u64(nonce),recipient.toBuffer(),u64(reward),i64(expires)]);}
export function activateIx(pda,recipient,session){return instruction('activate',[meta(pda,false,true),meta(recipient,true)],[session.toBuffer()]);}
export function delegateIx(pda,recipient){return instruction('delegate',[
 meta(recipient,true,true),meta(delegateBufferPdaFromDelegatedAccountAndOwnerProgram(pda,PROGRAM),false,true),meta(delegationRecordPdaFromDelegatedAccount(pda),false,true),meta(delegationMetadataPdaFromDelegatedAccount(pda),false,true),meta(pda,false,true),meta(PROGRAM),meta(DELEGATION_PROGRAM_ID),meta(SystemProgram.programId),meta(VALIDATOR)
 ]);}
export function stepIx(pda,actor,d,n){return instruction('step',[meta(pda,false,true),meta(actor,true)],[Buffer.from([d,n])]);}
export function settleIx(pda,actor){return instruction('settle',[meta(actor,true,true),meta(pda,false,true),meta(MAGIC_PROGRAM_ID),meta(MAGIC_CONTEXT_ID,false,true)]);}
export function claimIx(pda,recipient){return instruction('claim',[meta(pda,false,true),meta(recipient,true,true)]);}
export function refundIx(pda,sponsor){return instruction('refund',[meta(pda,false,true),meta(sponsor,true,true)]);}
export function decode(data){
 const b=Buffer.from(data);if(b.length!==173||!b.subarray(0,8).equals(disc('account:Challenge')))throw Error('Not a ProofPlay challenge account.');
 let o=8;const pk=()=>{const p=new PublicKey(b.subarray(o,o+32)).toBase58();o+=32;return p;};
 const sponsor=pk(),recipient=pk(),session=pk();const nonce=b.readBigUInt64LE(o).toString();o+=8;const reward=Number(b.readBigUInt64LE(o));o+=8;const expires=Number(b.readBigInt64LE(o));o+=8;
 const [position,steps,delivered,status,bump]=b.subarray(o,o+5);o+=5;
 if(steps>40)throw Error('Invalid move count.');
 return {sponsor,recipient,session,nonce,reward,expires,position,steps,delivered,status,bump,moves:[...b.subarray(o,o+steps)]};
}
export async function readChallenge(pda){
 const a=await base.getAccountInfo(pda);if(!a)throw Error('Challenge not found on Solana devnet.');
 const delegated=a.owner.equals(DELEGATION_PROGRAM_ID);
 if(!delegated&&!a.owner.equals(PROGRAM))throw Error('Unexpected challenge owner.');
 const live=delegated?await er.getAccountInfo(pda,'processed'):a;
 if(!live)throw Error('Challenge is still loading into MagicBlock. Retry in a moment.');
 return {...decode(live.data),delegated,address:pda.toBase58(),lamports:a.lamports};
}
export async function send(connection,ixs,signer,{ephemeral=false}={}){
 const block=await connection.getLatestBlockhash(ephemeral?'processed':'confirmed');
 let tx=new Transaction({...block,feePayer:signer.publicKey}).add(...ixs);
 if(signer.secretKey)tx.sign(signer);else tx=await signer.signTransaction(tx);
 const signature=await connection.sendRawTransaction(tx.serialize(),{skipPreflight:false,preflightCommitment:ephemeral?'processed':'confirmed',maxRetries:3});
 // Polling also works on ER endpoints whose websocket confirmation is unavailable.
 for(let i=0;i<80;i++){
  const s=(await connection.getSignatureStatuses([signature])).value[0];
  if(s?.err)throw Error(`Transaction failed: ${JSON.stringify(s.err)} (${signature})`);
  if(s&&(ephemeral||s.confirmationStatus==='confirmed'||s.confirmationStatus==='finalized'))return signature;
  await new Promise(r=>setTimeout(r,ephemeral?180:500));
 }
 throw Error(`Confirmation timed out. Check this transaction before retrying: ${signature}`);
}
export function explorer(signature,ephemeral=false){return `https://explorer.solana.com/tx/${signature}?cluster=${ephemeral?'custom&customUrl='+encodeURIComponent(ER_URL):'devnet'}`;}
export function accountUrl(address){return `https://explorer.solana.com/address/${address}?cluster=devnet`;}
