// 執行：node --test
// 從 index.html 取出規則引擎，用 perft（走法總數）比對公認的標準答案。
const test=require('node:test'),assert=require('node:assert');
const html=require('fs').readFileSync(__dirname+'/../index.html','utf8');
const src=html.slice(html.indexOf('/* ENGINE-START'),html.indexOf('/* AI-END'));
const E=new Function(src+';return{initial,apply,legal,allMoves,inCheck,result,ai}')();
const A=E.ai();
const sq=t=>'abcdefgh'.indexOf(t[0])+8*(8-t[1]);
function fen(f){
  const [b,turn,castle,ep,half]=f.split(' ');
  return {b:[...b.replace(/\//g,'').replace(/\d/g,d=>' '.repeat(d))].map(c=>c===' '?'':(c<'a'?'w':'b')+c.toUpperCase()),turn,castle,ep:ep==='-'?-1:sq(ep),half:+half||0};
}
const perft=(s,d)=>d?E.allMoves(s).reduce((t,m)=>t+perft(E.apply(s,m),d-1),0):1;
function game(line,s=E.initial()){
  const h=[s];
  for(const t of line.split(' ')){
    const m=E.legal(h.at(-1),sq(t)).find(m=>m.to===sq(t.slice(2)));
    assert(m,'不合法：'+t);h.push(E.apply(h.at(-1),m));
  }
  return h;
}
for(const [name,f,counts] of [
  ['開局','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -',[20,400,8902,197281]],
  ['入堡、釘住','r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -',[48,2039,97862]],
  ['吃過路兵','8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -',[14,191,2812,43238]],
  ['升變','r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -',[6,264,9467]],
  ['升變與將軍','rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -',[44,1486,62379]],
])test('perft '+name,()=>counts.forEach((c,i)=>assert.equal(perft(fen(f),i+1),c)));
// 電腦棋手有自己的（較快的）走法產生器，用同一組答案驗證
test('電腦 perft',()=>{
  for(const [f,c] of [['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -',197281],['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -',43238]])assert.equal(A.perft(fen(f),4),c);
  for(const [f,c] of [['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -',97862],['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -',9467],['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -',62379]])assert.equal(A.perft(fen(f),3),c);
});
test('開局庫都是合法走法',()=>A.BOOK.forEach(l=>game(l)));
const think=(f,level,ms=400)=>{const m=A.think({past:[fen(f)],line:'x',level,ms});return 'abcdefgh'[m.from&7]+(8-(m.from>>3))+'abcdefgh'[m.to&7]+(8-(m.to>>3))};
test('大師找得到將死',()=>{
  assert.equal(think('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - -','master'),'a1a8');
});
test('大師能用一后將死單王',()=>{
  const h=[fen('8/8/8/3k4/8/8/8/KQ6 w - -')];
  while(!E.result(h)&&h.length<60){const s=h.at(-1),m=A.think({past:h.slice(-1-s.half),line:'x',level:'master',ms:40});h.push(E.apply(s,E.legal(s,m.from).find(x=>x.to===m.to&&x.promo===m.promo)))}
  assert.equal(E.result(h)?.why,'將死');
});
test('三種程度都只走合法的棋',()=>{
  const h=[E.initial()];let line='';
  for(let i=0;i<120&&!E.result(h);i++){
    const s=h.at(-1),m=A.think({past:h.slice(-1-s.half),line,level:['novice','expert','master'][i%3],ms:20});
    const f=E.legal(s,m.from).find(x=>x.to===m.to&&x.promo===m.promo);assert(f,JSON.stringify(m));
    line='x';h.push(E.apply(s,f));
  }
});
test('將死',()=>assert.deepEqual(E.result(game('f2f3 e7e5 g2g4 d8h4')),{win:'b',why:'將死'}));
test('逼和',()=>assert.match(E.result([fen('7k/5Q2/6K1/8/8/8/8/8 b - -')]).why,/逼和/));
test('三次重複',()=>{
  const h=game('g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8');
  assert.match(E.result(h).why,/三次/);assert.equal(E.result(h.slice(0,-1)),null);
});
test('子力不足與 50 回合',()=>{
  assert.match(E.result([fen('7k/8/8/8/8/8/8/KB6 w - -')]).why,/子力/);
  assert.equal(E.result([fen('7k/8/8/8/8/8/8/KR6 w - - - 0')]),null);
  assert.match(E.result([fen('7k/8/8/8/8/8/8/KR6 w - - 100')]).why,/50/);
});
