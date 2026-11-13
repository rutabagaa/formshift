let JSDOM;for(const p of ['jsdom','/tmp/jsd/node_modules/jsdom']){try{JSDOM=require(p).JSDOM;break}catch(e){}}if(!JSDOM){console.log('jsdom required (npm i jsdom)');process.exit(1)}const fs=require('fs');
const dom=new JSDOM(fs.readFileSync(''+require('path').join(__dirname,'..','formshift_prototype.html')+'','utf8'),{runScripts:'dangerously',url:'http://localhost/',beforeParse(w){w.__FS_NOBOOT=true}});
const FS=dom.window.FS,D=FS.DATA;
function setForm(f){const F=D.FORMS[f],p=FS.state.player;Object.keys(F.parts).forEach(s=>FS.setPart(p,s,F.parts[s]));FS.setPart(p,'genitals',F.species+'_m');FS.setPart(p,'torso',F.torso);p.hp=FS.derive(p).maxHp;}
function bot(enemy,mode){FS.startCombat(enemy);let g=0,turns=0;while(FS.state.mode==='combat'&&g++<400){const cb=FS.state.combat;const E=D.ENEMIES[cb.enemyId];
 const hand=cb.hand.map((id,i)=>({id,i,c:D.CARDS[id]})).filter(x=>x.c.cost<=cb.energy&&!x.c.junk);
 const lustOK=E.lust.max>0&&mode!=='hp';
 const sc=x=>{let s=0;x.c.fx.forEach(f=>{if(f.k==='dmg')s+=f.n*(lustOK&&mode==='lust'?.5:1);if(f.k==='lust'&&lustOK)s+=f.n*(mode==='lust'?2:1.2);if(f.k==='block')s+=f.n*.5;if(f.k==='draw')s+=3;if(f.k==='selfLust')s+=FS.state.player.lust>60?-f.n:-f.n*.2;if(f.k==='heal')s+=f.n*.4});return s/Math.max(1,x.c.cost+.3)};
 hand.sort((a,b)=>sc(b)-sc(a));if(hand.length&&sc(hand[0])>0)FS.playCard(hand[0].i);else{if(!FS.endTurn()){const k=cb.hand.findIndex(id=>FS.isSexual(id));FS.playCard(Math.max(0,k))}turns++}}
 const r=FS.state.scene&&/win_/.test(FS.state.scene.id)?(FS.state.lastEnd):'lose';FS.state.mode='explore';FS.state.scene=null;return r}
const MODE=process.argv[2]||'mix';for(const f of Object.keys(D.FORMS)){let line=f.padEnd(7);for(const e of Object.keys(D.ENEMIES)){const res={hp:0,lust:0,lose:0};for(let i=0;i<40;i++){FS.newGame({seed:i+1});setForm(f);const p=FS.state.player;p.mental=70;if(FS.state.mode==='end')continue;const r=bot(e,MODE);res[r]=(res[r]||0)+1;FS.state.thief=null}
 line+=` ${e}:${res.hp+res.lust}/40(L${res.lust})`}console.log(line)}
console.log('--- detail human vs broker');
for(const e of ['constable','broker','huntress']){let hp=0,t=0,n=30;for(let i=0;i<n;i++){FS.newGame({seed:i+1});const p=FS.state.player;bot(e,MODE);hp+=FS.state.player.hp;t+=FS.state.log.filter(l=>/uses/.test(l)).length}console.log(e,'avg hp left',(hp/n).toFixed(1),'enemy actions logged',(t/n).toFixed(1))}
