// DEVNET ONLY. Usage: DEPLOYER_KEY=/absolute/devnet-key.json DEMO_KEYS=/private/directory node scripts/live-demo.mjs
import fs from 'node:fs';import path from 'node:path';import {SystemProgram,Keypair,Transaction} from '@solana/web3.js';
import * as c from '../src/chain.mjs';import {shortestRoute,replay,won} from '../src/game.mjs';
if(!process.env.DEPLOYER_KEY||!process.env.DEMO_KEYS)throw Error('Set DEPLOYER_KEY and DEMO_KEYS to private local paths. Never commit key files.');
const sponsor=Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(process.env.DEPLOYER_KEY))));
fs.mkdirSync(process.env.DEMO_KEYS,{recursive:true,mode:0o700});
function key(name){const p=path.join(process.env.DEMO_KEYS,name+'.json');if(fs.existsSync(p))return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(p))));const k=Keypair.generate();fs.writeFileSync(p,JSON.stringify([...k.secretKey]),{mode:0o600});return k;}
const player=key('player'),session=key('session'),stranger=key('stranger');
const file='public/evidence/live.json';
if(fs.existsSync(file)&&JSON.parse(fs.readFileSync(file)).verified)throw Error('Verified evidence already exists. Preserve it; use a separate run directory for another demonstration.');
const evidence={verified:false,network:'solana-devnet',er:c.ER_URL,program:c.PROGRAM.toBase58(),sponsor:sponsor.publicKey.toBase58(),recipient:player.publicKey.toBase58(),transactions:[],rejections:[],createdAt:new Date().toISOString()};
const save=()=>fs.writeFileSync(file,JSON.stringify(evidence,null,2)+'\n');
async function tx(label,ixs,signer,ephemeral=false){const signature=await c.send(ephemeral?c.er:c.base,ixs,signer,{ephemeral});evidence.transactions.push({label,signature,ephemeral});save();console.log(label,signature);return signature;}
async function rejected(label,ix,signer,ephemeral=false){const conn=ephemeral?c.er:c.base;const block=await conn.getLatestBlockhash(ephemeral?'processed':'confirmed');const t=new Transaction({...block,feePayer:signer.publicKey}).add(ix);t.sign(signer);const signature=await conn.sendRawTransaction(t.serialize(),{skipPreflight:true,maxRetries:3});let result;for(let i=0;i<60;i++){result=(await conn.getSignatureStatuses([signature])).value[0];if(result?.err&&(ephemeral||result.confirmationStatus==='confirmed'||result.confirmationStatus==='finalized'))break;await new Promise(r=>setTimeout(r,500));}if(!result?.err)throw Error(`Expected failure not confirmed: ${label} ${signature}`);evidence.rejections.push({label,signature,ephemeral,error:result.err});save();console.log('Rejected:',label,signature);}
await tx('Fund isolated devnet demo wallets',[...[[player,50_000_000],[session,10_000_000],[stranger,10_000_000]].map(([k,lamports])=>SystemProgram.transfer({fromPubkey:sponsor.publicKey,toPubkey:k.publicKey,lamports}))],sponsor);
const nonce=Date.now(),expires=Math.floor(Date.now()/1000)+86400,pda=c.challengePda(sponsor.publicKey,nonce);evidence.challenge=pda.toBase58();evidence.nonce=String(nonce);evidence.reward=10_000_000;save();
await tx('Reward escrowed for invited player',[c.createIx(sponsor.publicKey,player.publicKey,nonce,evidence.reward,expires)],sponsor);
await rejected('Sponsor cannot refund a live invitation',c.refundIx(pda,sponsor.publicKey),sponsor);
await rejected('An uninvited wallet cannot activate',c.activateIx(pda,stranger.publicKey,session.publicKey),stranger);
await tx('Player authorizes scoped session key',[c.activateIx(pda,player.publicKey,session.publicKey)],player);
await tx('Challenge delegated to MagicBlock Asia',[c.delegateIx(pda,player.publicKey)],player);
for(let i=0;i<40;i++){try{const a=await c.er.getAccountInfo(pda,'processed');if(a&&c.decode(a.data).status===1)break;}catch{}if(i===39)throw Error('ER account did not load');await new Promise(r=>setTimeout(r,500));}
await rejected('Unrelated signer cannot move the courier',c.stepIx(pda,stranger.publicKey,0,0),stranger,true);
await rejected('Illegal move across the board edge is rejected',c.stepIx(pda,session.publicKey,3,0),session,true);
const route=shortestRoute(),timings=[];
for(let i=0;i<route.length;i++){const begin=performance.now();await tx(`Move ${i+1} / ${route.length}`,[c.stepIx(pda,session.publicKey,route[i],i)],session,true);timings.push(Math.round(performance.now()-begin));if(i===0)await rejected('Replayed move sequence is rejected',c.stepIx(pda,session.publicKey,route[i],i),session,true);}
evidence.route=route;evidence.moveTimingsMs=timings;evidence.timingScope='send plus confirmation; one run, not a benchmark';save();
await tx('Earned result committed and undelegated',[c.settleIx(pda,session.publicKey)],session,true);
let settled;for(let i=0;i<100;i++){await new Promise(r=>setTimeout(r,700));const a=await c.base.getAccountInfo(pda,'confirmed');if(a?.owner.equals(c.PROGRAM)){settled=c.decode(a.data);break;}}
if(!settled||settled.status!==2||!won(replay(settled.moves)))throw Error('Expected settled successful route on Solana');
await rejected('Sponsor cannot take an earned reward',c.refundIx(pda,sponsor.publicKey),sponsor);
await rejected('Wrong wallet cannot claim the player reward',c.claimIx(pda,stranger.publicKey),stranger);
const before=await c.base.getBalance(player.publicKey);evidence.recipientBalanceBeforeClaim=before;
const claim=await tx('Escrowed reward paid to invited player',[c.claimIx(pda,player.publicKey)],player);evidence.claimSignature=claim;
evidence.recipientBalanceAfterClaim=await c.base.getBalance(player.publicKey);
await rejected('Duplicate payout is rejected',c.claimIx(pda,player.publicKey),player);
const final=await c.readChallenge(pda);if(final.status!==4||final.delegated)throw Error('Final claim state missing');
evidence.finalState=final;evidence.verified=true;evidence.completedAt=new Date().toISOString();save();console.log('Complete. Run npm run verify for independent read-only checks.');
