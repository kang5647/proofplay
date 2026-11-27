export const SIZE=7, START=42, LIMIT=40;
export const BLOCKED=new Set([8,9,10,17,24,25,33,39]);
export const DROPS=[2,13,31,48];
export const NAMES=['North market','East studio','Garden café','Harbour house'];
export function initial(){return {position:START,steps:0,delivered:0,moves:[],status:1};}
export function nextCell(p,d){
 if(!Number.isInteger(p)||p<0||p>=49||!Number.isInteger(d))return null;
 const n=d===0&&p>=7?p-7:d===1&&p%7<6?p+1:d===2&&p<42?p+7:d===3&&p%7>0?p-1:null;
 return n===null||BLOCKED.has(n)?null:n;
}
export function move(s,d,expected=s.steps){
 if(s.status!==1)throw Error('This run is no longer active.');
 if(expected!==s.steps)throw Error('Stale move sequence.');
 if(s.steps>=LIMIT)throw Error('All 40 moves have been used.');
 const n=nextCell(s.position,d);if(n===null)throw Error('That street is blocked. Try another direction.');
 const i=DROPS.indexOf(n);
 return {...s,position:n,steps:s.steps+1,delivered:i<0?s.delivered:s.delivered|(1<<i),moves:[...s.moves,d]};
}
export function won(s){return s.position===START&&s.delivered===15&&s.steps<=LIMIT;}
export function replay(moves){let s=initial();for(const d of moves)s=move(s,d);return s;}
export function shortestRoute(){
 const q=[{p:START,m:0,path:[]}],seen=new Set(['42:0']);
 for(let i=0;i<q.length;i++){const s=q[i];if(s.p===START&&s.m===15)return s.path;
 for(let d=0;d<4;d++){const p=nextCell(s.p,d);if(p===null)continue;const j=DROPS.indexOf(p),m=j<0?s.m:s.m|(1<<j),k=`${p}:${m}`;if(!seen.has(k)){seen.add(k);q.push({p,m,path:[...s.path,d]});}}}throw Error('No route');
}
export const countDrops=mask=>[0,1,2,3].filter(i=>mask&(1<<i)).length;
