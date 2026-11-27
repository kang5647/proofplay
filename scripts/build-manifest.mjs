import fs from 'node:fs';import {createHash} from 'node:crypto';
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const files=['program/src/lib.rs','program/Cargo.toml','program/Cargo.lock','artifacts/proofplay.so'];
fs.writeFileSync('artifacts/build-manifest.json',JSON.stringify({builtAt:new Date().toISOString(),toolchain:'Agave cargo-build-sbf 3.1.9, platform-tools v1.52, Anchor 1.0.2, ephemeral-rollups-sdk 0.16.2',files:Object.fromEntries(files.map(p=>[p,hash(p)])),note:'Hashes bind this checked source and recorded artifact. Cross-platform byte-for-byte reproducibility is not asserted.'},null,2)+'\n');
