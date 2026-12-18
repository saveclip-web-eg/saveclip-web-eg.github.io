(function(){
"use strict";
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
var GAMES=[],byId={};
function reg(g){GAMES.push(g);byId[g.id]=g}
var CATS=["All","Arcade","Puzzle","Board","Skill"];

/* ---------- helpers ---------- */
function canvas(stage,w,h){var c=el("canvas");c.width=w;c.height=h;c.style.width="min(100%,"+w+"px)";stage.appendChild(c);return c}
function loop(fn){var raf,last=performance.now(),dead=false;function f(t){if(dead)return;var dt=Math.min(.05,(t-last)/1000);last=t;fn(dt);raf=requestAnimationFrame(f)}raf=requestAnimationFrame(f);return function(){dead=true;cancelAnimationFrame(raf)}}
function typing(e){var t=e.target&&e.target.tagName;return t==="INPUT"||t==="TEXTAREA"}
function keys(map,prevent){function h(e){if(typing(e))return;var k=e.key;if(map[k]){map[k](e);if(prevent!==false)e.preventDefault()}}window.addEventListener("keydown",h);return function(){window.removeEventListener("keydown",h)}}
function swipe(node,cb){var sx,sy;function s(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY}function m(e){e.preventDefault()}function en(e){var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;if(Math.abs(dx)>Math.abs(dy))cb(dx>0?"right":"left");else cb(dy>0?"down":"up")}node.addEventListener("touchstart",s,{passive:true});node.addEventListener("touchmove",m,{passive:false});node.addEventListener("touchend",en);return function(){node.removeEventListener("touchstart",s);node.removeEventListener("touchmove",m);node.removeEventListener("touchend",en)}}
function dpad(stage,cb){var p=el("div","pad");[["u","▲","up"],["l","◀","left"],["d","▼","down"],["rt","▶","right"]].forEach(function(a){var b=el("button",a[0],a[1]);b.type="button";b.setAttribute("aria-label",a[2]);b.addEventListener("touchstart",function(e){e.preventDefault();cb(a[2])},{passive:false});b.addEventListener("click",function(){cb(a[2])});p.appendChild(b)});stage.parentNode.appendChild(p);return function(){p.remove()}}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function overlay(ctx,w,h,title,sub){ctx.fillStyle="rgba(10,6,40,.78)";ctx.fillRect(0,0,w,h);ctx.fillStyle="#fff";ctx.textAlign="center";ctx.font="bold 30px system-ui,sans-serif";ctx.fillText(title,w/2,h/2-8);ctx.font="16px system-ui,sans-serif";ctx.fillStyle="#ffcc29";ctx.fillText(sub,w/2,h/2+24)}
function cleanup(list){return function(){list.forEach(function(f){f&&f()})}}

/* ---------- Snake ---------- */
reg({id:"snake",title:"Snake",cat:"Arcade",icon:"🐍",grad:["#16a34a","#064e3b"],desc:"Eat the apples and grow longer without hitting yourself or the wall.",how:"Arrow keys or WASD. On a phone, swipe or use the buttons. Press Space to pause.",
init:function(st,api){var N=20,C=20,W=N*C,cv=canvas(st,W,W),x=cv.getContext("2d");var sn,dir,q,food,score,over,started,acc=0,speed=.11,paused=false;
function reset(){sn=[{x:10,y:10},{x:9,y:10},{x:8,y:10}];dir="right";q=[];score=0;over=false;started=false;acc=0;api.score(0);place()}
function place(){do{food={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}}while(sn.some(function(s){return s.x===food.x&&s.y===food.y}))}
function turn(d){var o={up:"down",down:"up",left:"right",right:"left"};var last=q.length?q[q.length-1]:dir;if(d===last||o[d]===last)return;if(over){reset();return}started=true;if(q.length<3)q.push(d)}
function step(){if(q.length)dir=q.shift();var h={x:sn[0].x,y:sn[0].y};if(dir==="up")h.y--;if(dir==="down")h.y++;if(dir==="left")h.x--;if(dir==="right")h.x++;
if(h.x<0||h.y<0||h.x>=N||h.y>=N||sn.some(function(s){return s.x===h.x&&s.y===h.y})){over=true;api.best(score);return}
sn.unshift(h);if(h.x===food.x&&h.y===food.y){score+=10;api.score(score);place()}else sn.pop()}
function draw(){var g=x.createLinearGradient(0,0,W,W);g.addColorStop(0,"#0b1f16");g.addColorStop(1,"#0a1a2a");x.fillStyle=g;x.fillRect(0,0,W,W);for(var i=0;i<N;i++)for(var j=0;j<N;j++){if((i+j)%2===0){x.fillStyle="rgba(255,255,255,.035)";x.fillRect(i*C,j*C,C,C)}}
var fx=food.x*C+C/2,fy=food.y*C+C/2+1,pu=1+Math.sin(Date.now()/220)*.06;x.save();x.translate(fx,fy);x.scale(pu,pu);x.fillStyle="rgba(239,68,68,.25)";x.beginPath();x.arc(0,0,C*.62,0,7);x.fill();x.fillStyle="#ef4444";x.beginPath();x.arc(0,1,C*.38,0,7);x.fill();x.fillStyle="rgba(255,255,255,.55)";x.beginPath();x.arc(-3,-2,2.4,0,7);x.fill();x.strokeStyle="#7c2d12";x.lineWidth=1.6;x.beginPath();x.moveTo(0,-C*.3);x.lineTo(1,-C*.5);x.stroke();x.fillStyle="#22c55e";x.beginPath();x.ellipse(5,-C*.42,4.5,2.2,-.5,0,7);x.fill();x.restore();
var L=sn.length;for(var i=L-1;i>=0;i--){var s=sn[i],t=i/Math.max(1,L-1),r=(C/2-1)*(1-.28*t);x.fillStyle="hsl("+(150-30*t)+",70%,"+(52-14*t)+"%)";if(i>0){var p=sn[i-1];x.fillRect(Math.min(s.x,p.x)*C+C/2-r,Math.min(s.y,p.y)*C+C/2-r,Math.abs(s.x-p.x)*C+2*r,Math.abs(s.y-p.y)*C+2*r)}x.beginPath();x.arc(s.x*C+C/2,s.y*C+C/2,r,0,7);x.fill()}
var h=sn[0],hx=h.x*C+C/2,hy=h.y*C+C/2,dx=dir==="left"?-1:dir==="right"?1:0,dy=dir==="up"?-1:dir==="down"?1:0;x.fillStyle="#fff";for(var e=-1;e<=1;e+=2){var ex=hx+dx*4+(-dy)*4*e,ey=hy+dy*4+dx*4*e;x.beginPath();x.arc(ex,ey,3,0,7);x.fill();x.fillStyle="#052e16";x.beginPath();x.arc(ex+dx*1,ey+dy*1,1.5,0,7);x.fill();x.fillStyle="#fff"}
if(!started&&!over)overlay(x,W,W,"Snake","Press an arrow key or swipe to start");if(over)overlay(x,W,W,"Game over","Score "+score+" · tap an arrow to retry")}
reset();var stop=loop(function(dt){if(started&&!over&&!paused){acc+=dt;while(acc>=speed){acc-=speed;step()}}draw()});
var fn=function(d){turn(d)};var k=keys({ArrowUp:function(){fn("up")},ArrowDown:function(){fn("down")},ArrowLeft:function(){fn("left")},ArrowRight:function(){fn("right")},w:function(){fn("up")},s:function(){fn("down")},a:function(){fn("left")},d:function(){fn("right")}," ":function(){paused=!paused}});
return cleanup([stop,k,swipe(cv,fn),dpad(st,fn)])}});

/* ---------- 2048 ---------- */
reg({id:"2048",title:"2048",cat:"Puzzle",icon:"🔢",grad:["#f59e0b","#b45309"],desc:"Slide and merge matching tiles to reach 2048.",how:"Arrow keys or WASD. On a phone swipe on the board. Tiles with the same number merge.",
init:function(st,api){var b=el("div","board2048");st.appendChild(b);var g,score,over,won=false;var col={0:"#cdc1b4",2:"#eee4da",4:"#ede0c8",8:"#f2b179",16:"#f59563",32:"#f67c5f",64:"#f65e3b",128:"#edcf72",256:"#edcc61",512:"#edc850",1024:"#edc53f",2048:"#edc22e"};
function reset(){won=false;g=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];score=0;over=false;add();add();api.score(0);draw()}
function add(){var e=[];for(var i=0;i<4;i++)for(var j=0;j<4;j++)if(!g[i][j])e.push([i,j]);if(!e.length)return;var p=e[Math.floor(Math.random()*e.length)];g[p[0]][p[1]]=Math.random()<.9?2:4}
function slide(r){var a=r.filter(Boolean),o=[];for(var i=0;i<a.length;i++){if(a[i]===a[i+1]){o.push(a[i]*2);score+=a[i]*2;i++}else o.push(a[i])}while(o.length<4)o.push(0);return o}
function move(d){if(over)return;var old=JSON.stringify(g),i,j,r;
if(d==="left")for(i=0;i<4;i++)g[i]=slide(g[i]);
if(d==="right")for(i=0;i<4;i++)g[i]=slide(g[i].slice().reverse()).reverse();
if(d==="up"||d==="down")for(j=0;j<4;j++){r=[g[0][j],g[1][j],g[2][j],g[3][j]];if(d==="down")r.reverse();r=slide(r);if(d==="down")r.reverse();for(i=0;i<4;i++)g[i][j]=r[i]}
if(JSON.stringify(g)!==old){add();api.score(score);api.best(score);if(!won&&g.some(function(r){return r.indexOf(2048)>-1})){won=true;api.msg("You made 2048! Keep going for a higher score.")}}draw();if(!can()){over=true;api.best(score);api.msg("No moves left. Final score "+score)}}
function can(){for(var i=0;i<4;i++)for(var j=0;j<4;j++){if(!g[i][j])return true;if(i<3&&g[i][j]===g[i+1][j])return true;if(j<3&&g[i][j]===g[i][j+1])return true}return false}
function draw(){b.innerHTML="";g.forEach(function(r){r.forEach(function(v){var c=el("div","c2048",v||"");c.style.background=col[v]||"#3c3a32";if(v>4)c.style.color="#fff";if(v>=1024)c.style.fontSize="clamp(16px,5.5vw,28px)";b.appendChild(c)})})}
reset();api.onRestart(function(){api.msg("");reset()});var fn=move;
return cleanup([keys({ArrowUp:function(){fn("up")},ArrowDown:function(){fn("down")},ArrowLeft:function(){fn("left")},ArrowRight:function(){fn("right")},w:function(){fn("up")},s:function(){fn("down")},a:function(){fn("left")},d:function(){fn("right")}}),swipe(b,fn)])}});

/* ---------- Memory ---------- */
reg({id:"memory",title:"Memory Match",cat:"Puzzle",icon:"🃏",grad:["#8b5cf6","#4c1d95"],desc:"Flip cards and find all the matching pairs in as few moves as you can.",how:"Tap two cards to flip them. Match all 8 pairs. Fewer moves means a higher score.",
init:function(st,api){var b=el("div","mem");st.appendChild(b);var em=["🍕","🚀","🐱","⚽","🎸","🌈","🍩","🦄"],cards,open,moves,matched,lock;
function reset(){var a=em.concat(em);for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}cards=a;open=[];moves=0;matched=0;lock=false;api.score(0);api.msg("");b.innerHTML="";a.forEach(function(v,i){var c=el("button","card","");c.type="button";c.setAttribute("aria-label","Card "+(i+1));c.onclick=function(){flip(i,c)};b.appendChild(c)})}
function flip(i,c){if(lock||c.classList.contains("up")||c.classList.contains("done"))return;c.classList.add("up");c.textContent=cards[i];open.push([i,c]);if(open.length===2){moves++;api.msg("Moves: "+moves);lock=true;var a=open[0],d=open[1];if(cards[a[0]]===cards[d[0]]){setTimeout(function(){a[1].classList.add("done");d[1].classList.add("done");open=[];lock=false;matched++;if(matched===8){var s=Math.max(10,200-moves*8);api.score(s);api.best(s);api.msg("You won in "+moves+" moves! Score "+s)}},350)}else setTimeout(function(){[a,d].forEach(function(z){z[1].classList.remove("up");z[1].textContent=""});open=[];lock=false},750)}}
reset();api.onRestart(reset);return function(){}}});

/* ---------- Tic Tac Toe ---------- */
reg({id:"tictactoe",title:"Tic Tac Toe",cat:"Board",icon:"❌",grad:["#0ea5e9","#1e3a8a"],desc:"Classic noughts and crosses against a computer that never makes mistakes. Can you draw?",how:"You are X. Tap a square. Win = 10 points, draw = 3 points.",
init:function(st,api){var b=el("div","ttt");st.appendChild(b);var s,total=0,end,L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function win(a){for(var i=0;i<8;i++){var l=L[i];if(a[l[0]]&&a[l[0]]===a[l[1]]&&a[l[1]]===a[l[2]])return a[l[0]]}return a.every(Boolean)?"d":null}
function mm(a,p){var w=win(a);if(w==="O")return 1;if(w==="X")return-1;if(w==="d")return 0;var best=p==="O"?-2:2;for(var i=0;i<9;i++)if(!a[i]){a[i]=p;var v=mm(a,p==="O"?"X":"O");a[i]="";if(p==="O"?v>best:v<best)best=v}return best}
function ai(){var best=-2,m=-1;for(var i=0;i<9;i++)if(!s[i]){s[i]="O";var v=mm(s,"X");s[i]="";if(v>best){best=v;m=i}}s[m]="O"}
function reset(){s=Array(9).fill("");end=false;api.msg("Your turn");draw()}
function draw(){b.innerHTML="";s.forEach(function(v,i){var c=el("button",v.toLowerCase(),v==="X"?"✕":v==="O"?"◯":"");c.type="button";c.setAttribute("aria-label","Square "+(i+1));c.onclick=function(){if(end){reset();return}if(s[i])return;s[i]="X";var w=win(s);if(!w){ai();w=win(s)}end=!!w;draw();if(w==="X"){total+=10;api.msg("You win!")}else if(w==="O")api.msg("Computer wins");else if(w==="d"){total+=3;api.msg("Draw")}if(w){api.score(total);api.best(total)}};b.appendChild(c)})}
reset();api.onRestart(reset);return function(){}}});

/* ---------- Connect Four ---------- */
reg({id:"connect4",title:"Connect Four",cat:"Board",icon:"🔴",grad:["#ef4444","#7f1d1d"],desc:"Drop discs and line up four in a row before the computer does.",how:"You are red. Tap a column to drop your disc. Get four in a row in any direction.",
init:function(st,api){var b=el("div","c4");st.appendChild(b);var g,end,total=0;
function reset(){g=[];for(var r=0;r<6;r++)g.push(Array(7).fill(""));end=false;api.msg("Your turn");draw()}
function drop(c,p){for(var r=5;r>=0;r--)if(!g[r][c]){g[r][c]=p;return r}return-1}
function four(p){for(var r=0;r<6;r++)for(var c=0;c<7;c++)[[0,1],[1,0],[1,1],[1,-1]].forEach(function(d){var k=0;for(var i=0;i<4;i++){var y=r+d[0]*i,x=c+d[1]*i;if(y>=0&&y<6&&x>=0&&x<7&&g[y][x]===p)k++}if(k===4)four.f=true});var f=!!four.f;four.f=false;return f}
function full(){return g[0].every(Boolean)}
function cols(){var a=[];for(var c=0;c<7;c++)if(!g[0][c])a.push(c);return a}
function aiMove(){var a=cols(),c,r;for(var i=0;i<a.length;i++){c=a[i];r=drop(c,"y");var w=four("y");g[r][c]="";if(w)return c}
for(i=0;i<a.length;i++){c=a[i];r=drop(c,"r");w=four("r");g[r][c]="";if(w)return c}
var safe=a.filter(function(c){var r=drop(c,"y");var bad=false;if(r>0){g[r-1][c]="r";bad=four("r");g[r-1][c]=""}g[r][c]="";return!bad});if(safe.length)a=safe;
var pref=[3,2,4,1,5,0,6];for(i=0;i<pref.length;i++)if(a.indexOf(pref[i])>-1&&Math.random()<.7)return pref[i];return a[Math.floor(Math.random()*a.length)]}
function draw(){b.innerHTML="";for(var r=0;r<6;r++)for(var c=0;c<7;c++){(function(r,c){var d=el("button",g[r][c]);d.type="button";d.setAttribute("aria-label","Column "+(c+1));d.onclick=function(){play(c)};b.appendChild(d)})(r,c)}}
function play(c){if(end){reset();return}if(g[0][c])return;drop(c,"r");if(four("r")){end=true;total+=10;api.score(total);api.best(total);api.msg("You win!");draw();return}if(full()){end=true;api.msg("Draw");draw();return}
var m=aiMove();drop(m,"y");if(four("y")){end=true;api.msg("Computer wins");draw();return}if(full()){end=true;api.msg("Draw")}draw()}
reset();api.onRestart(reset);return function(){}}});

/* ---------- Breakout ---------- */
reg({id:"breakout",title:"Brick Breaker",cat:"Arcade",icon:"🧱",grad:["#f43f5e","#881337"],desc:"Bounce the ball and smash every brick. Do not let it fall.",how:"Move the mouse, drag your finger, or use the left and right arrow keys. Tap or press Space to launch.",
init:function(st,api){var W=480,H=360,cv=canvas(st,W,H),x=cv.getContext("2d");var px,pw=80,ball,bricks,lives,score,state;var cols=["#ef4444","#f97316","#facc15","#22c55e","#38bdf8","#a78bfa"],kl=0,kr=0;
function reset(){px=W/2;lives=3;score=0;bricks=[];for(var r=0;r<6;r++)for(var c=0;c<10;c++)bricks.push({x:c*46+10,y:r*18+40,w:42,h:14,c:cols[r],a:true});serve();state="ready";api.score(0)}
function serve(){ball={x:px,y:H-40,vx:150,vy:-220,r:7}}
function pos(e){var t=e.touches?e.touches[0]:e,rc=cv.getBoundingClientRect();px=(t.clientX-rc.left)/rc.width*W}
function launch(){if(state==="ready")state="play";else if(state==="over"||state==="win")reset()}
function mv(e){pos(e);if(e.cancelable&&e.touches)e.preventDefault()}
cv.addEventListener("mousemove",mv);cv.addEventListener("touchmove",mv,{passive:false});cv.addEventListener("touchstart",function(e){pos(e);launch()},{passive:true});cv.addEventListener("mousedown",launch);
reset();
var stop=loop(function(dt){px+=(kr-kl)*320*dt;px=Math.max(pw/2,Math.min(W-pw/2,px));
if(state==="ready"){ball.x=px;ball.y=H-40}
if(state==="play"){ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;if(ball.x<ball.r){ball.x=ball.r;ball.vx*=-1}if(ball.x>W-ball.r){ball.x=W-ball.r;ball.vx*=-1}if(ball.y<ball.r){ball.y=ball.r;ball.vy*=-1}
if(ball.vy>0&&ball.y+ball.r>=H-24&&ball.y+ball.r<=H-10&&Math.abs(ball.x-px)<pw/2+ball.r){var o=(ball.x-px)/(pw/2);var sp=Math.min(400,Math.hypot(ball.vx,ball.vy)*1.02);ball.vx=o*sp*.85;ball.vy=-Math.sqrt(Math.max(sp*sp-ball.vx*ball.vx,2500));ball.y=H-24-ball.r}
for(var i=0;i<bricks.length;i++){var b=bricks[i];if(b.a&&ball.x>b.x-ball.r&&ball.x<b.x+b.w+ball.r&&ball.y>b.y-ball.r&&ball.y<b.y+b.h+ball.r){b.a=false;score+=10;api.score(score);var ox=Math.min(ball.x-(b.x-ball.r),b.x+b.w+ball.r-ball.x),oy=Math.min(ball.y-(b.y-ball.r),b.y+b.h+ball.r-ball.y);if(ox<oy)ball.vx*=-1;else ball.vy*=-1;break}}
if(!bricks.some(function(b){return b.a})){state="win";api.best(score)}
if(ball.y>H+10){lives--;if(lives<=0){state="over";api.best(score)}else{state="ready";serve()}}}
x.fillStyle="#0b1020";x.fillRect(0,0,W,H);bricks.forEach(function(b){if(b.a){x.fillStyle=b.c;rr(x,b.x,b.y,b.w,b.h,3);x.fill()}});
x.fillStyle="#fff";rr(x,px-pw/2,H-24,pw,10,5);x.fill();x.beginPath();x.arc(ball.x,ball.y,ball.r,0,7);x.fillStyle="#ffcc29";x.fill();
x.fillStyle="#fff";x.font="14px system-ui";x.textAlign="left";x.fillText("Lives: "+lives,10,20);
if(state==="ready")overlay(x,W,H,"Ready?","Tap or press Space to launch");if(state==="over")overlay(x,W,H,"Game over","Score "+score+" · tap to retry");if(state==="win")overlay(x,W,H,"You cleared it!","Score "+score+" · tap to play again")});
var k=function(e){if(typing(e))return;if(e.key==="ArrowLeft")kl=e.type==="keydown"?1:0;if(e.key==="ArrowRight")kr=e.type==="keydown"?1:0;if(e.key===" "&&e.type==="keydown")launch();if(e.key.indexOf("Arrow")===0||e.key===" ")e.preventDefault()};
window.addEventListener("keydown",k);window.addEventListener("keyup",k);
return cleanup([stop,function(){window.removeEventListener("keydown",k);window.removeEventListener("keyup",k)}])}});

/* ---------- Flappy ---------- */
reg({id:"flappy",title:"Flappy Bird",cat:"Skill",icon:"🐤",grad:["#38bdf8","#0369a1"],desc:"Tap to flap and squeeze through the pipes. Easy to learn, hard to master.",how:"Tap the screen, click, or press Space to flap.",
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");var y,vy,pipes,score,state,t;
function reset(){y=H/2;vy=0;pipes=[];score=0;state="ready";t=0;api.score(0)}
function flap(){if(state==="ready")state="play";if(state==="play")vy=-300;else if(state==="over"&&t>.5)reset()}
cv.addEventListener("mousedown",flap);cv.addEventListener("touchstart",function(e){e.preventDefault();flap()},{passive:false});reset();var spawn=0;
var stop=loop(function(dt){t+=dt;if(state==="play"){vy+=900*dt;y+=vy*dt;spawn-=dt;if(spawn<=0){spawn=1.5;pipes.push({x:W+20,g:110+Math.random()*(H-330),p:false})}
pipes.forEach(function(p){p.x-=120*dt;if(!p.p&&p.x+26<80){p.p=true;score++;api.score(score)}if(80+12>p.x&&80-12<p.x+52&&(y-12<p.g||y+12>p.g+130)){die()}});pipes=pipes.filter(function(p){return p.x>-60});if(y>H-40||y<-20)die()}
if(state==="ready"){y=H/2+Math.sin(performance.now()/200)*8}
function die(){if(state!=="over"){state="over";t=0;api.best(score)}}
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#5ec8ff");g.addColorStop(1,"#c8efff");x.fillStyle=g;x.fillRect(0,0,W,H);
pipes.forEach(function(p){x.fillStyle="#22a84a";x.fillRect(p.x,0,52,p.g);x.fillRect(p.x,p.g+130,52,H);x.fillStyle="#17803a";x.fillRect(p.x-3,p.g-18,58,18);x.fillRect(p.x-3,p.g+130,58,18)});
x.fillStyle="#d9b66b";x.fillRect(0,H-40,W,40);x.fillStyle="#7bc043";x.fillRect(0,H-40,W,8);
x.save();x.translate(80,y);x.rotate(Math.max(-.5,Math.min(1,vy/500)));x.font="28px serif";x.textAlign="center";x.textBaseline="middle";x.fillText("🐤",0,0);x.restore();
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 36px system-ui";x.textAlign="center";x.strokeText(score,W/2,60);x.fillText(score,W/2,60);
if(state==="ready")overlay(x,W,H,"Flappy Bird","Tap to start");if(state==="over")overlay(x,W,H,"Game over","Score "+score+" · tap to retry")});
return cleanup([stop,keys({" ":flap,ArrowUp:flap})])}});

/* ---------- Minesweeper ---------- */
reg({id:"minesweeper",title:"Minesweeper",cat:"Puzzle",icon:"💣",grad:["#64748b","#1e293b"],desc:"Clear the field without touching a mine. Numbers tell you how many mines are next to a square.",how:"Tap a square to open it. Use the flag button to switch to flag mode on a phone, or right-click on a computer.",
init:function(st,api){var N=9,M=10,b=el("div","ms");st.appendChild(b);var g,over,first,flag=false,t0,timer,left;
var fb=el("button","btn sec small","🚩 Flag mode: off");fb.type="button";fb.onclick=function(){flag=!flag;fb.textContent="🚩 Flag mode: "+(flag?"on":"off")};st.parentNode.appendChild(fb);fb.style.margin="10px auto 0";fb.style.display="block";
function reset(){g=[];for(var i=0;i<N*N;i++)g.push({m:false,o:false,f:false,n:0});over=false;first=true;left=M;clearInterval(timer);api.score(0);api.msg("Mines left: "+left);draw()}
function nb(i){var r=Math.floor(i/N),c=i%N,a=[];for(var dr=-1;dr<=1;dr++)for(var dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;var rr_=r+dr,cc=c+dc;if(rr_>=0&&rr_<N&&cc>=0&&cc<N)a.push(rr_*N+cc)}return a}
function seed(s){var p=0;while(p<M){var i=Math.floor(Math.random()*N*N);if(i===s||nb(s).indexOf(i)>-1||g[i].m)continue;g[i].m=true;p++}g.forEach(function(c,i){c.n=nb(i).filter(function(k){return g[k].m}).length});t0=Date.now();timer=setInterval(function(){},1000)}
function open(i){var c=g[i];if(c.o||c.f)return;c.o=true;if(c.m){over=true;clearInterval(timer);g.forEach(function(z){if(z.m)z.o=true});api.msg("Boom! You hit a mine.");return}if(c.n===0)nb(i).forEach(open)}
function check(){if(over)return;if(g.every(function(c){return c.m||c.o})){over=true;clearInterval(timer);var sec=Math.round((Date.now()-t0)/1000),s=Math.max(10,1000-sec*5);api.score(s);api.best(s);api.msg("You cleared it in "+sec+"s! Score "+s)}}
function act(i,fl){if(over){reset();return}var c=g[i];if(fl||flag){if(!c.o){c.f=!c.f;left+=c.f?-1:1;api.msg("Mines left: "+left)}}else{if(first){seed(i);first=false}open(i);check()}draw()}
function draw(){b.innerHTML="";g.forEach(function(c,i){var d=el("button",c.o?"o"+(c.m?" m":""):"",c.o?(c.m?"💣":(c.n?"<span class='n"+c.n+"'>"+c.n+"</span>":"")):(c.f?"🚩":""));d.type="button";d.setAttribute("aria-label","Square "+(i+1));d.onclick=function(){act(i,false)};d.oncontextmenu=function(e){e.preventDefault();act(i,true)};b.appendChild(d)})}
reset();api.onRestart(reset);return function(){clearInterval(timer);fb.remove()}}});

/* ---------- Whack-a-Mole ---------- */
reg({id:"mole",title:"Whack-a-Mole",cat:"Skill",icon:"🐹",grad:["#a16207","#422006"],desc:"Hit as many moles as you can in 30 seconds.",how:"Tap or click the moles when they pop up. Faster taps mean a higher score.",
init:function(st,api){var b=el("div","moles");st.appendChild(b);var hs=[],score,left,run,tm,sp,cur=-1;
for(var i=0;i<9;i++){(function(i){var h=el("button","hole","<span>🐹</span>");h.type="button";h.setAttribute("aria-label","Hole "+(i+1));h.onclick=function(){if(run&&i===cur){score++;api.score(score);h.classList.remove("up");cur=-1}};b.appendChild(h);hs.push(h)})(i)}
function pop(){if(!run)return;if(cur>-1)hs[cur].classList.remove("up");var n;do{n=Math.floor(Math.random()*9)}while(n===cur);cur=n;hs[n].classList.add("up");sp=setTimeout(pop,Math.max(380,800-score*8))}
function start(){clearInterval(tm);clearTimeout(sp);score=0;left=30;run=true;api.score(0);api.msg("Time: 30");pop();tm=setInterval(function(){left--;api.msg("Time: "+left);if(left<=0){run=false;clearInterval(tm);clearTimeout(sp);hs.forEach(function(h){h.classList.remove("up")});cur=-1;api.best(score);api.msg("Time is up! You hit "+score+" moles.")}},1000)}
api.msg("Press Restart to begin");api.onRestart(start);start();return function(){run=false;clearInterval(tm);clearTimeout(sp)}}});

/* ---------- Simon ---------- */
reg({id:"simon",title:"Simon Says",cat:"Skill",icon:"🎵",grad:["#14b8a6","#134e4a"],desc:"Watch the pattern, then repeat it. Each round adds one more step.",how:"Watch the colors light up, then tap them in the same order.",
init:function(st,api){var b=el("div","simon");st.appendChild(b);var cs=["#22c55e","#ef4444","#eab308","#3b82f6"],fr=[329.6,261.6,220,164.8],seq,pos,busy,ac;var bt=[];
function tone(i){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=fr[i];o.type="sine";g.gain.value=.15;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.25)}catch(e){}}
function lit(i,ms){bt[i].classList.add("lit");tone(i);setTimeout(function(){bt[i].classList.remove("lit")},ms||300)}
cs.forEach(function(c,i){var d=el("button");d.type="button";d.style.background=c;d.style.color=c;d.setAttribute("aria-label","Pad "+(i+1));d.onclick=function(){if(busy||!seq)return;lit(i,180);if(seq[pos]!==i){api.best(seq.length-1);api.msg(seq.length>1?"Wrong! You reached round "+(seq.length-1)+". Press Restart.":"Wrong pad. Press Restart to try again.");seq=null;return}pos++;if(pos===seq.length){api.score(seq.length);api.best(seq.length);setTimeout(next,700)}};b.appendChild(d);bt.push(d)});
var to=[];function next(){seq.push(Math.floor(Math.random()*4));pos=0;busy=true;api.msg("Round "+seq.length+": watch...");seq.forEach(function(s,k){to.push(setTimeout(function(){lit(s)},600+k*550))});to.push(setTimeout(function(){busy=false;api.msg("Your turn!")},600+seq.length*550))}
function start(){to.forEach(clearTimeout);to=[];seq=[];api.score(0);next()}
api.onRestart(start);start();return function(){to.forEach(clearTimeout)}}});

/* ---------- Pong ---------- */
reg({id:"pong",title:"Pong",cat:"Arcade",icon:"🏓",grad:["#6366f1","#312e81"],desc:"The original video game. Beat the computer to 7 points.",how:"Move the mouse, drag your finger or use the up and down arrow keys.",
init:function(st,api){var W=480,H=320,cv=canvas(st,W,H),x=cv.getContext("2d");var py,ay,ball,ps,as,state,ku=0,kd=0,pw=8,ph=60;
function reset(){py=H/2;ay=H/2;ps=0;as=0;state="ready";serve(1);api.score(0)}
function serve(d){ball={x:W/2,y:H/2,vx:230*d,vy:(Math.random()*2-1)*140}}
function pos(e){var t=e.touches?e.touches[0]:e,rc=cv.getBoundingClientRect();py=(t.clientY-rc.top)/rc.height*H;if(e.cancelable&&e.touches)e.preventDefault()}
function go(){if(state==="ready")state="play";else if(state==="over")reset()}
cv.addEventListener("mousemove",pos);cv.addEventListener("touchmove",pos,{passive:false});cv.addEventListener("touchstart",function(e){pos(e);go()},{passive:false});cv.addEventListener("mousedown",go);reset();
var stop=loop(function(dt){py+=(kd-ku)*320*dt;py=Math.max(ph/2,Math.min(H-ph/2,py));
if(state==="play"){ay+=Math.max(-190*dt,Math.min(190*dt,ball.y-ay));ay=Math.max(ph/2,Math.min(H-ph/2,ay));ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;if(ball.y<6||ball.y>H-6){ball.vy*=-1;ball.y=Math.max(6,Math.min(H-6,ball.y))}
if(ball.vx<0&&ball.x<24+6&&ball.x>12&&Math.abs(ball.y-py)<ph/2+6){ball.vx=Math.min(480,-ball.vx*1.06);ball.vy+=(ball.y-py)*4;ball.x=31}
if(ball.vx>0&&ball.x>W-30&&ball.x<W-12&&Math.abs(ball.y-ay)<ph/2+6){ball.vx=-Math.min(480,ball.vx*1.06);ball.vy+=(ball.y-ay)*4;ball.x=W-31}
if(ball.x<-10){as++;serve(1)}if(ball.x>W+10){ps++;api.score(ps);serve(-1)}
if(ps>=7||as>=7){state="over";api.best(ps)}}
x.fillStyle="#0b1020";x.fillRect(0,0,W,H);x.strokeStyle="#ffffff30";x.setLineDash([8,10]);x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,H);x.stroke();x.setLineDash([]);
x.fillStyle="#fff";x.fillRect(16,py-ph/2,pw,ph);x.fillRect(W-16-pw,ay-ph/2,pw,ph);x.beginPath();x.arc(ball.x,ball.y,6,0,7);x.fillStyle="#ffcc29";x.fill();
x.fillStyle="#ffffff90";x.font="bold 34px system-ui";x.textAlign="center";x.fillText(ps,W/2-50,44);x.fillText(as,W/2+50,44);
if(state==="ready")overlay(x,W,H,"Pong","Tap or press Space to start");if(state==="over")overlay(x,W,H,ps>=7?"You win!":"Computer wins","Tap to play again")});
var k=function(e){if(typing(e))return;if(e.key==="ArrowUp")ku=e.type==="keydown"?1:0;if(e.key==="ArrowDown")kd=e.type==="keydown"?1:0;if(e.key===" "&&e.type==="keydown")go();if(e.key.indexOf("Arrow")===0||e.key===" ")e.preventDefault()};
window.addEventListener("keydown",k);window.addEventListener("keyup",k);
return cleanup([stop,function(){window.removeEventListener("keydown",k);window.removeEventListener("keyup",k)}])}});



/* ---------- Sky Runner ---------- */
reg({id:"runner",init:function(st,api){var W=480,H=220,cv=canvas(st,W,H),x=cv.getContext("2d");var gy=170,p,obs,speed,score,state,t,spawn;
function reset(){p={y:gy,vy:0,on:true};obs=[];speed=220;score=0;state="ready";t=0;spawn=1}
function jump(){if(state==="ready")state="play";if(state==="play"&&p.on){p.vy=-520;p.on=false}else if(state==="over"&&t>.4)reset()}
cv.addEventListener("mousedown",jump);cv.addEventListener("touchstart",function(e){e.preventDefault();jump()},{passive:false});reset();
var stop=loop(function(dt){t+=dt;if(state==="play"){speed+=6*dt;score+=speed*dt/10;api.score(Math.floor(score));p.vy+=1500*dt;p.y+=p.vy*dt;if(p.y>=gy){p.y=gy;p.vy=0;p.on=true}spawn-=dt;if(spawn<=0){var h=24+Math.random()*26;obs.push({x:W+10,w:18+Math.random()*16,h:h});spawn=.9+Math.random()*1.1-Math.min(.4,speed/1500)}
obs.forEach(function(o){o.x-=speed*dt;if(o.x<60+24&&o.x+o.w>60&&p.y>gy-o.h+4&&state==="play"){state="over";t=0;api.best(Math.floor(score))}});obs=obs.filter(function(o){return o.x>-50})}
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#1e3a8a");g.addColorStop(1,"#60a5fa");x.fillStyle=g;x.fillRect(0,0,W,H);x.fillStyle="#ffffff40";x.beginPath();x.arc(380,50,22,0,7);x.fill();
x.fillStyle="#14532d";x.fillRect(0,gy+24,W,H-gy-24);x.fillStyle="#22c55e";x.fillRect(0,gy+24,W,6);
x.fillStyle="#ef4444";x.fillRect(Math.floor(-(performance.now()/4*speed/220))%40+0,0,0,0);
obs.forEach(function(o){x.fillStyle="#0f3d1e";rr(x,o.x,gy+24-o.h,o.w,o.h,4);x.fill()});
x.fillStyle="#ffcc29";rr(x,60,p.y,24,24,5);x.fill();x.fillStyle="#000";x.fillRect(75,p.y+7,4,4);
x.fillStyle="#fff";x.font="bold 16px system-ui";x.textAlign="right";x.fillText(Math.floor(score),W-12,24);
if(state==="ready")overlay(x,W,H,"Sky Runner","Tap or press Space to jump");if(state==="over")overlay(x,W,H,"Crash!","Score "+Math.floor(score)+" · tap to retry")});
return cleanup([stop,keys({" ":jump,ArrowUp:jump})])}});

/* ---------- Stack ---------- */
reg({id:"stack",init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");var blocks,cur,dir,score,state,sp,cam;var BH=22;
function reset(){blocks=[{x:80,w:160}];cur={x:0,w:160};dir=1;score=0;state="ready";sp=140;cam=0;api.score(0)}
function drop(){if(state==="ready")state="play";else if(state==="over"){reset();return}
if(state!=="play")return;var top=blocks[blocks.length-1],l=Math.max(cur.x,top.x),r=Math.min(cur.x+cur.w,top.x+top.w),w=r-l;
if(w<=2){state="over";api.best(score);return}if(Math.abs(cur.x-top.x)<5){l=top.x;w=top.w}blocks.push({x:l,w:w});score++;api.score(score);cur={x:dir>0?0:W-w,w:w};sp=Math.min(320,140+score*6)}
cv.addEventListener("mousedown",drop);cv.addEventListener("touchstart",function(e){e.preventDefault();drop()},{passive:false});reset();
var stop=loop(function(dt){if(state==="play"){cur.x+=dir*sp*dt;if(cur.x+cur.w>W){cur.x=W-cur.w;dir=-1}if(cur.x<0){cur.x=0;dir=1}}
var target=Math.max(0,(blocks.length-8)*BH);cam+=(target-cam)*Math.min(1,dt*6);
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#312e81");g.addColorStop(1,"#0ea5e9");x.fillStyle=g;x.fillRect(0,0,W,H);
function by(i){return H-40-(i+1)*BH+cam}
blocks.forEach(function(b,i){x.fillStyle="hsl("+((i*28)%360)+",75%,58%)";rr(x,b.x,by(i),b.w,BH-2,4);x.fill()});
if(state!=="over"){x.fillStyle="hsl("+((blocks.length*28)%360)+",75%,58%)";rr(x,cur.x,by(blocks.length),cur.w,BH-2,4);x.fill()}
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 36px system-ui";x.textAlign="center";x.strokeText(score,W/2,60);x.fillText(score,W/2,60);
if(state==="ready")overlay(x,W,H,"Stack","Tap to drop the block");if(state==="over")overlay(x,W,H,"Game over","Height "+score+" · tap to retry")});
return cleanup([stop,keys({" ":drop})])}});

/* ---------- Slide Puzzle ---------- */
reg({id:"slide",init:function(st,api){var b=el("div","slide");st.appendChild(b);var t,moves,done;
function reset(){t=[1,2,3,4,5,6,7,8,0];var e=8;for(var i=0;i<120;i++){var n=[];var r=Math.floor(e/3),c=e%3;if(r>0)n.push(e-3);if(r<2)n.push(e+3);if(c>0)n.push(e-1);if(c<2)n.push(e+1);var m=n[Math.floor(Math.random()*n.length)];t[e]=t[m];t[m]=0;e=m}
if(t.join()==="1,2,3,4,5,6,7,8,0")return reset();moves=0;done=false;api.score(0);api.msg("Moves: 0");draw()}
function draw(){b.innerHTML="";t.forEach(function(v,i){var d=el("button",v?"":"empty",v||"");d.type="button";d.setAttribute("aria-label",v?"Tile "+v:"Empty");d.onclick=function(){go(i)};b.appendChild(d)})}
function go(i){if(done)return;var e=t.indexOf(0),r=Math.floor(i/3),c=i%3,er=Math.floor(e/3),ec=e%3;if(Math.abs(r-er)+Math.abs(c-ec)!==1)return;t[e]=t[i];t[i]=0;moves++;api.msg("Moves: "+moves);draw();if(t.join()==="1,2,3,4,5,6,7,8,0"){done=true;var s=Math.max(10,500-moves*5);api.score(s);api.best(s);api.msg("Solved in "+moves+" moves! Score "+s)}}
reset();return function(){}}});

/* ---------- Blocks (falling blocks) ---------- */
reg({id:"blocks",init:function(st,api){var C=22,CW=10,CH=20,W=CW*C,H=CH*C,cv=canvas(st,W,H),x=cv.getContext("2d");
var S=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]]],col=["#22d3ee","#facc15","#a855f7","#3b82f6","#f97316","#22c55e","#ef4444"];
var g,p,score,lines,state,acc,drop;
function reset(){g=[];for(var r=0;r<CH;r++)g.push(Array(CW).fill(0));score=0;lines=0;state="ready";acc=0;drop=.7;api.score(0);spawn()}
function spawn(){var i=Math.floor(Math.random()*7);p={s:S[i].map(function(r){return r.slice()}),c:i+1,x:Math.floor((CW-S[i][0].length)/2),y:0};if(hit(p.s,p.x,p.y)){state="over";api.best(score)}}
function hit(s,px,py){for(var r=0;r<s.length;r++)for(var c=0;c<s[r].length;c++)if(s[r][c]){var X=px+c,Y=py+r;if(X<0||X>=CW||Y>=CH||(Y>=0&&g[Y][X]))return true}return false}
function rot(s){var R=s.length,Cc=s[0].length,o=[];for(var c=0;c<Cc;c++){o.push([]);for(var r=R-1;r>=0;r--)o[c].push(s[r][c])}return o}
function act(a){if(state==="over"){reset();return}if(state==="ready")state="play";if(state!=="play")return;
if(a==="left"&&!hit(p.s,p.x-1,p.y))p.x--;if(a==="right"&&!hit(p.s,p.x+1,p.y))p.x++;
if(a==="rotate"){var n=rot(p.s);for(var k=0,o=[0,-1,1,-2,2];k<5;k++)if(!hit(n,p.x+o[k],p.y)){p.s=n;p.x+=o[k];break}}
if(a==="down")step();if(a==="hard"){while(!hit(p.s,p.x,p.y+1))p.y++;step()}}
function step(){if(!hit(p.s,p.x,p.y+1)){p.y++;return}p.s.forEach(function(row,r){row.forEach(function(v,c){if(v&&p.y+r>=0)g[p.y+r][p.x+c]=p.c})});var n=0;for(var r=CH-1;r>=0;r--){if(g[r].every(Boolean)){g.splice(r,1);g.unshift(Array(CW).fill(0));n++;r++}}
if(n){lines+=n;score+=[0,100,300,500,800][n];api.score(score);api.best(score);drop=Math.max(.12,.7-Math.floor(lines/10)*.06)}spawn()}
reset();var stop=loop(function(dt){if(state==="play"){acc+=dt;if(acc>=drop){acc=0;step()}}
x.fillStyle="#0b1020";x.fillRect(0,0,W,H);x.strokeStyle="#ffffff0d";for(var i=1;i<CW;i++){x.beginPath();x.moveTo(i*C,0);x.lineTo(i*C,H);x.stroke()}
function cell(X,Y,c,gh){var px_=X*C+1,py_=Y*C+1,w=C-2;if(gh){x.strokeStyle=col[c-1]+"88";x.lineWidth=1.5;rr(x,px_+1,py_+1,w-2,w-2,4);x.stroke();return}var g_=x.createLinearGradient(px_,py_,px_,py_+w);g_.addColorStop(0,"#ffffffcc");g_.addColorStop(.18,col[c-1]);g_.addColorStop(1,col[c-1]);x.fillStyle=g_;rr(x,px_,py_,w,w,4);x.fill();x.fillStyle="rgba(0,0,0,.22)";x.fillRect(px_+2,py_+w-4,w-4,3)}
g.forEach(function(row,r){row.forEach(function(v,c){if(v)cell(c,r,v)})});
if(state!=="over"){var gy=p.y;while(!hit(p.s,p.x,gy+1))gy++;if(gy>p.y)p.s.forEach(function(row,r){row.forEach(function(v,c){if(v)cell(p.x+c,gy+r,p.c,true)})});p.s.forEach(function(row,r){row.forEach(function(v,c){if(v)cell(p.x+c,p.y+r,p.c)})})}
if(state==="ready")overlay(x,W,H,"Blocks","Tap a button or press an arrow key");if(state==="over")overlay(x,W,H,"Game over","Score "+score+" · tap to retry")});
var bar=el("div","pad bar5");[["◀","left"],["⟳","rotate"],["▶","right"],["▼","down"],["⤓","hard"]].forEach(function(a){var bt=el("button",null,a[0]);bt.type="button";bt.setAttribute("aria-label",a[1]);bt.addEventListener("touchstart",function(e){e.preventDefault();act(a[1])},{passive:false});bt.addEventListener("click",function(){act(a[1])});bar.appendChild(bt)});st.parentNode.appendChild(bar);
return cleanup([stop,function(){bar.remove()},keys({ArrowLeft:function(){act("left")},ArrowRight:function(){act("right")},ArrowDown:function(){act("down")},ArrowUp:function(){act("rotate")}," ":function(){act("hard")}}),swipe(cv,function(d){act(d==="up"?"rotate":d==="down"?"hard":d)})])}});

/* ---------- Traffic Racer ---------- */
reg({id:"racer",init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");var L=3,LW=W/L,lane,px,cars,speed,score,state,off,sp,t;
function reset(){lane=1;px=LW*1.5;cars=[];speed=200;score=0;state="ready";off=0;sp=.8;t=0;api.score(0)}
function mv(d){if(state==="over"){if(t>.4)reset();return}if(state==="ready")state="play";lane=Math.max(0,Math.min(L-1,lane+d))}
cv.addEventListener("mousedown",function(e){var r=cv.getBoundingClientRect();mv(e.clientX-r.left<r.width/2?-1:1)});
cv.addEventListener("touchstart",function(e){e.preventDefault();var r=cv.getBoundingClientRect();mv(e.touches[0].clientX-r.left<r.width/2?-1:1)},{passive:false});reset();
function car(cx,cy,c){x.fillStyle=c;rr(x,cx-18,cy-30,36,60,8);x.fill();x.fillStyle="#0008";rr(x,cx-13,cy-16,26,14,3);x.fill();rr(x,cx-13,cy+8,26,10,3);x.fill()}
var stop=loop(function(dt){t+=dt;px+=((lane+.5)*LW-px)*Math.min(1,dt*14);
if(state==="play"){speed+=5*dt;off=(off+speed*dt)%60;score+=speed*dt/20;api.score(Math.floor(score));sp-=dt;if(sp<=0){var l=Math.floor(Math.random()*L);cars.push({l:l,y:-40,c:["#ef4444","#22c55e","#a855f7","#f97316"][Math.floor(Math.random()*4)]});sp=Math.max(.35,.9-speed/700)}
cars.forEach(function(c){c.y+=(speed*.55)*dt;if(Math.abs(c.y-(H-90))<52&&Math.abs((c.l+.5)*LW-px)<30){state="over";t=0;api.best(Math.floor(score))}});cars=cars.filter(function(c){return c.y<H+50})}
x.fillStyle="#1f2937";x.fillRect(0,0,W,H);x.fillStyle="#065f46";x.fillRect(0,0,6,H);x.fillRect(W-6,0,6,H);x.fillStyle="#fbbf24";
for(var i=1;i<L;i++)for(var y=-60+off;y<H;y+=60)x.fillRect(i*LW-2,y,4,30);
cars.forEach(function(c){car((c.l+.5)*LW,c.y,c.c)});car(px,H-90,"#facc15");
x.fillStyle="#fff";x.font="bold 18px system-ui";x.textAlign="left";x.fillText(Math.floor(score)+" m",12,28);
if(state==="ready")overlay(x,W,H,"Traffic Racer","Tap left or right to change lane");if(state==="over")overlay(x,W,H,"Crash!","Distance "+Math.floor(score)+" m · tap to retry")});
return cleanup([stop,keys({ArrowLeft:function(){mv(-1)},ArrowRight:function(){mv(1)},a:function(){mv(-1)},d:function(){mv(1)}})])}});

/* ---------- Space Shooter ---------- */
reg({id:"shooter",init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");var px,bul,en,score,lives,state,fire,spn,kl=0,kr=0,stars=[],t;for(var i=0;i<40;i++)stars.push([Math.random()*W,Math.random()*H,Math.random()*2+.5]);
function reset(){px=W/2;bul=[];en=[];score=0;lives=3;state="ready";fire=0;spn=1;t=0;api.score(0)}
function pos(e){var q=e.touches?e.touches[0]:e,r=cv.getBoundingClientRect();px=(q.clientX-r.left)/r.width*W;if(state==="ready")state="play";if(e.cancelable&&e.touches)e.preventDefault()}
function go(){if(state==="ready")state="play";else if(state==="over"&&t>.4)reset()}
cv.addEventListener("mousemove",pos);cv.addEventListener("touchmove",pos,{passive:false});cv.addEventListener("touchstart",function(e){pos(e);go()},{passive:false});cv.addEventListener("mousedown",go);reset();
var stop=loop(function(dt){t+=dt;px+=(kr-kl)*280*dt;px=Math.max(18,Math.min(W-18,px));stars.forEach(function(s){s[1]+=s[2]*30*dt;if(s[1]>H)s[1]=0});
if(state==="play"){fire-=dt;if(fire<=0){bul.push({x:px,y:H-60});fire=.22}spn-=dt;if(spn<=0){en.push({x:20+Math.random()*(W-40),y:-20,v:70+Math.min(120,score*1.5),r:14+Math.random()*8});spn=Math.max(.35,1-score/150)}
bul.forEach(function(b){b.y-=420*dt});en.forEach(function(e){e.y+=e.v*dt});
bul.forEach(function(b){en.forEach(function(e){if(!e.d&&!b.d&&Math.hypot(b.x-e.x,b.y-e.y)<e.r+4){e.d=1;b.d=1;score+=10;api.score(score)}})});
en.forEach(function(e){if(!e.d&&Math.hypot(px-e.x,H-50-e.y)<e.r+14){e.d=1;lives--}else if(!e.d&&e.y>H+20){e.d=1;lives--}});
if(lives<=0){state="over";t=0;api.best(score)}
bul=bul.filter(function(b){return!b.d&&b.y>-10});en=en.filter(function(e){return!e.d})}
x.fillStyle="#050816";x.fillRect(0,0,W,H);x.fillStyle="#fff";stars.forEach(function(s){x.fillRect(s[0],s[1],s[2],s[2])});
x.fillStyle="#fde047";bul.forEach(function(b){x.fillRect(b.x-2,b.y-8,4,12)});
en.forEach(function(e){x.fillStyle="#ef4444";x.beginPath();x.arc(e.x,e.y,e.r,0,7);x.fill();x.fillStyle="#7f1d1d";x.beginPath();x.arc(e.x-e.r/3,e.y-2,3,0,7);x.arc(e.x+e.r/3,e.y-2,3,0,7);x.fill()});
x.fillStyle="#38bdf8";x.beginPath();x.moveTo(px,H-72);x.lineTo(px+18,H-36);x.lineTo(px,H-44);x.lineTo(px-18,H-36);x.closePath();x.fill();
x.fillStyle="#fff";x.font="bold 16px system-ui";x.textAlign="left";x.fillText("Score "+score,10,24);x.textAlign="right";x.fillText("Lives "+lives,W-10,24);
if(state==="ready")overlay(x,W,H,"Space Shooter","Drag to move. Your ship fires by itself.");if(state==="over")overlay(x,W,H,"Game over","Score "+score+" · tap to retry")});
var k=function(e){if(typing(e))return;if(e.key==="ArrowLeft")kl=e.type==="keydown"?1:0;if(e.key==="ArrowRight")kr=e.type==="keydown"?1:0;if(e.type==="keydown"&&(e.key==="ArrowLeft"||e.key==="ArrowRight"||e.key===" ")){if(e.key===" ")go();else if(state==="ready")state="play";e.preventDefault()}};
window.addEventListener("keydown",k);window.addEventListener("keyup",k);
return cleanup([stop,function(){window.removeEventListener("keydown",k);window.removeEventListener("keyup",k)}])}});

/* ---------- Penalty Kicks ---------- */
reg({id:"penalty",init:function(st,api){var W=320,H=400,cv=canvas(st,W,H),x=cv.getContext("2d");var G={x:40,y:70,w:240,h:110},shots,goals,state,ball,kx,tx,ty,phase,t,msg,key;
function reset(){shots=0;goals=0;state="aim";ball={x:W/2,y:H-60,s:1};kx=W/2;phase=0;t=0;msg="";api.score(0)}
function shoot(e){if(state==="over"){reset();return}if(state!=="aim")return;var r=cv.getBoundingClientRect(),q=e.touches?e.touches[0]:e;tx=(q.clientX-r.left)/r.width*W;ty=(q.clientY-r.top)/r.height*H;if(ty>G.y+G.h+60)ty=G.y+G.h+60;var d=[W/2-70,W/2,W/2+70][Math.floor(Math.random()*3)];key={from:W/2,to:d};state="fly";t=0}
cv.addEventListener("mousedown",shoot);cv.addEventListener("touchstart",function(e){e.preventDefault();shoot(e)},{passive:false});reset();
var stop=loop(function(dt){if(state==="fly"){t+=dt;var p=Math.min(1,t/.55);ball.x=W/2+(tx-W/2)*p;ball.y=(H-60)+(ty-(H-60))*p;ball.s=1-.45*p;kx=key.from+(key.to-key.from)*Math.min(1,t/.4);
if(p>=1){shots++;var inside=tx>G.x&&tx<G.x+G.w&&ty>G.y&&ty<G.y+G.h;var saved=Math.abs(tx-kx)<46&&ty>G.y&&ty<G.y+G.h-10;if(inside&&!saved){goals++;msg="GOAL!";api.score(goals);api.best(goals)}else msg=!inside?"Missed the goal":"Saved!";state="wait";t=0}}
else if(state==="wait"){t+=dt;if(t>1){if(shots>=5){state="over";api.best(goals)}else{state="aim";ball={x:W/2,y:H-60,s:1};kx=W/2;msg=""}}}
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#1e3a8a");g.addColorStop(.3,"#16a34a");g.addColorStop(1,"#15803d");x.fillStyle=g;x.fillRect(0,0,W,H);
x.strokeStyle="rgba(255,255,255,.25)";x.lineWidth=2;for(var i=0;i<8;i++){x.beginPath();x.moveTo(G.x+i*G.w/7,G.y);x.lineTo(G.x+i*G.w/7,G.y+G.h);x.stroke()}for(i=0;i<6;i++){x.beginPath();x.moveTo(G.x,G.y+i*G.h/5);x.lineTo(G.x+G.w,G.y+i*G.h/5);x.stroke()}
x.strokeStyle="#fff";x.lineWidth=6;x.strokeRect(G.x,G.y,G.w,G.h);
x.fillStyle="#fbbf24";rr(x,kx-18,G.y+G.h-70,36,64,10);x.fill();x.fillStyle="#f8c8a0";x.beginPath();x.arc(kx,G.y+G.h-76,10,0,7);x.fill();x.strokeStyle="#fbbf24";x.lineWidth=7;x.beginPath();x.moveTo(kx-18,G.y+G.h-58);x.lineTo(kx-34,G.y+G.h-80);x.moveTo(kx+18,G.y+G.h-58);x.lineTo(kx+34,G.y+G.h-80);x.stroke();
x.fillStyle="#fff";x.beginPath();x.arc(ball.x,ball.y,14*ball.s,0,7);x.fill();x.strokeStyle="#000";x.lineWidth=2;x.stroke();
x.fillStyle="#fff";x.font="bold 16px system-ui";x.textAlign="left";x.fillText("Goals "+goals+" / "+shots+"   (5 kicks)",10,24);
if(msg){x.textAlign="center";x.font="bold 34px system-ui";x.fillStyle="#fde047";x.fillText(msg,W/2,260)}
if(state==="aim"&&shots===0&&!msg){x.textAlign="center";x.font="15px system-ui";x.fillStyle="#fff";x.fillText("Tap where you want to shoot",W/2,H-14)}
if(state==="over")overlay(x,W,H,goals+" goals out of 5","Tap to play again")});
return cleanup([stop])}});

/* ---------- Balloon Pop ---------- */
reg({id:"balloons",init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");var bs,score,left,state,spn,t,pops;var C=["#ef4444","#f59e0b","#22c55e","#3b82f6","#a855f7","#ec4899"];
function reset(){bs=[];score=0;left=30;state="ready";spn=0;t=0;pops=[];api.score(0)}
function tap(e){var r=cv.getBoundingClientRect(),q=e.touches?e.touches[0]:e,mx=(q.clientX-r.left)/r.width*W,my=(q.clientY-r.top)/r.height*H;if(state==="ready"){state="play";return}if(state==="over"){if(t>.4)reset();return}
for(var i=bs.length-1;i>=0;i--){var b=bs[i];if(Math.hypot(mx-b.x,(my-b.y)*.85)<b.r+6){score+=b.r<26?20:10;api.score(score);pops.push({x:b.x,y:b.y,c:b.c,t:0});bs.splice(i,1);break}}}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",function(e){e.preventDefault();tap(e)},{passive:false});reset();
var stop=loop(function(dt){t+=dt;if(state==="play"){left-=dt;spn-=dt;if(spn<=0){var r=20+Math.random()*20;bs.push({x:r+Math.random()*(W-2*r),y:H+r,r:r,v:60+Math.random()*60+(30-left)*3,c:C[Math.floor(Math.random()*C.length)],ph:Math.random()*6});spn=.45}
bs.forEach(function(b){b.y-=b.v*dt;b.x+=Math.sin(t*2+b.ph)*12*dt});bs=bs.filter(function(b){return b.y>-60});if(left<=0){state="over";t=0;api.best(score)}}
pops.forEach(function(p){p.t+=dt});pops=pops.filter(function(p){return p.t<.3});
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#7dd3fc");g.addColorStop(1,"#e0f2fe");x.fillStyle=g;x.fillRect(0,0,W,H);
bs.forEach(function(b){x.strokeStyle="#0003";x.lineWidth=1.5;x.beginPath();x.moveTo(b.x,b.y+b.r*1.15);x.lineTo(b.x+Math.sin(t*3+b.ph)*4,b.y+b.r*2.1);x.stroke();x.fillStyle=b.c;x.beginPath();x.ellipse(b.x,b.y,b.r,b.r*1.15,0,0,7);x.fill();x.fillStyle="rgba(255,255,255,.45)";x.beginPath();x.ellipse(b.x-b.r*.35,b.y-b.r*.4,b.r*.2,b.r*.3,.5,0,7);x.fill()});
pops.forEach(function(p){x.strokeStyle=p.c;x.lineWidth=4;x.beginPath();x.arc(p.x,p.y,20+p.t*140,0,7);x.globalAlpha=1-p.t/.3;x.stroke();x.globalAlpha=1});
x.fillStyle="#0c4a6e";x.font="bold 18px system-ui";x.textAlign="left";x.fillText("Score "+score,10,26);x.textAlign="right";x.fillText("Time "+Math.max(0,Math.ceil(left)),W-10,26);
if(state==="ready")overlay(x,W,H,"Balloon Pop","Tap to start, then pop the balloons");if(state==="over")overlay(x,W,H,"Time is up!","Score "+score+" · tap to play again")});
return cleanup([stop])}});

/* ---------- Color Slice ---------- */
reg({id:"slice",init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");var it,score,lives,state,spn,t,trail,down,last,parts;var C=["#f43f5e","#f59e0b","#22c55e","#38bdf8","#a855f7"];
function reset(){it=[];score=0;lives=3;state="ready";spn=.5;t=0;trail=[];down=false;parts=[];api.score(0)}
function pt(e){var r=cv.getBoundingClientRect(),q=e.touches?e.touches[0]:e;return{x:(q.clientX-r.left)/r.width*W,y:(q.clientY-r.top)/r.height*H}}
function start(e){var p=pt(e);if(state==="ready"){state="play"}else if(state==="over"&&t>.4){reset();return}down=true;last=p;trail=[p]}
function move(e){if(!down||state!=="play")return;var p=pt(e);trail.push(p);if(trail.length>8)trail.shift();it.forEach(function(o){if(o.d)return;var dx=p.x-last.x,dy=p.y-last.y,l2=dx*dx+dy*dy||1,u=Math.max(0,Math.min(1,((o.x-last.x)*dx+(o.y-last.y)*dy)/l2)),cx=last.x+dx*u,cy=last.y+dy*u;if(Math.hypot(o.x-cx,o.y-cy)<o.r){o.d=1;if(o.b){lives--;if(lives<=0){state="over";t=0;api.best(score)}}else{score+=10;api.score(score);for(var k=0;k<8;k++)parts.push({x:o.x,y:o.y,vx:(Math.random()-.5)*240,vy:(Math.random()-.8)*200,c:o.c,t:0})}}});last=p;if(e.cancelable)e.preventDefault()}
cv.addEventListener("mousedown",start);cv.addEventListener("mousemove",move);window.addEventListener("mouseup",up);cv.addEventListener("touchstart",function(e){e.preventDefault();start(e)},{passive:false});cv.addEventListener("touchmove",move,{passive:false});cv.addEventListener("touchend",up);function up(){down=false;trail=[]}
reset();var stop=loop(function(dt){t+=dt;if(state==="play"){spn-=dt;if(spn<=0){var n=1+Math.floor(Math.random()*2);for(var i=0;i<n;i++){var bx=40+Math.random()*(W-80);it.push({x:bx,y:H+20,vx:(W/2-bx)*(.2+Math.random()*.3),vy:-(520+Math.random()*120),r:22,c:C[Math.floor(Math.random()*C.length)],b:Math.random()<.18})}spn=Math.max(.45,1.1-score/400)}
it.forEach(function(o){o.vy+=620*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(!o.d&&o.y>H+30&&o.vy>0){o.d=1;if(!o.b){lives--;if(lives<=0&&state==="play"){state="over";t=0;api.best(score)}}}});it=it.filter(function(o){return!o.d&&o.y<H+60||(!o.d&&o.y<H+60)});it=it.filter(function(o){return!o.d})}
parts.forEach(function(p){p.t+=dt;p.vy+=500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt});parts=parts.filter(function(p){return p.t<.6});
x.fillStyle="#111827";x.fillRect(0,0,W,H);
it.forEach(function(o){x.beginPath();x.arc(o.x,o.y,o.r,0,7);x.fillStyle=o.b?"#111":o.c;x.fill();if(o.b){x.strokeStyle="#ef4444";x.lineWidth=3;x.stroke();x.fillStyle="#ef4444";x.font="bold 20px system-ui";x.textAlign="center";x.fillText("✕",o.x,o.y+7)}else{x.fillStyle="rgba(255,255,255,.4)";x.beginPath();x.arc(o.x-7,o.y-7,5,0,7);x.fill()}});
parts.forEach(function(p){x.fillStyle=p.c;x.globalAlpha=1-p.t/.6;x.fillRect(p.x,p.y,5,5);x.globalAlpha=1});
if(trail.length>1){x.strokeStyle="#fff";x.lineWidth=4;x.lineCap="round";x.beginPath();x.moveTo(trail[0].x,trail[0].y);trail.forEach(function(p){x.lineTo(p.x,p.y)});x.stroke()}
x.fillStyle="#fff";x.font="bold 16px system-ui";x.textAlign="left";x.fillText("Score "+score,10,24);x.textAlign="right";x.fillText("Lives "+lives,W-10,24);
if(state==="ready")overlay(x,W,H,"Color Slice","Swipe over the circles. Avoid the black bombs.");if(state==="over")overlay(x,W,H,"Game over","Score "+score+" · tap to retry")});
return cleanup([stop,function(){window.removeEventListener("mouseup",up)}])}});

/* ---------- Hangman ---------- */
reg({id:"hangman",init:function(st,api){var words=["ELEPHANT","GIRAFFE","PENGUIN","DOLPHIN","KANGAROO","BUTTERFLY","CROCODILE","SQUIRREL","OCTOPUS","FLAMINGO","MOUNTAIN","VOLCANO","RAINBOW","PLANET","ROCKET","PYRAMID","DESERT","ISLAND","JUNGLE","OCEAN","GUITAR","PIANO","TRUMPET","CAMERA","COMPUTER","BICYCLE","AIRPLANE","LIBRARY","KITCHEN","GARDEN","CASTLE","TREASURE","PIRATE","DRAGON","WIZARD","CHOCOLATE","SANDWICH","PANCAKE","WATERMELON","STRAWBERRY","FOOTBALL","BASKETBALL","SWIMMING","FOREST","THUNDER","BLANKET","TELESCOPE","UMBRELLA","LANTERN","COMPASS"];
var wrap=el("div","hang");st.appendChild(wrap);var cv=el("canvas");cv.width=200;cv.height=170;wrap.appendChild(cv);var x=cv.getContext("2d");var wd=el("div","hword");wrap.appendChild(wd);var kb=el("div","keys26");wrap.appendChild(kb);var w,got,bad,wins=0,over,btn={},dead=false;
function pick(){w=words[Math.floor(Math.random()*words.length)];got={};bad=0;over=false;api.msg("Guess the word. "+6+" mistakes allowed.");render()}
function draw(){x.clearRect(0,0,200,170);x.strokeStyle="#ffcc29";x.lineWidth=4;x.lineCap="round";x.beginPath();x.moveTo(20,160);x.lineTo(120,160);x.moveTo(50,160);x.lineTo(50,12);x.lineTo(120,12);x.lineTo(120,32);x.stroke();x.strokeStyle="#fff";x.lineWidth=3;
if(bad>0){x.beginPath();x.arc(120,44,12,0,7);x.stroke()}if(bad>1){x.beginPath();x.moveTo(120,56);x.lineTo(120,100);x.stroke()}if(bad>2){x.beginPath();x.moveTo(120,66);x.lineTo(102,86);x.stroke()}if(bad>3){x.beginPath();x.moveTo(120,66);x.lineTo(138,86);x.stroke()}if(bad>4){x.beginPath();x.moveTo(120,100);x.lineTo(104,128);x.stroke()}if(bad>5){x.beginPath();x.moveTo(120,100);x.lineTo(136,128);x.stroke()}}
function render(){draw();wd.textContent=w.split("").map(function(c){return got[c]||over&&bad>=6?c:"_"}).join(" ");kb.innerHTML="";"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function(c){var b=el("button",null,c);b.type="button";b.disabled=over||got[c]===undefined?false:true;if(got[c]!==undefined||over)b.disabled=true;if(got[c]===false)b.className="no";if(got[c]===true)b.className="yes";b.onclick=function(){guess(c)};kb.appendChild(b)})}
function guess(c){if(over||got[c]!==undefined)return;if(w.indexOf(c)>-1){got[c]=true}else{got[c]=false;bad++}
var done=w.split("").every(function(l){return got[l]===true});if(done){over=true;wins++;api.score(wins*10);api.best(wins*10);api.msg("You got it! Next word...");setTimeout(function(){if(!dead)pick()},1400)}else if(bad>=6){over=true;api.msg("Out of tries. The word was "+w+". Next word...");setTimeout(function(){if(!dead)pick()},2400)}render()}
pick();var k=function(e){if(typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;var c=e.key.toUpperCase();if(c.length===1&&c>="A"&&c<="Z")guess(c)};window.addEventListener("keydown",k);return function(){dead=true;window.removeEventListener("keydown",k)}}});

/* ---------- Reversi ---------- */
reg({id:"reversi",init:function(st,api){var b=el("div","rev");st.appendChild(b);var g,turn,over;var D=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
function reset(){g=[];for(var i=0;i<8;i++)g.push(Array(8).fill(0));g[3][3]=2;g[4][4]=2;g[3][4]=1;g[4][3]=1;turn=1;over=false;api.msg("Your turn (black)");draw()}
function flips(r,c,p){if(g[r][c])return[];var o=3-p,all=[];D.forEach(function(d){var l=[],y=r+d[0],x=c+d[1];while(y>=0&&y<8&&x>=0&&x<8&&g[y][x]===o){l.push([y,x]);y+=d[0];x+=d[1]}if(l.length&&y>=0&&y<8&&x>=0&&x<8&&g[y][x]===p)all=all.concat(l)});return all}
function moves(p){var m=[];for(var r=0;r<8;r++)for(var c=0;c<8;c++){var f=flips(r,c,p);if(f.length)m.push({r:r,c:c,f:f})}return m}
function cnt(p){var n=0;g.forEach(function(row){row.forEach(function(v){if(v===p)n++})});return n}
function place(m,p){g[m.r][m.c]=p;m.f.forEach(function(f){g[f[0]][f[1]]=p})}
function wt(m){var corner=(m.r%7===0&&m.c%7===0)?50:0,edge=(m.r%7===0||m.c%7===0)?5:0,bad=((m.r===1||m.r===6)&&(m.c===1||m.c===6))?-20:0;return corner+edge+bad+m.f.length}
function ai(){var ms=moves(2);if(!ms.length)return false;ms.sort(function(a,b){return wt(b)-wt(a)});place(ms[0],2);return true}
function finish(){over=true;var a=cnt(1),w=cnt(2),s=Math.max(0,a-w)*10;api.score(a);if(a>w){api.best(a);api.msg("You win "+a+" to "+w+"!")}else if(a===w)api.msg("Draw "+a+" to "+w);else api.msg("Computer wins "+w+" to "+a)}
function play(r,c){if(over||turn!==1)return;var f=flips(r,c,1);if(!f.length)return;place({r:r,c:c,f:f},1);api.score(cnt(1));draw();turn=2;setTimeout(function(){aiTurn()},400)}
function aiTurn(){if(over)return;var moved=ai();draw();if(!moved&&!moves(1).length){finish();return}
if(!moves(1).length){if(moves(2).length){api.msg("You have no move. Computer plays again.");setTimeout(aiTurn,600)}else finish();return}
turn=1;draw();api.score(cnt(1));api.msg("Your turn (black)  "+cnt(1)+" - "+cnt(2))}
function draw(){b.innerHTML="";var ms=turn===1&&!over?moves(1):[];for(var r=0;r<8;r++)for(var c=0;c<8;c++){var d=el("button","cell");d.type="button";d.setAttribute("aria-label","Row "+(r+1)+" column "+(c+1));var v=g[r][c];if(v)d.innerHTML='<i class="d'+v+'"></i>';else if(ms.some(function(m){return m.r===r&&m.c===c}))d.innerHTML='<i class="hint"></i>';(function(r,c){d.onclick=function(){play(r,c)}})(r,c);b.appendChild(d)}}
reset();return function(){over=true}}});

/* ---------- Hoop Shot ---------- */
reg({id:"hoop",init:function(st,api){var W=320,H=440,cv=canvas(st,W,H),x=cv.getContext("2d");var hx,hv,score,left,state,ball,t,msg,mt;
function reset(){hx=160;hv=110;score=0;left=30;state="ready";ball=null;t=0;msg="";mt=0;api.score(0)}
function shoot(){if(state==="ready"){state="play";return}if(state==="over"){if(t>.4)reset();return}if(ball)return;ball={t:0,tx:hx+hv*.45,sx:W/2}}
cv.addEventListener("mousedown",shoot);cv.addEventListener("touchstart",function(e){e.preventDefault();shoot()},{passive:false});reset();
var stop=loop(function(dt){t+=dt;mt-=dt;if(state==="play"){left-=dt;hx+=hv*dt;if(hx>W-50){hx=W-50;hv=-Math.abs(hv)}if(hx<50){hx=50;hv=Math.abs(hv)}if(left<=0){state="over";t=0;api.best(score)}
if(ball){ball.t+=dt;if(ball.t>=.6){var d=Math.abs(hx-ball.tx);if(d<26){score+=d<10?3:2;msg=d<10?"SWISH! +3":"+2";api.score(score)}else msg="Miss";mt=.7;ball=null}}}
x.fillStyle="#1e1b4b";x.fillRect(0,0,W,H);x.fillStyle="#312e81";x.fillRect(0,H-70,W,70);
x.fillStyle="#fff";rr(x,hx-34,70,68,46,4);x.fill();x.strokeStyle="#ef4444";x.lineWidth=3;x.strokeRect(hx-14,92,28,18);x.strokeStyle="#f97316";x.lineWidth=5;x.beginPath();x.moveTo(hx-24,118);x.lineTo(hx+24,118);x.stroke();x.strokeStyle="#ffffff90";x.lineWidth=2;x.beginPath();x.moveTo(hx-22,120);x.lineTo(hx-14,150);x.lineTo(hx+14,150);x.lineTo(hx+22,120);x.stroke();
var bx=W/2,by=H-100,r=18;if(ball){var p=ball.t/.6;bx=ball.sx+(ball.tx-ball.sx)*p;by=(H-100)+(118-(H-100))*p-Math.sin(p*Math.PI)*120;r=18-8*p}
x.fillStyle="#f97316";x.beginPath();x.arc(bx,by,r,0,7);x.fill();x.strokeStyle="#7c2d12";x.lineWidth=2;x.beginPath();x.moveTo(bx-r,by);x.lineTo(bx+r,by);x.moveTo(bx,by-r);x.lineTo(bx,by+r);x.stroke();
x.fillStyle="#fff";x.font="bold 18px system-ui";x.textAlign="left";x.fillText("Score "+score,10,28);x.textAlign="right";x.fillText("Time "+Math.max(0,Math.ceil(left)),W-10,28);
if(mt>0){x.textAlign="center";x.font="bold 28px system-ui";x.fillStyle="#fde047";x.fillText(msg,W/2,230)}
if(state==="ready")overlay(x,W,H,"Hoop Shot","Tap to shoot. Aim ahead of the moving hoop.");if(state==="over")overlay(x,W,H,"Time is up!","Score "+score+" · tap to play again")});
return cleanup([stop,keys({" ":shoot})])}});

/* ---------- Catch the Fruit ---------- */
reg({id:"catch",init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");var px,it,score,lives,state,spn,t,kl=0,kr=0;var C=["#ef4444","#f59e0b","#22c55e","#a855f7","#ec4899"];
function reset(){px=W/2;it=[];score=0;lives=3;state="ready";spn=.6;t=0;api.score(0)}
function pos(e){var q=e.touches?e.touches[0]:e,r=cv.getBoundingClientRect();px=(q.clientX-r.left)/r.width*W;if(e.cancelable&&e.touches)e.preventDefault()}
function go(){if(state==="ready")state="play";else if(state==="over"&&t>.4)reset()}
cv.addEventListener("mousemove",pos);cv.addEventListener("touchmove",pos,{passive:false});cv.addEventListener("touchstart",function(e){pos(e);go()},{passive:false});cv.addEventListener("mousedown",go);reset();
var stop=loop(function(dt){t+=dt;px+=(kr-kl)*300*dt;px=Math.max(34,Math.min(W-34,px));
if(state==="play"){spn-=dt;if(spn<=0){it.push({x:16+Math.random()*(W-32),y:-16,v:120+Math.min(200,score*2),c:C[Math.floor(Math.random()*C.length)]});spn=Math.max(.4,.9-score/300)}
it.forEach(function(o){o.y+=o.v*dt;if(!o.d&&o.y>H-62&&o.y<H-30&&Math.abs(o.x-px)<42){o.d=1;score+=10;api.score(score)}else if(!o.d&&o.y>H+10){o.d=1;lives--;if(lives<=0){state="over";t=0;api.best(score)}}});it=it.filter(function(o){return!o.d})}
x.fillStyle="#fef3c7";x.fillRect(0,0,W,H);x.fillStyle="#86efac";x.fillRect(0,H-30,W,30);
it.forEach(function(o){x.fillStyle=o.c;x.beginPath();x.arc(o.x,o.y,14,0,7);x.fill();x.fillStyle="#166534";x.fillRect(o.x-1,o.y-20,3,8)});
x.fillStyle="#92400e";x.beginPath();x.moveTo(px-40,H-62);x.lineTo(px+40,H-62);x.lineTo(px+30,H-30);x.lineTo(px-30,H-30);x.closePath();x.fill();x.fillStyle="#b45309";x.fillRect(px-40,H-66,80,6);
x.fillStyle="#78350f";x.font="bold 18px system-ui";x.textAlign="left";x.fillText("Score "+score,10,28);x.textAlign="right";x.fillText("Lives "+lives,W-10,28);
if(state==="ready")overlay(x,W,H,"Catch the Fruit","Move the basket to catch the fruit");if(state==="over")overlay(x,W,H,"Game over","Score "+score+" · tap to retry")});
var k=function(e){if(typing(e))return;if(e.key==="ArrowLeft")kl=e.type==="keydown"?1:0;if(e.key==="ArrowRight")kr=e.type==="keydown"?1:0;if(e.type==="keydown"&&e.key.indexOf("Arrow")===0){if(state==="ready")state="play";e.preventDefault()}};
window.addEventListener("keydown",k);window.addEventListener("keyup",k);
return cleanup([stop,function(){window.removeEventListener("keydown",k);window.removeEventListener("keyup",k)}])}});

/* ---------- Road Cross ---------- */
reg({id:"cross",init:function(st,api){var W=320,H=480,T=40,cols=8,rows=12,cv=canvas(st,W,H),x=cv.getContext("2d");var pr,pc,lanes,score,state,t,lv;
function mk(){lanes=[];for(var r=1;r<rows-1;r++){var dir=r%2?1:-1,sp=(40+Math.random()*40+lv*8)*dir,cars=[],n=2+(Math.random()<.25?1:0),gap=W/n;for(var i=0;i<n;i++)cars.push({x:i*gap+Math.random()*30,w:34+Math.random()*14});lanes.push({r:r,v:sp,cars:cars})}}
function reset(){lv=0;score=0;pr=rows-1;pc=4;state="ready";t=0;mk();api.score(0)}
function mv(dr,dc){if(state==="over"){if(t>.4)reset();return}if(state==="ready")state="play";pr=Math.max(0,Math.min(rows-1,pr+dr));pc=Math.max(0,Math.min(cols-1,pc+dc));if(pr===0){score+=10;lv++;api.score(score);api.best(score);pr=rows-1;pc=4;mk()}}
cv.addEventListener("mousedown",function(){mv(-1,0)});var sx,sy;cv.addEventListener("touchstart",function(e){e.preventDefault();sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:false});cv.addEventListener("touchend",function(e){var q=e.changedTouches[0],dx=q.clientX-sx,dy=q.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<20)mv(-1,0);else if(Math.abs(dx)>Math.abs(dy))mv(0,dx>0?1:-1);else mv(dy>0?1:-1,0)});
if(window.__qa)window.__qa.cross=function(){return{pr:pr,pc:pc,lanes:lanes,mv:mv,state:state}};
reset();var stop=loop(function(dt){t+=dt;if(state==="play"){lanes.forEach(function(l){l.cars.forEach(function(c){c.x+=l.v*dt;if(l.v>0&&c.x>W+10)c.x=-c.w-10;if(l.v<0&&c.x<-c.w-10)c.x=W+10;if(l.r===pr&&pc*T+6<c.x+c.w&&pc*T+T-6>c.x){state="over";t=0;api.best(score)}})})}
x.fillStyle="#86efac";x.fillRect(0,0,W,H);for(var r=1;r<rows-1;r++){x.fillStyle="#374151";x.fillRect(0,r*T,W,T);x.fillStyle="#fff6";for(var i=0;i<W;i+=40)x.fillRect(i+8,r*T+T/2-1,20,2)}
lanes.forEach(function(l){l.cars.forEach(function(c){x.fillStyle=l.r%3===0?"#ef4444":l.r%3===1?"#3b82f6":"#f59e0b";rr(x,c.x,l.r*T+7,c.w,T-14,6);x.fill();x.fillStyle="#0007";x.fillRect(l.v>0?c.x+c.w-14:c.x+4,l.r*T+11,10,T-22)})});
x.fillStyle="#22c55e";x.beginPath();x.arc(pc*T+T/2,pr*T+T/2,14,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(pc*T+T/2-5,pr*T+T/2-4,3.5,0,7);x.arc(pc*T+T/2+5,pr*T+T/2-4,3.5,0,7);x.fill();x.fillStyle="#000";x.fillRect(pc*T+T/2-6,pr*T+T/2-5,2,2);x.fillRect(pc*T+T/2+4,pr*T+T/2-5,2,2);
x.fillStyle="#064e3b";x.font="bold 16px system-ui";x.textAlign="left";x.fillText("Score "+score,8,24);
if(state==="ready")overlay(x,W,H,"Road Cross","Tap to hop. Swipe to sidestep.");if(state==="over")overlay(x,W,H,"Splat!","Score "+score+" · tap to retry")});
return cleanup([stop,keys({ArrowUp:function(){mv(-1,0)},ArrowDown:function(){mv(1,0)},ArrowLeft:function(){mv(0,-1)},ArrowRight:function(){mv(0,1)},w:function(){mv(-1,0)}," ":function(){mv(-1,0)}})])}});

/* ---------- Reaction Test ---------- */
reg({id:"reaction",init:function(st,api){var b=el("button","react wait","Tap to start");b.type="button";st.appendChild(b);var state="idle",to,t0,times=[],round=0;
function setb(c,txt){b.className="react "+c;b.textContent=txt}
function start(){state="wait";setb("wait","Wait for green...");to=setTimeout(function(){state="go";t0=performance.now();setb("go","TAP NOW!")},1200+Math.random()*2600)}
b.addEventListener("pointerdown",function(e){e.preventDefault();
if(state==="idle"){times=[];round=0;api.score(0);api.msg("");start();return}
if(state==="wait"){clearTimeout(to);state="idle";setb("early","Too early! Tap to try again");return}
if(state==="go"){var ms=Math.round(performance.now()-t0);times.push(ms);round++;if(round<5){state="between";setb("idle",ms+" ms. Tap for the next round ("+round+"/5)")}else{var avg=Math.round(times.reduce(function(a,c){return a+c},0)/5),s=Math.max(0,1000-avg);state="idle";setb("idle","Average "+avg+" ms. Tap to play again");api.score(s);api.best(s);api.msg("Score "+s+". Lower time is better.")}return}
if(state==="between"){start()}});
return function(){clearTimeout(to)}}});

/* ---------- Math Sprint ---------- */
reg({id:"math",init:function(st,api){var w=el("div","mathg");st.appendChild(w);var q=el("div","mq");var opts=el("div","mo");w.appendChild(q);w.appendChild(opts);var score,left,run,tm,ans,streak;
function nq(){var ops=["+","-","×"],o=ops[Math.floor(Math.random()*(score>60?3:2))],a,b,r;if(o==="×"){a=2+Math.floor(Math.random()*9);b=2+Math.floor(Math.random()*9);r=a*b}else if(o==="+"){a=5+Math.floor(Math.random()*40);b=5+Math.floor(Math.random()*40);r=a+b}else{a=15+Math.floor(Math.random()*40);b=3+Math.floor(Math.random()*(a-5));r=a-b}
ans=r;q.textContent=a+" "+o+" "+b+" = ?";var set=[r];while(set.length<4){var f=r+Math.floor(Math.random()*13)-6;if(f!==r&&f>=0&&set.indexOf(f)<0)set.push(f)}set.sort(function(){return Math.random()-.5});opts.innerHTML="";set.forEach(function(v){var bt=el("button",null,v);bt.type="button";bt.onclick=function(){pick(v)};opts.appendChild(bt)})}
function pick(v){if(!run)return;if(v===ans){streak++;score+=10+Math.min(10,streak-1);api.score(score)}else{streak=0}nq()}
function start(){clearInterval(tm);score=0;left=30;run=true;streak=0;api.score(0);api.msg("Time: 30");nq();tm=setInterval(function(){left--;api.msg("Time: "+left);if(left<=0){run=false;clearInterval(tm);api.best(score);api.msg("Time is up! Score "+score);q.textContent="Finished";opts.innerHTML=""}},1000)}
start();return function(){run=false;clearInterval(tm)}}});

/* ====== PRO GAMES: shared helpers ====== */
var AC=null,muted=store.get("mute")==="1";
function tone(f,d,ty,v,to,delay){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();var t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=ty||"square";o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
var SFX={coin:function(){tone(988,.07,"square",.04);tone(1319,.12,"square",.04,0,.06)},jump:function(){tone(260,.16,"square",.04,620)},stomp:function(){tone(300,.1,"sawtooth",.05,90)},hurt:function(){tone(220,.3,"sawtooth",.07,60)},win:function(){[523,659,784,1047].forEach(function(f,i){tone(f,.18,"triangle",.07,0,i*.11)})},shot:function(){tone(520,.07,"square",.025,200)},boom:function(){tone(160,.2,"sawtooth",.05,40)},pop:function(){tone(440,.08,"sine",.07,880)},place:function(){tone(330,.08,"triangle",.07,660)},err:function(){tone(150,.15,"square",.04)},swap:function(){tone(500,.06,"sine",.06,700)},bad:function(){tone(200,.12,"square",.04,150)},lose:function(){[392,330,262,196].forEach(function(f,i){tone(f,.25,"triangle",.07,0,i*.15)})}};
function sfx(n){var f=SFX[n];if(f)f()}
function muteBtn(st){st.style.position="relative";var b=el("button","mutebtn",muted?"Sound: off":"Sound: on");b.type="button";b.onclick=function(){muted=!muted;store.set("mute",muted?"1":"0");b.textContent=muted?"Sound: off":"Sound: on";b.blur()};st.appendChild(b);return function(){}}
function ptr(cv,cb){function pos(e){var r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}}
function d(e){if(e.pointerType==="mouse"&&e.button!==0)return;cb("down",pos(e),e)}function m(e){cb("move",pos(e),e)}function u(e){cb("up",pos(e),e)}
cv.style.touchAction="none";cv.addEventListener("pointerdown",d);cv.addEventListener("pointermove",m);window.addEventListener("pointerup",u);
return function(){cv.removeEventListener("pointerdown",d);cv.removeEventListener("pointermove",m);window.removeEventListener("pointerup",u)}}
function mkP(list,x,y,col,n,sp,life,g){for(var i=0;i<n;i++){var a=Math.random()*6.283,s=sp*(.3+Math.random());list.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:life*(.5+Math.random()*.7),m:life,c:col,g:g||0,r:2+Math.random()*2})}}
function stepP(list,dt){for(var i=list.length-1;i>=0;i--){var p=list[i];p.l-=dt;if(p.l<=0){list.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}}
function drawP(x,list){list.forEach(function(p){x.globalAlpha=Math.max(0,p.l/p.m);x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill()});x.globalAlpha=1}

/* ====== Tower Guard ====== */
reg({id:"towers",title:"Tower Guard",cat:"Strategy",icon:"🏰",grad:["#65a30d","#365314"],desc:"Build and upgrade towers to stop 15 waves of invaders from reaching your base.",how:"Pick a tower below the map, then tap or click a free green tile to build it. Tap a tower to upgrade or sell it. Press Start wave when ready. Keys: 1, 2, 3 pick a tower, Space starts a wave.",
init:function(st,api){var W=480,H=400,S=40,OY=40,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var WP=[[-1,1],[10,1],[10,4],[1,4],[1,7],[12,7]],P=WP.map(function(p){return{x:p[0]*S+S/2,y:OY+p[1]*S+S/2}}),L=[],TL=0,pc={};
for(var i=1;i<P.length;i++){var l=Math.abs(P[i].x-P[i-1].x)+Math.abs(P[i].y-P[i-1].y);L.push(l);TL+=l}
for(i=1;i<WP.length;i++){var a=WP[i-1],b=WP[i],dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]),cx=a[0],cy=a[1];while(true){pc[cx+","+cy]=1;if(cx===b[0]&&cy===b[1])break;cx+=dx;cy+=dy}}
function at(d){var k=0;while(k<L.length-1&&d>L[k]){d-=L[k];k++}var t=Math.min(1,d/L[k]);return{x:P[k].x+(P[k+1].x-P[k].x)*t,y:P[k].y+(P[k+1].y-P[k].y)*t}}
var TT={cannon:{n:"Cannon",c:50,r:105,rate:.55,dmg:9,col:"#f59e0b"},frost:{n:"Frost",c:70,r:90,rate:.85,dmg:3,col:"#22d3ee"},sniper:{n:"Sniper",c:110,r:200,rate:1.5,dmg:45,col:"#a78bfa"}};
var ET={g:{hp:22,sp:44,rw:5,col:"#ef4444",r:11},f:{hp:13,sp:84,rw:4,col:"#facc15",r:9},t:{hp:100,sp:28,rw:12,col:"#6366f1",r:14},b:{hp:600,sp:22,rw:70,col:"#111827",r:18}};
var MAXW=15,gold,lives,wave,score,en,tw,pj,pa,ft,queue,spawnT,active,over,won,sel,selT,hover,spd,shake,ut=0;
function reset(){gold=120;lives=20;wave=0;score=0;en=[];tw=[];pj=[];pa=[];ft=[];queue=[];spawnT=0;active=false;over=false;won=false;sel=null;selT="cannon";hover=null;spd=1;shake=0;api.score(0);api.msg("");ui()}
function startWave(){if(active||over||won)return;wave++;var hm=1+.24*(wave-1),q=[],i;for(i=0;i<5+wave;i++)q.push("g");if(wave>=3)for(i=0;i<Math.floor(wave/2);i++)q.push("f");if(wave>=5)for(i=0;i<Math.floor((wave-3)/2);i++)q.push("t");if(wave%5===0)q.push("b");
for(i=q.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=q[i];q[i]=q[j];q[j]=t}if(wave%5===0){q.splice(q.indexOf("b"),1);q.push("b")}
queue=q.map(function(k){return{k:k,hm:hm}});active=true;spawnT=0;sfx("pop");ui()}
function dmgE(e,d){e.hp-=d;if(e.hp<=0&&!e.dead){e.dead=true;gold+=ET[e.k].rw;score+=ET[e.k].rw*2;api.score(score);mkP(pa,e.x,e.y,ET[e.k].col,10,110,.5,200);ft.push({x:e.x,y:e.y-8,t:"+"+ET[e.k].rw,l:.8});sfx("boom")}}
function cost(t){return Math.round(TT[t.k].c*.6*(1+.0)+(t.lv-1)*0)}
function upc(t){return 40+30*t.lv}
function sell(t){return Math.round((TT[t.k].c+(t.lv-1)*0)*.6+ (t.inv||0)*.6)}
function build(c,r){if(pc[c+","+r]||c<0||r<0||c>=12||r>=9)return;var o=tw.filter(function(t){return t.c===c&&t.r===r})[0];if(o){sel=o;ui();sfx("pop");return}
var d=TT[selT];if(gold<d.c){sfx("err");api.msg("Not enough gold for a "+d.n+" tower.");return}gold-=d.c;tw.push({c:c,r:r,k:selT,lv:1,cd:0,ang:0,inv:0});sel=null;sfx("place");api.msg("");ui()}
function upg(){if(!sel)return;if(sel.lv>=4){return}var c=upc(sel);if(gold<c){sfx("err");api.msg("Need "+c+" gold to upgrade.");return}gold-=c;sel.inv+=c;sel.lv++;sfx("win");ui()}
function sl(){if(!sel)return;gold+=sell(sel);tw.splice(tw.indexOf(sel),1);sel=null;sfx("pop");ui()}
var bar=el("div","tdbar"),btn={},ib=el("div","tdbar tdinfo");st.parentNode.insertBefore(bar,st.nextSibling);st.parentNode.insertBefore(ib,bar.nextSibling);
Object.keys(TT).forEach(function(k,i){var b=el("button","tdb");b.type="button";b.onclick=function(){selT=k;sel=null;ui();b.blur()};bar.appendChild(b);btn[k]=b});
var go=el("button","tdb go","Start wave");go.type="button";go.onclick=function(){startWave();go.blur()};bar.appendChild(go);
var sp=el("button","tdb","Speed x1");sp.type="button";sp.onclick=function(){spd=spd===1?2:1;sp.textContent="Speed x"+spd;sp.blur()};bar.appendChild(sp);
var ub=el("button","tdb","Upgrade"),sb=el("button","tdb","Sell"),it=el("span","tdtxt");ub.type=sb.type="button";ub.onclick=function(){upg();ub.blur()};sb.onclick=function(){sl();sb.blur()};ib.appendChild(it);ib.appendChild(ub);ib.appendChild(sb);
function ui(){Object.keys(TT).forEach(function(k){var d=TT[k],b=btn[k];b.textContent=d.n+" "+d.c;b.className="tdb"+(selT===k&&!sel?" on":"")+(gold<d.c?" poor":"")});go.textContent=active?"Wave "+wave+" of "+MAXW:(over||won?"Game over":"Start wave "+(wave+1));go.disabled=active||over||won;
if(sel){var t=sel;it.textContent=TT[t.k].n+" level "+t.lv+(t.lv>=4?" (max)":"");ub.style.display=t.lv>=4?"none":"";ub.textContent="Upgrade "+upc(t);sb.textContent="Sell "+sell(t);ib.style.display="flex"}else ib.style.display="none"}
function target(t){var cx=t.c*S+S/2,cy=OY+t.r*S+S/2,rg=TT[t.k].r*(1+.12*(t.lv-1)),b=null;en.forEach(function(e){if(e.dead)return;var dx=e.x-cx,dy=e.y-cy;if(dx*dx+dy*dy<=rg*rg&&(!b||e.d>b.d))b=e});return b}
function step(dt){if(over||won)return;
if(active&&queue.length){spawnT-=dt;if(spawnT<=0){var q=queue.shift();var d=ET[q.k];en.push({k:q.k,d:0,hp:d.hp*q.hm,mx:d.hp*q.hm,sl:0,x:P[0].x,y:P[0].y});spawnT=q.k==="b"?1.5:Math.max(.35,.85-wave*.03)}}
en.forEach(function(e){if(e.dead)return;e.sl=Math.max(0,e.sl-dt);e.d+=ET[e.k].sp*(e.sl>0?.5:1)*dt;if(e.d>=TL){e.dead=true;e.esc=true;lives-=e.k==="b"?5:1;shake=.3;sfx("hurt");if(lives<=0){lives=0;over=true;api.best(score);sfx("lose");api.msg("Your base fell on wave "+wave+". Press Restart to try again.");ui()}}else{var p=at(e.d);e.x=p.x;e.y=p.y}});
en=en.filter(function(e){return!e.dead});
tw.forEach(function(t){t.cd-=dt;var tg=target(t);if(tg){var cx=t.c*S+S/2,cy=OY+t.r*S+S/2;t.ang=Math.atan2(tg.y-cy,tg.x-cx);if(t.cd<=0){t.cd=TT[t.k].rate*(1-.1*(t.lv-1));pj.push({x:cx,y:cy,tg:tg,k:t.k,dm:TT[t.k].dmg*(1+.55*(t.lv-1)),lx:tg.x,ly:tg.y});sfx("shot")}}});
pj.forEach(function(p){if(p.tg&&!p.tg.dead){p.lx=p.tg.x;p.ly=p.tg.y}var dx=p.lx-p.x,dy=p.ly-p.y,d=Math.sqrt(dx*dx+dy*dy),sp=p.k==="sniper"?700:360;if(d<8){p.done=true;if(p.tg&&!p.tg.dead){dmgE(p.tg,p.dm);if(p.k==="frost")p.tg.sl=1.8;mkP(pa,p.lx,p.ly,TT[p.k].col,5,70,.3)}}else{p.x+=dx/d*sp*dt;p.y+=dy/d*sp*dt}});
pj=pj.filter(function(p){return!p.done});
en=en.filter(function(e){return!e.dead});
if(active&&!queue.length&&!en.length&&!over){active=false;gold+=25+wave*4;score+=100;api.score(score);sfx("win");if(wave>=MAXW){won=true;api.best(score);api.msg("You defended all "+MAXW+" waves! Score "+score+".")}else api.msg("Wave "+wave+" cleared. Bonus gold added.");ui()}
stepP(pa,dt);ft.forEach(function(f){f.l-=dt;f.y-=20*dt});ft=ft.filter(function(f){return f.l>0});shake=Math.max(0,shake-dt)}
function draw(){x.save();if(shake>0)x.translate((Math.random()-.5)*6,(Math.random()-.5)*6);
for(var r=0;r<9;r++)for(var c=0;c<12;c++){var p=pc[c+","+r];x.fillStyle=p?((c+r)%2?"#d6b87a":"#cfae6f"):((c+r)%2?"#4d8f3a":"#478736");x.fillRect(c*S,OY+r*S,S,S)}
x.fillStyle="#2c5a22";x.fillRect(0,0,W,OY);
var deco=[[3,2],[6,2],[8,6],[4,6],[11,5],[5,0]];
x.strokeStyle="rgba(0,0,0,.18)";x.lineWidth=1;
/* base */x.fillStyle="#7c3aed";rr(x,W-30,OY+7*S+4,28,S-8,6);x.fill();x.fillStyle="#fde68a";x.fillRect(W-24,OY+7*S+10,16,6);
if(hover&&!pc[hover.c+","+hover.r]&&hover.c>=0&&hover.c<12&&hover.r>=0&&hover.r<9&&!sel){var d=TT[selT];x.fillStyle="rgba(255,255,255,.18)";x.fillRect(hover.c*S,OY+hover.r*S,S,S);x.strokeStyle="rgba(255,255,255,.5)";x.beginPath();x.arc(hover.c*S+S/2,OY+hover.r*S+S/2,d.r,0,6.283);x.stroke()}
tw.forEach(function(t){var cx=t.c*S+S/2,cy=OY+t.r*S+S/2,d=TT[t.k];if(t===sel){x.fillStyle="rgba(255,255,255,.2)";x.beginPath();x.arc(cx,cy,d.r*(1+.12*(t.lv-1)),0,6.283);x.fill();x.strokeStyle="#fff";x.stroke()}
x.fillStyle="#3f3f46";x.beginPath();x.arc(cx,cy,15,0,6.283);x.fill();x.fillStyle=d.col;x.beginPath();x.arc(cx,cy,12,0,6.283);x.fill();x.save();x.translate(cx,cy);x.rotate(t.ang);x.fillStyle="#18181b";if(t.k==="sniper")x.fillRect(0,-3,22,6);else if(t.k==="cannon")rr(x,0,-5,17,10,3),x.fill();else{x.beginPath();x.moveTo(14,0);x.lineTo(0,-7);x.lineTo(0,7);x.fill()}x.restore();
x.fillStyle="#fff";for(var i=0;i<t.lv;i++){x.fillRect(cx-12+i*7,cy+14,5,3)}});
en.forEach(function(e){var d=ET[e.k];x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.ellipse(e.x,e.y+d.r*.7,d.r,d.r*.45,0,0,6.283);x.fill();x.fillStyle=e.sl>0?"#67e8f9":d.col;x.beginPath();x.arc(e.x,e.y,d.r,0,6.283);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(e.x-d.r*.35,e.y-d.r*.2,d.r*.25,0,6.283);x.arc(e.x+d.r*.35,e.y-d.r*.2,d.r*.25,0,6.283);x.fill();x.fillStyle="#111";x.beginPath();x.arc(e.x-d.r*.3,e.y-d.r*.2,d.r*.1,0,6.283);x.arc(e.x+d.r*.4,e.y-d.r*.2,d.r*.1,0,6.283);x.fill();
var w=d.r*2;x.fillStyle="#450a0a";x.fillRect(e.x-w/2,e.y-d.r-8,w,4);x.fillStyle="#22c55e";x.fillRect(e.x-w/2,e.y-d.r-8,w*Math.max(0,e.hp/e.mx),4)});
pj.forEach(function(p){x.fillStyle=TT[p.k].col;x.beginPath();x.arc(p.x,p.y,p.k==="sniper"?3:4,0,6.283);x.fill()});
drawP(x,pa);x.font="bold 13px system-ui,sans-serif";x.textAlign="center";ft.forEach(function(f){x.globalAlpha=Math.min(1,f.l*2);x.fillStyle="#fde047";x.fillText(f.t,f.x,f.y)});x.globalAlpha=1;
x.fillStyle="#fff";x.textAlign="left";x.font="bold 15px system-ui,sans-serif";x.fillText("Gold "+gold,10,26);x.fillText("Lives "+lives,110,26);x.textAlign="right";x.fillText("Wave "+Math.max(1,wave)+" / "+MAXW,W-10,26);x.restore();
if(over)overlay(x,W,H,"Base destroyed","Wave "+wave+" · Score "+score);if(won)overlay(x,W,H,"Victory!","All waves defended · Score "+score)}
reset();var acc=0;var stop=loop(function(dt){for(var i=0;i<spd;i++)step(dt);ut+=dt;if(ut>.3){ut=0;ui()}draw()});
var pt=ptr(cv,function(k,p,e){var c=Math.floor(p.x/S),r=Math.floor((p.y-OY)/S);hover={c:c,r:r};if(k==="down"&&p.y>=OY){if(e.pointerType!=="mouse")hover=null;build(c,r)}});
var kk=keys({1:function(){selT="cannon";sel=null;ui()},2:function(){selT="frost";sel=null;ui()},3:function(){selT="sniper";sel=null;ui()}," ":function(){startWave()},u:upg,Escape:function(){sel=null;ui()}});
api.onRestart(function(){});
return cleanup([stop,pt,kk,function(){bar.remove();ib.remove()}])}});

/* ====== Gem Rush (match 3) ====== */
reg({id:"gems",title:"Gem Rush",cat:"Puzzle",icon:"💎",grad:["#ec4899","#6d28d9"],desc:"Swap neighbouring gems to match three or more. Chain combos, make bombs and beat each level in limited moves.",how:"Drag a gem onto a neighbour, or tap one gem and then its neighbour, to swap them. Match 3 or more in a line. A match of 4 or more makes a bomb gem that blasts the area around it.",
init:function(st,api){var N=8,S=52,TOP=56,W=N*S,H=TOP+N*S,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var COL=["#ef4444","#3b82f6","#22c55e","#facc15","#a855f7","#f97316"],g,state,sel,timer,combo,level,moves,target,lscore,total,parts,ft,drag,hint,shake;
function rnd(){return Math.floor(Math.random()*COL.length)}
function mk(r,c,t){return{t:t==null?rnd():t,x:c*S,y:TOP+r*S,vy:0,sc:1,bomb:false,clr:0}}
function fresh(){do{g=[];for(var r=0;r<N;r++){g[r]=[];for(var c=0;c<N;c++){var t;do{t=rnd()}while((c>1&&g[r][c-1].t===t&&g[r][c-2].t===t)||(r>1&&g[r-1][c].t===t&&g[r-2][c].t===t));g[r][c]=mk(r,c,t);g[r][c].y=TOP+(r-N-2)*S}}}while(!hasMove());state="fall"}
function hasMove(){for(var r=0;r<N;r++)for(var c=0;c<N;c++){var ds=[[0,1],[1,0]];for(var k=0;k<2;k++){var r2=r+ds[k][0],c2=c+ds[k][1];if(r2>=N||c2>=N)continue;sw(r,c,r2,c2);var m=find().length>0;sw(r,c,r2,c2);if(m)return true}}return false}
function sw(r,c,r2,c2){var t=g[r][c];g[r][c]=g[r2][c2];g[r2][c2]=t}
function find(){var m=[],r,c,k,run;for(r=0;r<N;r++){c=0;while(c<N){k=c;while(k<N&&g[r][k]&&g[r][c]&&g[r][k].t===g[r][c].t)k++;if(k-c>=3)m.push({cells:range(r,c,0,1,k-c)});c=Math.max(k,c+1)}}
for(c=0;c<N;c++){r=0;while(r<N){k=r;while(k<N&&g[k][c]&&g[r][c]&&g[k][c].t===g[r][c].t)k++;if(k-r>=3)m.push({cells:range(r,c,1,0,k-r)});r=Math.max(k,r+1)}}return m}
function range(r,c,dr,dc,n){var a=[];for(var i=0;i<n;i++)a.push([r+dr*i,c+dc*i]);return a}
function newLevel(n){level=n;moves=22+Math.min(8,n);lscore=0;target=500+n*450;combo=0;sel=null;fresh();api.msg("Level "+n+": reach "+target+" points in "+moves+" moves.")}
function reset(){total=0;parts=[];ft=[];shake=0;drag=null;timer=0;api.score(0);newLevel(1)}
function resolve(){var ms=find();if(!ms.length){combo=0;if(lscore>=target){state="lvl";sfx("win");total+=moves*20;api.score(total);api.best(total);api.msg("Level "+level+" cleared! Bonus "+moves*20+". Tap to continue.")}else if(moves<=0){state="over";api.best(total);sfx("lose");api.msg("Out of moves. Score "+total+". Press Restart to play again.")}else if(!hasMove()){state="shuf";api.msg("No moves left. Shuffling...");timer=.6}else state="idle";return}
combo++;var set={},keep={},pts=0;ms.forEach(function(m){m.cells.forEach(function(p){set[p[0]+","+p[1]]=1});if(m.cells.length>=4){var mid=m.cells[Math.floor(m.cells.length/2)];keep[mid[0]+","+mid[1]]=1}});
var q=Object.keys(set);for(var i=0;i<q.length;i++){var p=q[i].split(",").map(Number),o=g[p[0]][p[1]];if(o&&o.bomb&&!keep[q[i]]){for(var dr=-1;dr<=1;dr++)for(var dc=-1;dc<=1;dc++){var rr2=p[0]+dr,cc=p[1]+dc;if(rr2>=0&&cc>=0&&rr2<N&&cc<N&&!set[rr2+","+cc]){set[rr2+","+cc]=1;q.push(rr2+","+cc)}}sfx("boom");shake=.25}}
var n=0;Object.keys(set).forEach(function(k){var p=k.split(",").map(Number),o=g[p[0]][p[1]];if(!o)return;if(keep[k]){o.bomb=true;o.sc=1.4;return}o.clr=1;n++});
pts=n*10*combo;lscore+=pts;total+=pts;api.score(total);ft.push({x:W/2,y:TOP+N*S/2,t:"+"+pts+(combo>1?"  x"+combo:""),l:1});sfx("pop");if(combo>1)tone(500+combo*120,.15,"triangle",.06);timer=.22;state="clear"}
function collapse(){for(var c=0;c<N;c++){var col=[];for(var r=N-1;r>=0;r--)if(g[r][c]&&!g[r][c].clr)col.push(g[r][c]);else if(g[r][c]){mkP(parts,g[r][c].x+S/2,g[r][c].y+S/2,COL[g[r][c].t],8,120,.5,300)}
var miss=N-col.length;for(r=N-1;r>=0;r--){var o=col[N-1-r];if(!o){o=mk(r,c);o.y=TOP-(N-r)*S-S*(r%2)}g[r][c]=o}}state="fall"}
function settled(){var ok=true;for(var r=0;r<N;r++)for(var c=0;c<N;c++){var o=g[r][c],ty=TOP+r*S,tx=c*S;if(Math.abs(o.x-tx)>.5||Math.abs(o.y-ty)>.5)ok=false}return ok}
function cell(p){return{r:Math.floor((p.y-TOP)/S),c:Math.floor(p.x/S)}}
function trySwap(a,b){if(state!=="idle")return;if(Math.abs(a.r-b.r)+Math.abs(a.c-b.c)!==1)return;sw(a.r,a.c,b.r,b.c);sel={a:a,b:b};state="swap";sfx("swap")}
function step(dt){for(var r=0;r<N;r++)for(var c=0;c<N;c++){var o=g[r][c];if(!o)continue;var tx=c*S,ty=TOP+r*S;o.x+=(tx-o.x)*Math.min(1,dt*18);if(o.y<ty){o.vy+=1800*dt;o.y=Math.min(ty,o.y+o.vy*dt);if(o.y>=ty)o.vy=0}else{o.y+=(ty-o.y)*Math.min(1,dt*18);o.vy=0}if(o.clr)o.clr=Math.max(.01,o.clr-dt*5);o.sc+=(1-o.sc)*Math.min(1,dt*10)}
stepP(parts,dt);ft.forEach(function(f){f.l-=dt;f.y-=30*dt});ft=ft.filter(function(f){return f.l>0});shake=Math.max(0,shake-dt);
if(state==="swap"&&settled()){if(find().length){moves--;combo=0;resolve()}else{sw(sel.a.r,sel.a.c,sel.b.r,sel.b.c);state="back";sfx("bad")}}
else if(state==="back"&&settled()){state="idle";sel=null}
else if(state==="clear"){timer-=dt;if(timer<=0)collapse()}
else if(state==="fall"&&settled())resolve();
else if(state==="shuf"){timer-=dt;if(timer<=0){fresh();api.msg("Level "+level+": reach "+target+" points.")}}}
function gem(o){var cx=o.x+S/2,cy=o.y+S/2,s=o.sc*(o.clr?o.clr:1),R=S*.38*s,c=COL[o.t];if(s<=0.02)return;x.save();x.translate(cx,cy);x.scale(s,s);x.translate(-cx,-cy);R=S*.38;
var gr=x.createRadialGradient(cx-R*.3,cy-R*.4,R*.1,cx,cy,R*1.1);gr.addColorStop(0,"#fff");gr.addColorStop(.25,c);gr.addColorStop(1,"rgba(0,0,0,.55)");x.fillStyle=gr;x.beginPath();
var t=o.t;if(t===0){x.arc(cx,cy,R,0,6.283)}else if(t===1){x.moveTo(cx,cy-R*1.1);x.lineTo(cx+R*1.05,cy);x.lineTo(cx,cy+R*1.1);x.lineTo(cx-R*1.05,cy)}else if(t===2){for(var i=0;i<6;i++){var a=i*Math.PI/3+Math.PI/6;x.lineTo(cx+Math.cos(a)*R*1.05,cy+Math.sin(a)*R*1.05)}}else if(t===3){for(i=0;i<10;i++){a=i*Math.PI/5-Math.PI/2;var rr3=i%2?R*.5:R*1.15;x.lineTo(cx+Math.cos(a)*rr3,cy+Math.sin(a)*rr3)}}else if(t===4){x.moveTo(cx,cy-R*1.05);x.lineTo(cx+R*1.1,cy+R*.85);x.lineTo(cx-R*1.1,cy+R*.85)}else{rr(x,cx-R,cy-R,R*2,R*2,R*.35)}
x.closePath();x.fill();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=2;x.stroke();
if(o.bomb){x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.arc(cx,cy,R*.5,0,6.283);x.stroke();x.fillStyle="#fff";x.beginPath();x.arc(cx,cy,R*.18,0,6.283);x.fill()}x.restore()}
function draw(){x.save();if(shake>0)x.translate((Math.random()-.5)*8,(Math.random()-.5)*8);var bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#2e1065");bg.addColorStop(1,"#1e1b4b");x.fillStyle=bg;x.fillRect(0,0,W,H);
for(var r=0;r<N;r++)for(var c=0;c<N;c++){x.fillStyle=(r+c)%2?"rgba(255,255,255,.05)":"rgba(255,255,255,.1)";x.fillRect(c*S,TOP+r*S,S,S)}
if(sel&&state==="idle"&&sel.a){}
if(drag&&drag.a&&state==="idle"){x.strokeStyle="#fff";x.lineWidth=3;x.strokeRect(drag.a.c*S+2,TOP+drag.a.r*S+2,S-4,S-4)}
x.save();x.beginPath();x.rect(0,TOP,W,N*S);x.clip();for(r=0;r<N;r++)for(c=0;c<N;c++)if(g[r][c])gem(g[r][c]);drawP(x,parts);x.restore();
x.fillStyle="#fff";x.font="bold 16px system-ui,sans-serif";x.textAlign="left";x.fillText("Level "+level,12,24);x.textAlign="right";x.fillText("Moves "+Math.max(0,moves),W-12,24);
x.fillStyle="rgba(255,255,255,.18)";rr(x,12,34,W-24,10,5);x.fill();x.fillStyle="#fbbf24";rr(x,12,34,Math.max(10,(W-24)*Math.min(1,lscore/target)),10,5);x.fill();x.font="12px system-ui,sans-serif";x.fillStyle="#fff";x.textAlign="center";x.fillText(Math.min(lscore,target)+" / "+target,W/2,53);
x.font="bold 22px system-ui,sans-serif";ft.forEach(function(f){x.globalAlpha=Math.min(1,f.l*2);x.fillStyle="#fde047";x.strokeStyle="#000";x.lineWidth=3;x.strokeText(f.t,f.x,f.y);x.fillText(f.t,f.x,f.y)});x.globalAlpha=1;x.restore();
if(state==="lvl")overlay(x,W,H,"Level "+level+" cleared!","Tap to start level "+(level+1));if(state==="over")overlay(x,W,H,"Out of moves","Score "+total+" · press Restart")}
reset();var stop=loop(function(dt){step(dt);draw()});
var pt=ptr(cv,function(k,p){var c=cell(p);var ok=c.r>=0&&c.r<N&&c.c>=0&&c.c<N;
if(k==="down"){if(state==="lvl"){newLevel(level+1);return}if(state!=="idle"||!ok)return;if(drag&&drag.a&&Math.abs(drag.a.r-c.r)+Math.abs(drag.a.c-c.c)===1){var a=drag.a;drag=null;trySwap(a,c);return}drag={a:c,px:p.x,py:p.y,tap:true}}
else if(k==="move"&&drag&&drag.px!=null&&state==="idle"){var dx=p.x-drag.px,dy=p.y-drag.py;if(Math.max(Math.abs(dx),Math.abs(dy))>S*.4){var a2=drag.a,b=Math.abs(dx)>Math.abs(dy)?{r:a2.r,c:a2.c+(dx>0?1:-1)}:{r:a2.r+(dy>0?1:-1),c:a2.c};drag=null;if(b.r>=0&&b.c>=0&&b.r<N&&b.c<N)trySwap(a2,b)}}
else if(k==="up"&&drag){drag.px=null}});
api.onRestart(function(){});
return cleanup([stop,pt])}});

/* ====== Monster Truck Hill Climb ====== */
function tpad(st,defs){var p=el("div","tpad"),held={};defs.forEach(function(d){var b=el("button","tp "+d[0],d[1]);b.type="button";b.setAttribute("aria-label",d[1]);function on(e){e.preventDefault();held[d[0]]=1;b.classList.add("on")}function off(e){e.preventDefault();held[d[0]]=0;b.classList.remove("on")}b.addEventListener("touchstart",on,{passive:false});b.addEventListener("touchend",off,{passive:false});b.addEventListener("touchcancel",off,{passive:false});b.addEventListener("mousedown",on);b.addEventListener("mouseup",off);b.addEventListener("mouseleave",off);p.appendChild(b)});st.parentNode.appendChild(p);return{held:held,rm:function(){p.remove()}}}
function keyHold(map){var h={};function d(e){if(typing(e))return;var k=map[e.key];if(k){h[k]=1;e.preventDefault()}}function u(e){var k=map[e.key];if(k)h[k]=0}window.addEventListener("keydown",d);window.addEventListener("keyup",u);return{held:h,rm:function(){window.removeEventListener("keydown",d);window.removeEventListener("keyup",u)}}}
reg({id:"hillclimb",title:"Monster Truck Hill Climb",cat:"Vehicles",icon:"🛻",grad:["#ea580c","#7c2d12"],desc:"Drive a big-wheeled monster truck over rolling hills. Collect coins and fuel and go as far as you can without flipping.",how:"Hold the gas button (or Right arrow / D / Up) to drive and the brake button (or Left arrow / A / Down) to slow down and reverse. In the air the same buttons tilt the truck so you can land on your wheels. Grab fuel cans so you do not run dry.",
init:function(st,api){var W=640,H=360,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var TY=function(px){var m=Math.min(1,Math.max(0,(px-250)/500));m=m*m*(3-2*m);var t=Math.min(1,px/6000),A=14+95*t;return 250+m*A*(Math.sin(px*.0042)*.55+Math.sin(px*.0113+1.3)*.3+Math.sin(px*.027+.4)*.15)-m*Math.min(60,px*.004)};
var R=20,K=260,CD=15,G=900,b,fuel,coins,dist,over,reason,cam,pk,pa,cl,rot,sh,tsince,input,seed=0,reached;
function rand(){seed=(seed*16807+11)%2147483647;return seed/2147483647}
function makePk(){pk=[];seed=7;for(var px=600;px<60000;px+=170+rand()*120){var f=Math.round(px/1000)!==Math.round((px-200)/1000)&&rand()<.8;pk.push({x:px,y:TY(px)-60-rand()*50,k:"c",on:1})}for(px=1500;px<60000;px+=1300+rand()*500)pk.push({x:px,y:TY(px)-48,k:"f",on:1})}
function reset(){b={x:150,y:TY(150)-R-30,vx:0,vy:0,a:0,av:0};fuel=100;coins=0;dist=0;over=false;pa=[];sh=0;rot=0;cl=[];for(var i=0;i<8;i++)cl.push({x:i*260,y:30+Math.random()*80,s:.6+Math.random()});cam={x:b.x-200,y:b.y-200};makePk();tsince=0;api.score(0);api.msg("")}
var kh=keyHold({ArrowRight:"gas",d:"gas",ArrowUp:"gas",ArrowLeft:"brk",a:"brk",ArrowDown:"brk"}),tp=tpad(st,[["brk","Brake"],["gas","Gas"]]);
function inp(){return{gas:kh.held.gas||tp.held.gas,brk:kh.held.brk||tp.held.brk}}
function wheels(){var c=Math.cos(b.a),s=Math.sin(b.a),o=[];[-40,40].forEach(function(lx){o.push({x:b.x+lx*c-22*s,y:b.y+lx*s+22*c,lx:lx})});return o}
function crash(r){if(over)return;over=true;reason=r;sfx("lose");api.best(Math.floor(dist/10)+coins*10);api.msg(r+" Distance "+Math.floor(dist/10)+" m. Press Restart to try again.");mkP(pa,b.x,b.y,"#f97316",25,260,.8,500);sh=.5}
function phys(dt){var i0=inp(),ws=wheels(),grounded=0,c=Math.cos(b.a),s=Math.sin(b.a);var ax=0,ay=G,aa=0;
ws.forEach(function(w){var th=TY(w.x),pen=w.y+R-th;if(pen>0){grounded++;var sl=(TY(w.x+4)-TY(w.x-4))/8,nl=Math.sqrt(1+sl*sl),nx=sl/nl,ny=-1/nl;var rx=w.x-b.x,ry=w.y-b.y,vx=b.vx-b.av*ry,vy=b.vy+b.av*rx,vn=vx*nx+vy*ny;var f=Math.max(0,K*Math.min(pen,14)-CD*vn);var fx=nx*f,fy=ny*f;ax+=fx;ay+=fy;aa+=(rx*fy-ry*fx)/1500;
if(i0.gas&&fuel>0){var dfx=c*430,dfy=s*430;var tn=dfx*nx+dfy*ny;ax+=dfx-nx*tn*0;ay+=dfy}else if(i0.brk){var vt=vx*c+vy*s;ax-=c*Math.sign(vt)*(Math.abs(vt)>20?380:0);ay-=s*Math.sign(vt)*(Math.abs(vt)>20?380:0);if(Math.abs(vt)<=20&&i0.brk){ax-=c*220;ay-=s*220}}
w.g=1}});
if(!grounded){if(i0.gas)aa+=-0+9*dt*0+0;b.av+=((i0.gas?1:0)-(i0.brk?1:0))*6.5*dt}
else{b.vx*=1-.25*dt}
b.vx+=ax*dt;b.vy+=ay*dt;b.av+=aa*dt;b.av*=1-(grounded?3:.6)*dt;
if(Math.abs(b.vx)>400)b.vx=Math.sign(b.vx)*400;
b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.av*dt;
var rc=Math.cos(b.a),rs=Math.sin(b.a);var rx2=b.x+(-4)*rc+30*rs,ry2=b.y+(-4)*rs-30*rc;if(ry2>TY(rx2)-2||(grounded&&Math.abs(b.a)>2.2)){crash("The truck flipped over.")}
if(b.y>900)crash("You fell off.");
ws.forEach(function(w){w.on=w.g});return grounded}
function step(dt){if(over){stepP(pa,dt);sh=Math.max(0,sh-dt);return}
var n=6,g=0,i0=inp();for(var i=0;i<n;i++)g=Math.max(g,phys(dt/n));
if(b.x<60)b.x=60;
fuel-=dt*(i0.gas?3.8:1.1);if(fuel<=0){fuel=0;if(Math.abs(b.vx)<8&&g)crash("Out of fuel.")}
dist=Math.max(dist,b.x-150);api.score(Math.floor(dist/10)+coins*10);
rot+=b.vx*dt/R;
for(i=0;i<pk.length;i++){var p=pk[i];if(!p.on)continue;if(p.x>b.x+700)break;var dx=p.x-b.x,dy=p.y-b.y;if(dx*dx+dy*dy<45*45){p.on=0;if(p.k==="c"){coins++;sfx("coin");mkP(pa,p.x,p.y,"#fde047",6,90,.4)}else{fuel=Math.min(100,fuel+55);sfx("win");mkP(pa,p.x,p.y,"#4ade80",10,120,.5)}}}
if(g&&i0.gas&&Math.random()<.6){var ws=wheels()[0];mkP(pa,ws.x,ws.y+R-2,"#a8a29e",1,50,.5,-60)}
stepP(pa,dt);sh=Math.max(0,sh-dt);
cam.x+=(b.x-170-cam.x)*Math.min(1,dt*5);cam.y+=(b.y-210-cam.y)*Math.min(1,dt*3)}
function wheel(wx,wy,ang){x.save();x.translate(wx,wy);x.rotate(ang);x.fillStyle="#111827";x.beginPath();x.arc(0,0,R,0,6.283);x.fill();x.fillStyle="#374151";for(var i=0;i<10;i++){x.save();x.rotate(i*Math.PI/5);x.fillRect(R-5,-3,7,6);x.restore()}x.fillStyle="#9ca3af";x.beginPath();x.arc(0,0,9,0,6.283);x.fill();x.fillStyle="#e5e7eb";for(i=0;i<4;i++){x.fillRect(-1.5,-7,3,4);x.rotate(Math.PI/2)}x.restore()}
function draw(){x.save();if(sh>0)x.translate((Math.random()-.5)*8*sh*2,(Math.random()-.5)*8*sh*2);
var sk=x.createLinearGradient(0,0,0,H);sk.addColorStop(0,"#38bdf8");sk.addColorStop(1,"#e0f2fe");x.fillStyle=sk;x.fillRect(0,0,W,H);
x.fillStyle="rgba(255,255,255,.85)";cl.forEach(function(c){var px=((c.x-cam.x*.2)%1800+1800)%1800-200;x.beginPath();x.ellipse(px,c.y,50*c.s,16*c.s,0,0,6.283);x.ellipse(px+30*c.s,c.y+4,35*c.s,12*c.s,0,0,6.283);x.fill()});
x.fillStyle="#86efac";x.beginPath();x.moveTo(0,H);for(var i=0;i<=W;i+=20){var wx=i+cam.x*.4;x.lineTo(i,200+Math.sin(wx*.006)*40+Math.sin(wx*.017)*14)}x.lineTo(W,H);x.fill();
x.fillStyle="#4ade80";x.beginPath();x.moveTo(0,H);for(i=0;i<=W;i+=20){wx=i+cam.x*.7;x.lineTo(i,250+Math.sin(wx*.008+2)*30+Math.sin(wx*.021)*10)}x.lineTo(W,H);x.fill();
x.translate(-cam.x,-cam.y);
x.beginPath();x.moveTo(cam.x-10,cam.y+H+400);for(i=-10;i<=W+10;i+=8){var px=cam.x+i;x.lineTo(px,TY(px))}x.lineTo(cam.x+W+10,cam.y+H+400);x.closePath();var gr=x.createLinearGradient(0,cam.y,0,cam.y+H+300);gr.addColorStop(0,"#78350f");gr.addColorStop(1,"#451a03");x.fillStyle=gr;x.fill();
x.strokeStyle="#22c55e";x.lineWidth=7;x.beginPath();for(i=-10;i<=W+10;i+=8){px=cam.x+i;if(i===-10)x.moveTo(px,TY(px)+1);else x.lineTo(px,TY(px)+1)}x.stroke();
pk.forEach(function(p){if(!p.on||p.x<cam.x-40||p.x>cam.x+W+40)return;if(p.k==="c"){var bob=Math.sin(performance.now()/200+p.x)*3;x.fillStyle="#facc15";x.beginPath();x.arc(p.x,p.y+bob,10,0,6.283);x.fill();x.strokeStyle="#a16207";x.lineWidth=2;x.stroke();x.fillStyle="#fef08a";x.fillRect(p.x-2,p.y+bob-5,4,10)}else{x.fillStyle="#dc2626";rr(x,p.x-11,p.y-14,22,28,4);x.fill();x.fillStyle="#fff";x.font="bold 13px system-ui,sans-serif";x.textAlign="center";x.fillText("F",p.x,p.y+5);x.fillStyle="#991b1b";x.fillRect(p.x-4,p.y-18,8,5)}});
drawP(x,pa);
if(!over||reason!=="x"){x.save();x.translate(b.x,b.y);x.rotate(b.a);
x.fillStyle="rgba(0,0,0,.25)";x.fillRect(-50,40,100,4);
var wsl=wheels();x.save();x.rotate(-b.a);x.translate(-b.x,-b.y);wheel(wsl[0].x,wsl[0].y,rot);wheel(wsl[1].x,wsl[1].y,rot);x.restore();
x.fillStyle="#ea580c";rr(x,-56,-16,112,32,8);x.fill();x.fillStyle="#c2410c";x.fillRect(-56,6,112,10);
x.fillStyle="#fb923c";rr(x,-34,-36,56,26,8);x.fill();x.fillStyle="#bae6fd";rr(x,-26,-31,22,16,4);x.fill();rr(x,0,-31,17,16,4);x.fill();
x.fillStyle="#fde047";x.beginPath();x.arc(52,-4,5,0,6.283);x.fill();x.fillStyle="#dc2626";x.fillRect(-58,-6,5,10);x.fillStyle="#111827";x.fillRect(-60,16,6,5);x.fillRect(50,16,8,5);
x.restore()}
x.restore();
x.fillStyle="rgba(0,0,0,.45)";rr(x,10,10,200,50,10);x.fill();x.fillStyle="#fff";x.font="bold 14px system-ui,sans-serif";x.textAlign="left";x.fillText(Math.floor(dist/10)+" m",20,30);x.fillStyle="#fde047";x.fillText("Coins "+coins,100,30);x.fillStyle="#374151";rr(x,20,40,180,10,5);x.fill();x.fillStyle=fuel>25?"#4ade80":"#ef4444";rr(x,20,40,Math.max(4,1.8*fuel),10,5);x.fill();
if(over)overlay(x,W,H,reason,"Distance "+Math.floor(dist/10)+" m · coins "+coins)}
reset();var stop=loop(function(dt){step(dt);draw()});api.onRestart(function(){});
window.__hc={get b(){return b},get dist(){return dist},get over(){return over},held:function(){return kh.held}};
return cleanup([stop,kh.rm,tp.rm])}});

/* ====== Parking Master ====== */
reg({id:"parking",title:"Parking Master",cat:"Vehicles",icon:"🅿️",grad:["#0ea5e9","#1e3a8a"],desc:"Drive your car into the glowing parking spot without touching anything. Eight levels with tighter spaces and more traffic.",how:"Steer with the arrow keys or A and D, accelerate with Up or W and reverse with Down or S. On a phone use the on-screen pedals. Stop completely inside the green spot to park. Touching other cars costs stars.",
init:function(st,api){var W=480,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var CL=44,CW=22;
function nb(sx,sy,a,sw,extra){var pa=a+Math.PI/2,o=sw/2+CW/2+3,r=[{x:sx+Math.cos(pa)*o,y:sy+Math.sin(pa)*o,w:CL,h:CW,a:a,car:1,c:"#f43f5e"},{x:sx-Math.cos(pa)*o,y:sy-Math.sin(pa)*o,w:CL,h:CW,a:a,car:1,c:"#facc15"}];return r.concat(extra||[])}
function cone(cx,cy){return{x:cx,y:cy,w:12,h:12,a:0,cone:1}}
function wall(cx,cy,w,h){return{x:cx,y:cy,w:w,h:h,a:0,wall:1}}
var LV=[{s:{x:70,y:400,a:0},p:{x:390,y:400,a:0,w:64,h:44},o:[cone(230,360),cone(230,440)]},
{s:{x:70,y:420,a:0},p:{x:380,y:260,a:0,w:64,h:44},o:nb(380,260,0,44,[])},
{s:{x:80,y:80,a:0},p:{x:380,y:300,a:Math.PI/2,w:64,h:42},o:nb(380,300,Math.PI/2,42,[cone(240,200)])},
{s:{x:70,y:420,a:0},p:{x:240,y:90,a:Math.PI/2,w:64,h:40},o:nb(240,90,Math.PI/2,40,[wall(240,250,200,18)])},
{s:{x:420,y:420,a:Math.PI},p:{x:110,y:240,a:0,w:60,h:38},o:nb(110,240,0,38,[wall(300,300,18,200),cone(220,420)])},
{s:{x:70,y:440,a:0},p:{x:400,y:120,a:Math.PI/2,w:60,h:36},o:nb(400,120,Math.PI/2,36,[wall(250,330,18,260),{x:150,y:150,w:CL,h:CW,a:.3,car:1,c:"#38bdf8"},cone(330,420)])},
{s:{x:240,y:430,a:-Math.PI/2},p:{x:110,y:110,a:0,w:58,h:34},o:nb(110,110,0,34,[wall(240,250,320,18),{x:360,y:130,w:CL,h:CW,a:Math.PI/2,car:1,c:"#a78bfa"},cone(60,330)])},
{s:{x:60,y:430,a:0},p:{x:410,y:430,a:0,w:56,h:32},o:nb(410,430,0,32,[wall(240,350,18,180),wall(330,180,18,200),{x:150,y:250,w:CL,h:CW,a:Math.PI/2,car:1,c:"#38bdf8"},cone(200,430),cone(430,300)])}];
var lv,car,hits,t,hold,state,total,stars,steer,keep;
function load(n){lv=n;var d=LV[n];car={x:d.s.x,y:d.s.y,a:d.s.a,v:0};hits=0;t=0;hold=0;state="play";steer=0;api.msg("Level "+(n+1)+" of "+LV.length+".")}
function reset(){total=0;stars=0;api.score(0);load(0)}
function corners(o,w,h){var c=Math.cos(o.a),s=Math.sin(o.a),hw=w/2,hh=h/2;return[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(function(p){return{x:o.x+p[0]*c-p[1]*s,y:o.y+p[0]*s+p[1]*c}})}
function axes(o){var c=Math.cos(o.a),s=Math.sin(o.a);return[{x:c,y:s},{x:-s,y:c}]}
function sat(A,aw,ah,B,bw,bh){var ca=corners(A,aw,ah),cb=corners(B,bw,bh),ax=axes(A).concat(axes(B));for(var i=0;i<ax.length;i++){var mn1=1e9,mx1=-1e9,mn2=1e9,mx2=-1e9;ca.forEach(function(p){var d=p.x*ax[i].x+p.y*ax[i].y;mn1=Math.min(mn1,d);mx1=Math.max(mx1,d)});cb.forEach(function(p){var d=p.x*ax[i].x+p.y*ax[i].y;mn2=Math.min(mn2,d);mx2=Math.max(mx2,d)});if(mx1<mn2||mx2<mn1)return false}return true}
var kh=keyHold({ArrowUp:"gas",w:"gas",ArrowDown:"rev",s:"rev",ArrowLeft:"l",a:"l",ArrowRight:"r",d:"r"}),tp=tpad(st,[["l","Left"],["r","Right"],["rev","Reverse"],["gas","Gas"]]);
function I(k){return kh.held[k]||tp.held[k]}
function step(dt){if(state!=="play")return;t+=dt;var d=LV[lv];var tg=(I("r")?1:0)-(I("l")?1:0);steer+=(tg*.62-steer)*Math.min(1,dt*(tg?7:10));
if(I("gas"))car.v+=190*dt;else if(I("rev"))car.v-=170*dt;else car.v*=1-2.2*dt;if(I("gas")&&I("rev"))car.v*=1-4*dt;car.v=Math.max(-80,Math.min(130,car.v));
var nx=car.x+Math.cos(car.a)*car.v*dt,ny=car.y+Math.sin(car.a)*car.v*dt,na=car.a+car.v/26*Math.tan(steer)*dt;var T={x:nx,y:ny,a:na},hit=false;
corners(T,CL,CW).forEach(function(p){if(p.x<4||p.y<4||p.x>W-4||p.y>H-4)hit=true});
d.o.forEach(function(o){if(!hit&&sat(T,CL,CW,o,o.w,o.h))hit=true});
if(hit){if(Math.abs(car.v)>12){hits++;sfx("stomp");api.msg("Careful! Hits: "+hits)}car.v=-car.v*.3}else{car.x=nx;car.y=ny;car.a=na}
var sl=d.p,inside=corners(car,CL,CW).every(function(p){var dx=p.x-sl.x,dy=p.y-sl.y,c=Math.cos(-sl.a),s=Math.sin(-sl.a),lx=dx*c-dy*s,ly=dx*s+dy*c;return Math.abs(lx)<=sl.w/2+1&&Math.abs(ly)<=sl.h/2+1});
var df=Math.abs(((car.a-sl.a)%Math.PI+Math.PI*1.5)%Math.PI-Math.PI/2);
if(inside&&Math.abs(car.v)<10&&df<.4)hold+=dt;else hold=Math.max(0,hold-dt*2);
if(hold>.7){stars=hits===0?3:hits<=2?2:1;var pts=stars*100+Math.max(0,Math.floor((45-t)*3));total+=pts;api.score(total);api.best(total);sfx("win");state=lv===LV.length-1?"done":"clear";api.msg("Parked! "+stars+" star"+(stars>1?"s":"")+" · +"+pts)}}
function carDraw(o,col,player){x.save();x.translate(o.x,o.y);x.rotate(o.a);x.fillStyle="rgba(0,0,0,.3)";rr(x,-CL/2+2,-CW/2+3,CL,CW,6);x.fill();x.fillStyle=col;rr(x,-CL/2,-CW/2,CL,CW,6);x.fill();x.fillStyle="rgba(255,255,255,.2)";rr(x,-CL/2+3,-CW/2+2,CL-6,6,3);x.fill();x.fillStyle="#bae6fd";rr(x,-6,-CW/2+3,16,CW-6,3);x.fill();rr(x,-CL/2+5,-CW/2+3,7,CW-6,2);x.fill();x.fillStyle="#fde047";x.fillRect(CL/2-3,-CW/2+2,3,5);x.fillRect(CL/2-3,CW/2-7,3,5);x.fillStyle="#ef4444";x.fillRect(-CL/2,-CW/2+2,2,5);x.fillRect(-CL/2,CW/2-7,2,5);if(player){x.rotate(0);x.fillStyle="#111";x.save();x.translate(CL/2-9,-CW/2-1);x.rotate(steer);x.fillRect(-4,0,8,3);x.restore();x.save();x.translate(CL/2-9,CW/2-2);x.rotate(steer);x.fillRect(-4,0,8,3);x.restore()}x.restore()}
function draw(){var d=LV[lv];x.fillStyle="#374151";x.fillRect(0,0,W,H);x.fillStyle="#4b5563";for(var i=0;i<W;i+=40)for(var j=0;j<H;j+=40)if((i+j)/40%2)x.fillRect(i,j,40,40);
x.strokeStyle="#9ca3af";x.lineWidth=4;x.strokeRect(2,2,W-4,H-4);
var sl=d.p;x.save();x.translate(sl.x,sl.y);x.rotate(sl.a);var gl=.5+.5*Math.sin(performance.now()/250);x.fillStyle="rgba(34,197,94,"+(.25+.2*gl)+")";x.fillRect(-sl.w/2,-sl.h/2,sl.w,sl.h);x.strokeStyle="#4ade80";x.lineWidth=3;x.setLineDash([8,6]);x.strokeRect(-sl.w/2,-sl.h/2,sl.w,sl.h);x.setLineDash([]);x.fillStyle="#4ade80";x.font="bold 20px system-ui,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("P",0,0);x.restore();x.textBaseline="alphabetic";
d.o.forEach(function(o){if(o.car)carDraw(o,o.c);else if(o.cone){x.fillStyle="#f97316";x.beginPath();x.arc(o.x,o.y,7,0,6.283);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(o.x,o.y,3.5,0,6.283);x.fill()}else{x.save();x.translate(o.x,o.y);x.fillStyle="#6b7280";x.fillRect(-o.w/2,-o.h/2,o.w,o.h);x.fillStyle="#fbbf24";for(var k=-o.w/2;k<o.w/2;k+=24){x.fillRect(k,-o.h/2,12,o.h)}x.restore()}});
carDraw(car,"#2563eb",true);
x.fillStyle="rgba(0,0,0,.5)";rr(x,8,8,230,30,8);x.fill();x.fillStyle="#fff";x.font="bold 14px system-ui,sans-serif";x.textAlign="left";x.fillText("Level "+(lv+1)+"/"+LV.length+"   Time "+Math.floor(t)+"s   Hits "+hits,18,28);
if(hold>0){x.fillStyle="#4ade80";x.fillRect(sl.x-30,sl.y-sl.h/2-12,60*Math.min(1,hold/.7),5)}
if(state==="clear")overlay(x,W,H,"Parked! "+"★".repeat(stars)+"☆".repeat(3-stars),"Tap or press Enter for level "+(lv+2));if(state==="done")overlay(x,W,H,"All levels complete!","Final score "+total)}
reset();var stop=loop(function(dt){step(dt);draw()});
function nxt(){if(state==="clear")load(lv+1)}
var pt=ptr(cv,function(k){if(k==="down")nxt()}),kk=keys({Enter:nxt},false);api.onRestart(function(){});
return cleanup([stop,kh.rm,tp.rm,pt,kk])}});
/* ====== MODERN BATCH: Neon Highway, Blob Arena, Gold Rush Tycoon, Sky Raider ====== */
function fmt(n){n=Math.floor(n);if(n<1e3)return""+n;var u=["K","M","B","T","Q"],i=-1;var v=n;while(v>=1e3&&i<u.length-1){v/=1e3;i++}return (v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v))+u[i]}
function glow(x,col,b){x.shadowColor=col;x.shadowBlur=b}
function noglow(x){x.shadowBlur=0;x.shadowColor="transparent"}

/* ---------- Neon Highway: pseudo-3D racer ---------- */
reg({id:"neonhighway",title:"Neon Highway",cat:"Vehicles",icon:"🏎️",grad:["#f0abfc","#4c1d95"],desc:"Race down a glowing neon highway in pseudo-3D. Dodge traffic, take close passes for bonus points and push your top speed.",how:"Steer with the left and right arrow keys or A and D. Hold the down arrow or S to brake. On a phone, hold the Left and Right buttons, or press and hold the left or right side of the game. You have 3 hearts. Close passes give bonus points.",
init:function(st,api){var W=480,H=360,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var HZ=140,N=H-HZ,pos,spd,px,hearts,score,cars,spawn,over,shake,parts,hit,combo,ct,ftx,t0;
function curve(w){return Math.sin(w/1500)*1.1+Math.sin(w/520)*.45}
var stars=[];for(var i=0;i<60;i++)stars.push({x:Math.random()*W,y:Math.random()*HZ*.8,s:Math.random()*1.5+.4});
function reset(){pos=0;spd=60;px=0;hearts=3;score=0;cars=[];spawn=0;over=false;shake=0;parts=[];hit=0;combo=0;ct=0;ftx=[];api.score(0);api.msg("")}
var kh=keyHold({ArrowLeft:"l",a:"l",ArrowRight:"r",d:"r",ArrowDown:"b",s:"b"}),tp=tpad(st,[["l","Left"],["b","Brake"],["r","Right"]]),side=0;
function I(k){return kh.held[k]||tp.held[k]}
var ptd=ptr(cv,function(k,p){if(k==="down"||k==="move"){if(k==="move"&&side===0)return;side=p.x<W/2?-1:1}else side=0});
function zOf(d){return d/55+1}
function tOf(d){return Math.max(0,1/zOf(d)-.06)}
function rowGeo(){var g=[],off=0;for(var r=N-1;r>=0;r--){var t=r/N,z=1/(t+.06),w=(z-1)*55+pos;off+=curve(w)*(1-t)*.9;g[r]={t:t,w:w,half:12+t*W*.52,off:off}}return g}
function sprite(cx,by,w,col,rear,pl){var h=w*.62;x.save();x.fillStyle="rgba(0,0,0,.4)";x.beginPath();x.ellipse(cx,by+1,w*.58,h*.12,0,0,6.283);x.fill();
if(pl){glow(x,"#22d3ee",18);x.fillStyle="#22d3ee55";x.beginPath();x.ellipse(cx,by,w*.62,h*.14,0,0,6.283);x.fill();noglow(x)}
x.fillStyle=col;rr(x,cx-w/2,by-h,w,h,w*.14);x.fill();x.fillStyle="rgba(255,255,255,.18)";rr(x,cx-w/2,by-h,w,h*.35,w*.14);x.fill();
x.fillStyle="#0b0f1f";rr(x,cx-w*.36,by-h*.92,w*.72,h*.36,w*.08);x.fill();x.fillStyle="rgba(120,200,255,.35)";rr(x,cx-w*.32,by-h*.88,w*.64,h*.12,w*.04);x.fill();
glow(x,"#ff2d55",10);x.fillStyle="#ff3355";rr(x,cx-w*.46,by-h*.42,w*.24,h*.14,2);x.fill();rr(x,cx+w*.22,by-h*.42,w*.24,h*.14,2);x.fill();noglow(x);
x.fillStyle="#111";x.fillRect(cx-w*.5,by-h*.1,w*.16,h*.14);x.fillRect(cx+w*.34,by-h*.1,w*.16,h*.14);x.restore()}
var COLS=["#f97316","#eab308","#a3e635","#38bdf8","#f472b6","#e2e8f0","#fb7185"];
function step(dt){var tg=(I("r")?1:0)-(I("l")?1:0)+side;ct+=dt;
if(!over){var acc=I("b")?-120:22+Math.max(0,140-spd)*.5;spd=Math.max(35,Math.min(210,spd+acc*dt));
px+=tg*dt*(.6+spd/260)*1.6;px-=curve(pos+60)*dt*spd/160*.4;px=Math.max(-1.05,Math.min(1.05,px));
if(Math.abs(px)>1.0){spd=Math.max(35,spd-110*dt);shake=Math.max(shake,.15)}
pos+=spd*dt*7;score+=spd*dt*.12;api.score(Math.floor(score));
spawn-=spd*dt*7;if(spawn<=0){spawn=260+Math.random()*320-spd;var ln=[-.6,-.2,.2,.6][Math.floor(Math.random()*4)];cars.push({d:900,x:ln,v:.45+Math.random()*.25,c:COLS[Math.floor(Math.random()*COLS.length)],p:false});if(Math.random()<.25){var l2=[-.6,-.2,.2,.6][Math.floor(Math.random()*4)];if(l2!==ln)cars.push({d:960,x:l2,v:.4,c:COLS[Math.floor(Math.random()*COLS.length)],p:false})}}
cars.forEach(function(c){c.d-=(spd-spd*c.v)*dt*7;if(!c.p&&c.d<20&&c.d>-40){if(Math.abs(c.x-px)<.3&&c.d<10){c.p=true;hearts--;spd=Math.max(40,spd*.35);shake=.5;hit=1;combo=0;sfx("stomp");mkP(parts,W/2,H-60,"#fbbf24",22,200,.6,300);if(hearts<=0){over=true;api.best(Math.floor(score));sfx("lose");api.msg("Crashed! Score "+Math.floor(score)+". Press Restart to race again.")}}else if(c.d<-14&&Math.abs(c.x-px)<.62&&Math.abs(c.x-px)>=.3){c.p=true;combo++;var b=10*combo;score+=b;ftx.push({t:"Close pass +"+b,l:1});sfx("coin")}}});
cars=cars.filter(function(c){return c.d>-60})}
if(shake>0)shake-=dt;hit=Math.max(0,hit-dt*2);stepP(parts,dt);ftx.forEach(function(f){f.l-=dt});ftx=ftx.filter(function(f){return f.l>0})}
function draw(){x.save();if(shake>0)x.translate((Math.random()-.5)*7,(Math.random()-.5)*7);
var sg=x.createLinearGradient(0,0,0,HZ);sg.addColorStop(0,"#0b0222");sg.addColorStop(.6,"#5b21b6");sg.addColorStop(1,"#f472b6");x.fillStyle=sg;x.fillRect(0,0,W,HZ);
stars.forEach(function(s){x.fillStyle="rgba(255,255,255,"+(.4+.4*Math.sin(ct*2+s.x))+")";x.fillRect(s.x,s.y,s.s,s.s)});
var sx=W/2-curve(pos)*30,sy=HZ-22;var sun=x.createLinearGradient(0,sy-44,0,sy+30);sun.addColorStop(0,"#fde047");sun.addColorStop(1,"#f43f5e");x.fillStyle=sun;x.beginPath();x.arc(sx,sy,44,Math.PI,0);x.fill();
x.fillStyle="#1e0b4b";var off=-(pos*.01)%120;for(var i=-1;i<8;i++){var bx=i*80+off*.5-curve(pos)*20,bh=22+((i*37+99)%5)*9;x.fillRect(bx,HZ-bh,56,bh);x.fillStyle="#fde04799";for(var k=0;k<3;k++)x.fillRect(bx+8+k*16,HZ-bh+6,4,4);x.fillStyle="#1e0b4b"}
x.fillStyle="#12062e";x.fillRect(0,HZ,W,N);
var g=rowGeo();var cx0=W/2;
for(var r=0;r<N;r++){var q=g[r],c=cx0+q.off*.55-px*q.half,st2=Math.floor(q.w/70)%2,y=HZ+r;
x.fillStyle=st2?"#1b0b45":"#150836";x.fillRect(0,y,W,1);
x.fillStyle=st2?"#1f1a3e":"#272253";x.fillRect(c-q.half,y,q.half*2,1);
var e=Math.max(1,q.t*7);x.fillStyle=st2?"#22d3ee":"#f0abfc";x.fillRect(c-q.half-e,y,e,1);x.fillRect(c+q.half,y,e,1);
if(Math.floor(q.w/70)%2){x.fillStyle="rgba(255,255,255,.7)";var lw=Math.max(1,q.t*3);for(var ln=-1;ln<=1;ln+=1){if(ln===0||true){x.fillRect(c+ln*q.half*.4-lw/2,y,lw,1)}}}
g[r].c=c}
x.fillStyle="rgba(255,255,255,.05)";var gl=x.createLinearGradient(0,HZ,0,HZ+30);gl.addColorStop(0,"rgba(244,114,182,.35)");gl.addColorStop(1,"rgba(244,114,182,0)");x.fillStyle=gl;x.fillRect(0,HZ,W,30);
var vis=cars.filter(function(c){return c.d>0&&c.d<880}).sort(function(a,b){return b.d-a.d});
vis.forEach(function(c){var t=tOf(c.d),r=Math.min(N-1,Math.floor(t*N)),q=g[r];if(!q)return;var cx=q.c+c.x*q.half,w=q.half*.3,by=HZ+r;if(w<3)return;sprite(cx,by,w,c.c)});
var q0=g[N-12],pcx=W/2;sprite(pcx+(px*0)*1,H-34,64,"#06b6d4",true,true);
if(hit>0){x.fillStyle="rgba(255,60,60,"+hit*.35+")";x.fillRect(0,0,W,H)}
mkPd();x.restore();
x.fillStyle="rgba(5,0,25,.55)";rr(x,8,8,150,30,9);x.fill();x.fillStyle="#fff";x.font="bold 15px Space Grotesk,system-ui,sans-serif";x.textAlign="left";x.fillText(Math.floor(score)+" pts",16,28);
for(var h=0;h<3;h++){x.fillStyle=h<hearts?"#fb7185":"#ffffff33";x.beginPath();x.arc(120+h*13,23,5,0,6.283);x.fill()}
x.fillStyle="rgba(5,0,25,.55)";rr(x,W-118,8,110,30,9);x.fill();x.fillStyle="#22d3ee";x.textAlign="right";x.fillText(Math.floor(spd*1.6)+" km/h",W-16,28);
ftx.forEach(function(f){x.globalAlpha=Math.min(1,f.l*2);x.fillStyle="#fde047";x.textAlign="center";x.font="bold 18px Space Grotesk,system-ui,sans-serif";x.fillText(f.t,W/2,110+f.l*-20);x.globalAlpha=1});
if(over)overlay(x,W,H,"Crashed! "+Math.floor(score)+" pts","Press Restart to race again")}
function mkPd(){drawP(x,parts)}
reset();var stop=loop(function(dt){step(dt);draw()});api.onRestart(reset);return cleanup([stop,kh.rm,tp.rm,ptd])}});

/* ---------- Blob Arena: io-style ---------- */
reg({id:"blobarena",title:"Blob Arena",cat:"Action",icon:"🟣",grad:["#22d3ee","#7c3aed"],desc:"An io-style arena. Eat glowing dots to grow, swallow smaller blobs and avoid the big ones. How big can you get?",how:"Move your mouse or drag your finger and your blob follows. Or use the arrow keys or WASD. Eat dots and any blob that is clearly smaller than you. Run from bigger blobs. Hold Space or the Boost button to dash, which costs some size.",
init:function(st,api){var W=480,H=360,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);var WS=2600;
var me,bots,dots,parts,over,tx,ty,cam,zoom,best=0,boost=0,names=["Zed","Mira","Blu","Kix","Nova","Rex","Pip","Lumi","Orb","Tao","Juno","Vex"];
var COL=["#22d3ee","#f472b6","#fbbf24","#34d399","#a78bfa","#fb7185","#60a5fa","#f97316"];
function mkb(n,isme){var m=isme?30:20+Math.random()*60;return{x:Math.random()*WS,y:Math.random()*WS,m:m,c:COL[Math.floor(Math.random()*COL.length)],n:n,vx:0,vy:0,ai:!isme,t:0,dx:0,dy:0,dead:false}}
function rad(b){return 8+Math.sqrt(b.m)*2.6}
function reset(){me=mkb("You",true);me.x=WS/2;me.y=WS/2;me.c="#22d3ee";bots=[];for(var i=0;i<14;i++)bots.push(mkb(names[i%names.length]));dots=[];for(i=0;i<420;i++)dots.push({x:Math.random()*WS,y:Math.random()*WS,c:COL[i%COL.length]});parts=[];over=false;tx=0;ty=0;cam={x:me.x,y:me.y};zoom=1;api.score(30);api.msg("")}
var kh=keyHold({ArrowLeft:"l",a:"l",ArrowRight:"r",d:"r",ArrowUp:"u",w:"u",ArrowDown:"d",s:"d"," ":"boost"}),tp=tpad(st,[["boost","Boost"]]),ptm=false,pd=null;
var pt=ptr(cv,function(k,p){if(k==="down"){ptm=true}if(k==="up"){ptm=false;return}pd={x:p.x-W/2,y:p.y-H/2}});
function eat(a,b){a.m+=b.m*.9;b.dead=true;sfx(a===me?"pop":"");if(a===me){mkP(parts,b.x,b.y,b.c,14,140,.5,0);api.score(Math.floor(me.m));api.best(Math.floor(me.m))}}
function move(b,dx,dy,dt,bst){var l=Math.hypot(dx,dy);if(l<1){return}var sp=(170/Math.pow(b.m,.22))*(bst?1.8:1)*Math.min(1,l/40);b.x+=dx/l*sp*dt*1.0;b.y+=dy/l*sp*dt;b.x=Math.max(0,Math.min(WS,b.x));b.y=Math.max(0,Math.min(WS,b.y))}
function respawnBot(b){var nb=mkb(b.n);nb.m=20+Math.random()*Math.max(40,me.m*.9);Object.assign(b,nb)}
function step(dt){stepP(parts,dt);if(over)return;
var dx=0,dy=0;if(kh.held.l)dx-=1;if(kh.held.r)dx+=1;if(kh.held.u)dy-=1;if(kh.held.d)dy+=1;if(dx||dy){dx*=100;dy*=100}else if(pd){dx=pd.x;dy=pd.y}
var bst=(kh.held.boost||tp.held.boost)&&me.m>40;if(bst){me.m-=me.m*.05*dt*3}
move(me,dx,dy,dt,bst);me.m-=me.m*.0025*dt;if(me.m<20)me.m=20;
bots.forEach(function(b){b.t-=dt;if(b.t<=0){b.t=.4+Math.random()*.5;var bd=1e9,ta=null,fl=null,fd=1e9,r=rad(b)*7;
bots.concat([me]).forEach(function(o){if(o===b||o.dead)return;var d=Math.hypot(o.x-b.x,o.y-b.y);if(d>r+rad(o))return;if(o.m>b.m*1.15&&d<fd){fd=d;fl=o}else if(b.m>o.m*1.15&&d<bd){bd=d;ta=o}});
if(fl){b.dx=b.x-fl.x;b.dy=b.y-fl.y}else if(ta){b.dx=ta.x-b.x;b.dy=ta.y-b.y}else{var bs=null,bsd=1e9;for(var i=0;i<dots.length;i+=6){var d=Math.hypot(dots[i].x-b.x,dots[i].y-b.y);if(d<bsd){bsd=d;bs=dots[i]}}if(bs&&bsd<500){b.dx=bs.x-b.x;b.dy=bs.y-b.y}else{b.dx=Math.random()*200-100;b.dy=Math.random()*200-100}}
if(b.x<80)b.dx=Math.abs(b.dx)+50;if(b.x>WS-80)b.dx=-Math.abs(b.dx)-50;if(b.y<80)b.dy=Math.abs(b.dy)+50;if(b.y>WS-80)b.dy=-Math.abs(b.dy)-50}
move(b,b.dx,b.dy,dt*.85);b.m-=b.m*.002*dt;if(b.m<20)b.m=20});
var all=bots.concat([me]);
all.forEach(function(a){for(var i=dots.length-1;i>=0;i--){var d=dots[i];if(Math.abs(d.x-a.x)<rad(a)&&Math.abs(d.y-a.y)<rad(a)&&Math.hypot(d.x-a.x,d.y-a.y)<rad(a)){a.m+=1.3;if(a===me){api.score(Math.floor(me.m));if(Math.random()<.3)sfx("coin")}dots[i]={x:Math.random()*WS,y:Math.random()*WS,c:d.c}}}});
for(var i=0;i<all.length;i++)for(var j=i+1;j<all.length;j++){var a=all[i],b=all[j];if(a.dead||b.dead)continue;var d=Math.hypot(a.x-b.x,a.y-b.y);if(d<Math.max(rad(a),rad(b))*.85){if(a.m>b.m*1.15)eat(a,b);else if(b.m>a.m*1.15)eat(b,a)}}
bots.forEach(function(b){if(b.dead)respawnBot(b)});
if(me.dead){over=true;sfx("lose");api.best(Math.floor(me.m));api.msg("You were eaten at size "+Math.floor(me.m)+". Press Restart to play again.")}
cam.x+=(me.x-cam.x)*Math.min(1,dt*6);cam.y+=(me.y-cam.y)*Math.min(1,dt*6);var tz=Math.max(.45,Math.min(1,1.25-rad(me)/120));zoom+=(tz-zoom)*Math.min(1,dt*2)}
function blob(b,pl){var r=rad(b);var g=x.createRadialGradient(b.x-r*.3,b.y-r*.35,r*.1,b.x,b.y,r);g.addColorStop(0,"#ffffffcc");g.addColorStop(.25,b.c);g.addColorStop(1,b.c);glow(x,b.c,pl?22:10);x.fillStyle=g;x.beginPath();x.arc(b.x,b.y,r,0,6.283);x.fill();noglow(x);x.strokeStyle="rgba(0,0,0,.3)";x.lineWidth=3;x.stroke();
x.fillStyle="#fff";x.beginPath();x.arc(b.x-r*.28,b.y-r*.12,r*.17,0,6.283);x.arc(b.x+r*.28,b.y-r*.12,r*.17,0,6.283);x.fill();x.fillStyle="#111";x.beginPath();x.arc(b.x-r*.25,b.y-r*.1,r*.08,0,6.283);x.arc(b.x+r*.31,b.y-r*.1,r*.08,0,6.283);x.fill();
x.fillStyle="#fff";x.font="bold "+Math.max(10,r*.38)+"px Space Grotesk,system-ui,sans-serif";x.textAlign="center";x.strokeStyle="rgba(0,0,0,.6)";x.lineWidth=3;x.strokeText(b.n,b.x,b.y+r*.62);x.fillText(b.n,b.x,b.y+r*.62)}
function draw(){x.fillStyle="#0b1020";x.fillRect(0,0,W,H);x.save();x.translate(W/2,H/2);x.scale(zoom,zoom);x.translate(-cam.x,-cam.y);
x.strokeStyle="#ffffff10";x.lineWidth=1;var gx=Math.floor((cam.x-W/zoom)/60)*60;for(var a=gx;a<cam.x+W/zoom;a+=60){x.beginPath();x.moveTo(a,cam.y-H/zoom);x.lineTo(a,cam.y+H/zoom);x.stroke()}var gy=Math.floor((cam.y-H/zoom)/60)*60;for(a=gy;a<cam.y+H/zoom;a+=60){x.beginPath();x.moveTo(cam.x-W/zoom,a);x.lineTo(cam.x+W/zoom,a);x.stroke()}
x.strokeStyle="#7c5cfc";x.lineWidth=6;x.strokeRect(0,0,WS,WS);
dots.forEach(function(d){if(Math.abs(d.x-cam.x)>W/zoom/2+10||Math.abs(d.y-cam.y)>H/zoom/2+10)return;x.fillStyle=d.c;glow(x,d.c,8);x.beginPath();x.arc(d.x,d.y,4,0,6.283);x.fill()});noglow(x);
var all=bots.concat(over?[]:[me]).sort(function(a,b){return a.m-b.m});all.forEach(function(b){blob(b,b===me)});drawP(x,parts);x.restore();
var lb=bots.concat([me]).sort(function(a,b){return b.m-a.m}).slice(0,5);x.fillStyle="rgba(5,8,25,.6)";rr(x,W-128,8,120,22+lb.length*17,9);x.fill();x.font="bold 12px Space Grotesk,system-ui,sans-serif";x.textAlign="left";x.fillStyle="#fbbf24";x.fillText("Leaderboard",W-118,24);
lb.forEach(function(b,i){x.fillStyle=b===me?"#22d3ee":"#e2e8f0";x.fillText((i+1)+". "+b.n,W-118,41+i*17);x.textAlign="right";x.fillText(Math.floor(b.m),W-16,41+i*17);x.textAlign="left"});
x.fillStyle="rgba(5,8,25,.6)";rr(x,8,8,110,28,9);x.fill();x.fillStyle="#fff";x.font="bold 14px Space Grotesk,system-ui,sans-serif";x.fillText("Size "+Math.floor(me.m),18,27);
if(over)overlay(x,W,H,"You were eaten!","Size "+Math.floor(me.m)+" - press Restart")}
reset();var stop=loop(function(dt){step(dt);draw()});api.onRestart(reset);return cleanup([stop,kh.rm,tp.rm,pt])}});

/* ---------- Gold Rush Tycoon: idle clicker ---------- */
reg({id:"goldtycoon",title:"Gold Rush Tycoon",cat:"Idle",icon:"⛏️",grad:["#facc15","#b45309"],desc:"Tap the gold rock, hire miners, buy drills and build a mining empire that keeps earning even while you are away.",how:"Tap or click the gold rock to mine. Spend gold on upgrades below. Some upgrades add gold per tap, others mine for you every second. Your progress saves in your browser and you earn gold while you are away.",
init:function(st,api){var W=480,H=250,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var U=[{k:"pick",n:"Better Pickaxe",d:"+1 gold per tap",c:15,g:1.35,tap:1},{k:"miner",n:"Miner",d:"+1 gold/s",c:50,g:1.15,ps:1},{k:"cart",n:"Mine Cart",d:"+8 gold/s",c:400,g:1.15,ps:8},{k:"drill",n:"Drill",d:"+50 gold/s",c:3000,g:1.15,ps:50},{k:"exc",n:"Excavator",d:"+300 gold/s",c:20000,g:1.15,ps:300},{k:"dyn",n:"Dynamite Crew",d:"+2.5K gold/s",c:150000,g:1.15,ps:2500},{k:"fac",n:"Gold Factory",d:"+20K gold/s",c:1200000,g:1.15,ps:20000},{k:"rocket",n:"Space Mine",d:"+150K gold/s",c:10000000,g:1.15,ps:150000}];
var S,parts=[],ftx=[],t=0,pulse=0,btns={},lastSave=0;
function load(){try{S=JSON.parse(store.get("goldtycoon")||"null")}catch(e){S=null}if(!S||!S.n)S={gold:0,total:0,n:{},ts:Date.now()};var away=Math.min(8*3600,(Date.now()-(S.ts||Date.now()))/1000);var ps=pps();if(away>30&&ps>0){var g=ps*away*.5;S.gold+=g;S.total+=g;api.msg("Welcome back! You earned "+fmt(g)+" gold while away.")}}
function cnt(k){return S.n[k]||0}
function tapv(){return 1+cnt("pick")}
function pps(){var s=0;U.forEach(function(u){if(u.ps)s+=u.ps*cnt(u.k)});return s}
function cost(u){return Math.ceil(u.c*Math.pow(u.g,cnt(u.k)))}
function save(){S.ts=Date.now();store.set("goldtycoon",JSON.stringify(S))}
var list=el("div","idlelist");st.parentNode.appendChild(list);
U.forEach(function(u){var b=el("button","idlebtn","<b></b><span></span><em></em>");b.type="button";b.onclick=function(){var c=cost(u);if(S.gold>=c){S.gold-=c;S.n[u.k]=cnt(u.k)+1;sfx("place");mkP(parts,W/2,H/2,"#facc15",12,160,.5,0);save()}else sfx("err");b.blur();ui()};list.appendChild(b);btns[u.k]=b});
function ui(){U.forEach(function(u){var b=btns[u.k],c=cost(u);b.querySelector("b").textContent=u.n+" x"+cnt(u.k);b.querySelector("span").textContent=u.d;b.querySelector("em").textContent=fmt(c)+" gold";b.className="idlebtn"+(S.gold>=c?" can":"")})}
function mine(p){var v=tapv();S.gold+=v;S.total+=v;pulse=1;sfx("coin");ftx.push({x:p.x+(Math.random()*20-10),y:p.y-10,t:"+"+fmt(v),l:.8});mkP(parts,p.x,p.y,Math.random()<.5?"#fde047":"#f59e0b",8,170,.55,520)}
var pt=ptr(cv,function(k,p){if(k==="down")mine(p)}),kk=keys({" ":function(){mine({x:W/2,y:H/2})},Enter:function(){mine({x:W/2,y:H/2})}});
function draw(){x.fillStyle="#1c1208";x.fillRect(0,0,W,H);var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#3b2a14");g.addColorStop(1,"#120c05");x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#ffffff0a";for(var i=0;i<14;i++){x.beginPath();x.arc((i*97+30)%W,(i*53+20)%H,10+i%4*6,0,6.283);x.fill()}
var s=1+pulse*.12,cx=W/2,cy=H/2+10;x.save();x.translate(cx,cy);x.scale(s,s);glow(x,"#facc15",30+pulse*20);var rg=x.createRadialGradient(-20,-30,10,0,0,80);rg.addColorStop(0,"#fff7b0");rg.addColorStop(.4,"#facc15");rg.addColorStop(1,"#a16207");x.fillStyle=rg;x.beginPath();x.moveTo(-70,30);x.lineTo(-60,-30);x.lineTo(-20,-65);x.lineTo(30,-60);x.lineTo(68,-15);x.lineTo(72,35);x.lineTo(20,62);x.lineTo(-40,58);x.closePath();x.fill();noglow(x);x.strokeStyle="#78350f";x.lineWidth=3;x.stroke();x.fillStyle="#fffbe6aa";x.beginPath();x.moveTo(-30,-30);x.lineTo(-8,-46);x.lineTo(0,-30);x.closePath();x.fill();x.beginPath();x.moveTo(20,10);x.lineTo(40,0);x.lineTo(44,18);x.closePath();x.fill();x.restore();
var nm=Math.min(10,cnt("miner")+cnt("cart")+cnt("drill")+cnt("exc")+cnt("dyn")+cnt("fac")+cnt("rocket"));for(i=0;i<nm;i++){var mx=24+i*44,bob=Math.sin(t*5+i)*3;x.fillStyle="#38bdf8";x.fillRect(mx,H-40+bob,16,22);x.fillStyle="#fcd9b6";x.beginPath();x.arc(mx+8,H-46+bob,7,0,6.283);x.fill();x.fillStyle="#facc15";x.fillRect(mx,H-54+bob,16,5);x.strokeStyle="#9ca3af";x.lineWidth=3;x.beginPath();x.moveTo(mx+16,H-34+bob);x.lineTo(mx+30,H-48+bob+Math.sin(t*8+i)*6);x.stroke()}
drawP(x,parts);ftx.forEach(function(f){x.globalAlpha=Math.min(1,f.l*2);x.fillStyle="#fff";x.font="bold 18px Space Grotesk,system-ui,sans-serif";x.textAlign="center";x.fillText(f.t,f.x,f.y-(1-f.l)*40);x.globalAlpha=1});
x.fillStyle="rgba(10,6,0,.65)";rr(x,8,8,200,52,10);x.fill();x.fillStyle="#fde047";x.font="bold 24px Space Grotesk,system-ui,sans-serif";x.textAlign="left";x.fillText(fmt(S.gold)+" gold",18,36);x.fillStyle="#d6c8a0";x.font="13px Inter,system-ui,sans-serif";x.fillText(fmt(pps())+" per second  |  "+fmt(tapv())+" per tap",18,53)}
load();ui();var acc=0,stop=loop(function(dt){t+=dt;pulse=Math.max(0,pulse-dt*5);var g=pps()*dt;S.gold+=g;S.total+=g;stepP(parts,dt);ftx.forEach(function(f){f.l-=dt});ftx=ftx.filter(function(f){return f.l>0});acc+=dt;if(acc>.25){acc=0;ui();api.score(Math.floor(S.total));api.best(Math.floor(S.total))}lastSave+=dt;if(lastSave>5){lastSave=0;save()}draw()});
api.onRestart(function(){S={gold:0,total:0,n:{},ts:Date.now()};save();ui()});
function onv(){save()}window.addEventListener("beforeunload",onv);
return cleanup([stop,pt,kk,function(){save();window.removeEventListener("beforeunload",onv);list.remove()}])}});

/* ---------- Sky Raider: vertical shooter ---------- */
reg({id:"skyraider",title:"Sky Raider",cat:"Shooting",icon:"🚀",grad:["#38bdf8","#1e1b4b"],desc:"Fly a fighter jet through waves of drones, dodge enemy fire, grab power-ups and take down giant bosses.",how:"Drag your finger or move the mouse to fly. On a keyboard use the arrow keys or WASD. Your ship fires on its own. Collect power-ups for triple shot, a shield and a screen-clearing bomb (B or the Bomb button).",
init:function(st,api){var W=400,H=560,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var P,bul,en,eb,pu,parts,ftx,stars,score,wave,wt,over,shake,boss,spawnQ,flash,fire,bombs;
stars=[];for(var i=0;i<70;i++)stars.push({x:Math.random()*W,y:Math.random()*H,s:Math.random()*2+.5});
function reset(){P={x:W/2,y:H-90,hp:3,sh:0,pw:1,inv:0,tx:W/2,ty:H-90};bul=[];en=[];eb=[];pu=[];parts=[];ftx=[];score=0;wave=0;wt=2;over=false;shake=0;boss=null;spawnQ=[];flash=0;fire=0;bombs=1;api.score(0);api.msg("")}
var kh=keyHold({ArrowLeft:"l",a:"l",ArrowRight:"r",d:"r",ArrowUp:"u",w:"u",ArrowDown:"d",s:"d"}),tp=tpad(st,[["bomb","Bomb"]]),usingPtr=false;
var pt=ptr(cv,function(k,p,e){if(k==="down"||k==="move"){if(k==="move"&&e.pointerType==="mouse"||k==="down"||e.buttons||e.pointerType!=="mouse"){usingPtr=true;P.tx=p.x;P.ty=p.y-(e.pointerType==="touch"?60:0)}}});
var kb=keys({b:function(){bomb()},B:function(){bomb()}},false);
function bomb(){if(over||bombs<=0)return;bombs--;flash=1;shake=.4;sfx("boom");en.forEach(function(e){if(!e.boss){e.hp=0;e.dead=true}else e.hp-=40});eb=[];en.forEach(function(e){if(e.dead||e.hp<=0)kill(e)})}
function kill(e){if(e.k)return;e.k=1;e.dead=true;score+=e.sc;api.score(score);api.best(score);mkP(parts,e.x,e.y,e.col,e.boss?60:14,e.boss?300:160,e.boss?1.1:.5,0);mkP(parts,e.x,e.y,"#fde047",e.boss?30:6,200,.4,0);sfx("boom");shake=Math.max(shake,e.boss?.7:.1);if(e.boss)boss=null;if(Math.random()<(e.boss?1:.12)){var ty=["tri","shield","bomb","hp"][Math.floor(Math.random()*4)];pu.push({x:e.x,y:e.y,t:ty})}}
function spawn(){wave++;var n=4+wave*2;if(wave%5===0){var b={x:W/2,y:-60,hp:60+wave*20,mh:60+wave*20,sc:1000+wave*100,col:"#f43f5e",boss:true,r:46,t:0,ty:90,vx:60,f:0};en.push(b);boss=b;api.msg("Boss incoming!")}else{api.msg("Wave "+wave);for(var i=0;i<n;i++){var kind=wave<2?0:Math.floor(Math.random()*Math.min(4,1+wave/2));spawnQ.push({t:i*.55,kind:kind,x:40+Math.random()*(W-80)})}}}
function mkE(q){var k=q.kind,d=[{hp:2,sc:100,col:"#38bdf8",r:16,v:90},{hp:3,sc:150,col:"#a78bfa",r:17,v:70},{hp:4,sc:200,col:"#fb923c",r:18,v:60},{hp:2,sc:250,col:"#f43f5e",r:15,v:160}][k];en.push({x:q.x,y:-30,k0:k,hp:d.hp,sc:d.sc,col:d.col,r:d.r,v:d.v,t:Math.random()*6,f:Math.random()*1.5+.5,x0:q.x})}
function shoot(){var o=P.pw>=2?[-10,0,10]:[0];if(P.pw>=3)o=[-14,-5,5,14];o.forEach(function(dx,i){bul.push({x:P.x+dx,y:P.y-18,vx:(dx)*5,vy:-560})});sfx("shot")}
function hurt(){if(P.inv>0||over)return;if(P.sh>0){P.sh=0;P.inv=1;sfx("pop");return}P.hp--;P.inv=1.5;shake=.4;P.pw=Math.max(1,P.pw-1);sfx("hurt");mkP(parts,P.x,P.y,"#fde047",20,200,.6,0);if(P.hp<=0){over=true;mkP(parts,P.x,P.y,"#fb923c",50,300,1,0);api.best(score);sfx("lose");api.msg("Shot down! Score "+score+". Press Restart to fly again.")}}
function step(dt){stepP(parts,dt);stars.forEach(function(s){s.y+=s.s*40*dt;if(s.y>H){s.y=0;s.x=Math.random()*W}});if(shake>0)shake-=dt;flash=Math.max(0,flash-dt*2);ftx.forEach(function(f){f.l-=dt});ftx=ftx.filter(function(f){return f.l>0});if(over)return;
var dx=(kh.held.r?1:0)-(kh.held.l?1:0),dy=(kh.held.d?1:0)-(kh.held.u?1:0);if(dx||dy){usingPtr=false;P.tx=P.x+dx*300*dt;P.ty=P.y+dy*300*dt}
P.x+=(P.tx-P.x)*Math.min(1,dt*14);P.y+=(P.ty-P.y)*Math.min(1,dt*14);P.x=Math.max(20,Math.min(W-20,P.x));P.y=Math.max(60,Math.min(H-30,P.y));P.tx=Math.max(20,Math.min(W-20,P.tx));P.ty=Math.max(60,Math.min(H-30,P.ty));
if(P.inv>0)P.inv-=dt;if(P.sh>0)P.sh-=dt;if(tp.held.bomb){tp.held.bomb=0;bomb()}
fire-=dt;if(fire<=0){fire=.17;shoot()}
if(!en.length&&!spawnQ.length){wt-=dt;if(wt<=0){spawn();wt=2.2}}
spawnQ.forEach(function(q){q.t-=dt});spawnQ=spawnQ.filter(function(q){if(q.t<=0){mkE(q);return false}return true});
bul.forEach(function(b){b.x+=b.vx*dt;b.y+=b.vy*dt});bul=bul.filter(function(b){return b.y>-20});
en.forEach(function(e){e.t+=dt;if(e.boss){e.y+=(e.ty-e.y)*Math.min(1,dt*2);e.x+=e.vx*dt;if(e.x<70||e.x>W-70)e.vx=-e.vx;e.f-=dt;if(e.f<=0&&e.y>60){e.f=e.hp<e.mh/2?.55:.9;for(var a=-2;a<=2;a++){var an=Math.PI/2+a*.28;eb.push({x:e.x,y:e.y+30,vx:Math.cos(an)*170,vy:Math.sin(an)*170})}}}else{e.y+=e.v*dt;if(e.k0===1)e.x=e.x0+Math.sin(e.t*3)*60;if(e.k0===3){var d=Math.max(1,Math.hypot(P.x-e.x,P.y-e.y));e.x+=(P.x-e.x)/d*70*dt}if(e.k0===2){e.f-=dt;if(e.f<=0&&e.y>0&&e.y<H-150){e.f=1.6;var d2=Math.max(1,Math.hypot(P.x-e.x,P.y-e.y));eb.push({x:e.x,y:e.y+10,vx:(P.x-e.x)/d2*160,vy:(P.y-e.y)/d2*160})}}if(e.k0===0&&Math.random()<.002&&e.y>0&&e.y<H*.6)eb.push({x:e.x,y:e.y+10,vx:0,vy:190})}
bul.forEach(function(b){if(b.hit)return;if(Math.abs(b.x-e.x)<e.r+3&&Math.abs(b.y-e.y)<e.r+6){b.hit=1;e.hp--;e.fl=.08;mkP(parts,b.x,b.y,"#fff",3,90,.2,0);if(e.hp<=0)kill(e)}});
if(!e.dead&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+10){if(!e.boss){e.hp=0;kill(e)}hurt()}if(e.fl>0)e.fl-=dt});
bul=bul.filter(function(b){return!b.hit});en=en.filter(function(e){return!e.dead&&e.y<H+40});
eb.forEach(function(b){b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.hypot(b.x-P.x,b.y-P.y)<11){b.dead=true;hurt()}});eb=eb.filter(function(b){return!b.dead&&b.y<H+10&&b.y>-10&&b.x>-10&&b.x<W+10});
pu.forEach(function(p){p.y+=70*dt;if(Math.hypot(p.x-P.x,p.y-P.y)<24){p.dead=true;sfx("win");if(p.t==="tri")P.pw=Math.min(3,P.pw+1);if(p.t==="shield")P.sh=8;if(p.t==="bomb")bombs=Math.min(3,bombs+1);if(p.t==="hp")P.hp=Math.min(5,P.hp+1);ftx.push({x:p.x,y:p.y,t:{tri:"Power up",shield:"Shield",bomb:"Bomb +1",hp:"Repair"}[p.t],l:1})}});pu=pu.filter(function(p){return!p.dead&&p.y<H+20})}
function ship(px,py,col,pl){x.save();x.translate(px,py);if(pl){var fl=6+Math.random()*6;var g=x.createLinearGradient(0,14,0,14+fl*2);g.addColorStop(0,"#fde047");g.addColorStop(1,"rgba(249,115,22,0)");x.fillStyle=g;x.beginPath();x.moveTo(-5,14);x.lineTo(5,14);x.lineTo(0,14+fl*2);x.fill()}
glow(x,col,pl?14:8);x.fillStyle=col;x.beginPath();if(pl){x.moveTo(0,-22);x.lineTo(7,-4);x.lineTo(24,14);x.lineTo(8,10);x.lineTo(0,18);x.lineTo(-8,10);x.lineTo(-24,14);x.lineTo(-7,-4)}else{x.moveTo(0,16);x.lineTo(14,-8);x.lineTo(6,-12);x.lineTo(0,-4);x.lineTo(-6,-12);x.lineTo(-14,-8)}x.closePath();x.fill();noglow(x);x.fillStyle=pl?"#0b1020":"#00000066";x.beginPath();x.ellipse(0,pl?-2:0,pl?3:4,pl?8:5,0,0,6.283);x.fill();x.restore()}
function draw(){var bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#050816");bg.addColorStop(1,"#1e1b4b");x.fillStyle=bg;x.fillRect(0,0,W,H);x.save();if(shake>0)x.translate((Math.random()-.5)*8,(Math.random()-.5)*8);
stars.forEach(function(s){x.fillStyle="rgba(255,255,255,"+(.3+s.s*.25)+")";x.fillRect(s.x,s.y,s.s,s.s*2)});
pu.forEach(function(p){var c={tri:"#22d3ee",shield:"#60a5fa",bomb:"#f97316",hp:"#34d399"}[p.t];glow(x,c,14);x.fillStyle=c;x.beginPath();x.arc(p.x,p.y,10,0,6.283);x.fill();noglow(x);x.fillStyle="#0b1020";x.font="bold 11px Space Grotesk,sans-serif";x.textAlign="center";x.fillText({tri:"3",shield:"S",bomb:"B",hp:"+"}[p.t],p.x,p.y+4)});
en.forEach(function(e){if(e.boss){glow(x,e.col,20);x.fillStyle=e.fl>0?"#fff":"#9f1239";x.beginPath();x.moveTo(e.x,e.y+44);x.lineTo(e.x+60,e.y-10);x.lineTo(e.x+40,e.y-34);x.lineTo(e.x,e.y-20);x.lineTo(e.x-40,e.y-34);x.lineTo(e.x-60,e.y-10);x.closePath();x.fill();noglow(x);x.fillStyle="#fb7185";x.beginPath();x.arc(e.x,e.y,14,0,6.283);x.fill();x.fillStyle="#0b1020";x.beginPath();x.arc(e.x,e.y+2,6,0,6.283);x.fill();x.fillStyle="#00000080";x.fillRect(W/2-80,36,160,8);x.fillStyle="#f43f5e";x.fillRect(W/2-80,36,160*Math.max(0,e.hp/e.mh),8)}else ship(e.x,e.y,e.fl>0?"#fff":e.col,false)});
eb.forEach(function(b){glow(x,"#fb7185",10);x.fillStyle="#fecdd3";x.beginPath();x.arc(b.x,b.y,4.5,0,6.283);x.fill()});noglow(x);
bul.forEach(function(b){glow(x,"#22d3ee",10);x.fillStyle="#a5f3fc";rr(x,b.x-2,b.y-9,4,16,2);x.fill()});noglow(x);
if(!over){if(P.inv<=0||Math.floor(P.inv*14)%2)ship(P.x,P.y,"#e2e8f0",true);if(P.sh>0){x.strokeStyle="rgba(96,165,250,"+(.5+.3*Math.sin(P.sh*10))+")";x.lineWidth=3;x.beginPath();x.arc(P.x,P.y,28,0,6.283);x.stroke()}}
drawP(x,parts);ftx.forEach(function(f){x.globalAlpha=Math.min(1,f.l*2);x.fillStyle="#fde047";x.font="bold 14px Space Grotesk,sans-serif";x.textAlign="center";x.fillText(f.t,f.x,f.y-(1-f.l)*30);x.globalAlpha=1});x.restore();
if(flash>0){x.fillStyle="rgba(255,255,255,"+flash*.7+")";x.fillRect(0,0,W,H)}
x.fillStyle="rgba(5,8,25,.6)";rr(x,8,8,130,26,8);x.fill();x.fillStyle="#fff";x.font="bold 14px Space Grotesk,sans-serif";x.textAlign="left";x.fillText(score+" pts",16,26);
x.fillStyle="rgba(5,8,25,.6)";rr(x,W-146,8,138,26,8);x.fill();for(var h=0;h<P.hp;h++){x.fillStyle="#fb7185";x.beginPath();x.arc(W-134+h*14,21,5,0,6.283);x.fill()}x.fillStyle="#f97316";x.font="bold 12px Space Grotesk,sans-serif";x.textAlign="right";x.fillText("Bombs "+bombs,W-14,25);
if(over)overlay(x,W,H,"Shot down! "+score,"Press Restart to fly again")}
reset();var stop=loop(function(dt){step(dt);draw()});api.onRestart(reset);return cleanup([stop,kh.rm,tp.rm,pt,kb])}});
/* ====== REAL 3D GAMES (three.js, loaded on demand) ====== */
var T3P=null;
function three(){return T3P||(T3P=import("/assets/three/three.module.min.js"))}
function game3d(st,api,W,H,setup){
var dead=false,g=null,stop=null,r=null,ld=el("div","t3load","Loading 3D engine...");st.appendChild(ld);muteBtn(st);
var wrap=el("div","t3wrap");wrap.style.width="min(100%,"+W+"px)";wrap.hidden=true;st.appendChild(wrap);
var hud=el("div","t3hud"),ov=el("div","t3ov");ov.hidden=true;
api.onRestart(function(){if(g&&g.reset){ov.hidden=true;g.reset()}});
var C={hud:function(t){if(hud._t!==t){hud._t=t;hud.textContent=t}},over:function(a,b){ov.innerHTML="";ov.appendChild(el("b","",a));ov.appendChild(el("span","",b||""));var bt=el("button","btn","Play again");bt.type="button";bt.onclick=function(){ov.hidden=true;g.reset()};ov.appendChild(bt);ov.hidden=false},hideOver:function(){ov.hidden=true}};
three().then(function(T){if(dead)return;
var cv=el("canvas");cv.style.cssText="width:100%;height:auto;display:block;border-radius:12px;touch-action:none";cv.style.aspectRatio=W+"/"+H;wrap.appendChild(cv);
function fail(msg){if(stop){stop();stop=null}wrap.hidden=true;ld.innerHTML="";ld.appendChild(el("p","",msg));var a=el("a","btn","Open in your browser");a.href=location.href;a.target="_blank";a.rel="noopener";ld.appendChild(a);st.appendChild(ld)}
try{r=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:"high-performance"})}catch(e){fail("This 3D game needs WebGL, which is not available here. Try opening the page in Chrome or Safari, or play one of the 2D games.");return}
r.debug.onShaderError=function(){fail("This phone could not start the 3D graphics. Try Graphics: low in your browser, or play one of the 2D games.")};
cv.addEventListener("webglcontextlost",function(e){e.preventDefault();fail("The 3D graphics stopped (the browser ran out of graphics memory). Reload the page, or open it in your browser.")});
window.DQ=window.DQ||(function(){var c=window.matchMedia&&matchMedia("(pointer:coarse)").matches,m=navigator.deviceMemory||4,n=navigator.hardwareConcurrency||4,sv=navigator.connection&&navigator.connection.saveData;var t=(sv||m<=2||n<=2)?"low":(c||m<=4||n<=4)?"low":"high";return{tier:t,touch:c,mem:m,cores:n}})();
var q=store.get("q3")||window.DQ.tier;
function apply(){r.setPixelRatio(q==="low"?.7:Math.min(2,window.devicePixelRatio||1));r.setSize(W,H,false);r.shadowMap.enabled=q!=="low";if(g&&g.q)g.q(q)}
var qb=el("button","mutebtn qbtn","Graphics: "+q);qb.type="button";qb.onclick=function(){q=q==="low"?"high":"low";store.set("q3",q);qb.textContent="Graphics: "+q;apply();qb.blur()};st.appendChild(qb);
C.T=T;C.r=r;C.cv=cv;C.q=q;C.W=W;C.H=H;
try{g=setup(T,C)}catch(e){ld.textContent="Sorry, this 3D game could not start: "+e.message;return}
apply();ld.remove();wrap.hidden=false;wrap.appendChild(hud);wrap.appendChild(ov);g.reset();
stop=loop(function(dt){g.update(dt);r.render(g.scene,g.camera)})
}).catch(function(e){ld.textContent="Could not load the 3D engine. Check your connection and reload."});
return function(){dead=true;if(stop)stop();if(r){try{r.dispose();r.forceContextLoss()}catch(e){}}}}
function nrm(a){while(a>Math.PI)a-=6.283185;while(a<-Math.PI)a+=6.283185;return a}
function skyTex(T,top,bot){var c=document.createElement("canvas");c.width=4;c.height=256;var x=c.getContext("2d"),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,top);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,4,256);var t=new T.CanvasTexture(c);return t}
function burst(T,scene,pool,pos,col,n){for(var i=0;i<n;i++){var p=pool.find(function(o){return!o.m.visible});if(!p)return;p.m.visible=true;p.m.position.copy(pos);p.m.material.color.set(col);p.v.set((Math.random()-.5)*10,Math.random()*8+2,(Math.random()-.5)*10);p.l=.7}}
function mkPool(T,scene,n,sz){var a=[];var geo=new T.BoxGeometry(sz,sz,sz);for(var i=0;i<n;i++){var m=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffffff}));m.visible=false;scene.add(m);a.push({m:m,v:new T.Vector3(),l:0})}return a}
function stepPool(pool,dt){pool.forEach(function(p){if(!p.m.visible)return;p.l-=dt;p.v.y-=22*dt;p.m.position.addScaledVector(p.v,dt);p.m.scale.setScalar(Math.max(.01,p.l*1.4));if(p.l<=0)p.m.visible=false})}

/* ---------- Highway Rush 3D ---------- */
reg({id:"highway3d",title:"Highway Rush 3D",cat:"Vehicles",icon:"🚗",grad:["#38bdf8","#16a34a"],desc:"A real 3D driving game. Steer a sports car through busy highway traffic, grab coins and use nitro for speed.",how:"Steer with the left and right arrow keys or A and D. Hold Space or the up arrow for nitro. Brake with the down arrow. On a phone, use the Left, Right and Nitro buttons, or drag on the game. You have 3 hearts. Tap Graphics to switch between Low and High quality.",
init:function(st,api){var kh=keyHold({ArrowLeft:"l",a:"l",ArrowRight:"r",d:"r",ArrowDown:"b",s:"b"," ":"n",ArrowUp:"n",w:"n"}),tp=tpad(st,[["l","Left"],["r","Right"],["n","Nitro"]]);
function I(k){return kh.held[k]||tp.held[k]}
var inner=game3d(st,api,480,360,function(T,C){
var sc=new T.Scene();sc.background=skyTex(T,"#4aa8f0","#e6f6ff");sc.fog=new T.Fog(0xdff1ff,40,230);
var cam=new T.PerspectiveCamera(62,480/360,.5,300);
sc.add(new T.HemisphereLight(0xffffff,0x6b8f5a,1.05));var dl=new T.DirectionalLight(0xfff1d0,1.1);dl.position.set(-20,40,10);sc.add(dl);
var gr=new T.Mesh(new T.PlaneGeometry(500,500),new T.MeshLambertMaterial({color:0x58b460}));gr.rotation.x=-Math.PI/2;gr.position.set(0,-.03,-150);sc.add(gr);
var rd=new T.Mesh(new T.PlaneGeometry(12,500),new T.MeshLambertMaterial({color:0x3b404c}));rd.rotation.x=-Math.PI/2;rd.position.set(0,0,-150);sc.add(rd);
var wm=new T.MeshBasicMaterial({color:0xffffff});[-5.8,5.8].forEach(function(x){var e=new T.Mesh(new T.BoxGeometry(.25,.03,500),wm);e.position.set(x,.02,-150);sc.add(e)});
var dg=new T.BoxGeometry(.2,.03,3.2),dashes=[];for(var i=0;i<28;i++)[-2,2].forEach(function(x){var d=new T.Mesh(dg,wm);d.position.set(x,.02,-i*13+30);sc.add(d);dashes.push(d)});
var tg1=new T.CylinderGeometry(.25,.35,1.6,6),tg2=new T.ConeGeometry(1.5,3.6,7),tm1=new T.MeshLambertMaterial({color:0x7a4a2b}),tm2=new T.MeshLambertMaterial({color:0x2f9e44}),tm3=new T.MeshLambertMaterial({color:0x40c057}),trees=[];
for(i=0;i<40;i++){var t=new T.Group(),a=new T.Mesh(tg1,tm1);a.position.y=.8;var b=new T.Mesh(tg2,i%2?tm2:tm3);b.position.y=3.2;t.add(a,b);var s=.8+Math.random()*.9;t.scale.setScalar(s);t.position.set((i%2?1:-1)*(8.5+Math.random()*16),0,-Math.random()*340+25);sc.add(t);trees.push(t)}
var bg=new T.BoxGeometry(1,1,1),bms=[0xe2e8f0,0x94a3b8,0xfbbf24,0xf472b6].map(function(c){return new T.MeshLambertMaterial({color:c})}),blds=[];for(i=0;i<14;i++){var bm=new T.Mesh(bg,bms[i%4]);var h=10+Math.random()*26;bm.scale.set(8+Math.random()*6,h,8+Math.random()*6);bm.position.set((i%2?1:-1)*(32+Math.random()*20),h/2,-Math.random()*340+25);sc.add(bm);blds.push(bm)}
var carG={b:new T.BoxGeometry(2,.7,4.2),c:new T.BoxGeometry(1.6,.6,2.1),w:new T.CylinderGeometry(.42,.42,.35,10),l:new T.BoxGeometry(.5,.2,.1),sh:new T.PlaneGeometry(2.6,4.8)},wmat=new T.MeshLambertMaterial({color:0x14161c}),gmat=new T.MeshLambertMaterial({color:0x9ad8ff}),lmat=new T.MeshBasicMaterial({color:0xff3344}),shm=new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.3});
function mkCar(col,truck){var g=new T.Group(),bd=new T.Mesh(carG.b,new T.MeshLambertMaterial({color:col}));bd.position.y=.7;var cb=new T.Mesh(carG.c,gmat);cb.position.set(0,1.3,.2);var cr=new T.Mesh(carG.c,new T.MeshLambertMaterial({color:col}));cr.scale.set(1,.12,1);cr.position.set(0,1.64,.2);g.add(bd,cb,cr);
[[-1,1.4],[1,1.4],[-1,-1.4],[1,-1.4]].forEach(function(p){var w=new T.Mesh(carG.w,wmat);w.rotation.z=Math.PI/2;w.position.set(p[0],.42,p[1]);g.add(w)});
[-.6,.6].forEach(function(x){var l=new T.Mesh(carG.l,lmat);l.position.set(x,.8,2.12);g.add(l)});var s=new T.Mesh(carG.sh,shm);s.rotation.x=-Math.PI/2;s.position.y=.04;g.add(s);return g}
var player=mkCar(0xef4444);sc.add(player);
var CC=[0xfacc15,0x3b82f6,0xf472b6,0xe2e8f0,0xa855f7,0xf97316,0x14b8a6],traffic=[];for(i=0;i<9;i++){var cr2=mkCar(CC[i%CC.length]);cr2.rotation.y=0;sc.add(cr2);traffic.push({g:cr2,z:-60-i*38,x:[-4,0,4][i%3],v:20+Math.random()*12,p:false,cool:0})}
var cg=new T.CylinderGeometry(.7,.7,.15,14),cm=new T.MeshBasicMaterial({color:0xfbbf24}),coins=[];for(i=0;i<12;i++){var co=new T.Mesh(cg,cm);co.rotation.x=Math.PI/2;var cw=new T.Group();cw.add(co);cw.position.set([-4,0,4][i%3],1.2,-30-i*28);sc.add(cw);coins.push(cw)}
var pool=mkPool(T,sc,24,.35);
var px,spd,hearts,score,over,inv,nitro,combo,shake,tt,dirS,hudT,ptx=null,coinsN;
var pt=ptr(C.cv,function(k,p){if(k==="up")ptx=null;else ptx=(p.x/C.cv.width-.5)*16});
function reset(){px=0;spd=26;hearts=3;score=0;over=false;inv=0;nitro=1;combo=0;shake=0;tt=0;dirS=0;hudT=0;coinsN=0;traffic.forEach(function(c,i){c.z=-60-i*38;c.p=false});api.score(0);api.msg("");C.hideOver()}
function crash(){hearts--;spd*=.4;shake=.6;inv=1.4;combo=0;sfx("stomp");burst(T,sc,pool,new T.Vector3(px,1,-2),"#fbbf24",14);if(hearts<=0){over=true;api.best(Math.floor(score));sfx("lose");C.over("Crashed! "+Math.floor(score)+" pts","Coins: "+coinsN)}}
function update(dt){tt+=dt;stepPool(pool,dt);if(over){return}
var dir=(I("r")?1:0)-(I("l")?1:0),n=I("n")&&nitro>0;
if(ptx!==null&&!dir){var dd=ptx-px;dir=Math.max(-1,Math.min(1,dd/1.5))}
var tgt=n?72:(I("b")?18:56);spd+=(tgt-spd)*Math.min(1,dt*(n?1.5:.5));if(n)nitro=Math.max(0,nitro-dt*.3);else nitro=Math.min(1,nitro+dt*.08);
px+=dir*dt*(7+spd*.06);if(Math.abs(px)>5.2){spd=Math.max(14,spd-45*dt);shake=Math.max(shake,.1)}px=Math.max(-5.6,Math.min(5.6,px));
score+=spd*dt*.25;api.score(Math.floor(score));if(inv>0)inv-=dt;
player.position.x=px;player.rotation.z+=(-dir*.1-player.rotation.z)*Math.min(1,dt*8);player.rotation.y+=(-dir*.12-player.rotation.y)*Math.min(1,dt*8);player.visible=inv<=0||Math.floor(tt*14)%2===0;
dashes.forEach(function(d){d.position.z+=spd*dt;if(d.position.z>30)d.position.z-=364});
trees.forEach(function(t){t.position.z+=spd*dt;if(t.position.z>25){t.position.z-=340;t.position.x=(Math.random()<.5?1:-1)*(8.5+Math.random()*16)}});
blds.forEach(function(t){t.position.z+=spd*dt;if(t.position.z>30){t.position.z-=340}});
traffic.forEach(function(c){c.z+=(spd-c.v)*dt;if(c.z>18){c.z=-220-Math.random()*120;c.x=[-4,0,4][Math.floor(Math.random()*3)];c.v=20+Math.random()*14;c.p=false;c.g.children[0].material.color.set(CC[Math.floor(Math.random()*CC.length)])}
c.g.position.set(c.x,0,c.z);
if(inv<=0&&Math.abs(c.x-px)<1.95&&Math.abs(c.z)<3.9){crash();c.z+=12}
else if(!c.p&&c.z>0&&c.z<6&&Math.abs(c.x-px)>=1.95&&Math.abs(c.x-px)<3.6){c.p=true;combo++;var bn=5*combo;score+=bn;sfx("coin")}});
coins.forEach(function(c){c.position.z+=spd*dt;c.rotation.y+=dt*4;if(c.position.z>10){c.position.z=-150-Math.random()*220;c.position.x=[-4,0,4][Math.floor(Math.random()*3)]}if(Math.abs(c.position.x-px)<1.6&&Math.abs(c.position.z)<2.2){c.position.z=-150-Math.random()*220;score+=25;coinsN++;sfx("coin")}});
cam.fov+=((n?78:62)+(spd-26)*.06-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix();
shake=Math.max(0,shake-dt);var sx=(Math.random()-.5)*shake*.6;cam.position.set(px*.55+sx,4+(Math.random()-.5)*shake*.4,9.5);cam.lookAt(px*.55,1.4,-14);
hudT-=dt;if(hudT<=0){hudT=.12;C.hud(Math.floor(score)+" pts   "+Math.floor(spd*2)+" km/h\nLives "+hearts+"   Nitro "+Math.round(nitro*100)+"%")}}
return{scene:sc,camera:cam,update:update,reset:reset,q:function(q){}}});
return cleanup([inner,kh.rm,tp.rm])}});

/* ---------- Tunnel Dash 3D ---------- */
reg({id:"tunnel3d",title:"Tunnel Dash 3D",cat:"Arcade",icon:"🌀",grad:["#7c3aed","#0ea5e9"],desc:"Fly through a glowing 3D tunnel at crazy speed. Spin around the walls to dodge blocks and collect energy orbs.",how:"Steer with the left and right arrow keys or A and D, or drag left and right on the game. On a phone you can also use the Left and Right buttons. Dodge the blocks, collect cyan orbs and survive as long as you can. You have 3 lives.",
init:function(st,api){var kh=keyHold({ArrowLeft:"l",a:"l",ArrowRight:"r",d:"r"}),tp=tpad(st,[["l","Left"],["r","Right"]]);
function I(k){return kh.held[k]||tp.held[k]}
var inner=game3d(st,api,480,360,function(T,C){
var sc=new T.Scene();sc.background=new T.Color(0x04030f);sc.fog=new T.Fog(0x04030f,15,110);
var cam=new T.PerspectiveCamera(75,480/360,.1,200);cam.position.set(0,-.6,4);cam.lookAt(0,-3.2,-30);
sc.add(new T.AmbientLight(0xffffff,.9));var pl=new T.PointLight(0x8b5cf6,2,60);pl.position.set(0,0,2);sc.add(pl);
var rot=new T.Group();sc.add(rot);var R=5;
var tube=new T.Mesh(new T.CylinderGeometry(R,R,200,20,40,true),new T.MeshBasicMaterial({color:0x7c5cfc,wireframe:true,transparent:true,opacity:.55,side:T.BackSide}));tube.rotation.x=Math.PI/2;tube.position.z=-80;rot.add(tube);
var inn=new T.Mesh(new T.CylinderGeometry(R-.02,R-.02,200,20,1,true),new T.MeshBasicMaterial({color:0x120a35,side:T.BackSide}));inn.rotation.x=Math.PI/2;inn.position.z=-80;rot.add(inn);
var rg=new T.TorusGeometry(R-.05,.09,6,28),rings=[];for(var i=0;i<9;i++){var m=new T.Mesh(rg,new T.MeshBasicMaterial({color:new T.Color().setHSL((i*.11)%1,.9,.6)}));m.position.z=-i*25;rot.add(m);rings.push(m)}
var bm=[0xfb7185,0xfbbf24,0xf472b6,0xfb923c].map(function(c){return new T.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.55})}),bgeo=new T.BoxGeometry(1,1,1),obs=[];for(i=0;i<22;i++){var o=new T.Mesh(bgeo,bm[i%4]);o.visible=false;rot.add(o);obs.push({m:o,a:0,hw:0,z:0,on:false})}
var og=new T.SphereGeometry(.45,10,8),om=new T.MeshBasicMaterial({color:0x22d3ee}),orbs=[];for(i=0;i<12;i++){var ob=new T.Mesh(og,om);ob.visible=false;rot.add(ob);orbs.push({m:ob,a:0,z:0,on:false})}
var ship=new T.Group(),sb=new T.Mesh(new T.ConeGeometry(.45,1.8,6),new T.MeshLambertMaterial({color:0xe2e8f0,emissive:0x334155}));sb.rotation.x=-Math.PI/2;var sw=new T.Mesh(new T.BoxGeometry(1.7,.08,.7),new T.MeshLambertMaterial({color:0x22d3ee,emissive:0x0891b2}));sw.position.z=.4;var fl=new T.Mesh(new T.ConeGeometry(.25,1,6),new T.MeshBasicMaterial({color:0xfbbf24}));fl.rotation.x=Math.PI/2;fl.position.z=1.3;ship.add(sb,sw,fl);ship.position.set(0,-R+1.4,0);sc.add(ship);
var pool=mkPool(T,sc,24,.3);
var om2,spd,hearts,score,over,inv,nextRow,flash,tt,hudT,dist,orbsN,ptd=0;
var pt=ptr(C.cv,function(k,p,e){if(k==="down"){pt.x=p.x}else if(k==="move"&&e.buttons){om2-=(p.x-pt.x)/C.cv.width*5;pt.x=p.x}});pt.x=0;
function reset(){om2=0;spd=34;hearts=3;score=0;over=false;inv=0;nextRow=0;flash=0;tt=0;hudT=0;dist=0;orbsN=0;obs.forEach(function(o){o.on=false;o.m.visible=false});orbs.forEach(function(o){o.on=false;o.m.visible=false});api.score(0);api.msg("");C.hideOver()}
function place(){var gap=Math.random()*6.283-3.1416,n=Math.random()<.5?1:2+(Math.random()<.4?1:0),z=-130;
for(var k=0;k<n;k++){var o=obs.find(function(q){return!q.on});if(!o)break;var hw=.28+Math.random()*.2;o.a=gap+Math.PI+ (k-(n-1)/2)*1.35+Math.random()*.2;o.hw=hw;o.z=z;o.on=true;o.m.visible=true;var wd=hw*2*(R-1);o.m.scale.set(wd,1.5,1.1);o.m.rotation.z=o.a+Math.PI/2;o.m.position.set(Math.cos(o.a)*(R-.8),Math.sin(o.a)*(R-.8),z)}
if(Math.random()<.7){var b=orbs.find(function(q){return!q.on});if(b){b.a=gap;b.z=z-3;b.on=true;b.m.visible=true;b.m.position.set(Math.cos(b.a)*(R-1.4),Math.sin(b.a)*(R-1.4),b.z)}}}
function hit(){hearts--;inv=1.3;spd=Math.max(30,spd*.65);flash=.5;sfx("stomp");burst(T,sc,pool,ship.position.clone(),"#fb7185",14);if(hearts<=0){over=true;api.best(Math.floor(score));sfx("lose");C.over("Crashed! "+Math.floor(score)+" pts","Orbs: "+orbsN)}}
function update(dt){tt+=dt;stepPool(pool,dt);flash=Math.max(0,flash-dt);if(over)return;
var dir=(I("r")?1:0)-(I("l")?1:0);om2-=dir*dt*2.4;
spd=Math.min(95,spd+dt*1.6);dist+=spd*dt;score+=spd*dt*.2+0;api.score(Math.floor(score));
nextRow-=spd*dt;if(nextRow<=0){place();nextRow=Math.max(22,46-spd*.2)+Math.random()*12}
rot.rotation.z=om2;var th=-Math.PI/2-om2;
tube.position.z=-80+(dist%5);rings.forEach(function(m){m.position.z+=spd*dt;if(m.position.z>6)m.position.z-=225});
if(inv>0)inv-=dt;ship.visible=inv<=0||Math.floor(tt*14)%2===0;ship.rotation.z+=(dir*.6-ship.rotation.z)*Math.min(1,dt*10);fl.scale.y=.7+Math.random()*.7;
obs.forEach(function(o){if(!o.on)return;o.z+=spd*dt;o.m.position.z=o.z;if(o.z>6){o.on=false;o.m.visible=false;return}if(inv<=0&&Math.abs(o.z)<1.3&&Math.abs(nrm(o.a-th))<o.hw+.1){hit()}});
orbs.forEach(function(o){if(!o.on)return;o.z+=spd*dt;o.m.position.z=o.z;o.m.scale.setScalar(1+.2*Math.sin(tt*8));if(o.z>6){o.on=false;o.m.visible=false;return}if(Math.abs(o.z)<1.4&&Math.abs(nrm(o.a-th))<.3){o.on=false;o.m.visible=false;score+=50;orbsN++;sfx("coin");burst(T,sc,pool,new T.Vector3(Math.cos(th)*(R-1.4),Math.sin(th)*(R-1.4),0),"#22d3ee",6)}});
cam.fov+=(70+(spd-34)*.25-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix();pl.intensity=2+flash*6;sc.background.setHex(flash>0?0x30060f:0x04030f);
hudT-=dt;if(hudT<=0){hudT=.12;C.hud(Math.floor(score)+" pts   "+Math.floor(spd*3)+" km/h\nLives "+hearts)}}
return{scene:sc,camera:cam,update:update,reset:reset}});
return cleanup([inner,kh.rm,tp.rm])}});

/* ---------- Dozer Push 3D: construction machines ---------- */
reg({id:"dozer3d",title:"Dozer Push 3D",cat:"Vehicles",icon:"🚜",grad:["#facc15","#78350f"],desc:"Drive a real 3D bulldozer on a construction site and push every barrel into the green zone before time runs out.",how:"Drive with the arrow keys or WASD: up is forward, down is reverse, left and right turn. On a phone use the four buttons. Push the blue barrels with the blade into the green zone. Avoid the big rocks. Tap Graphics to switch quality.",
init:function(st,api){var kh=keyHold({ArrowLeft:"l",a:"l",ArrowRight:"r",d:"r",ArrowUp:"g",w:"g",ArrowDown:"b",s:"b"}),tp=tpad(st,[["l","Left"],["r","Right"],["b","Back"],["g","Go"]]);
function I(k){return kh.held[k]||tp.held[k]}
var inner=game3d(st,api,480,360,function(T,C){
var sc=new T.Scene();sc.background=skyTex(T,"#5bb5f5","#fdebc8");sc.fog=new T.Fog(0xf3e3c4,45,120);
var cam=new T.PerspectiveCamera(55,480/360,.5,200);
sc.add(new T.HemisphereLight(0xffffff,0xb89a63,1.0));var dl=new T.DirectionalLight(0xfff3d6,1.1);dl.position.set(20,35,15);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);var sh=dl.shadow.camera;sh.left=-26;sh.right=26;sh.top=26;sh.bottom=-26;sh.far=100;sc.add(dl);sc.add(dl.target);
var A=18,gnd=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshLambertMaterial({color:0xcfa86a}));gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;sc.add(gnd);
var pit=new T.Mesh(new T.PlaneGeometry(A*2,A*2),new T.MeshLambertMaterial({color:0xd9b77a}));pit.rotation.x=-Math.PI/2;pit.position.y=.01;pit.receiveShadow=true;sc.add(pit);
var GX=10,GZ=-10,GH=4.5,gz=new T.Mesh(new T.PlaneGeometry(GH*2,GH*2),new T.MeshBasicMaterial({color:0x34d399,transparent:true,opacity:.65}));gz.rotation.x=-Math.PI/2;gz.position.set(GX,.03,GZ);sc.add(gz);
var fm=new T.MeshLambertMaterial({color:0xfacc15}),fk=new T.MeshLambertMaterial({color:0x1f2937});[[0,-A,A*2+1,.5],[0,A,A*2+1,.5],[-A,0,.5,A*2+1],[A,0,.5,A*2+1]].forEach(function(f){var m=new T.Mesh(new T.BoxGeometry(f[2],1.3,f[3]),fm);m.position.set(f[0],.65,f[1]);m.castShadow=true;sc.add(m);for(var s=-A;s<A;s+=4){var st2=new T.Mesh(new T.BoxGeometry(f[2]>f[3]?1.2:f[2]+.05,1.31,f[2]>f[3]?f[3]+.05:1.2),fk);st2.position.set(f[2]>f[3]?s+2:f[0],.65,f[2]>f[3]?f[1]:s+2);sc.add(st2)}});
var ym=new T.MeshLambertMaterial({color:0xfacc15}),dm=new T.MeshLambertMaterial({color:0x1f2937}),gm=new T.MeshLambertMaterial({color:0x9ca3af}),wmm=new T.MeshLambertMaterial({color:0x8ecae6});
var dz=new T.Group();function bx(w,h,d,m,x,y,z){var o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;dz.add(o);return o}
bx(2.4,.9,3.4,ym,0,1,.2);bx(1.7,1.2,1.6,ym,0,2,.6);bx(1.5,.7,.1,wmm,0,2.1,-.22);bx(.7,.8,4,dm,-1.5,.5,.2);bx(.7,.8,4,dm,1.5,.5,.2);bx(3.8,1.2,.5,gm,0,1,-2.3);bx(.2,.2,1.4,dm,-1.1,.9,-1.5);bx(.2,.2,1.4,dm,1.1,.9,-1.5);bx(.25,1.4,.25,dm,.8,2.2,1.1);sc.add(dz);
var dc=[[0,0,1.7],[0,1.4,1.4],[-1.3,-2.3,.9],[0,-2.3,.9],[1.3,-2.3,.9]];
var bgeo=new T.CylinderGeometry(.8,.8,1.4,12),bmat=new T.MeshLambertMaterial({color:0x38bdf8}),bband=new T.MeshLambertMaterial({color:0xffffff}),bandg=new T.CylinderGeometry(.82,.82,.25,12);
var rgeo=new T.DodecahedronGeometry(1.4,0),rmat=new T.MeshLambertMaterial({color:0x7c7468});
var barrels=[],rocks=[],pool=mkPool(T,sc,24,.35);
var h,x,z,v,time,level,score,over,hudT,left,cd,camH,tt,lvlTimeout=0,state;
function mkBarrel(){var g=new T.Group(),a=new T.Mesh(bgeo,bmat),b=new T.Mesh(bandg,bband);a.position.y=.7;b.position.y=.7;a.castShadow=true;g.add(a,b);sc.add(g);return{g:g,x:0,z:0,vx:0,vz:0,r:.95,done:false,s:1}}
function clearLevel(){barrels.forEach(function(b){sc.remove(b.g)});rocks.forEach(function(r){sc.remove(r.m)});barrels=[];rocks=[]}
function free(px,pz,rad){for(var i=0;i<rocks.length;i++)if(Math.hypot(rocks[i].x-px,rocks[i].z-pz)<rocks[i].r+rad+.6)return false;for(i=0;i<barrels.length;i++)if(Math.hypot(barrels[i].x-px,barrels[i].z-pz)<2.4)return false;return true}
function startLevel(n){clearLevel();level=n;state="play";h=-Math.PI/4;x=-12;z=12;v=0;time=70+n*5;camH=h;
var nr=2+n;for(var i=0;i<nr;i++){for(var t=0;t<40;t++){var px=(Math.random()*2-1)*(A-4),pz=(Math.random()*2-1)*(A-4);if(Math.hypot(px-x,pz-z)>7&&!(px>GX-GH-3&&pz<GZ+GH+3)&&free(px,pz,1.4)){var r=.9+Math.random()*.7,m=new T.Mesh(rgeo,rmat);m.scale.setScalar(r/1.4);m.position.set(px,r*.6,pz);m.rotation.set(Math.random(),Math.random(),0);m.castShadow=true;sc.add(m);rocks.push({m:m,x:px,z:pz,r:r*.95});break}}}
var nb=3+n;for(i=0;i<nb;i++){for(t=0;t<60;t++){px=(Math.random()*2-1)*(A-3);pz=(Math.random()*2-1)*(A-3);if(Math.hypot(px-x,pz-z)>6&&!(Math.abs(px-GX)<GH+1&&Math.abs(pz-GZ)<GH+1)&&free(px,pz,1)){var b=mkBarrel();b.x=px;b.z=pz;b.g.position.set(px,0,pz);barrels.push(b);break}}}
left=barrels.length;api.msg("Level "+n+": push "+left+" barrels into the green zone.")}
function reset(){score=0;over=false;tt=0;hudT=0;api.score(0);C.hideOver();startLevel(1)}
function fwd(){return{x:-Math.sin(h),z:-Math.cos(h)}}
function circles(){return dc.map(function(c){var s=Math.sin(h),co=Math.cos(h);return{x:x+c[0]*co+c[1]*s,z:z-c[0]*s+c[1]*co,r:c[2]}})}
function update(dt){tt+=dt;stepPool(pool,dt);
barrels.forEach(function(b){if(b.done){b.s=Math.max(0,b.s-dt*3);b.g.scale.setScalar(b.s);b.g.visible=b.s>.02}});
if(state==="play"&&!over){time-=dt;
var g=(I("g")?1:0)-(I("b")?1:0),tr=(I("l")?1:0)-(I("r")?1:0);v+=(g*9-v)*Math.min(1,dt*(g?2.2:3.5));h+=tr*dt*1.9*(.45+Math.min(1,Math.abs(v)/4))*(v<-.5?-1:1);
var f=fwd();var nx=x+f.x*v*dt,nz=z+f.z*v*dt;x=Math.max(-A+2.2,Math.min(A-2.2,nx));z=Math.max(-A+2.2,Math.min(A-2.2,nz));
var cs=circles();
rocks.forEach(function(r){cs.forEach(function(c){var dx=c.x-r.x,dz=c.z-r.z,d=Math.hypot(dx,dz),m=c.r+r.r;if(d<m&&d>.001){var p=m-d;x+=dx/d*p;z+=dz/d*p;v*=.6;c.x+=dx/d*p;c.z+=dz/d*p}})});
barrels.forEach(function(b){if(b.done)return;cs.forEach(function(c){var dx=b.x-c.x,dz=b.z-c.z,d=Math.hypot(dx,dz),m=c.r+b.r;if(d<m&&d>.001){var nx2=dx/d,nz2=dz/d;b.x=c.x+nx2*m;b.z=c.z+nz2*m;var pv=Math.max(Math.abs(v),1.5);b.vx=f.x*v*1.1+nx2*pv*.5;b.vz=f.z*v*1.1+nz2*pv*.5}});
b.x+=b.vx*dt;b.z+=b.vz*dt;var dmp=Math.exp(-2.2*dt);b.vx*=dmp;b.vz*=dmp;
if(b.x<-A+1.2){b.x=-A+1.2;b.vx=Math.abs(b.vx)*.4}if(b.x>A-1.2){b.x=A-1.2;b.vx=-Math.abs(b.vx)*.4}if(b.z<-A+1.2){b.z=-A+1.2;b.vz=Math.abs(b.vz)*.4}if(b.z>A-1.2){b.z=A-1.2;b.vz=-Math.abs(b.vz)*.4}
rocks.forEach(function(r){var dx=b.x-r.x,dz=b.z-r.z,d=Math.hypot(dx,dz),m=r.r+b.r;if(d<m&&d>.001){b.x=r.x+dx/d*m;b.z=r.z+dz/d*m;b.vx*=.3;b.vz*=.3}});
barrels.forEach(function(o){if(o===b||o.done)return;var dx=b.x-o.x,dz=b.z-o.z,d=Math.hypot(dx,dz),m=b.r+o.r;if(d<m&&d>.001){var p=(m-d)/2;b.x+=dx/d*p;b.z+=dz/d*p;o.x-=dx/d*p;o.z-=dz/d*p;o.vx-=dx/d*1.5;o.vz-=dz/d*1.5}});
cs.forEach(function(c){var dx=c.x-b.x,dz=c.z-b.z,d=Math.hypot(dx,dz),m=c.r+b.r;if(d<m-.05&&d>.001){var p=m-d;x+=dx/d*p;z+=dz/d*p;c.x+=dx/d*p;c.z+=dz/d*p;v*=.8}});
if(Math.abs(b.x-GX)<GH-.4&&Math.abs(b.z-GZ)<GH-.4){b.done=true;left--;score+=100;api.score(score);api.best(score);sfx("coin");burst(T,sc,pool,new T.Vector3(b.x,1,b.z),"#34d399",10)}});
if(Math.abs(v)>2&&Math.random()<.5)burst(T,sc,pool,new T.Vector3(x-f.x*2,.3,z-f.z*2),"#c9a66b",1);
if(left<=0){state="clear";var bonus=Math.floor(time*10);score+=bonus;api.score(score);api.best(score);sfx("win");if(level>=6){over=true;C.over("All levels complete!","Final score "+score)}else{api.msg("Level cleared! Bonus "+bonus);lvlTimeout=2}}
else if(time<=0){over=true;sfx("lose");api.best(score);C.over("Time is up!","Score "+score+". Barrels left: "+left)}}
else if(state==="clear"&&!over){lvlTimeout-=dt;if(lvlTimeout<=0)startLevel(level+1)}
dz.position.set(x,0,z);dz.rotation.y=h;barrels.forEach(function(b){if(!b.done)b.g.position.set(b.x,0,b.z)});
camH+=nrm(h-camH)*Math.min(1,dt*2.2);cam.position.set(x+Math.sin(camH)*16,15,z+Math.cos(camH)*16);cam.lookAt(x-Math.sin(camH)*4,0,z-Math.cos(camH)*4);
dl.position.set(x+20,35,z+15);dl.target.position.set(x,0,z);
hudT-=dt;if(hudT<=0){hudT=.12;C.hud("Level "+level+"   Score "+score+"\nBarrels left "+Math.max(0,left)+"   Time "+Math.max(0,Math.ceil(time)))}}
return{scene:sc,camera:cam,update:update,reset:reset,q:function(q){dl.castShadow=q!=="low"}}});
return cleanup([inner,kh.rm,tp.rm])}});
/* ====== Batch 2: original casual games (Color Sort, Bubble Pop, Zigzag Dash) ====== */

/* ---------- Color Sort ---------- */
reg({id:"colorsort",title:"Color Sort",cat:"Puzzle",icon:"🧪",grad:["#22d3ee","#a855f7"],desc:"Pour the colored balls between tubes until every tube holds just one color. Relaxing and tricky, with endless levels.",how:"Tap a tube to pick up its top balls, then tap another tube to pour them. You can only pour onto the same color or into an empty tube. Fill each tube with one color to win. Use Undo if you get stuck, and Restart to reshuffle the level.",
init:function(st,api){var W=480,H=330,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var COLS=["#ef4444","#3b82f6","#22c55e","#facc15","#a855f7","#f97316","#14b8a6","#ec4899","#84cc16"],CAP=4;
var lvl=+store.get("colorsort-lvl")||1,tubes,sel=-1,hist=[],won=false,wt=0,parts=[];
function build(){var n=Math.min(9,3+Math.floor((lvl-1)/2)),all=[];for(var c=0;c<n;c++)for(var k=0;k<CAP;k++)all.push(c);
for(var i=all.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=all[i];all[i]=all[j];all[j]=t}
tubes=[];for(i=0;i<n;i++)tubes.push(all.slice(i*CAP,i*CAP+CAP));tubes.push([]);tubes.push([]);if(lvl>=6)tubes.push([]);
if(solved())return build();sel=-1;hist=[];won=false;api.score(lvl);api.msg("Level "+lvl)}
function solved(){return tubes.every(function(t){return t.length===0||(t.length===CAP&&t.every(function(v){return v===t[0]}))})}
function geom(){var n=tubes.length,rows=n>7?2:1,per=Math.ceil(n/rows),tw=Math.min(54,(W-40)/per-10),th=CAP*30+16,out=[];for(var i=0;i<n;i++){var r=Math.floor(i/per),c=i%per,cnt=Math.min(per,n-r*per),total=cnt*(tw+10)-10,x0=(W-total)/2;out.push({x:x0+c*(tw+10),y:(rows===1?(H-th)/2+10:30+r*(th+24)),w:tw,h:th})}return out}
function canPour(a,b){if(a===b||!tubes[a].length||tubes[b].length>=CAP)return false;var ta=tubes[a],tb=tubes[b];return tb.length===0||tb[tb.length-1]===ta[ta.length-1]}
function pour(a,b){var ta=tubes[a],tb=tubes[b],c=ta[ta.length-1];hist.push(JSON.stringify(tubes));while(ta.length&&ta[ta.length-1]===c&&tb.length<CAP)tb.push(ta.pop());sfx("pop");if(solved()){won=true;wt=0;sfx("win");api.best(lvl);var g=geom();g.forEach(function(q){mkP(parts,q.x+q.w/2,q.y+q.h/2,COLS[Math.floor(Math.random()*COLS.length)],6,200,.8,300)})}}
var pt=ptr(cv,function(k,p){if(k!=="down")return;if(won){lvl++;store.set("colorsort-lvl",String(lvl));build();return}
var g=geom();for(var i=0;i<g.length;i++){var q=g[i];if(p.x>=q.x-6&&p.x<=q.x+q.w+6&&p.y>=q.y-10&&p.y<=q.y+q.h+6){if(sel<0){if(tubes[i].length){sel=i;sfx("place")}}else if(sel===i){sel=-1}else if(canPour(sel,i)){pour(sel,i);sel=-1}else{sfx("err");if(tubes[i].length)sel=i;else sel=-1}return}}
if(p.y>H-34){if(p.x<110&&hist.length){tubes=JSON.parse(hist.pop());sel=-1}}});
function draw(dt){x.fillStyle="#0f172a";x.fillRect(0,0,W,H);var g=geom();
g.forEach(function(q,i){var up=(sel===i)?-14:0;x.fillStyle="rgba(255,255,255,.08)";rr(x,q.x,q.y+up,q.w,q.h,q.w/2.6);x.fill();x.strokeStyle=sel===i?"#fde047":"rgba(255,255,255,.35)";x.lineWidth=3;rr(x,q.x,q.y+up,q.w,q.h,q.w/2.6);x.stroke();
tubes[i].forEach(function(v,k){var cx=q.x+q.w/2,cy=q.y+up+q.h-18-k*30,r=Math.min(13,q.w/2-5);x.fillStyle=COLS[v];x.beginPath();x.arc(cx,cy,r,0,6.283);x.fill();x.fillStyle="rgba(255,255,255,.35)";x.beginPath();x.arc(cx-r/3,cy-r/3,r/3.2,0,6.283);x.fill()})});
x.fillStyle="rgba(255,255,255,.12)";rr(x,10,H-32,96,24,10);x.fill();x.fillStyle="#e2e8f0";x.font="bold 13px system-ui,sans-serif";x.textAlign="center";x.fillText("Undo",58,H-15);
x.fillStyle="#94a3b8";x.fillText("Level "+lvl,W/2,H-15);
for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;x.globalAlpha=Math.max(0,p.l/p.m);x.fillStyle=p.c;x.fillRect(p.x,p.y,4,4)}x.globalAlpha=1;
if(won){overlay(x,W,H,"Level "+lvl+" complete!","Tap to continue")}}
build();var stop=loop(draw);api.onRestart(function(){build()});return cleanup([stop,pt])}});

/* ---------- Bubble Pop ---------- */
reg({id:"bubblepop",title:"Bubble Pop",cat:"Puzzle",icon:"🫧",grad:["#38bdf8","#6366f1"],desc:"Aim and shoot bubbles to match three or more of the same color. Drop big clusters and clear the board before it reaches the bottom.",how:"Move your mouse or finger to aim and tap or click to shoot. Match three or more bubbles of the same color to pop them. Bubbles left hanging fall for bonus points. Every few shots a new row moves in from the top.",
init:function(st,api){var W=360,H=520,R=18,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var COLS=["#ef4444","#3b82f6","#22c55e","#facc15","#a855f7","#f97316"],N=10,RW=R*2,RH=R*1.74,MAXR=13;
var grid,cur,next,shot,ax,ay,score,over,sc,parts=[],drops=[];
function cx(r,c){return R+c*RW+((r%2)?R:0)}function cy(r){return R+r*RH+4}
function cols(r){return (r%2)?N-1:N}
function rnd(){var used={};for(var r=0;r<grid.length;r++)for(var c=0;c<grid[r].length;c++)if(grid[r][c]>=0)used[grid[r][c]]=1;var k=Object.keys(used);return k.length&&Math.random()<.85?+k[Math.floor(Math.random()*k.length)]:Math.floor(Math.random()*5)}
function reset(){grid=[];for(var r=0;r<MAXR+2;r++){grid.push([]);for(var c=0;c<cols(r);c++)grid[r].push(r<5?Math.floor(Math.random()*5):-1)}
score=0;over=false;sc=0;shot=null;parts=[];drops=[];cur=Math.floor(Math.random()*5);next=Math.floor(Math.random()*5);ax=W/2;ay=H-140;api.score(0);api.msg("")}
function nbrs(r,c){var o=(r%2)?1:0,l=[[r,c-1],[r,c+1],[r-1,c-1+o],[r-1,c+o],[r+1,c-1+o],[r+1,c+o]];return l.filter(function(q){return q[0]>=0&&q[0]<grid.length&&q[1]>=0&&q[1]<cols(q[0])})}
function flood(r,c,test){var seen={},st2=[[r,c]],out=[];seen[r+","+c]=1;while(st2.length){var q=st2.pop();out.push(q);nbrs(q[0],q[1]).forEach(function(n){var k=n[0]+","+n[1];if(!seen[k]&&test(n[0],n[1])){seen[k]=1;st2.push(n)}})}return out}
function settle(r,c,col){grid[r][c]=col;var m=flood(r,c,function(a,b){return grid[a][b]===col});var gain=0;
if(m.length>=3){m.forEach(function(q){mkP(parts,cx(q[0],q[1]),cy(q[0]),COLS[col],6,160,.5,200);grid[q[0]][q[1]]=-1});gain+=m.length*10;sfx("pop");
var keep={};for(var cc=0;cc<cols(0);cc++)if(grid[0][cc]>=0)flood(0,cc,function(a,b){return grid[a][b]>=0}).forEach(function(q){keep[q[0]+","+q[1]]=1});
for(var a=0;a<grid.length;a++)for(var b=0;b<grid[a].length;b++)if(grid[a][b]>=0&&!keep[a+","+b]){drops.push({x:cx(a,b),y:cy(a),v:0,c:grid[a][b]});grid[a][b]=-1;gain+=20}}
else{sfx("place");sc++;if(sc>=6){sc=0;grid.pop();var nr=[];for(var i=0;i<N;i++)nr.push(Math.floor(Math.random()*5));grid.unshift(nr);
/* odd rows must have N-1 cells: reflow parity */
for(var rr2=0;rr2<grid.length;rr2++){var want=cols(rr2);while(grid[rr2].length>want)grid[rr2].pop();while(grid[rr2].length<want)grid[rr2].push(-1)}}}
score+=gain;api.score(score);api.best(score);for(var a2=MAXR-1;a2<grid.length;a2++)for(var b2=0;b2<grid[a2].length;b2++)if(grid[a2][b2]>=0)over=true;
var any=false;grid.forEach(function(row){row.forEach(function(v){if(v>=0)any=true})});if(!any){score+=500;api.score(score);sfx("win");for(var r2=0;r2<6;r2++){for(var c2=0;c2<cols(r2);c2++)grid[r2][c2]=Math.floor(Math.random()*5)}}
if(over)sfx("hurt")}
function fire(){if(shot||over)return;var dx=ax-W/2,dy=ay-(H-60);if(dy>-20)dy=-20;var l=Math.hypot(dx,dy);shot={x:W/2,y:H-60,vx:dx/l*620,vy:dy/l*620,c:cur};cur=next;next=Math.floor(Math.random()*5);sfx("shot")}
var pt=ptr(cv,function(k,p){if(over){if(k==="down")reset();return}ax=p.x;ay=p.y;if(k==="down"){fire()}});
function step(dt){if(!shot||over)return;var n=Math.ceil(dt*620/6);for(var i=0;i<n&&shot;i++){shot.x+=shot.vx*dt/n;shot.y+=shot.vy*dt/n;if(shot.x<R){shot.x=R;shot.vx=Math.abs(shot.vx)}if(shot.x>W-R){shot.x=W-R;shot.vx=-Math.abs(shot.vx)}
var hit=shot.y<=cy(0);if(!hit)outer:for(var r=0;r<grid.length;r++)for(var c=0;c<grid[r].length;c++)if(grid[r][c]>=0&&Math.hypot(shot.x-cx(r,c),shot.y-cy(r))<RW-4){hit=true;break outer}
if(hit){var br=0,bc=0,bd=1e9;for(var r2=0;r2<grid.length;r2++)for(var c2=0;c2<cols(r2);c2++)if(grid[r2][c2]<0){var d=Math.hypot(shot.x-cx(r2,c2),shot.y-cy(r2));if(d<bd){bd=d;br=r2;bc=c2}}settle(br,bc,shot.c);shot=null}}}
function bub(px,py,c){x.fillStyle=COLS[c];x.beginPath();x.arc(px,py,R-1.5,0,6.283);x.fill();x.fillStyle="rgba(255,255,255,.4)";x.beginPath();x.arc(px-R/3,py-R/3,R/3.4,0,6.283);x.fill()}
function draw(dt){step(dt);x.fillStyle="#0b1230";x.fillRect(0,0,W,H);
x.strokeStyle="rgba(248,113,113,.5)";x.setLineDash([6,6]);x.beginPath();x.moveTo(0,cy(MAXR-1)-R);x.lineTo(W,cy(MAXR-1)-R);x.stroke();x.setLineDash([]);
for(var r=0;r<grid.length;r++)for(var c=0;c<grid[r].length;c++)if(grid[r][c]>=0)bub(cx(r,c),cy(r),grid[r][c]);
var dx=ax-W/2,dy=ay-(H-60);if(dy>-20)dy=-20;var l=Math.hypot(dx,dy);x.strokeStyle="rgba(255,255,255,.35)";x.setLineDash([4,8]);x.beginPath();x.moveTo(W/2,H-60);x.lineTo(W/2+dx/l*120,H-60+dy/l*120);x.stroke();x.setLineDash([]);
bub(W/2,H-60,cur);x.globalAlpha=.7;bub(W/2-70,H-40,next);x.globalAlpha=1;x.fillStyle="#94a3b8";x.font="12px system-ui,sans-serif";x.textAlign="center";x.fillText("next",W/2-70,H-14);
if(shot)bub(shot.x,shot.y,shot.c);
for(var i=drops.length-1;i>=0;i--){var d=drops[i];d.v+=900*dt;d.y+=d.v*dt;bub(d.x,d.y,d.c);if(d.y>H+30)drops.splice(i,1)}
for(i=parts.length-1;i>=0;i--){var p=parts[i];p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;x.globalAlpha=Math.max(0,p.l/p.m);x.fillStyle=p.c;x.fillRect(p.x,p.y,3,3)}x.globalAlpha=1;
x.fillStyle="#fff";x.textAlign="left";x.font="bold 14px system-ui,sans-serif";x.fillText("Score "+score,10,H-14);
if(over)overlay(x,W,H,"Game over","Score "+score+" - tap to play again")}
reset();var stop=loop(draw);api.onRestart(reset);return cleanup([stop,pt])}});

/* ---------- Zigzag Dash ---------- */
reg({id:"zigzag",title:"Zigzag Dash",cat:"Arcade",icon:"⚡",grad:["#f472b6","#7c3aed"],desc:"Tap to change direction and keep your ball on the zigzag road. Grab gems, go faster and see how far you can run.",how:"Tap, click or press Space to switch the ball between left and right. Stay on the road, because one slip and you fall. Collect the gems for bonus points. The road gets faster the further you go.",
init:function(st,api){var W=360,H=520,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var pts,ball,dir,cam,speed,score,over,gems,parts=[],started,HW=34;
function genTo(y){while(pts[pts.length-1].y<y){var l=pts[pts.length-1],len=70+Math.random()*130,d=l.d*-1;pts.push({x:l.x+d*len,y:l.y+len,d:d})}}
function reset(){pts=[{x:W/2,y:0,d:1}];pts.push({x:W/2+90,y:90,d:1});genTo(1400);ball={x:W/2,y:0};dir=1;cam=0;speed=150;score=0;over=false;gems=[];started=false;parts=[];api.score(0);api.msg("")}
function centerAt(y){for(var i=1;i<pts.length;i++){if(pts[i].y>=y){var a=pts[i-1],b=pts[i],t=(y-a.y)/Math.max(1,b.y-a.y);return a.x+(b.x-a.x)*t}}return pts[pts.length-1].x}
function turn(){if(over){reset();return}if(!started){started=true;return}dir=-dir;sfx("jump")}
var pt=ptr(cv,function(k){if(k==="down")turn()}),kk=keys({" ":turn,ArrowLeft:turn,ArrowRight:turn,Enter:turn});
function step(dt){if(over||!started)return;speed=Math.min(330,150+score/14);ball.y+=speed*dt;ball.x+=dir*speed*dt;genTo(ball.y+900);
var c=centerAt(ball.y);if(Math.abs(ball.x-c)>HW-4){over=true;sfx("hurt");api.best(Math.floor(score));mkP(parts,ball.x,ball.y,"#f472b6",20,220,.7,300);return}
score+=speed*dt/10;api.score(Math.floor(score));
if(Math.random()<dt*1.2){var gy=ball.y+500+Math.random()*200;gems.push({y:gy,x:centerAt(gy)+(Math.random()*30-15)})}
for(var i=gems.length-1;i>=0;i--){var g=gems[i];if(Math.hypot(g.x-ball.x,g.y-ball.y)<22){score+=10;gems.splice(i,1);sfx("coin");mkP(parts,g.x,g.y,"#fde047",8,160,.5,0)}else if(g.y<ball.y-200)gems.splice(i,1)}}
function draw(dt){step(dt);cam+=(ball.y-cam)*Math.min(1,dt*10);function SY(y){return H*.72-(y-cam)}
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#1e1b4b");g.addColorStop(1,"#4c1d95");x.fillStyle=g;x.fillRect(0,0,W,H);
x.lineCap="round";x.lineJoin="round";x.strokeStyle="rgba(255,255,255,.14)";x.lineWidth=HW*2+8;x.beginPath();pts.forEach(function(p,i){var sy=SY(p.y);if(i===0)x.moveTo(p.x,sy);else x.lineTo(p.x,sy)});x.stroke();
x.strokeStyle="#6d28d9";x.lineWidth=HW*2;x.stroke();x.strokeStyle="rgba(255,255,255,.18)";x.lineWidth=2;x.setLineDash([10,14]);x.stroke();x.setLineDash([]);
gems.forEach(function(q){var sy=SY(q.y);x.fillStyle="#fde047";x.beginPath();x.moveTo(q.x,sy-9);x.lineTo(q.x+8,sy);x.lineTo(q.x,sy+9);x.lineTo(q.x-8,sy);x.closePath();x.fill()});
if(!over){var by=SY(ball.y);x.fillStyle="rgba(0,0,0,.3)";x.beginPath();x.ellipse(ball.x+3,by+5,12,8,0,0,6.283);x.fill();x.fillStyle="#f472b6";x.beginPath();x.arc(ball.x,by,12,0,6.283);x.fill();x.fillStyle="rgba(255,255,255,.5)";x.beginPath();x.arc(ball.x-4,by-4,4,0,6.283);x.fill()}
for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;x.globalAlpha=Math.max(0,p.l/p.m);x.fillStyle=p.c;x.fillRect(p.x,SY(p.y),4,4)}x.globalAlpha=1;
x.fillStyle="#fff";x.textAlign="left";x.font="bold 18px system-ui,sans-serif";x.fillText(Math.floor(score),14,30);
if(!started&&!over)overlay(x,W,H,"Zigzag Dash","Tap to start, tap to turn");if(over)overlay(x,W,H,"You fell!","Score "+Math.floor(score)+" - tap to retry")}
reset();var stop=loop(draw);api.onRestart(reset);return cleanup([stop,pt,kk])}});

/* ---------- Fruit Merge ---------- */
reg({id:"fruitmerge",title:"Fruit Merge",cat:"Puzzle",icon:"🍉",grad:["#f97316","#be123c"],desc:"Drop colorful fruits into the jar. Two of the same kind merge into a bigger one. Keep merging and do not let the jar overflow.",how:"Move your finger or mouse to choose where to drop, then lift or click to let the fruit fall. You can also use the left and right arrow keys and Space. Two matching fruits that touch merge into the next size. Do not stack past the red line.",
init:function(st,api){var W=340,H=500,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var RAD=[13,19,25,31,38,46,55,65,76,88],COL=["#ef4444","#fb923c","#a855f7","#facc15","#f97316","#22c55e","#f472b6","#fde68a","#16a34a","#84cc16"],NAMES=["Cherry","Orange","Grape","Lemon","Peach","Apple","Pear","Melon","Kiwi","Big Melon"];
var B,cur,nxt,dropX,cool,score,over,parts=[],LINE=96,warn=0;
function reset(){B=[];score=0;over=false;cool=0;warn=0;cur=Math.floor(Math.random()*4);nxt=Math.floor(Math.random()*4);dropX=W/2;parts=[];api.score(0);api.msg("")}
function drop(){if(over||cool>0)return;var r=RAD[cur];dropX=Math.max(r+4,Math.min(W-r-4,dropX));B.push({x:dropX,y:50,vx:0,vy:0,l:cur,age:0,id:Math.random()});cur=nxt;nxt=Math.floor(Math.random()*4);cool=.55;sfx("place")}
var pt=ptr(cv,function(k,p){if(over){if(k==="down")reset();return}dropX=p.x;if(k==="up")drop()}),kk=keys({ArrowLeft:function(){dropX-=14},ArrowRight:function(){dropX+=14}," ":drop,ArrowDown:drop});
function step(dt){if(over)return;cool-=dt;var sub=3,h=dt/sub;for(var s=0;s<sub;s++){
B.forEach(function(b){b.vy+=1100*h;b.x+=b.vx*h;b.y+=b.vy*h;b.vx*=.995;var r=RAD[b.l];if(b.x<r){b.x=r;b.vx=Math.abs(b.vx)*.3}if(b.x>W-r){b.x=W-r;b.vx=-Math.abs(b.vx)*.3}if(b.y>H-r){b.y=H-r;b.vy=-Math.abs(b.vy)*.25;b.vx*=.96}});
for(var it=0;it<3;it++)for(var i=0;i<B.length;i++)for(var j=i+1;j<B.length;j++){var a=B[i],c=B[j];if(!a||!c)continue;var dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy)||.01,m=RAD[a.l]+RAD[c.l];if(d<m){
if(a.l===c.l&&a.l<RAD.length-1&&!a.dead&&!c.dead){a.dead=c.dead=true;var nb={x:(a.x+c.x)/2,y:(a.y+c.y)/2,vx:(a.vx+c.vx)/2,vy:(a.vy+c.vy)/2,l:a.l+1,age:1,id:Math.random(),pop:.25};B.push(nb);score+=(a.l+1)*(a.l+2)/2*2;api.score(score);api.best(score);sfx(a.l>4?"win":"coin");mkP(parts,nb.x,nb.y,COL[nb.l],10,170,.5,200);continue}
var o=(m-d)/2,nx=dx/d,ny=dy/d,wa=RAD[c.l]/(RAD[a.l]+RAD[c.l]),wc=1-wa;a.x-=nx*o*2*wa;a.y-=ny*o*2*wa;c.x+=nx*o*2*wc;c.y+=ny*o*2*wc;var rv=(c.vx-a.vx)*nx+(c.vy-a.vy)*ny;if(rv<0){var im=-rv*.55;a.vx-=nx*im*wa*2;a.vy-=ny*im*wa*2;c.vx+=nx*im*wc*2;c.vy+=ny*im*wc*2}}}
B=B.filter(function(b){return!b.dead})}
var over2=false;B.forEach(function(b){b.age+=dt;if(b.pop>0)b.pop-=dt;if(b.age>1.2&&b.y-RAD[b.l]<LINE&&Math.abs(b.vy)<60)over2=true});
if(over2){warn+=dt;if(warn>1.5){over=true;sfx("hurt");api.best(score)}}else warn=Math.max(0,warn-dt*2)}
function fruit(b,px,py){var r=RAD[b.l]*(1+(b.pop>0?b.pop*.5:0));x.fillStyle=COL[b.l];x.beginPath();x.arc(px,py,r,0,6.283);x.fill();x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.arc(px-r*.3,py-r*.35,r*.35,0,6.283);x.fill();x.strokeStyle="rgba(0,0,0,.25)";x.lineWidth=2;x.beginPath();x.arc(px,py,r-1,0,6.283);x.stroke();
if(r>16){x.fillStyle="rgba(0,0,0,.45)";x.font="bold "+Math.floor(r*.7)+"px system-ui,sans-serif";x.textAlign="center";x.fillText(b.l+1,px,py+r*.25)}}
function draw(dt){step(dt);var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#1e293b");g.addColorStop(1,"#0f172a");x.fillStyle=g;x.fillRect(0,0,W,H);
x.strokeStyle=warn>0?"rgba(239,68,68,"+(.5+.5*Math.sin(warn*14))+")":"rgba(248,113,113,.4)";x.setLineDash([8,8]);x.lineWidth=2;x.beginPath();x.moveTo(0,LINE);x.lineTo(W,LINE);x.stroke();x.setLineDash([]);
B.forEach(function(b){fruit(b,b.x,b.y)});
if(!over){var r=RAD[cur];x.strokeStyle="rgba(255,255,255,.15)";x.beginPath();x.moveTo(Math.max(r,Math.min(W-r,dropX)),50+r);x.lineTo(Math.max(r,Math.min(W-r,dropX)),H);x.stroke();if(cool<=0)fruit({l:cur},Math.max(r+4,Math.min(W-r-4,dropX)),50)}
x.fillStyle="#94a3b8";x.font="12px system-ui,sans-serif";x.textAlign="left";x.fillText("Next",12,22);x.save();x.translate(64,18);x.scale(.5,.5);fruit({l:nxt},0,0);x.restore();
for(var i=parts.length-1;i>=0;i--){var p=parts[i];p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;x.globalAlpha=Math.max(0,p.l/p.m);x.fillStyle=p.c;x.fillRect(p.x,p.y,4,4)}x.globalAlpha=1;
x.fillStyle="#fff";x.textAlign="right";x.font="bold 16px system-ui,sans-serif";x.fillText(score,W-12,24);
if(over)overlay(x,W,H,"Jar overflowed!","Score "+score+" - tap to play again")}
reset();var stop=loop(draw);api.onRestart(reset);return cleanup([stop,pt,kk])}});

/* ---------- Sky Hopper (vertical jumper) ---------- */
reg({id:"skyhopper",title:"Sky Hopper",cat:"Arcade",icon:"🦘",grad:["#38bdf8","#22c55e"],desc:"Bounce higher and higher from platform to platform. Dodge gaps, grab springs and see how high you can climb.",how:"Move your finger or mouse left and right, or use the arrow keys or A and D, to steer. You bounce by yourself when you land on a platform. Blue platforms slide, white ones break after one jump, and springs give a big boost.",
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");muteBtn(st);
var P,pl,cam,score,over,tx,keyd=0,parts=[],top;
function mkPl(y,kind){return{x:20+Math.random()*(W-80),y:y,w:60,k:kind||"n",vx:(Math.random()<.5?1:-1)*50,gone:false,sp:false}}
function reset(){pl={x:W/2,y:H-80,vx:0,vy:-520};P=[{x:W/2-30,y:H-40,w:60,k:"n",vx:0,gone:false}];top=H-40;while(top>-H){top-=58+Math.random()*30;P.push(mkPl(top))}cam=0;score=0;over=false;tx=null;parts=[];api.score(0);api.msg("")}
function addMore(){while(top>cam-H){var h=Math.floor(-cam/100);var k="n",r=Math.random();if(r<Math.min(.35,.05+h*.01))k="m";else if(r<Math.min(.55,.15+h*.012))k="b";top-=52+Math.min(50,h*.8)+Math.random()*28;var p=mkPl(top,k);if(k==="n"&&Math.random()<.1)p.sp=true;P.push(p)}}
var pt=ptr(cv,function(k,p){if(over){if(k==="down")reset();return}tx=(k==="up")?null:p.x}),kk=keys({ArrowLeft:function(){keyd=-1},a:function(){keyd=-1},ArrowRight:function(){keyd=1},d:function(){keyd=1}});
function ku(e){if(["ArrowLeft","ArrowRight","a","d"].indexOf(e.key)>-1)keyd=0}window.addEventListener("keyup",ku);
window.__dbg=function(){return{pl:pl,P:P,cam:cam,score:score,over:over}};function step(dt){if(over)return;var tv=0;if(tx!==null){tv=Math.max(-1,Math.min(1,(tx-pl.x)/24))*260}else tv=keyd*260;pl.vx+=(tv-pl.vx)*Math.min(1,dt*10);pl.x+=pl.vx*dt;if(pl.x<-10)pl.x=W+10;if(pl.x>W+10)pl.x=-10;
var py=pl.y;pl.vy+=1250*dt;pl.y+=pl.vy*dt;
if(pl.vy>0){P.forEach(function(p){if(p.gone)return;if(py+14<=p.y+4&&pl.y+14>=p.y&&pl.x>p.x-8&&pl.x<p.x+p.w+8){pl.vy=p.sp?-980:-620;pl.y=p.y-14;sfx(p.sp?"win":"jump");if(p.k==="b")p.gone=true;mkP(parts,pl.x,pl.y+14,"#fff",6,120,.4,200)}})}
P.forEach(function(p){if(p.k==="m"){p.x+=p.vx*dt;if(p.x<5||p.x+p.w>W-5)p.vx*=-1}});
if(pl.y<cam+H*.42)cam=pl.y-H*.42;var h=Math.max(0,Math.floor(-cam/10));if(h>score){score=h;api.score(score);api.best(score)}addMore();P=P.filter(function(p){return p.y<cam+H+60});
if(pl.y>cam+H+40){over=true;sfx("hurt");api.best(score)}}
function draw(dt){step(dt);var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0c4a6e");g.addColorStop(1,"#7dd3fc");x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="rgba(255,255,255,.35)";for(var i=0;i<5;i++){var cx=((i*97+30)%W),cy=((i*131-cam*.2)%(H+60)+H+60)%(H+60)-30;x.beginPath();x.ellipse(cx,cy,34,12,0,0,6.283);x.fill()}
P.forEach(function(p){if(p.gone)return;var sy=p.y-cam;x.fillStyle=p.k==="m"?"#3b82f6":p.k==="b"?"#f1f5f9":"#22c55e";rr(x,p.x,sy,p.w,12,6);x.fill();x.fillStyle="rgba(0,0,0,.2)";x.fillRect(p.x+6,sy+8,p.w-12,3);if(p.sp){x.fillStyle="#ef4444";x.fillRect(p.x+p.w/2-8,sy-9,16,9);x.fillStyle="#fde047";x.fillRect(p.x+p.w/2-10,sy-12,20,4)}});
var by=pl.y-cam;x.fillStyle="#fde047";rr(x,pl.x-14,by-16,28,30,10);x.fill();x.fillStyle="#1e293b";x.beginPath();x.arc(pl.x-5,by-6,2.5,0,6.283);x.arc(pl.x+5,by-6,2.5,0,6.283);x.fill();x.fillRect(pl.x-5,by+1,10,2);
for(i=parts.length-1;i>=0;i--){var p=parts[i];p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;x.globalAlpha=Math.max(0,p.l/p.m);x.fillStyle=p.c;x.fillRect(p.x,p.y-cam,3,3)}x.globalAlpha=1;
x.fillStyle="#fff";x.textAlign="left";x.font="bold 18px system-ui,sans-serif";x.fillText(score+" m",12,28);
if(over)overlay(x,W,H,"You fell!","Height "+score+" m - tap to retry")}
reset();var stop=loop(draw);api.onRestart(reset);return cleanup([stop,pt,kk,function(){window.removeEventListener("keyup",ku)}])}});
/* ====== Open-source games hosted on this site (iframe), credits shown on page ====== */
function extGame(id,title,cat,icon,grad,desc,how,url,tall,msg){reg({id:id,title:title,cat:cat,icon:icon,grad:grad,desc:desc,how:how,init:function(st,api){var f=el("iframe","extframe");f.src=url+((window.__hexlow&&id==="hexgl")?"?quality=0&controlType=1":"");f.setAttribute("allow","fullscreen; accelerometer; gyroscope; autoplay");f.title=title;f.setAttribute("loading","eager");st.appendChild(f);var __ar=location.pathname.indexOf("/ar/")===0,__og={coffeeshop:1,cointower:1,probe:1,asteroid:1,turret:1,bubble:1,freekick:1,pingpong:1,golf:1}[id];api.msg(typeof msg==="string"?msg:(__ar?(__og?"لعبة أصلية من أركاديا جيمز، معمولة للموقع ده، بدون إعلانات وبدون تحميل.":"لعبة مفتوحة المصدر، الحقوق في صندوق معلومات اللعبة."):(__og?"An original game made for Arcadia Games. No ads, no download, no account.":"Open-source game. Credits are in the Game info box.")));var __sc=document.getElementById("sc"),__bs=document.getElementById("bs");function __onMsg(e){if(e.source!==f.contentWindow)return;var d=e.data||{};if(typeof d.arcScore!=="number")return;var lab=d.arcLabel?(d.arcLabel[__ar?"ar":"en"]||(__ar?"النقاط":"Score")):(__ar?"النقاط":"Score");if(__sc)__sc.textContent=lab+": "+d.arcScore;var k="best-"+id,o=0;try{o=+localStorage.getItem(k)||0;if(d.arcScore>o){o=d.arcScore;localStorage.setItem(k,String(o))}}catch(e){}if(__bs)__bs.textContent=(__ar?"أفضل نتيجة: ":"Best: ")+o;}window.addEventListener("message",__onMsg);return function(){window.removeEventListener("message",__onMsg);f.src="about:blank";f.remove()}}})}
extGame("asteroid","Asteroid Splitter","Shooting","☄️",["#7dd3fc","#0a1226"],"Shoot the falling rocks before they reach your ship. Every hit splits a big rock into two smaller, faster ones.","Drag to move your ship, which fires by itself. Big rocks break into two smaller ones; the smallest break apart. Three lives.","/ext/asteroid/index.html?v=ab0286ece3",false,"Original game by Arcadia Games. Made for this site, no ads, no download.");
extGame("probe","Probe Space","Idle","🛰️",["#5eead4","#111a2e"],"Send a probe to scan a planet, collect data and log every discovery. The probe keeps scanning while you are away.","Tap Scan the planet to collect data. Upgrade the Scanner and the Signal Array. Every 40 data unlocks a discovery.","/ext/probe/index.html?v=90eea0ff62",false,"Original game by Arcadia Games. Made for this site, no ads, no download.");
extGame("cointower","Coin Tower Merge","Idle","🪙",["#f2c14e","#2a1f10"],"Merge coins into higher towers and let them earn while you are away. Tap a coin, then tap another of the same level.","Tap Add a coin to place a level 1 coin. Tap a coin, then tap another coin with the same number to merge them.","/ext/cointower/index.html?v=bd41c17a49",false,"Original game by Arcadia Games. Made for this site, no ads, no download.");
extGame("coffeeshop","Coffee Shop Idle","Idle","☕",["#f5a94e","#3a2415"],"Build a coffee shop that keeps earning while you are away. Upgrade the grinder, the brewer and the counter, then come back to a pile of coins.","Tap Serve a customer for instant coins. Buy Grinder upgrades to make beans faster, Brewer upgrades to turn beans into cups, and Counter upgrades to sell more cups per second.","/ext/coffeeshop/index.html?v=41775dd18d",false,"Original game by Arcadia Games. Made for this site, no ads, no download.");
extGame("tinyyurts","Tiny Yurts","Strategy","⛺",["#84cc16","#3f6212"],"A calm little strategy puzzle. Connect yurts to farms with paths before the herd runs out of space.","Press Start. Click or tap and drag from a yurt to a farm to draw a path. Right click, or use the Delete button, to remove a path. Keep every farm connected as the map grows.","/ext/yurts/index.html?v=6baed8e2a6");
extGame("driftduel","Drift Duel 3D","Racing","🏎️",["#a855f7","#0f172a"],"A real 3D drift racing duel made for phones. Slide round corners, charge nitro and beat the AI rival on neon tracks.","Pick a track and race. Steer and drift with your thumbs on a phone, or use the arrow keys or WASD.","/ext/drift/index.html?v=8eb6cc85dd");
extGame("mythicmotors","Mythic Motors","Racing","🛻",["#f97316","#1e1b4b"],"A 3D monster truck race across four fantasy worlds.","Press Race, choose a track and truck, then drive.","/ext/mythic/index.html?v=b6d4bd8293");
extGame("pocketpeak","Pocket Peak","Adventure","🏝️",["#22c55e","#0ea5e9"],"A tiny 3D island platformer.","Move with WASD or the touch stick, jump with Space.","/ext/peak/index.html?v=9f9e4d88a0");
extGame('skyisles','Sky Isles','Adventure','☁️',['#38bdf8','#a78bfa'],'Explore nine floating sky islands. Cross rope bridges, bounce on jump pads and glide with your cape in a dreamy 3D world.','Move with WASD or the arrow keys, jump with Space and hold jump in the air to glide. On a phone use the left joystick and drag the screen to look around.','/ext/skyisles/index.html?v=e5221a35a6');
extGame('tropicalisland','Tropical Island','Adventure','🌴',['#2dd4bf','#f59e0b'],'Explore a sunny 3D island of palm groves, lagoons and hidden treasures. Built for phones with simple touch controls.','Move with WASD or the arrow keys. On a phone use the on-screen joystick and drag to look around. Find the hidden treasures.','/ext/tropical/index.html?v=3f208a1857');
extGame('blackholesquare','Black Hole Square','Puzzle','⬛',['#0f766e','#0f172a'],'A minimal puzzle game. Swipe to start, tap squares and clear the board before the black hole grows.','Swipe left to start. Tap or click squares to clear the board.','/ext/black-hole-square/index.html?v=a07c56763d');
extGame('stolensword','Stolen Sword','Action','🗡️',['#94a3b8','#0f172a'],'A one-finger action platformer. Drag to aim, release to jump and slash through a bamboo forest.','Drag on the screen to aim, then release to jump and slash. One finger is all you need.','/ext/stolen-sword/index.html?v=70eabd663c');
extGame('numberknight','Number Knight','Strategy','🛡️',['#38bdf8','#16a34a'],'A tower-climbing number puzzle. Defeat weaker monsters to absorb their power and reach the top.','Tap or click a floor to fight. Beat monsters with a lower number than yours to add their power to yours.','/ext/number-knight/index.html?v=3d8e74f315');
extGame('exo','Exo','Strategy','🪐',['#6366f1','#0f172a'],'A tower defence game in space. Build satellites around orbiting planets to stop the incoming waves.','Tap or click to build and place satellites on the orbiting planets. Click the play area to start.','/ext/exo/index.html');
extGame('deadagain','Dead Again','Shooting','🧟',['#7f1d1d','#0f172a'],'A top-down twin-stick shooter. Hold out against zombies, vampires and ghosts on the screen.','Use the left circle to move and the right circle to aim and shoot on a phone. On a computer use WASD and the mouse.','/ext/dead-again/index.html');
extGame("hexgl","HexGL","Racing","🛸",["#38bdf8","#0f172a"],"A fast futuristic 3D racing game for computers. Race a hover ship through a neon track with boost pads and shortcuts.","Choose Start, pick a track and a ship. Steer with the left and right arrow keys, accelerate with up, and use A and D for the air brakes. Best on a computer with a keyboard.","/ext/hexgl/index.html?v=de4cbaf928");
extGame('turret','Turret 360','Shooting','🎯',['#7dd3fc','#0a1226'],'A turret in the middle of the screen and enemies closing in from every side. Turn the gun to face them and hold the tower.','Drag anywhere on the screen to turn the turret, which fires by itself. Enemies arrive from all sides: small fast ones, round ones, and armoured ones that take three hits. Every ten kills starts a new wave and the waves come faster. You have three lives.','/ext/turret/index.html?v=53a001216c');
extGame('bubble','Bubble Burst','Shooting','🫧',['#38bdf8','#06101c'],'Bubbles float up from the bottom and one tap pops them. Big ones split in two, and fast pops build a combo.','Tap a bubble to pop it. Big bubbles split into two smaller ones, and the small ones burst for good. Every pop within a moment of the last one raises your combo, up to x5. If a bubble reaches the top line you lose a life, and you have three.','/ext/bubble/index.html?v=e252046b46');
extGame('freekick','Free Kick','Sports','⚽',['#4ade80','#07120c'],'Ten free kicks against a wall and a keeper. Drag from the ball to bend the shot round them.','Drag from the ball towards the goal and let go to shoot. The wall blocks low shots through the middle, so aim for the corners and bend the ball round the outside. The keeper guesses a side, and he reads your aim better as you score more. Ten kicks, then full time.','/ext/freekick/index.html?v=13f9378bd8');
extGame('pingpong','Ping Pong Rush','Sports','🏓',['#38bdf8','#0a0f1c'],'A fast paddle duel against the computer. The ball speeds up with every rally, and swiping as you hit adds spin.','Drag anywhere on the screen to move your paddle, or use the arrow keys on a computer. The ball gets faster with every rally. Swiping as you hit the ball adds spin, which bends the next bounce. First to seven points wins.','/ext/pingpong/index.html?v=7d213c79ce');
extGame('golf','Pocket Golf','Sports','⛳',['#4ade80','#07130c'],'Nine holes of one-thumb golf. Drag back from the ball to set the power and the angle, then let the wind do the rest.','Drag back from the ball and let go to shoot. The further back you drag, the harder the shot. The ball flies, bounces and then rolls, and the wind pushes it while it is in the air. Get the ball in the cup in as few strokes as you can, then move to the next hole. Nine holes make a round.','/ext/golf/index.html?v=b95e1514ab');
(function(){var g=byId.hexgl,o=g.init;g.init=function(st,api){var touch=window.matchMedia&&matchMedia("(pointer:coarse)").matches;if(touch){var d=el("div","t3load");d.innerHTML="<p>HexGL is a heavy desktop 3D racer and may not run on your phone. It is best on a computer. The other 3D games here work on phones.</p>";var a=el("a","btn","See phone-friendly 3D games");a.href="/vehicles-games/";d.appendChild(a);var tr=el("button","btn","Try anyway (heavy, low quality)");tr.type="button";tr.style.marginLeft="8px";tr.onclick=function(){d.remove();window.__hexlow=1;o(st,api)};d.appendChild(tr);st.appendChild(d);return function(){d.remove()}}return o(st,api)}})();
/* ---------- Quiz engine: one engine, many question packs ---------- */
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function quiz(S){reg({id:S.id,title:S.title,cat:S.cat||"Kids",icon:S.icon,grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","quizg");st.appendChild(w);var lab=el("div","ql",S.label||"");var q=el("div","mq qq");var opts=el("div","mo");var fb=el("div","qf","");w.appendChild(lab);w.appendChild(q);w.appendChild(opts);w.appendChild(fb);
var score,left,run,tm,ans,streak,seq,lock,pool=null,TL=S.time||60;
if(S.items){pool=S.items.map(function(x){return x[1]})}
function next(){var it;if(S.gen){it=S.gen(score)}else{if(!seq||!seq.length)seq=shuf(S.items);var p=seq.pop();var o=[p[1]];var tries=0;while(o.length<4&&tries++<200){var c=pool[Math.floor(Math.random()*pool.length)];if(o.indexOf(c)<0)o.push(c)}it={q:p[0],a:p[1],o:o}}
ans=it.a;q.textContent=it.q;lock=false;opts.innerHTML="";shuf(it.o).forEach(function(v){var b=el("button",null,v);b.type="button";b.onclick=function(){pick(b,v)};opts.appendChild(b)})}
function pick(b,v){if(!run||lock)return;lock=true;if(v===ans){streak++;score+=10+Math.min(10,streak-1);api.score(score);b.className="ok";sfx("coin");fb.textContent=streak>2?"Streak x"+streak+"!":"Correct"}else{streak=0;b.className="no";sfx("hurt");fb.textContent="Answer: "+ans;[].forEach.call(opts.children,function(c){if(c.textContent===String(ans))c.className="ok"})}
setTimeout(function(){if(run)next()},v===ans?250:900)}
function end(){run=false;clearInterval(tm);api.best(score);api.msg("Time is up! Score "+score);q.textContent="Score: "+score;opts.innerHTML="";fb.textContent="";var b=el("button","qa","Play again");b.type="button";b.onclick=start;opts.appendChild(b)}
function start(){clearInterval(tm);score=0;left=TL;run=true;streak=0;seq=null;api.score(0);api.msg("Time: "+left);fb.textContent="";next();tm=setInterval(function(){left--;api.msg("Time: "+left);if(left<=0)end()},1000)}
start();return function(){run=false;clearInterval(tm)}}})}
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function numOpts(r,span,min){var s=[r],t=0;while(s.length<4&&t++<300){var f=r+ri(-span,span);if(f!==r&&f>=(min==null?0:min)&&s.indexOf(f)<0)s.push(f)}return s}
var QCAP=[["France","Paris"],["Germany","Berlin"],["Italy","Rome"],["Spain","Madrid"],["Portugal","Lisbon"],["United Kingdom","London"],["Ireland","Dublin"],["Netherlands","Amsterdam"],["Belgium","Brussels"],["Switzerland","Bern"],["Austria","Vienna"],["Poland","Warsaw"],["Czechia","Prague"],["Hungary","Budapest"],["Greece","Athens"],["Sweden","Stockholm"],["Norway","Oslo"],["Finland","Helsinki"],["Denmark","Copenhagen"],["Russia","Moscow"],["Ukraine","Kyiv"],["Turkey","Ankara"],["Egypt","Cairo"],["Morocco","Rabat"],["Algeria","Algiers"],["Tunisia","Tunis"],["Libya","Tripoli"],["Sudan","Khartoum"],["Ethiopia","Addis Ababa"],["Kenya","Nairobi"],["Nigeria","Abuja"],["Ghana","Accra"],["South Africa","Pretoria"],["Saudi Arabia","Riyadh"],["Iraq","Baghdad"],["Jordan","Amman"],["Lebanon","Beirut"],["Syria","Damascus"],["Qatar","Doha"],["Kuwait","Kuwait City"],["Iran","Tehran"],["Pakistan","Islamabad"],["India","New Delhi"],["China","Beijing"],["Japan","Tokyo"],["South Korea","Seoul"],["Thailand","Bangkok"],["Vietnam","Hanoi"],["Indonesia","Jakarta"],["Philippines","Manila"],["Australia","Canberra"],["New Zealand","Wellington"],["Canada","Ottawa"],["United States","Washington, D.C."],["Mexico","Mexico City"],["Brazil","Brasilia"],["Argentina","Buenos Aires"],["Chile","Santiago"],["Peru","Lima"],["Colombia","Bogota"],["Cuba","Havana"]];
quiz({id:"capitals",title:"Capital Cities Quiz",icon:"🌍",grad:["#0ea5e9","#1e3a8a"],label:"What is the capital of...",desc:"Pick the right capital city for each country. 60 seconds, 60 countries, streaks give bonus points.",how:"Read the country, then tap its capital city. Right answers in a row give bonus points. You have 60 seconds.",items:QCAP.map(function(x){return[x[0]+"?",x[1]]})});
var QEL=[["Hydrogen","H"],["Helium","He"],["Lithium","Li"],["Carbon","C"],["Nitrogen","N"],["Oxygen","O"],["Fluorine","F"],["Neon","Ne"],["Sodium","Na"],["Magnesium","Mg"],["Aluminium","Al"],["Silicon","Si"],["Phosphorus","P"],["Sulfur","S"],["Chlorine","Cl"],["Argon","Ar"],["Potassium","K"],["Calcium","Ca"],["Iron","Fe"],["Copper","Cu"],["Zinc","Zn"],["Silver","Ag"],["Tin","Sn"],["Iodine","I"],["Gold","Au"],["Mercury","Hg"],["Lead","Pb"],["Uranium","U"],["Platinum","Pt"],["Nickel","Ni"]];
quiz({id:"elements",title:"Element Symbols Quiz",icon:"⚗️",grad:["#22c55e","#0f766e"],label:"Chemical symbol for...",desc:"Learn the symbols of the periodic table. Match each element to its one or two letter symbol before time runs out.",how:"Read the element name and tap its chemical symbol. Wrong answers show the right one so you learn as you play. 60 seconds per round.",items:QEL.map(function(x){return[x[0]+"?",x[1]]})});
quiz({id:"timestables",title:"Times Tables Sprint",icon:"✖️",grad:["#f59e0b","#b45309"],label:"Multiply fast",desc:"Practice the multiplication tables from 2 to 12. Quick questions, four answers, 60 seconds on the clock.",how:"Tap the right answer to the multiplication. Streaks give bonus points. The numbers stay between 2 and 12, just like school tables.",gen:function(){var a=ri(2,12),b=ri(2,12),r=a*b;return{q:a+" × "+b+" = ?",a:String(r),o:numOpts(r,10,1).map(String)}}});
function roman(n){var m=[[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]],s="";m.forEach(function(p){while(n>=p[0]){s+=p[1];n-=p[0]}});return s}
quiz({id:"roman",title:"Roman Numerals Quiz",icon:"🏛️",grad:["#a16207","#451a03"],label:"Convert the number",desc:"Read Roman numerals from I to C and turn numbers into Roman numerals. A short quiz that makes them stick.",how:"Each question shows either a Roman numeral or a number. Tap the matching answer. Numbers go from 1 to 100.",gen:function(){var n=ri(1,100);if(Math.random()<.5){var s={};s[n]=1;var o=[String(n)];while(o.length<4){var f=n+ri(-9,9);if(f>0&&f<=100&&o.indexOf(String(f))<0)o.push(String(f))}return{q:roman(n),a:String(n),o:o}}var o=[roman(n)];while(o.length<4){var f=n+ri(-9,9);if(f>0&&f<=100&&o.indexOf(roman(f))<0)o.push(roman(f))}return{q:String(n),a:roman(n),o:o}}});
quiz({id:"binary",title:"Binary Numbers Quiz",icon:"💻",grad:["#10b981","#064e3b"],label:"Binary or decimal",desc:"Turn binary into decimal and back again. Numbers from 1 to 63, perfect practice for computer science class.",how:"Each question shows a binary number or a decimal number. Tap the matching value. You get 60 seconds.",gen:function(){var n=ri(1,63);function b(x){return x.toString(2)}if(Math.random()<.5){return{q:b(n),a:String(n),o:numOpts(n,8,1).map(String)}}var o=[b(n)];while(o.length<4){var f=n+ri(-8,8);if(f>0&&f<64&&o.indexOf(b(f))<0)o.push(b(f))}return{q:String(n),a:b(n),o:o}}});
var QCON=[["Egypt","Africa"],["Kenya","Africa"],["Nigeria","Africa"],["Morocco","Africa"],["South Africa","Africa"],["Ghana","Africa"],["Ethiopia","Africa"],["France","Europe"],["Germany","Europe"],["Spain","Europe"],["Poland","Europe"],["Norway","Europe"],["Greece","Europe"],["Italy","Europe"],["Japan","Asia"],["India","Asia"],["China","Asia"],["Thailand","Asia"],["Vietnam","Asia"],["Pakistan","Asia"],["Saudi Arabia","Asia"],["Brazil","South America"],["Argentina","South America"],["Peru","South America"],["Chile","South America"],["Colombia","South America"],["Canada","North America"],["Mexico","North America"],["Cuba","North America"],["United States","North America"],["Australia","Oceania"],["New Zealand","Oceania"],["Fiji","Oceania"]];
quiz({id:"continents",title:"Which Continent Quiz",icon:"🗺️",grad:["#6366f1","#312e81"],label:"Which continent is it in?",desc:"A fast geography quiz: pick the continent for each country. Learn where 33 countries sit on the map.",how:"Read the country name and tap its continent. The options are always the continents, so it is quick to play.",gen:function(){var p=QCON[ri(0,QCON.length-1)];return{q:p[0]+"?",a:p[1],o:["Africa","Europe","Asia","North America","South America","Oceania"].filter(function(c){return c===p[1]}).concat(shuf(["Africa","Europe","Asia","North America","South America","Oceania"].filter(function(c){return c!==p[1]})).slice(0,3))}}});
var QBAB=[["Dog","Puppy"],["Cat","Kitten"],["Cow","Calf"],["Horse","Foal"],["Sheep","Lamb"],["Goat","Kid"],["Pig","Piglet"],["Duck","Duckling"],["Chicken","Chick"],["Goose","Gosling"],["Deer","Fawn"],["Bear","Cub"],["Lion","Cub"],["Kangaroo","Joey"],["Frog","Tadpole"],["Swan","Cygnet"],["Fox","Kit"],["Rabbit","Kit"],["Eagle","Eaglet"],["Owl","Owlet"],["Elephant","Calf"],["Whale","Calf"],["Giraffe","Calf"],["Seal","Pup"],["Wolf","Pup"],["Bat","Pup"],["Fish","Fry"],["Hen","Chick"],["Camel","Calf"]];
quiz({id:"animalbabies",title:"Animal Babies Quiz",icon:"🐣",grad:["#fb7185","#be123c"],label:"What is the baby called?",desc:"What do you call a baby kangaroo, swan or fox? A friendly animal quiz for kids and families.",how:"Read the animal and tap the name of its baby. Some animals share baby names, so watch the options.",items:QBAB.map(function(x){return["Baby "+x[0].toLowerCase()+"?",x[1]]})});
var QOPP=[["hot","cold"],["big","small"],["fast","slow"],["happy","sad"],["up","down"],["day","night"],["early","late"],["old","new"],["strong","weak"],["hard","soft"],["full","empty"],["open","closed"],["clean","dirty"],["rich","poor"],["wet","dry"],["light","dark"],["loud","quiet"],["thick","thin"],["brave","scared"],["true","false"],["always","never"],["begin","end"],["push","pull"],["tall","short"],["wide","narrow"],["buy","sell"],["win","lose"],["love","hate"],["young","old"]];
quiz({id:"opposites",title:"Opposites Word Quiz",icon:"↔️",grad:["#8b5cf6","#4c1d95"],label:"Pick the opposite of...",desc:"Hot or cold, early or late? Find the opposite word. A quick vocabulary game for English learners and kids.",how:"Read the word and tap its opposite. Use the streak bonus to climb your best score in 60 seconds.",items:QOPP.map(function(x){return[x[0]+"?",x[1]]}).concat(QOPP.map(function(x){return[x[1]+"?",x[0]]}))});
/* ---------- Quiz packs 2 ---------- */
function S(x){return String(x)}
function gq(q,a,o){return{q:q,a:S(a),o:o.map(S)}}
quiz({id:"addsprint",title:"Addition Sprint",icon:"➕",grad:["#14b8a6","#0f766e"],label:"Add fast",desc:"Quick addition with numbers up to 100. Four answers, 60 seconds, bonus for streaks.",how:"Tap the right sum. Questions get bigger as your score grows.",gen:function(sc){var m=sc>150?100:sc>60?50:20,a=ri(3,m),b=ri(3,m),r=a+b;return gq(a+" + "+b+" = ?",r,numOpts(r,10,1))}});
quiz({id:"subsprint",title:"Subtraction Sprint",icon:"➖",grad:["#f97316","#9a3412"],label:"Subtract fast",desc:"Quick subtraction practice with answers that never go below zero. 60 second rounds.",how:"Tap the right difference. The numbers grow as your score grows.",gen:function(sc){var m=sc>150?100:sc>60?50:20,a=ri(5,m),b=ri(1,a),r=a-b;return gq(a+" − "+b+" = ?",r,numOpts(r,8,0))}});
quiz({id:"divide",title:"Division Facts Quiz",icon:"➗",grad:["#ec4899","#9d174d"],label:"Divide",desc:"Practice division facts that match the 2 to 12 times tables. Whole-number answers only.",how:"Tap the right quotient. Every question divides evenly.",gen:function(){var a=ri(2,12),b=ri(2,12);return gq(a*b+" ÷ "+a+" = ?",b,numOpts(b,4,1))}});
quiz({id:"squares",title:"Square Numbers Quiz",icon:"²",grad:["#3b82f6","#1e3a8a"],label:"Squares and roots",desc:"Learn squares up to 15 and their square roots. A classic maths memory drill.",how:"Each question asks for a square or a square root. Tap the right number.",gen:function(){var n=ri(2,15);if(Math.random()<.5)return gq(n+"² = ?",n*n,numOpts(n*n,30,1));return gq("√"+n*n+" = ?",n,numOpts(n,4,1))}});
quiz({id:"percent",title:"Percent Quiz",icon:"%",grad:["#84cc16","#3f6212"],label:"Find the percent",desc:"Find 10, 20, 25, 50 and 75 percent of round numbers in your head. Useful for shopping and school.",how:"Read the percent question and tap the right answer.",gen:function(){var p=[10,20,25,50,75][ri(0,4)],n=[40,80,100,120,200,400][ri(0,5)],r=n*p/100;return gq(p+"% of "+n+" = ?",r,numOpts(r,20,1))}});
var QSP=[["dog","perro"],["cat","gato"],["house","casa"],["water","agua"],["bread","pan"],["milk","leche"],["book","libro"],["friend","amigo"],["sun","sol"],["moon","luna"],["red","rojo"],["blue","azul"],["green","verde"],["white","blanco"],["black","negro"],["one","uno"],["two","dos"],["three","tres"],["four","cuatro"],["five","cinco"],["apple","manzana"],["school","escuela"],["girl","niña"],["boy","niño"],["cheese","queso"],["fish","pez"],["bird","pájaro"],["tree","árbol"],["car","coche"],["day","día"]];
quiz({id:"spanishwords",title:"Spanish Words Quiz",icon:"🗣️",grad:["#ef4444","#b45309"],label:"Spanish for...",desc:"Learn 30 basic Spanish words: animals, colours, numbers and food. Quick rounds for beginners.",how:"Read the English word and tap the Spanish word.",items:QSP.map(function(x){return[x[0]+"?",x[1]]})});
var QFR=[["dog","chien"],["cat","chat"],["house","maison"],["water","eau"],["bread","pain"],["milk","lait"],["book","livre"],["friend","ami"],["sun","soleil"],["moon","lune"],["red","rouge"],["blue","bleu"],["green","vert"],["white","blanc"],["black","noir"],["one","un"],["two","deux"],["three","trois"],["four","quatre"],["five","cinq"],["apple","pomme"],["school","école"],["cheese","fromage"],["fish","poisson"],["bird","oiseau"],["tree","arbre"],["car","voiture"],["day","jour"],["night","nuit"],["thank you","merci"]];
quiz({id:"frenchwords",title:"French Words Quiz",icon:"🥖",grad:["#6366f1","#be123c"],label:"French for...",desc:"Learn 30 basic French words: animals, colours, numbers and food. Quick rounds for beginners.",how:"Read the English word and tap the French word.",items:QFR.map(function(x){return[x[0]+"?",x[1]]})});
var QIV=[["go","went"],["see","saw"],["eat","ate"],["drink","drank"],["write","wrote"],["take","took"],["give","gave"],["come","came"],["run","ran"],["swim","swam"],["sing","sang"],["speak","spoke"],["break","broke"],["buy","bought"],["think","thought"],["bring","brought"],["catch","caught"],["teach","taught"],["know","knew"],["grow","grew"],["fly","flew"],["drive","drove"],["ride","rode"],["wear","wore"],["sleep","slept"],["feel","felt"],["leave","left"],["find","found"],["make","made"],["say","said"]];
quiz({id:"irregularverbs",title:"Irregular Verbs Quiz",icon:"✍️",grad:["#0ea5e9","#4338ca"],label:"Past tense of...",desc:"Practice 30 common English irregular verbs in the past tense. Great for school and exams.",how:"Read the verb and tap its past tense form.",items:QIV.map(function(x){return[x[0]+"?",x[1]]})});
var QEG=[["Dakahlia","Mansoura"],["Gharbia","Tanta"],["Sharqia","Zagazig"],["Monufia","Shibin El Kom"],["Qalyubia","Banha"],["Kafr El Sheikh","Kafr El Sheikh"],["Beheira","Damanhur"],["Fayoum","Fayoum"],["Beni Suef","Beni Suef"],["Minya","Minya"],["Asyut","Asyut"],["Sohag","Sohag"],["Qena","Qena"],["Red Sea","Hurghada"],["Matrouh","Marsa Matruh"],["North Sinai","Arish"],["South Sinai","El Tor"],["New Valley","Kharga"],["Damietta","Damietta"],["Port Said","Port Said"],["Ismailia","Ismailia"],["Suez","Suez"],["Aswan","Aswan"],["Luxor","Luxor"],["Giza","Giza"],["Alexandria","Alexandria"]];
quiz({id:"egyptcities",title:"Egypt Governorates Quiz",icon:"🔺",grad:["#d97706","#78350f"],label:"Capital of the governorate",desc:"Match Egyptian governorates to their capital cities. Learn Mansoura, Tanta, Zagazig and more.",how:"Read the governorate and tap its capital city.",items:QEG.map(function(x){return[x[0]+"?",x[1]]})});
var QPL=[["Which planet is closest to the Sun?","Mercury"],["Which planet is called the Red Planet?","Mars"],["Which is the biggest planet?","Jupiter"],["Which planet has famous rings?","Saturn"],["Which planet is third from the Sun?","Earth"],["Which planet is the hottest?","Venus"],["Which planet is farthest from the Sun?","Neptune"],["Which planet spins on its side?","Uranus"],["Which planet is second from the Sun?","Venus"],["Which planet is fourth from the Sun?","Mars"],["Which planet is fifth from the Sun?","Jupiter"],["Which planet is sixth from the Sun?","Saturn"],["Which planet is seventh from the Sun?","Uranus"],["Which planet is eighth from the Sun?","Neptune"],["Which is the smallest planet?","Mercury"]];
quiz({id:"planets",title:"Solar System Quiz",icon:"🪐",grad:["#312e81","#0f172a"],label:"Space quiz",desc:"Eight planets, one Sun. Answer quick questions about the order and facts of the solar system.",how:"Read the question and tap the right planet.",gen:function(){var p=QPL[ri(0,QPL.length-1)],o=["Mercury","Venus","Earth","Mars","Jupiter","Saturn","Uranus","Neptune"];var r=[p[1]];shuf(o).forEach(function(x){if(r.length<4&&r.indexOf(x)<0)r.push(x)});return{q:p[0],a:p[1],o:r}}});
var QPLU=[["child","children"],["man","men"],["woman","women"],["foot","feet"],["tooth","teeth"],["mouse","mice"],["goose","geese"],["person","people"],["leaf","leaves"],["knife","knives"],["wolf","wolves"],["life","lives"],["sheep","sheep"],["fish","fish"],["city","cities"],["baby","babies"],["box","boxes"],["bus","buses"],["potato","potatoes"],["tomato","tomatoes"],["ox","oxen"],["half","halves"],["shelf","shelves"],["party","parties"]];
quiz({id:"plurals",title:"Plural Nouns Quiz",icon:"📚",grad:["#a855f7","#6b21a8"],label:"Plural of...",desc:"Mice, feet, knives: practice irregular and tricky plural nouns in English.",how:"Read the noun and tap its plural form.",items:QPLU.map(function(x){return[x[0]+"?",x[1]]})});
var QSY=[["big","large"],["small","tiny"],["happy","glad"],["sad","unhappy"],["fast","quick"],["smart","clever"],["begin","start"],["end","finish"],["look","see"],["buy","purchase"],["pretty","beautiful"],["angry","mad"],["scared","afraid"],["tired","sleepy"],["rich","wealthy"],["funny","amusing"],["quiet","silent"],["choose","pick"],["close","shut"],["help","assist"],["hard","difficult"],["easy","simple"],["shout","yell"],["fix","repair"]];
quiz({id:"synonyms",title:"Synonyms Quiz",icon:"🔤",grad:["#06b6d4","#155e75"],label:"Same meaning as...",desc:"Find the word with the same meaning. Build your English vocabulary in 60 second rounds.",how:"Read the word and tap the synonym.",items:QSY.map(function(x){return[x[0]+"?",x[1]]})});
/* ---------- Puzzle engines: lights out, sliding, sudoku ---------- */
function lights(S){var n=S.n;reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon,grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");var info=el("div","pzi","");var g=el("div","pzg");g.style.gridTemplateColumns="repeat("+n+",1fr)";w.appendChild(info);w.appendChild(g);st.appendChild(w);
var a,moves,solved=0,done;
function press(i,real){var r=Math.floor(i/n),c=i%n;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var y=r+d[0],x=c+d[1];if(y>=0&&y<n&&x>=0&&x<n)a[y*n+x]^=1});}
function draw(){[].forEach.call(g.children,function(b,i){b.className="pzc"+(a[i]?" on":"")});info.textContent="Moves: "+moves+"  ·  Solved: "+solved}
function make(){a=[];for(var i=0;i<n*n;i++)a.push(0);var k=ri(n+2,n*2+4);for(var j=0;j<k;j++)press(ri(0,n*n-1));if(a.every(function(v){return!v}))press(0);moves=0;done=false;draw()}
for(var i=0;i<n*n;i++)(function(i){var b=el("button","pzc");b.type="button";b.setAttribute("aria-label","cell "+(i+1));b.onclick=function(){if(done)return;press(i);moves++;sfx("click");draw();if(a.every(function(v){return!v})){done=true;solved++;api.score(solved);api.best(solved);sfx("win");api.msg("Solved in "+moves+" moves!");setTimeout(make,900)}};g.appendChild(b)})(i);
api.score(0);api.msg("Turn all the lights off");make();return function(){done=true}}})}
function slider(S){var n=S.n;reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon,grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");var info=el("div","pzi","");var g=el("div","pzg");g.style.gridTemplateColumns="repeat("+n+",1fr)";w.appendChild(info);w.appendChild(g);st.appendChild(w);
var a,e,moves,solved=0,done;
function can(i){var r=Math.floor(i/n),c=i%n,er=Math.floor(e/n),ec=e%n;return Math.abs(r-er)+Math.abs(c-ec)===1}
function sw(i){a[e]=a[i];a[i]=0;e=i}
function draw(){[].forEach.call(g.children,function(b,i){b.textContent=a[i]||"";b.className="pzt"+(a[i]?"":" gap")});info.textContent="Moves: "+moves+"  ·  Solved: "+solved}
function make(){a=[];for(var i=1;i<n*n;i++)a.push(i);a.push(0);e=n*n-1;var prev=-1;for(var j=0;j<n*n*14;j++){var c=[];for(var k=0;k<n*n;k++)if(can(k)&&k!==prev)c.push(k);var m=c[ri(0,c.length-1)];prev=e;sw(m)}
if(a.every(function(v,i){return v===(i<n*n-1?i+1:0)}))sw(e===n*n-1?n*n-2:e+1);moves=0;done=false;draw()}
for(var i=0;i<n*n;i++)(function(i){var b=el("button","pzt");b.type="button";b.onclick=function(){if(done||!can(i))return;sw(i);moves++;sfx("click");draw();if(a.every(function(v,i){return v===(i<n*n-1?i+1:0)})){done=true;solved++;api.score(solved);api.best(solved);sfx("win");api.msg("Solved in "+moves+" moves!");setTimeout(make,1000)}};g.appendChild(b)})(i);
api.score(0);api.msg("Put the numbers in order");make();return function(){done=true}}})}
function sudoku(S){var n=S.n,bs=n===4?2:3;reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon,grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw sdw");var info=el("div","pzi","");var g=el("div","pzg sdg");g.style.gridTemplateColumns="repeat("+n+",1fr)";var pad=el("div","sdp");pad.style.gridTemplateColumns="repeat("+(n===4?5:5)+",1fr)";w.appendChild(info);w.appendChild(g);w.appendChild(pad);st.appendChild(w);
var sol,cur,fixed,sel=-1,solved=0,done;
function gen(){var base=[];for(var r=0;r<n;r++)for(var c=0;c<n;c++)base.push((bs*(r%bs)+Math.floor(r/bs)+c)%n);var dg=shuf(Array.apply(null,Array(n)).map(function(_,i){return i+1}));
function perm(){var out=[];shuf(Array.apply(null,Array(bs)).map(function(_,i){return i})).forEach(function(b){shuf(Array.apply(null,Array(bs)).map(function(_,i){return i})).forEach(function(k){out.push(b*bs+k)})});return out}
var pr=perm(),pc=perm();sol=[];for(var r=0;r<n;r++)for(var c=0;c<n;c++)sol.push(dg[base[pr[r]*n+pc[c]]])}
function bad(i){var v=cur[i];if(!v)return false;var r=Math.floor(i/n),c=i%n;for(var j=0;j<n*n;j++){if(j===i||cur[j]!==v)continue;var r2=Math.floor(j/n),c2=j%n;if(r2===r||c2===c||(Math.floor(r2/bs)===Math.floor(r/bs)&&Math.floor(c2/bs)===Math.floor(c/bs)))return true}return false}
function draw(){[].forEach.call(g.children,function(b,i){var r=Math.floor(i/n),c=i%n;b.textContent=cur[i]||"";b.className="sdc"+(fixed[i]?" fx":"")+(i===sel?" sl":"")+(bad(i)?" er":"")+((c+1)%bs===0&&c<n-1?" br":"")+((r+1)%bs===0&&r<n-1?" bb":"")});info.textContent="Solved: "+solved}
function make(){gen();cur=sol.slice();fixed=[];var rm=shuf(Array.apply(null,Array(n*n)).map(function(_,i){return i})).slice(0,S.hide);rm.forEach(function(i){cur[i]=0});fixed=cur.map(function(v){return v>0});sel=-1;done=false;draw()}
function put(v){if(done||sel<0||fixed[sel])return;cur[sel]=v;sfx("click");draw();if(cur.every(function(x,i){return x&&!bad(i)})){done=true;solved++;api.score(solved);api.best(solved);sfx("win");api.msg("Solved! Next puzzle...");setTimeout(function(){api.msg("Tap a cell, then a number");make()},1200)}}
for(var i=0;i<n*n;i++)(function(i){var b=el("button","sdc");b.type="button";b.onclick=function(){sel=i;draw()};g.appendChild(b)})(i);
for(var v=1;v<=n;v++)(function(v){var b=el("button","sdn",String(v));b.type="button";b.onclick=function(){put(v)};pad.appendChild(b)})(v);
var cl=el("button","sdn","⌫");cl.type="button";cl.setAttribute("aria-label","clear");cl.onclick=function(){put(0)};pad.appendChild(cl);
api.score(0);api.msg("Tap a cell, then a number");make();return function(){done=true}}})}
lights({id:"lights3",title:"Lights Out 3x3",icon:"💡",grad:["#fbbf24","#92400e"],n:3,desc:"Turn off all nine lights. Each tap flips a light and its neighbours. Small board, quick logic puzzle.",how:"Tap a square to flip it and the squares next to it (not diagonals). Turn every light off to solve the board."});
lights({id:"lights4",title:"Lights Out 4x4",icon:"💡",grad:["#38bdf8","#1e3a8a"],n:4,desc:"A 4x4 Lights Out board with sixteen lights. Plan your taps, because each one flips the neighbours too.",how:"Tap a square to flip it and its four neighbours. Turn all the lights off."});
lights({id:"lights5",title:"Lights Out 5x5",icon:"💡",grad:["#a78bfa","#4c1d95"],n:5,desc:"The classic 5x5 Lights Out puzzle. Twenty-five lights and a lot of thinking.",how:"Tap a square to flip it and its neighbours. Clear the whole board to win."});
lights({id:"lights6",title:"Lights Out 6x6",icon:"💡",grad:["#34d399","#065f46"],n:6,desc:"A big 6x6 Lights Out board for patient puzzle fans. Thirty-six lights to switch off.",how:"Tap a square to flip it and its neighbours. Clear the whole board to win."});
slider({id:"slide3",title:"Sliding Puzzle 3x3",icon:"🔢",grad:["#f472b6","#9d174d"],n:3,desc:"The 8-puzzle: slide eight numbered tiles into order on a 3x3 board. Always solvable.",how:"Tap a tile next to the empty space to slide it. Put the numbers in order from 1 to 8."});
slider({id:"slide4",title:"Sliding Puzzle 4x4",icon:"🔢",grad:["#60a5fa","#1e40af"],n:4,desc:"The classic 15-puzzle on a 4x4 board. Slide tiles into order, every shuffle can be solved.",how:"Tap a tile next to the empty space to slide it. Put the numbers in order from 1 to 15."});
slider({id:"slide5",title:"Sliding Puzzle 5x5",icon:"🔢",grad:["#fb923c","#9a3412"],n:5,desc:"A huge 24-tile sliding puzzle for experts. Take your time and solve it row by row.",how:"Tap a tile next to the empty space to slide it. Put the numbers in order from 1 to 24."});
sudoku({id:"sudoku4",title:"Mini Sudoku 4x4",icon:"🧩",grad:["#2dd4bf","#115e59"],n:4,hide:8,desc:"Sudoku for beginners and kids on a 4x4 grid with the numbers 1 to 4. Learn the rules fast.",how:"Fill every row, column and 2x2 box with the numbers 1 to 4 once each. Tap a cell, then tap a number."});
sudoku({id:"sudokueasy",title:"Sudoku Easy",icon:"🧩",grad:["#4ade80","#166534"],n:9,hide:36,desc:"Easy Sudoku on a 9x9 grid with lots of clues. A relaxed start for new players.",how:"Fill every row, column and 3x3 box with the numbers 1 to 9 once each. Tap a cell, then a number. Clashes turn red."});
sudoku({id:"sudokumed",title:"Sudoku Medium",icon:"🧩",grad:["#facc15","#854d0e"],n:9,hide:46,desc:"Medium Sudoku with a fresh 9x9 puzzle every time. A balanced challenge.",how:"Fill every row, column and 3x3 box with the numbers 1 to 9 once each. Tap a cell, then a number. Clashes turn red."});
sudoku({id:"sudokuhard",title:"Sudoku Hard",icon:"🧩",grad:["#f87171","#7f1d1d"],n:9,hide:54,desc:"Hard Sudoku with few clues. Only for players who like a long think.",how:"Fill every row, column and 3x3 box with the numbers 1 to 9 once each. Tap a cell, then a number. Clashes turn red."});
/* ---------- Word search + minesweeper engines ---------- */
function wsearch(S){var N=S.n||10;reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon,grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");var info=el("div","pzi","");var g=el("div","pzg wsg");g.style.gridTemplateColumns="repeat("+N+",1fr)";var wl=el("div","wsl");w.appendChild(info);w.appendChild(g);w.appendChild(wl);st.appendChild(w);
var grid,found,words,start,solved=0,cells=[];var D=[[0,1],[1,0],[1,1],[0,-1],[-1,0],[1,-1],[-1,-1],[-1,1]];
function make(){var tries=0;while(true){tries++;grid=[];for(var i=0;i<N*N;i++)grid.push("");words=shuf(S.words).slice(0,S.count||7);var ok=true,pl=[];
words.sort(function(a,b){return b.length-a.length});
for(var k=0;k<words.length&&ok;k++){var wd=words[k],placed=false;for(var t=0;t<200&&!placed;t++){var d=D[ri(0,S.hard?7:2)],r=ri(0,N-1),c=ri(0,N-1),er=r+d[0]*(wd.length-1),ec=c+d[1]*(wd.length-1);if(er<0||er>=N||ec<0||ec>=N)continue;var fit=true;for(var j=0;j<wd.length;j++){var ch=grid[(r+d[0]*j)*N+c+d[1]*j];if(ch&&ch!==wd[j]){fit=false;break}}if(!fit)continue;for(var j=0;j<wd.length;j++)grid[(r+d[0]*j)*N+c+d[1]*j]=wd[j];placed=true}if(!placed)ok=false}
if(ok||tries>20)break}
for(var i=0;i<N*N;i++)if(!grid[i])grid[i]="ABCDEFGHIJKLMNOPQRSTUVWXYZ".charAt(ri(0,25));found={};start=-1;
cells.forEach(function(b,i){b.textContent=grid[i];b.className="wsc"});wl.innerHTML="";words.forEach(function(x){wl.appendChild(el("span","wsw",x))});info.textContent="Found 0 of "+words.length+"  ·  Solved: "+solved}
function line(a,b){var r1=Math.floor(a/N),c1=a%N,r2=Math.floor(b/N),c2=b%N,dr=r2-r1,dc=c2-c1;if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc)))return null;var L=Math.max(Math.abs(dr),Math.abs(dc)),sr=Math.sign(dr),sc=Math.sign(dc),o=[];for(var i=0;i<=L;i++)o.push((r1+sr*i)*N+c1+sc*i);return o}
function tap(i){if(start<0){start=i;cells[i].className="wsc sel";return}var s=start;start=-1;cells.forEach(function(b,k){b.className=b.className.replace(" sel","")});var ln=line(s,i);if(!ln)return;var str=ln.map(function(k){return grid[k]}).join(""),rev=str.split("").reverse().join(""),hit=null;words.forEach(function(x,k){if(!found[x]&&(x===str||x===rev))hit=x});
if(hit){found[hit]=1;ln.forEach(function(k){cells[k].className="wsc ok"});sfx("coin");[].forEach.call(wl.children,function(e){if(e.textContent===hit)e.className="wsw done"});var n=Object.keys(found).length;info.textContent="Found "+n+" of "+words.length+"  ·  Solved: "+solved;if(n===words.length){solved++;api.score(solved);api.best(solved);sfx("win");api.msg("All words found!");setTimeout(function(){api.msg("Tap the first and last letter of a word");make()},1500)}}else sfx("hurt")}
for(var i=0;i<N*N;i++)(function(i){var b=el("button","wsc");b.type="button";b.onclick=function(){tap(i)};g.appendChild(b);cells.push(b)})(i);
api.score(0);api.msg("Tap the first and last letter of a word");make();return function(){}}})}
function mines(S){var R=S.r,C=S.c,M=S.m;reg({id:S.id,title:S.title,cat:"Puzzle",icon:"💣",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");var info=el("div","pzi","");var g=el("div","pzg mng");g.style.gridTemplateColumns="repeat("+C+",1fr)";var bar=el("div","mnb");var tg=el("button","sdn","Dig mode");tg.type="button";bar.appendChild(tg);w.appendChild(info);w.appendChild(g);w.appendChild(bar);st.appendChild(w);
var mine,open,flag,gen,over,flagMode=false,wins=0,cells=[];
function nb(i){var r=Math.floor(i/C),c=i%C,o=[];for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++){if(!a&&!b)continue;var y=r+a,x=c+b;if(y>=0&&y<R&&x>=0&&x<C)o.push(y*C+x)}return o}
function cnt(i){return nb(i).filter(function(k){return mine[k]}).length}
function reset(){mine=[];open=[];flag=[];for(var i=0;i<R*C;i++){mine.push(0);open.push(0);flag.push(0)}gen=false;over=false;draw()}
function place(safe){var p=shuf(Array.apply(null,Array(R*C)).map(function(_,i){return i})).filter(function(i){return i!==safe&&nb(safe).indexOf(i)<0}).slice(0,M);p.forEach(function(i){mine[i]=1});gen=true}
function draw(){var f=0;cells.forEach(function(b,i){var t="",c="mnc";if(open[i]){c+=" op";if(mine[i]){t="✱";c+=" bm"}else{var n=cnt(i);if(n){t=String(n);c+=" n"+n}}}else if(flag[i]){t="⚑";c+=" fl"}if(flag[i])f++;b.textContent=t;b.className=c});info.textContent="Mines left: "+(M-f)+"  ·  Wins: "+wins}
function flood(i){var q=[i];while(q.length){var k=q.pop();if(open[k]||flag[k])continue;open[k]=1;if(!cnt(k))nb(k).forEach(function(x){if(!open[x])q.push(x)})}}
function click(i){if(over)return;if(flagMode){if(!open[i]){flag[i]=flag[i]?0:1;draw()}return}if(flag[i]||open[i])return;if(!gen)place(i);if(mine[i]){over=true;for(var k=0;k<R*C;k++)if(mine[k])open[k]=1;sfx("hurt");api.msg("Boom! Tap Restart or any cell to try again");draw();setTimeout(function(){over=false;over=true;cells.forEach(function(b){b.onclick=null});bind();reset();api.msg("Tap a square to dig")},1400);return}
flood(i);sfx("click");draw();var left=0;for(var k=0;k<R*C;k++)if(!open[k]&&!mine[k])left++;if(!left){over=true;wins++;api.score(wins);api.best(wins);sfx("win");api.msg("Cleared! Next board...");draw();setTimeout(function(){reset();api.msg("Tap a square to dig")},1500)}}
function bind(){cells.forEach(function(b,i){b.onclick=function(){click(i)}})}
for(var i=0;i<R*C;i++){var b=el("button","mnc");b.type="button";g.appendChild(b);cells.push(b)}bind();
tg.onclick=function(){flagMode=!flagMode;tg.textContent=flagMode?"Flag mode":"Dig mode";tg.className="sdn"+(flagMode?" on":"")};
api.score(0);api.msg("Tap a square to dig");reset();return function(){over=true}}})}
var WS={animals:["LION","TIGER","ZEBRA","HORSE","SHEEP","EAGLE","SNAKE","WHALE","MOUSE","CAMEL","PANDA","MONKEY","RABBIT","TURTLE","DOLPHIN"],fruit:["APPLE","MANGO","LEMON","GRAPE","PEACH","BANANA","ORANGE","CHERRY","MELON","GUAVA","OLIVE","PLUM","DATE","FIG","PEAR"],space:["MOON","STAR","EARTH","MARS","VENUS","COMET","ORBIT","ROCKET","SATURN","GALAXY","SOLAR","PLANET","ALIEN","COSMOS"],sports:["SOCCER","TENNIS","GOLF","RUGBY","HOCKEY","BOXING","SKIING","CYCLING","ROWING","KARATE","SWIMMING","JUDO","POLO","SQUASH"],colors:["RED","BLUE","GREEN","YELLOW","PURPLE","ORANGE","BROWN","BLACK","WHITE","PINK","GREY","GOLD","SILVER","CYAN"],food:["PIZZA","BREAD","RICE","PASTA","CHEESE","SALAD","SOUP","BURGER","FALAFEL","KOSHARI","HUMMUS","CAKE","HONEY","EGGS","BEANS"],countries:["EGYPT","JAPAN","BRAZIL","CHINA","INDIA","FRANCE","SPAIN","KENYA","CANADA","MEXICO","ITALY","GREECE","TURKEY","PERU","CUBA"],school:["BOOK","PENCIL","DESK","TEACHER","LESSON","EXAM","CLASS","RULER","PAPER","HOMEWORK","BOARD","BAG","MATHS","SCIENCE"]};
wsearch({id:"wsanimals",title:"Word Search: Animals",icon:"🔎",grad:["#f59e0b","#7c2d12"],words:WS.animals,desc:"Find hidden animal names in a 10x10 letter grid. Words run across, down and diagonally.",how:"Tap the first letter of a word, then tap its last letter. Words can run left to right, top to bottom or diagonally."});
wsearch({id:"wsfruit",title:"Word Search: Fruit",icon:"🔎",grad:["#22c55e","#14532d"],words:WS.fruit,desc:"Find hidden fruit in a 10x10 letter grid. A tasty word puzzle for all ages.",how:"Tap the first letter of a word, then tap its last letter. Words can run left to right, top to bottom or diagonally."});
wsearch({id:"wsspace",title:"Word Search: Space",icon:"🔎",grad:["#4f46e5","#0f172a"],words:WS.space,desc:"Find planets, stars and rockets hidden in a space-themed word search.",how:"Tap the first letter of a word, then tap its last letter. Words can run across, down and diagonally."});
wsearch({id:"wssports",title:"Word Search: Sports",icon:"🔎",grad:["#ef4444","#7f1d1d"],words:WS.sports,desc:"Find football, tennis, rugby and more hidden in a sports word search.",how:"Tap the first letter of a word, then tap its last letter. Words can run across, down and diagonally."});
wsearch({id:"wscolors",title:"Word Search: Colours",icon:"🔎",grad:["#ec4899","#581c87"],words:WS.colors,desc:"Find colour names hidden in the grid. Good English practice for beginners.",how:"Tap the first letter of a word, then tap its last letter. Words can run across, down and diagonally."});
wsearch({id:"wsfood",title:"Word Search: Food",icon:"🔎",grad:["#fb923c","#9a3412"],words:WS.food,hard:1,desc:"Find pizza, koshari, hummus and other foods. Words can also run backwards and diagonally.",how:"Tap the first letter of a word, then tap its last letter. Words can run in any direction, including backwards."});
wsearch({id:"wscountries",title:"Word Search: Countries",icon:"🔎",grad:["#0ea5e9","#134e4a"],words:WS.countries,hard:1,desc:"Find country names hidden in the grid, in any direction including backwards.",how:"Tap the first letter of a country, then tap its last letter. Words can run in any direction."});
wsearch({id:"wsschool",title:"Word Search: School",icon:"🔎",grad:["#14b8a6","#134e4a"],words:WS.school,desc:"Find school words like pencil, ruler and homework in the letter grid.",how:"Tap the first letter of a word, then tap its last letter. Words can run across, down and diagonally."});
mines({id:"mine6",title:"Minesweeper Mini 6x6",grad:["#64748b","#1e293b"],r:6,c:6,m:5,desc:"A small 6x6 Minesweeper board with five mines. Quick rounds for beginners.",how:"Tap a square to dig. Numbers show how many mines touch it. Switch to Flag mode to mark mines. Clear every safe square to win. Your first tap is always safe."});
mines({id:"mine8",title:"Minesweeper 8x8",grad:["#22c55e","#14532d"],r:8,c:8,m:10,desc:"Classic beginner Minesweeper on an 8x8 board with ten mines.",how:"Tap a square to dig. Numbers show how many mines touch it. Use Flag mode to mark mines. Clear every safe square to win. Your first tap is always safe."});
mines({id:"mine10",title:"Minesweeper 10x10",grad:["#f59e0b","#78350f"],r:10,c:10,m:18,desc:"Minesweeper on a 10x10 board with eighteen mines. A solid middle level.",how:"Tap a square to dig. Numbers show how many mines touch it. Use Flag mode to mark mines. Clear every safe square to win."});
mines({id:"mine12",title:"Minesweeper Expert 12x12",grad:["#ef4444","#450a0a"],r:12,c:12,m:30,desc:"Expert Minesweeper on a 12x12 board with thirty mines. Think before you dig.",how:"Tap a square to dig. Numbers show how many mines touch it. Use Flag mode to mark mines. Clear every safe square to win."});
/* ---------- Quiz packs 3 ---------- */
function pk(id,title,icon,g,label,desc,how,arr,fmt){quiz({id:id,title:title,icon:icon,grad:g,label:label,desc:desc,how:how,items:arr.map(function(x){return[fmt?fmt(x[0]):x[0]+"?",x[1]]})})}
pk("usstates","US State Capitals Quiz","🏛️",["#3b82f6","#7f1d1d"],"Capital of the state","Match 25 US states to their capital cities. Not always the biggest city!","Read the state and tap its capital city.",[["Alabama","Montgomery"],["Alaska","Juneau"],["Arizona","Phoenix"],["Arkansas","Little Rock"],["California","Sacramento"],["Colorado","Denver"],["Florida","Tallahassee"],["Georgia","Atlanta"],["Hawaii","Honolulu"],["Illinois","Springfield"],["Massachusetts","Boston"],["Michigan","Lansing"],["Minnesota","Saint Paul"],["Nevada","Carson City"],["New York","Albany"],["Ohio","Columbus"],["Oregon","Salem"],["Pennsylvania","Harrisburg"],["Texas","Austin"],["Washington","Olympia"],["Wisconsin","Madison"],["Utah","Salt Lake City"],["Tennessee","Nashville"],["Kentucky","Frankfort"],["Louisiana","Baton Rouge"]]);
pk("currencies","World Currencies Quiz","💱",["#10b981","#14532d"],"Currency of...","Which currency does each country use? Yen, dirham, riyal, peso and more.","Read the country and tap its currency.",[["Egypt","Egyptian pound"],["Japan","Yen"],["United Kingdom","Pound sterling"],["United States","US dollar"],["France","Euro"],["India","Rupee"],["China","Yuan"],["Russia","Ruble"],["Turkey","Lira"],["Saudi Arabia","Riyal"],["United Arab Emirates","Dirham"],["Switzerland","Swiss franc"],["Brazil","Real"],["Mexico","Mexican peso"],["South Korea","Won"],["Kuwait","Kuwaiti dinar"],["Jordan","Jordanian dinar"],["Germany","Euro"]]);
pk("animalhomes","Animal Homes Quiz","🏠",["#84cc16","#365314"],"Where does it live?","Where does a bee, fox or horse live? Learn the names of animal homes.","Read the animal and tap the name of its home.",[["Bee","Hive"],["Fox","Den"],["Horse","Stable"],["Pig","Sty"],["Cow","Barn"],["Dog","Kennel"],["Bird","Nest"],["Spider","Web"],["Rabbit","Burrow"],["Eagle","Eyrie"],["Lion","Den"],["Ant","Colony"],["Beaver","Lodge"],["Chicken","Coop"],["Bear","Cave"]],function(a){return"Home of a "+a.toLowerCase()+"?"});
pk("collective","Animal Groups Quiz","🦁",["#f59e0b","#78350f"],"What is the group called?","A pride of lions, a school of fish: learn the names for animal groups.","Read the animal and tap the word for a group of them.",[["Lions","Pride"],["Fish","School"],["Wolves","Pack"],["Cattle","Herd"],["Bees","Swarm"],["Ants","Colony"],["Dolphins","Pod"],["Geese","Gaggle"],["Crows","Murder"],["Sheep","Flock"],["Owls","Parliament"],["Whales","Pod"],["Birds","Flock"],["Monkeys","Troop"]],function(a){return"A group of "+a.toLowerCase()+"?"});
pk("languages","Languages of the World Quiz","🗣️",["#6366f1","#1e1b4b"],"Main language of...","Which language do they speak in Brazil, Iran or Kenya? A fun geography and languages quiz.","Read the country and tap its main language.",[["Brazil","Portuguese"],["Egypt","Arabic"],["Japan","Japanese"],["Germany","German"],["Spain","Spanish"],["Russia","Russian"],["Iran","Persian"],["Turkey","Turkish"],["China","Mandarin"],["Greece","Greek"],["Netherlands","Dutch"],["Italy","Italian"],["France","French"],["Poland","Polish"],["Sweden","Swedish"],["Korea","Korean"]]);
pk("landmarks","Famous Landmarks Quiz","🗽",["#ef4444","#1e3a8a"],"Which country?","Eiffel Tower, Petra, Machu Picchu: which country is each famous landmark in?","Read the landmark and tap the country it is in.",[["Eiffel Tower","France"],["Pyramids of Giza","Egypt"],["Colosseum","Italy"],["Big Ben","United Kingdom"],["Taj Mahal","India"],["Statue of Liberty","United States"],["Great Wall","China"],["Machu Picchu","Peru"],["Sydney Opera House","Australia"],["Christ the Redeemer","Brazil"],["Petra","Jordan"],["Burj Khalifa","United Arab Emirates"],["Acropolis","Greece"],["Mount Fuji","Japan"],["Hagia Sophia","Turkey"],["Leaning Tower of Pisa","Italy"]]);
pk("colormix","Colour Mixing Quiz","🎨",["#ec4899","#1d4ed8"],"Mix the colours","What colour do you get when you mix red and blue? A quick art quiz for kids.","Read the mix and tap the colour you get.",[["Red + Blue","Purple"],["Red + Yellow","Orange"],["Blue + Yellow","Green"],["Red + White","Pink"],["Black + White","Grey"],["Blue + White","Light blue"],["Yellow + White","Cream"],["Green + Red","Brown"]],function(a){return a});
pk("shapes","Polygon Sides Quiz","🔷",["#0ea5e9","#312e81"],"How many sides?","Triangle, hexagon, octagon: how many sides does each shape have?","Read the shape and tap its number of sides.",[["Triangle","3"],["Square","4"],["Pentagon","5"],["Hexagon","6"],["Heptagon","7"],["Octagon","8"],["Nonagon","9"],["Decagon","10"],["Rectangle","4"],["Rhombus","4"]],function(a){return a+"?"});
pk("fractions","Fractions to Decimals Quiz","½",["#14b8a6","#134e4a"],"Fraction as a decimal","Turn fractions like 1/4 and 3/5 into decimals, and back. Quick maths practice.","Read the fraction and tap the decimal.",[["1/2","0.5"],["1/4","0.25"],["3/4","0.75"],["1/5","0.2"],["2/5","0.4"],["3/5","0.6"],["4/5","0.8"],["1/10","0.1"],["3/10","0.3"],["1/8","0.125"],["1/20","0.05"]],function(a){return a+" = ?"});
quiz({id:"primes",title:"Prime or Not Quiz",icon:"🔢",grad:["#8b5cf6","#4c1d95"],label:"Is it a prime number?",desc:"Is 29 prime? Is 51? Decide fast in 60 seconds and sharpen your number sense.",how:"Read the number and tap Prime or Not prime. Numbers go up to 60.",gen:function(){var n=ri(2,60),p=n>1;for(var i=2;i*i<=n;i++)if(n%i===0){p=false;break}return{q:n+"?",a:p?"Prime":"Not prime",o:["Prime","Not prime"]}}});
quiz({id:"sequence",title:"Number Sequence Quiz",icon:"🔁",grad:["#f97316","#7c2d12"],label:"What comes next?",desc:"Spot the pattern and find the next number in the sequence. Counting by 2s, 3s, 5s and more.",how:"Read the sequence and tap the number that comes next.",gen:function(sc){var d=[2,3,4,5,6,7,10,25][ri(0,sc>80?7:5)],s=ri(1,20),a=[s,s+d,s+2*d,s+3*d],r=s+4*d;return gq(a.join(", ")+", ?",r,numOpts(r,d*2,1))}});
quiz({id:"evenodd",title:"Even or Odd Quiz",icon:"🎲",grad:["#22d3ee","#155e75"],label:"Even or odd?",desc:"Even or odd? Tap fast and build a streak. Simple and great for young learners.",how:"Read the number and tap Even or Odd.",gen:function(sc){var n=ri(1,sc>80?999:99);return{q:String(n),a:n%2?"Odd":"Even",o:["Even","Odd"]}}});
quiz({id:"months",title:"Months of the Year Quiz",icon:"📅",grad:["#a3e635","#365314"],label:"Which month?",desc:"Which month comes after June? Which comes before March? Learn the order of the months.",how:"Read the question and tap the right month.",gen:function(){var M=["January","February","March","April","May","June","July","August","September","October","November","December"],i=ri(0,11),nx=Math.random()<.5,r=M[(i+(nx?1:11))%12];var o=[r];shuf(M).forEach(function(m){if(o.length<4&&o.indexOf(m)<0&&m!==M[i])o.push(m)});return{q:(nx?"After ":"Before ")+M[i]+"?",a:r,o:o}}});
/* ---------- Pair memory + tap order engines ---------- */
function pairmem(S){var P=S.count||8;reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon,grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");var info=el("div","pzi","");var g=el("div","pzg pmg");var cols=P===8?4:3;g.style.gridTemplateColumns="repeat("+cols+",1fr)";w.appendChild(info);w.appendChild(g);st.appendChild(w);
var cards,open,matched,moves,lock,solved=0,btns=[];
function draw(){btns.forEach(function(b,i){var c=cards[i],up=matched[i]||open.indexOf(i)>-1;b.textContent=up?c.t:"?";b.className="pmc"+(up?" up":"")+(matched[i]?" mt":"")});info.textContent="Moves: "+moves+"  ·  Solved: "+solved}
function make(){var pr=shuf(S.pairs).slice(0,P);cards=[];pr.forEach(function(p,k){cards.push({k:k,t:p[0]});cards.push({k:k,t:p[1]})});cards=shuf(cards);open=[];matched=[];cards.forEach(function(){matched.push(0)});moves=0;lock=false;draw()}
function tap(i){if(lock||matched[i]||open.indexOf(i)>-1)return;open.push(i);sfx("click");draw();if(open.length===2){moves++;var a=open[0],b=open[1];if(cards[a].k===cards[b].k){matched[a]=matched[b]=1;open=[];sfx("coin");draw();if(matched.every(function(x){return x})){solved++;api.score(solved);api.best(solved);sfx("win");api.msg("Solved in "+moves+" moves!");lock=true;setTimeout(function(){api.msg("Find the matching pairs");make()},1400)}}else{lock=true;setTimeout(function(){open=[];lock=false;draw()},850)}}}
for(var i=0;i<P*2;i++)(function(i){var b=el("button","pmc","?");b.type="button";b.onclick=function(){tap(i)};g.appendChild(b);btns.push(b)})(i);
api.score(0);api.msg("Find the matching pairs");make();return function(){lock=true}}})}
function taporder(S){var n=S.n;reg({id:S.id,title:S.title,cat:"Skill",icon:S.icon,grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");var info=el("div","pzi","");var g=el("div","pzg");g.style.gridTemplateColumns="repeat("+n+",1fr)";w.appendChild(info);w.appendChild(g);st.appendChild(w);
var nx,t0,tm,solved=0,btns=[],run=false;
function make(){var a=shuf(Array.apply(null,Array(n*n)).map(function(_,i){return i+1}));btns.forEach(function(b,i){b.textContent=a[i];b.className="pzt"});nx=1;run=false;clearInterval(tm);info.textContent="Tap 1 to start  ·  Solved: "+solved}
function tick(){info.textContent="Time: "+((Date.now()-t0)/1000).toFixed(1)+"s  ·  Next: "+nx}
for(var i=0;i<n*n;i++)(function(i){var b=el("button","pzt","");b.type="button";b.onclick=function(){var v=+b.textContent;if(v!==nx){b.classList.add("bad");setTimeout(function(){b.classList.remove("bad")},250);sfx("hurt");return}if(nx===1){t0=Date.now();run=true;tm=setInterval(tick,100)}b.classList.add("gone");sfx("click");nx++;if(nx>n*n){clearInterval(tm);var s=((Date.now()-t0)/1000).toFixed(1);solved++;api.score(solved);api.best(solved);sfx("win");api.msg("Done in "+s+" seconds!");info.textContent="Time: "+s+"s";setTimeout(function(){api.msg("Tap the numbers in order, as fast as you can");make()},1800)}else tick()};g.appendChild(b);btns.push(b)})(i);
api.score(0);api.msg("Tap the numbers in order, as fast as you can");make();return function(){clearInterval(tm)}}})}
var PM={es:[["dog","perro"],["cat","gato"],["house","casa"],["water","agua"],["bread","pan"],["milk","leche"],["book","libro"],["friend","amigo"],["sun","sol"],["moon","luna"],["red","rojo"],["blue","azul"],["apple","manzana"],["fish","pez"],["tree","árbol"],["day","día"]],fr:[["dog","chien"],["cat","chat"],["house","maison"],["water","eau"],["bread","pain"],["milk","lait"],["book","livre"],["friend","ami"],["sun","soleil"],["moon","lune"],["red","rouge"],["blue","bleu"],["apple","pomme"],["fish","poisson"],["tree","arbre"],["night","nuit"]],cap:[["France","Paris"],["Egypt","Cairo"],["Japan","Tokyo"],["Italy","Rome"],["Spain","Madrid"],["Germany","Berlin"],["Greece","Athens"],["Peru","Lima"],["Kenya","Nairobi"],["Cuba","Havana"],["Russia","Moscow"],["Canada","Ottawa"],["Turkey","Ankara"],["Norway","Oslo"],["Austria","Vienna"],["Portugal","Lisbon"]],el:[["Hydrogen","H"],["Helium","He"],["Carbon","C"],["Oxygen","O"],["Sodium","Na"],["Iron","Fe"],["Gold","Au"],["Silver","Ag"],["Copper","Cu"],["Zinc","Zn"],["Calcium","Ca"],["Neon","Ne"],["Nitrogen","N"],["Sulfur","S"],["Lead","Pb"],["Tin","Sn"]],opp:[["hot","cold"],["big","small"],["fast","slow"],["happy","sad"],["up","down"],["day","night"],["early","late"],["old","new"],["strong","weak"],["hard","soft"],["full","empty"],["open","closed"],["clean","dirty"],["rich","poor"],["wet","dry"],["loud","quiet"]],baby:[["Dog","Puppy"],["Cat","Kitten"],["Cow","Calf"],["Horse","Foal"],["Sheep","Lamb"],["Goat","Kid"],["Pig","Piglet"],["Duck","Duckling"],["Chicken","Chick"],["Deer","Fawn"],["Frog","Tadpole"],["Swan","Cygnet"],["Kangaroo","Joey"],["Goose","Gosling"],["Bear","Cub"],["Owl","Owlet"]],math:[["2 × 6","12"],["3 × 7","21"],["4 × 8","32"],["5 × 9","45"],["6 × 6","36"],["7 × 8","56"],["9 × 9","81"],["8 × 12","96"],["3 × 9","27"],["4 × 7","28"],["6 × 8","48"],["12 × 12","144"],["5 × 7","35"],["9 × 6","54"],["11 × 4","44"],["7 × 7","49"]],roman:[["IV","4"],["IX","9"],["XII","12"],["XV","15"],["XX","20"],["XXV","25"],["XL","40"],["L","50"],["LX","60"],["XC","90"],["C","100"],["VII","7"],["XIV","14"],["XXX","30"],["XIX","19"],["XLV","45"]]};
pairmem({id:"pmspanish",title:"Memory Match: Spanish",icon:"🃏",grad:["#ef4444","#b45309"],pairs:PM.es,desc:"Flip cards to match English words with their Spanish words. Learn while you play.",how:"Tap two cards. If an English word and its Spanish word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmfrench",title:"Memory Match: French",icon:"🃏",grad:["#6366f1","#be123c"],pairs:PM.fr,desc:"Match English words with their French words in a memory card game.",how:"Tap two cards. If an English word and its French word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmcapitals",title:"Memory Match: Capitals",icon:"🃏",grad:["#0ea5e9","#1e3a8a"],pairs:PM.cap,desc:"Match countries with their capital cities in a memory game. Geography practice with a twist.",how:"Tap two cards. If a country and its capital match, they stay open. Match all 8 pairs."});
pairmem({id:"pmelements",title:"Memory Match: Elements",icon:"🃏",grad:["#22c55e","#0f766e"],pairs:PM.el,desc:"Match chemical elements with their symbols in a memory card game.",how:"Tap two cards. If an element and its symbol match, they stay open. Match all 8 pairs."});
pairmem({id:"pmopposites",title:"Memory Match: Opposites",icon:"🃏",grad:["#8b5cf6","#4c1d95"],pairs:PM.opp,count:6,desc:"Match words with their opposites. A smaller 6-pair board that is quick to clear.",how:"Tap two cards. If two words are opposites, they stay open. Match all 6 pairs."});
pairmem({id:"pmbabies",title:"Memory Match: Animal Babies",icon:"🃏",grad:["#fb7185","#be123c"],pairs:PM.baby,count:6,desc:"Match animals with the names of their babies, like kangaroo and joey.",how:"Tap two cards. If an animal and its baby name match, they stay open. Match all 6 pairs."});
pairmem({id:"pmmaths",title:"Memory Match: Times Tables",icon:"🃏",grad:["#f59e0b","#b45309"],pairs:PM.math,desc:"Match multiplication questions with their answers. Memory and maths in one game.",how:"Tap two cards. If a multiplication and its answer match, they stay open. Match all 8 pairs."});
pairmem({id:"pmroman",title:"Memory Match: Roman Numerals",icon:"🃏",grad:["#a16207","#451a03"],pairs:PM.roman,count:6,desc:"Match Roman numerals with normal numbers on a 6-pair board.",how:"Tap two cards. If a Roman numeral and its number match, they stay open. Match all 6 pairs."});
taporder({id:"numrush3",title:"Number Rush 3x3",icon:"⏱️",grad:["#34d399","#065f46"],n:3,desc:"Tap the numbers 1 to 9 in order as fast as you can. A quick reaction game.",how:"Tap 1 to start the clock, then tap 2, 3, 4 and so on up to 9. A wrong tap does not stop the clock."});
taporder({id:"numrush4",title:"Number Rush 4x4",icon:"⏱️",grad:["#60a5fa","#1e40af"],n:4,desc:"Tap the numbers 1 to 16 in order. Your eyes have to scan the whole grid.",how:"Tap 1 to start the clock, then tap 2, 3, 4 and so on up to 16."});
taporder({id:"numrush5",title:"Number Rush 5x5",icon:"⏱️",grad:["#f472b6","#9d174d"],n:5,desc:"Tap the numbers 1 to 25 in order. A big board that tests focus and speed.",how:"Tap 1 to start the clock, then tap 2, 3, 4 and so on up to 25."});
PM.arw=[["dog","كلب"],["cat","قطة"],["house","بيت"],["water","ماء"],["sun","شمس"],["moon","قمر"],["book","كتاب"],["bread","خبز"],["milk","لبن"],["tree","شجرة"],["car","سيارة"],["door","باب"],["apple","تفاح"],["fish","سمك"],["bird","عصفور"],["school","مدرسة"]];
PM.cont=[["Egypt","Africa"],["Brazil","South America"],["Japan","Asia"],["France","Europe"],["Canada","North America"],["Australia","Oceania"],["Kenya","Africa"],["China","Asia"],["Mexico","North America"],["India","Asia"],["Norway","Europe"],["Argentina","South America"],["Morocco","Africa"],["Fiji","Oceania"],["Poland","Europe"],["Peru","South America"]];
PM.dig=[["١","1"],["٢","2"],["٣","3"],["٤","4"],["٥","5"],["٦","6"],["٧","7"],["٨","8"],["٩","9"],["١٠","10"],["١٥","15"],["٢٠","20"],["٢٥","25"],["٣٠","30"],["٥٠","50"],["١٠٠","100"]];
pairmem({id:"pmarwords",title:"Memory Match: Arabic Words",icon:"🃏",grad:["#14b8a6","#065f46"],pairs:PM.arw,desc:"Match English words with their Arabic words in a memory card game. Learn Arabic while you play.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmcontinents",title:"Memory Match: Continents",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.cont,desc:"Match countries with their continents on a memory board. Geography practice with a twist.",how:"Tap two cards. If a country and its continent match, they stay open. Match all 8 pairs."});
pairmem({id:"pmdigits",title:"Memory Match: Arabic Numerals",icon:"🃏",grad:["#f59e0b","#78350f"],pairs:PM.dig,count:6,desc:"Match Arabic-Indic digits like ٥ with normal numbers. A gentle way to learn them.",how:"Tap two cards. If an Arabic-Indic number and its value match, they stay open. Match all 6 pairs."});
PM.jobs=[["doctor","دكتور"],["teacher","مدرس"],["engineer","مهندس"],["farmer","فلاح"],["baker","خباز"],["driver","سواق"],["pilot","طيار"],["nurse","ممرض"],["chef","طباخ"],["police officer","ضابط شرطة"],["carpenter","نجار"],["electrician","كهربائي"],["barber","حلاق"],["tailor","ترزي"],["singer","مطرب"],["painter","رسام"]];
PM.body=[["head","راس"],["eye","عين"],["ear","ودن"],["nose","مناخير"],["mouth","بق"],["hand","إيد"],["foot","قدم"],["finger","صباع"],["knee","ركبة"],["shoulder","كتف"],["hair","شعر"],["teeth","سنان"],["back","ضهر"],["heart","قلب"],["arm","دراع"],["leg","رجل"]];
PM.food=[["bread","عيش"],["rice","رز"],["meat","لحمة"],["chicken","فراخ"],["fish","سمك"],["cheese","جبنة"],["egg","بيض"],["milk","لبن"],["sugar","سكر"],["salt","ملح"],["oil","زيت"],["tea","شاي"],["coffee","قهوة"],["juice","عصير"],["soup","شوربة"],["salad","سلطة"]];
pairmem({id:"pmjobs",title:"Memory Match: Jobs Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.jobs,desc:"Match English job names with their Arabic words in a memory card game.",how:"Tap two cards. If an English job and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmbody",title:"Memory Match: Body Arabic",icon:"🃏",grad:["#a78bfa","#2e1065"],pairs:PM.body,desc:"Match English body words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmfood",title:"Memory Match: Food Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.food,desc:"Match English food words with their Arabic words in a memory card game.",how:"Tap two cards. If an English food and its Arabic word match, they stay open. Match all 8 pairs."});
PM.clothes=[["shirt","تيشيرت"],["pants","بنطلون"],["shoes","جزمة"],["hat","طاقية"],["jacket","جاكيت"],["dress","فستان"],["socks","شرابات"],["glasses","نظارة"],["watch","ساعة"],["bag","شنطة"],["scarf","إيشارب"],["belt","حزام"],["gloves","جوانتي"],["skirt","جيبة"],["coat","بالطو"],["pajamas","بيجاما"]];
PM.house=[["door","باب"],["window","شباك"],["kitchen","مطبخ"],["bed","سرير"],["table","ترابيزة"],["chair","كرسي"],["fridge","تلاجة"],["lamp","لمبة"],["mirror","مراية"],["sofa","أريكة"],["bathroom","حمام"],["stairs","سلالم"],["roof","سطح"],["wall","حيطة"],["floor","أرضية"],["key","مفتاح"]];
PM.weather=[["sun","شمس"],["rain","مطر"],["cloud","سحابة"],["wind","رياح"],["snow","ثلج"],["storm","عاصفة"],["fog","ضباب"],["lightning","برق"],["thunder","رعد"],["rainbow","قوس قزح"],["heat","حر"],["cold","برد"],["humidity","رطوبة"],["drought","جفاف"],["flood","فيضان"],["breeze","نسيم"]];
pairmem({id:"pmclothes",title:"Memory Match: Clothes Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.clothes,desc:"Match English clothes words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmhouse",title:"Memory Match: House Arabic",icon:"🃏",grad:["#a78bfa","#2e1065"],pairs:PM.house,desc:"Match English house words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmweather",title:"Memory Match: Weather Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.weather,desc:"Match English weather words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.fruits=[["apple","تفاح"],["banana","موز"],["orange","برتقال"],["grapes","عنب"],["mango","مانجو"],["watermelon","بطيخ"],["strawberry","فراولة"],["lemon","ليمون"],["peach","خوخ"],["pear","كمثرى"],["pineapple","أناناس"],["cherry","كرز"],["fig","تين"],["dates","بلح"],["guava","جوافة"],["apricot","مشمش"]];
PM.transport=[["car","عربية"],["bus","أوتوبيس"],["train","قطار"],["plane","طيارة"],["boat","مركب"],["bicycle","بسكليتة"],["motorcycle","موتوسيكل"],["taxi","تاكسي"],["truck","نقل"],["metro","مترو"],["ship","سفينة"],["helicopter","هيليكوبتر"],["scooter","سكوتر"],["tram","ترام"],["ferry","عبّارة"],["rocket","صاروخ"]];
PM.drinks=[["water","مية"],["tea","شاي"],["coffee","قهوة"],["juice","عصير"],["milk","لبن"],["soda","صودا"],["lemonade","ليمونادة"],["cocoa","كاكاو"],["smoothie","سموذي"],["karkade","كركديه"],["sahlab","سحلب"],["mango juice","عصير مانجو"],["mint tea","شاي بالنعناع"],["espresso","إسبريسو"],["milkshake","ميلك شيك"],["herbal tea","ينسون"]];
pairmem({id:"pmfruits",title:"Memory Match: Fruits Arabic",icon:"🃏",grad:["#f59e0b","#78350f"],pairs:PM.fruits,desc:"Match English fruit names with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmtransport",title:"Memory Match: Transport Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.transport,desc:"Match English transport words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmdrinks",title:"Memory Match: Drinks Arabic",icon:"🃏",grad:["#2dd4bf","#065f46"],pairs:PM.drinks,desc:"Match English drink names with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.family=[["father","أب"],["mother","أم"],["brother","أخ"],["sister","أخت"],["grandfather","جد"],["grandmother","جدة"],["uncle","عم"],["aunt","عمة"],["son","ابن"],["daughter","بنت"],["cousin","ابن عم"],["husband","زوج"],["wife","زوجة"],["baby","بيبي"],["parents","والدين"],["children","أطفال"]];
PM.kitchen=[["knife","سكينة"],["spoon","ملعقة"],["fork","شوكة"],["plate","طبق"],["cup","كوباية"],["pot","حلة"],["pan","طاسة"],["oven","فرن"],["stove","بوتاجاز"],["sink","حوض"],["kettle","غلاية"],["cutting board","لوح تقطيع"],["blender","خلاط"],["microwave","ميكروويف"],["bowl","بولة"],["ladle","مغرفة"]];
PM.nature=[["tree","شجرة"],["flower","وردة"],["river","نهر"],["mountain","جبل"],["sea","بحر"],["sky","سماء"],["star","نجمة"],["moon","قمر"],["desert","صحراء"],["forest","غابة"],["island","جزيرة"],["lake","بحيرة"],["valley","وادي"],["rock","صخرة"],["sand","رمل"],["grass","عشب"]];
pairmem({id:"pmfamily",title:"Memory Match: Family Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.family,desc:"Match English family words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmkitchen",title:"Memory Match: Kitchen Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.kitchen,desc:"Match English kitchen words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmnature",title:"Memory Match: Nature Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.nature,desc:"Match English nature words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.space=[["planet","كوكب"],["star","نجمة"],["moon","قمر"],["sun","شمس"],["rocket","صاروخ"],["astronaut","رائد فضاء"],["galaxy","مجرة"],["comet","مذنب"],["satellite","قمر صناعي"],["telescope","تلسكوب"],["orbit","مدار"],["Mars","المريخ"],["Earth","الأرض"],["Jupiter","المشتري"],["asteroid","كويكب"],["space station","محطة فضاء"]];
PM.music=[["guitar","جيتار"],["piano","بيانو"],["drums","طبول"],["violin","كمان"],["flute","ناي"],["trumpet","بوق"],["oud","عود"],["song","أغنية"],["singer","مطرب"],["band","فرقة"],["melody","لحن"],["rhythm","إيقاع"],["concert","حفلة"],["microphone","مايكروفون"],["keyboard","أورج"],["harp","هارب"]];
PM.tools=[["hammer","شاكوش"],["screwdriver","مفك"],["wrench","مفتاح إنجليزي"],["saw","منشار"],["drill","شنيور"],["pliers","زرادية"],["nail","مسمار"],["screw","برغي"],["tape measure","شريط قياس"],["ladder","سلم"],["paintbrush","فرشاة دهان"],["shovel","جاروف"],["axe","فأس"],["chisel","إزميل"],["clamp","ملزمة"],["level","ميزان مية"]];
pairmem({id:"pmspace",title:"Memory Match: Space Arabic",icon:"🃏",grad:["#818cf8","#1e1b4b"],pairs:PM.space,desc:"Match English space words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmmusic",title:"Memory Match: Music Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.music,desc:"Match English music words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmtools",title:"Memory Match: Tools Arabic",icon:"🃏",grad:["#94a3b8","#0f172a"],pairs:PM.tools,desc:"Match English tool names with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.verbs=[["eat","ياكل"],["drink","يشرب"],["sleep","ينام"],["run","يجري"],["walk","يمشي"],["read","يقرا"],["write","يكتب"],["play","يلعب"],["cook","يطبخ"],["clean","ينظف"],["open","يفتح"],["close","يقفل"],["sit","يقعد"],["stand","يقف"],["swim","يعوم"],["dance","يرقص"]];
PM.adjectives=[["big","كبير"],["small","صغير"],["tall","طويل"],["short","قصير"],["fast","سريع"],["slow","بطيء"],["hot","سخن"],["cold","بارد"],["happy","مبسوط"],["sad","زعلان"],["strong","قوي"],["weak","ضعيف"],["new","جديد"],["old","قديم"],["clean","نظيف"],["dirty","وسخ"]];
PM.jobs2=[["programmer","مبرمج"],["designer","مصمم"],["accountant","محاسب"],["lawyer","محامي"],["dentist","دكتور سنان"],["pharmacist","صيدلي"],["journalist","صحفي"],["photographer","مصور"],["translator","مترجم"],["manager","مدير"],["secretary","سكرتير"],["guard","حارس"],["mechanic","ميكانيكي"],["plumber","سباك"],["waiter","جرسون"],["scientist","عالم"]];
pairmem({id:"pmverbs",title:"Memory Match: Verbs Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.verbs,desc:"Match English verbs with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmadjectives",title:"Memory Match: Adjectives Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.adjectives,desc:"Match English adjectives with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmjobs2",title:"Memory Match: Office Jobs Arabic",icon:"🃏",grad:["#c084fc","#4c1d95"],pairs:PM.jobs2,desc:"Match English office job names with their Arabic words in a memory card game.",how:"Tap two cards. If an English job and its Arabic word match, they stay open. Match all 8 pairs."});
PM.days=[["Saturday","السبت"],["Sunday","الحد"],["Monday","الاتنين"],["Tuesday","التلات"],["Wednesday","الأربع"],["Thursday","الخميس"],["Friday","الجمعة"],["today","النهاردة"],["tomorrow","بكرة"],["yesterday","إمبارح"],["week","أسبوع"],["weekend","الويك إند"],["day","يوم"],["night","ليل"],["morning","صبح"],["evening","بالليل"]];
PM.months=[["January","يناير"],["February","فبراير"],["March","مارس"],["April","أبريل"],["May","مايو"],["June","يونيو"],["July","يوليو"],["August","أغسطس"],["September","سبتمبر"],["October","أكتوبر"],["November","نوفمبر"],["December","ديسمبر"],["month","شهر"],["year","سنة"],["season","فصل"],["calendar","تقويم"]];
PM.time=[["hour","ساعة"],["minute","دقيقة"],["second","ثانية"],["clock","ساعة حيطة"],["watch","ساعة إيد"],["early","بدري"],["late","متأخر"],["now","دلوقتي"],["later","بعدين"],["soon","قريب"],["always","دايمًا"],["never","أبدًا"],["sometimes","ساعات"],["morning","الصبح"],["noon","الضهر"],["midnight","نص الليل"]];
pairmem({id:"pmdays",title:"Memory Match: Days Arabic",icon:"🃏",grad:["#f59e0b","#78350f"],pairs:PM.days,desc:"Match English day words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmmonths",title:"Memory Match: Months Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.months,desc:"Match English month names with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmtime",title:"Memory Match: Time Arabic",icon:"🃏",grad:["#a78bfa","#2e1065"],pairs:PM.time,desc:"Match English time words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.school=[["pen","قلم"],["pencil","قلم رصاص"],["book","كتاب"],["notebook","كراسة"],["ruler","مسطرة"],["eraser","ممحاة"],["bag","شنطة مدرسة"],["desk","مكتب"],["blackboard","سبورة"],["chalk","طباشير"],["teacher","مدرس"],["student","طالب"],["exam","امتحان"],["homework","واجب"],["lesson","درس"],["class","فصل"]];
PM.colors=[["red","أحمر"],["blue","أزرق"],["green","أخضر"],["yellow","أصفر"],["orange","برتقالي"],["purple","بنفسجي"],["pink","وردي"],["brown","بني"],["black","أسود"],["white","أبيض"],["gray","رمادي"],["light blue","سماوي"],["dark green","أخضر غامق"],["gold","دهبي"],["silver","فضي"],["beige","بيج"]];
PM.shapes=[["circle","دايرة"],["square","مربع"],["triangle","مثلث"],["rectangle","مستطيل"],["star","نجمة"],["heart","قلب"],["oval","بيضاوي"],["diamond","معين"],["pentagon","خماسي"],["hexagon","سداسي"],["cube","مكعب"],["sphere","كرة"],["cone","مخروط"],["cylinder","أسطوانة"],["arrow","سهم"],["crescent","هلال"]];
pairmem({id:"pmschool",title:"Memory Match: School Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.school,desc:"Match English school words with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmcolors",title:"Memory Match: Colors Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.colors,desc:"Match English color names with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmshapes",title:"Memory Match: Shapes Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.shapes,desc:"Match English shape names with their Arabic words in a memory card game.",how:"Tap two cards. If an English word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Grid engines: 2048 variants, snake variants ---------- */
function t2048(S){var N=S.n,T=S.target;reg({id:S.id,title:S.title,cat:"Puzzle",icon:"🔢",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var b=el("div","board2048");b.style.gridTemplateColumns="repeat("+N+",1fr)";b.style.gap=N>5?"4px":"8px";b.style.padding=N>5?"4px":"8px";st.appendChild(b);var g,score,over,won;
var col={0:"#cdc1b4",2:"#eee4da",4:"#ede0c8",8:"#f2b179",16:"#f59563",32:"#f67c5f",64:"#f65e3b",128:"#edcf72",256:"#edcc61",512:"#edc850",1024:"#edc53f",2048:"#edc22e"};
function empty(){var a=[];for(var i=0;i<N;i++){a.push([]);for(var j=0;j<N;j++)a[i].push(0)}return a}
function add(){var e=[];for(var i=0;i<N;i++)for(var j=0;j<N;j++)if(!g[i][j])e.push([i,j]);if(!e.length)return;var p=e[ri(0,e.length-1)];g[p[0]][p[1]]=Math.random()<.9?2:4;fresh=p[0]*N+p[1]}
var fresh=-1;
function reset(){g=empty();score=0;over=false;won=false;add();add();api.score(0);draw()}
function slide(r){var a=r.filter(Boolean),o=[];for(var i=0;i<a.length;i++){if(a[i]===a[i+1]){o.push(a[i]*2);score+=a[i]*2;i++}else o.push(a[i])}while(o.length<N)o.push(0);return o}
function can(){for(var i=0;i<N;i++)for(var j=0;j<N;j++){if(!g[i][j])return true;if(i<N-1&&g[i][j]===g[i+1][j])return true;if(j<N-1&&g[i][j]===g[i][j+1])return true}return false}
function move(d){if(over)return;var old=JSON.stringify(g),i,j,r;
if(d==="left")for(i=0;i<N;i++)g[i]=slide(g[i]);
if(d==="right")for(i=0;i<N;i++)g[i]=slide(g[i].slice().reverse()).reverse();
if(d==="up"||d==="down")for(j=0;j<N;j++){r=[];for(i=0;i<N;i++)r.push(g[i][j]);if(d==="down")r.reverse();r=slide(r);if(d==="down")r.reverse();for(i=0;i<N;i++)g[i][j]=r[i]}
if(JSON.stringify(g)!==old){add();api.score(score);api.best(score);sfx("click");if(!won&&g.some(function(r){return r.indexOf(T)>-1})){won=true;sfx("win");api.msg("You made "+T+"! Keep going for a higher score.")}}draw();if(!can()){over=true;api.best(score);api.msg("No moves left. Final score "+score)}}
function draw(){b.innerHTML="";var k=0;g.forEach(function(r){r.forEach(function(v){var c=el("div","c2048"+(k===fresh?" pop":""),v||"");c.style.background=col[v]||"#3c3a32";if(v>4)c.style.color="#fff";var len=String(v).length;c.style.fontSize=N>=6?(len>3?"clamp(9px,3vw,16px)":"clamp(11px,4vw,22px)"):N===5?(len>3?"clamp(12px,4vw,20px)":"clamp(14px,5vw,26px)"):(len>3?"clamp(16px,5.5vw,28px)":"");b.appendChild(c);k++})})}
reset();api.msg("Reach "+T);api.onRestart(function(){api.msg("Reach "+T);reset()});var fn=move;
return cleanup([keys({ArrowUp:function(){fn("up")},ArrowDown:function(){fn("down")},ArrowLeft:function(){fn("left")},ArrowRight:function(){fn("right")},w:function(){fn("up")},s:function(){fn("down")},a:function(){fn("left")},d:function(){fn("right")}}),swipe(b,fn)])}})}
function snakeV(S){var N=S.n,C=Math.floor(400/N),W=N*C;reg({id:S.id,title:S.title,cat:"Arcade",icon:"🐍",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var cv=canvas(st,W,W),x=cv.getContext("2d");var sn,dir,q,food,score,over,started,acc=0,speed=S.speed,rocks=[];
function free(p){return!sn.some(function(s){return s.x===p.x&&s.y===p.y})&&!rocks.some(function(s){return s.x===p.x&&s.y===p.y})&&!(food&&food.x===p.x&&food.y===p.y)}
function spot(){var p,t=0;do{p={x:ri(0,N-1),y:ri(0,N-1)};t++}while(!free(p)&&t<500);return p}
function reset(){var m=Math.floor(N/2);sn=[{x:m,y:m},{x:m-1,y:m},{x:m-2,y:m}];dir="right";q=[];score=0;over=false;started=false;acc=0;rocks=[];food=null;for(var i=0;i<(S.rocks||0);i++){var p=spot();if(Math.abs(p.y-m)>1)rocks.push(p)}food=spot();api.score(0)}
function turn(d){var o={up:"down",down:"up",left:"right",right:"left"};var last=q.length?q[q.length-1]:dir;if(d===last||o[d]===last)return;if(over){reset();return}started=true;if(q.length<3)q.push(d)}
function step(){if(q.length)dir=q.shift();var h={x:sn[0].x,y:sn[0].y};if(dir==="up")h.y--;if(dir==="down")h.y++;if(dir==="left")h.x--;if(dir==="right")h.x++;
if(S.wrap){h.x=(h.x+N)%N;h.y=(h.y+N)%N}
if(h.x<0||h.y<0||h.x>=N||h.y>=N||sn.some(function(s){return s.x===h.x&&s.y===h.y})||rocks.some(function(s){return s.x===h.x&&s.y===h.y})){over=true;sfx("hurt");api.best(score);return}
sn.unshift(h);if(h.x===food.x&&h.y===food.y){score+=10;sfx("coin");api.score(score);food=spot();if(S.accel&&speed>.05)speed*=.97}else sn.pop()}
function draw(){x.fillStyle="#0e1a12";x.fillRect(0,0,W,W);for(var i=0;i<N;i++)for(var j=0;j<N;j++){if((i+j)%2===0){x.fillStyle="#12241a";x.fillRect(i*C,j*C,C,C)}}
if(S.wrap){x.strokeStyle="#22d3ee";x.lineWidth=2;x.strokeRect(1,1,W-2,W-2)}
rocks.forEach(function(r){x.fillStyle="#64748b";rr(x,r.x*C+1,r.y*C+1,C-2,C-2,4);x.fill()});
x.fillStyle="#ef4444";x.beginPath();x.arc(food.x*C+C/2,food.y*C+C/2,C*.38,0,7);x.fill();x.fillStyle="#22c55e";x.fillRect(food.x*C+C/2-1,food.y*C+C*.1,2,C*.2);
sn.forEach(function(s,i){x.fillStyle=i?"#4ade80":"#bbf7d0";rr(x,s.x*C+1,s.y*C+1,C-2,C-2,Math.min(6,C/3));x.fill()});
if(!started&&!over)overlay(x,W,W,S.title,"Press an arrow key or swipe to start");if(over)overlay(x,W,W,"Game over","Score "+score+" · tap an arrow to retry")}
reset();var stop=loop(function(dt){if(started&&!over){acc+=dt;while(acc>=speed){acc-=speed;step()}}draw()});
api.onRestart(function(){speed=S.speed;reset()});var fn=function(d){turn(d)};var k=keys({ArrowUp:function(){fn("up")},ArrowDown:function(){fn("down")},ArrowLeft:function(){fn("left")},ArrowRight:function(){fn("right")},w:function(){fn("up")},s:function(){fn("down")},a:function(){fn("left")},d:function(){fn("right")}});
return cleanup([stop,k,swipe(cv,fn),dpad(st,fn)])}})}
t2048({id:"t2048x3",title:"2048 Mini 3x3",n:3,target:256,grad:["#fde68a","#b45309"],desc:"2048 on a tiny 3x3 board. The goal is 256, and every move counts.",how:"Arrow keys or WASD. On a phone swipe on the board. Tiles with the same number merge. Reach 256."});
t2048({id:"t2048x5",title:"2048 Big 5x5",n:5,target:2048,grad:["#fb923c","#7c2d12"],desc:"2048 on a roomy 5x5 board. More space, more chains, and a higher target to reach.",how:"Arrow keys or WASD. On a phone swipe on the board. Tiles with the same number merge. Reach 2048."});
t2048({id:"t2048x6",title:"2048 Huge 6x6",n:6,target:4096,grad:["#f472b6","#831843"],desc:"2048 on a huge 6x6 board with a 4096 target. Plan long chains and keep a corner.",how:"Arrow keys or WASD. On a phone swipe on the board. Tiles with the same number merge. Reach 4096."});
t2048({id:"t2048x4q",title:"2048 Quick 512",n:4,target:512,grad:["#facc15","#854d0e"],desc:"A shorter 2048 on the classic 4x4 board. Reach 512 for a quick win in a couple of minutes.",how:"Arrow keys or WASD. On a phone swipe on the board. Tiles with the same number merge. Reach 512."});
snakeV({id:"snakemini",title:"Snake Mini",n:12,speed:.16,grad:["#22c55e","#14532d"],desc:"Snake on a small 12x12 board. Little room, so every turn matters.",how:"Arrow keys or WASD. On a phone, swipe or use the buttons. Eat the apples and avoid the walls and yourself."});
snakeV({id:"snakebig",title:"Snake Big Board",n:30,speed:.1,grad:["#84cc16","#365314"],desc:"Snake on a huge 30x30 board with lots of room to grow a very long snake.",how:"Arrow keys or WASD. On a phone, swipe or use the buttons. Eat the apples and avoid the walls and yourself."});
snakeV({id:"snakeportal",title:"Snake Portal",n:20,speed:.12,wrap:1,grad:["#22d3ee","#164e63"],desc:"Snake with no deadly walls. Leave one edge and come out on the other side.",how:"Arrow keys or WASD. On a phone, swipe or use the buttons. The edges wrap around, so only your own tail can stop you."});
snakeV({id:"snakerocks",title:"Snake Rocks",n:20,speed:.12,rocks:14,grad:["#94a3b8","#1e293b"],desc:"Snake with rocks on the board. Plan your path around the obstacles.",how:"Arrow keys or WASD. On a phone, swipe or use the buttons. Do not touch the grey rocks, the walls or yourself."});
snakeV({id:"snaketurbo",title:"Snake Turbo",n:20,speed:.14,accel:1,grad:["#f97316","#7c2d12"],desc:"Snake that gets faster with every apple. How long can you keep up?",how:"Arrow keys or WASD. On a phone, swipe or use the buttons. Each apple makes the snake a little faster."});
/* ---------- Quiz packs 4 ---------- */
pk("egyptians","Famous Egyptians Quiz","🇪🇬",["#dc2626","#111827"],"What was their field?","Naguib Mahfouz, Umm Kulthum, Mohamed Salah: match famous Egyptians to what they are known for.","Read the name and tap the field they are known for.",[["Naguib Mahfouz","Novelist"],["Umm Kulthum","Singer"],["Mohamed Salah","Footballer"],["Ahmed Zewail","Chemist"],["Ahmed Shawqi","Poet"],["Magdy Yacoub","Heart surgeon"],["Omar Sharif","Actor"],["Hassan Fathy","Architect"],["Mahmoud Mokhtar","Sculptor"],["Abdel Halim Hafez","Singer"]]);
pk("inventors","Famous Inventors Quiz","💡",["#facc15","#1e3a8a"],"Who invented it?","Who invented the telephone, the light bulb or the airplane? Match inventors to their inventions.","Read the invention and tap the inventor.",[["Telephone","Alexander Graham Bell"],["Practical light bulb","Thomas Edison"],["Airplane","Wright brothers"],["Printing press","Johannes Gutenberg"],["World Wide Web","Tim Berners-Lee"],["Penicillin","Alexander Fleming"],["Radio","Guglielmo Marconi"],["Dynamite","Alfred Nobel"],["Theory of relativity","Albert Einstein"],["Law of gravity","Isaac Newton"],["Vaccination","Edward Jenner"],["Algebra","Al-Khwarizmi"]]);
pk("organs","Human Body Quiz","🫀",["#f43f5e","#881337"],"What does it do?","Heart, lungs, kidneys, brain: what does each part of the body do? A friendly science quiz.","Read the body part and tap what it does.",[["Heart","Pumps blood"],["Lungs","Help you breathe"],["Brain","Controls the body"],["Stomach","Digests food"],["Kidneys","Clean the blood"],["Eyes","Help you see"],["Ears","Help you hear"],["Skin","Protects the body"],["Bones","Hold the body up"],["Tongue","Helps you taste"],["Nose","Helps you smell"],["Teeth","Chew food"]]);
pk("rivers","Rivers of the World Quiz","🌊",["#38bdf8","#0c4a6e"],"Which continent?","Nile, Amazon, Danube: which continent does each famous river flow through?","Read the river and tap its continent.",[["Nile","Africa"],["Congo","Africa"],["Amazon","South America"],["Thames","Europe"],["Danube","Europe"],["Rhine","Europe"],["Yangtze","Asia"],["Ganges","Asia"],["Mississippi","North America"],["Murray","Australia"],["Mekong","Asia"],["Niger","Africa"],["Orinoco","South America"],["Volga","Europe"]]);
pk("animalclass","Animal Classes Quiz","🐋",["#14b8a6","#0f172a"],"What kind of animal?","Is a whale a fish? Is a bat a bird? Sort animals into mammals, birds, reptiles, fish, insects and amphibians.","Read the animal and tap the group it belongs to.",[["Whale","Mammal"],["Dolphin","Mammal"],["Bat","Mammal"],["Penguin","Bird"],["Ostrich","Bird"],["Snake","Reptile"],["Crocodile","Reptile"],["Turtle","Reptile"],["Shark","Fish"],["Seahorse","Fish"],["Eel","Fish"],["Frog","Amphibian"],["Toad","Amphibian"],["Salamander","Amphibian"],["Butterfly","Insect"],["Ant","Insect"],["Bee","Insect"]]);
pk("foodorigin","Food Origins Quiz","🍕",["#f97316","#7f1d1d"],"Which country?","Pizza, sushi, tacos, paella: which country does each famous dish come from?","Read the dish and tap its country.",[["Pizza","Italy"],["Sushi","Japan"],["Tacos","Mexico"],["Paella","Spain"],["Croissant","France"],["Kimchi","South Korea"],["Pad Thai","Thailand"],["Goulash","Hungary"],["Moussaka","Greece"],["Pierogi","Poland"],["Poutine","Canada"],["Feijoada","Brazil"],["Fish and chips","United Kingdom"],["Pasta carbonara","Italy"]]);
pk("sportsgear","Sports Equipment Quiz","🏏",["#22c55e","#14532d"],"Which sport?","Racket, bat, shuttlecock, bow: which sport uses each piece of equipment?","Read the equipment and tap the sport.",[["Shuttlecock","Badminton"],["Puck","Ice hockey"],["Bow and arrow","Archery"],["Club","Golf"],["Wicket","Cricket"],["Goggles","Swimming"],["Skis","Skiing"],["Foil","Fencing"],["Boxing gloves","Boxing"],["Hoop","Basketball"],["Bat and diamond","Baseball"]]);
pk("jobs","Jobs and Places Quiz","👩‍🏫",["#06b6d4","#1e3a8a"],"Where do they work?","Teacher, pilot, chef, judge: where does each person work? A simple vocabulary quiz.","Read the job and tap where the person works.",[["Teacher","School"],["Doctor","Hospital"],["Farmer","Farm"],["Pilot","Airport"],["Chef","Kitchen"],["Judge","Court"],["Librarian","Library"],["Firefighter","Fire station"],["Cashier","Shop"],["Sailor","Ship"],["Astronaut","Space station"],["Baker","Bakery"],["Pharmacist","Pharmacy"],["Mechanic","Garage"]]);
quiz({id:"timeconv",title:"Time Conversion Quiz",icon:"⏰",grad:["#f59e0b","#78350f"],label:"Convert the time",desc:"How many minutes in 3 hours? How many days in 4 weeks? Practise time conversions.",how:"Read the question and tap the right answer.",gen:function(){var k=ri(0,3),a=ri(2,9),q,r;if(k===0){q=a+" hours = ? minutes";r=a*60}else if(k===1){q=a+" minutes = ? seconds";r=a*60}else if(k===2){q=a+" days = ? hours";r=a*24}else{q=a+" weeks = ? days";r=a*7}return gq(q,r,numOpts(r,Math.max(10,Math.round(r*.3)),1))}});
quiz({id:"unitconv",title:"Unit Conversion Quiz",icon:"📏",grad:["#0ea5e9","#164e63"],label:"Convert the unit",desc:"Metres to centimetres, kilometres to metres, kilograms to grams. Metric practice.",how:"Read the question and tap the right answer.",gen:function(){var k=ri(0,3),a=ri(2,9),q,r;if(k===0){q=a+" m = ? cm";r=a*100}else if(k===1){q=a+" km = ? m";r=a*1000}else if(k===2){q=a+" kg = ? g";r=a*1000}else{q=a+" L = ? mL";r=a*1000}return gq(q,r,[r,r*10,r/10,r+(k%2?100:1000)])}});
quiz({id:"numberbonds",title:"Number Bonds Quiz",icon:"🔗",grad:["#a78bfa","#4c1d95"],label:"Make the total",desc:"Find the missing number to make 10, 20 or 100. A key skill for fast mental maths.",how:"Read the question and tap the missing number.",gen:function(sc){var t=sc>120?100:sc>50?20:10,a=t===100?ri(1,9)*10:ri(1,t-1),r=t-a;return gq(a+" + ? = "+t,r,numOpts(r,t===100?30:5,0))}});
quiz({id:"doubles",title:"Doubles and Halves Quiz",icon:"🪞",grad:["#ec4899","#701a75"],label:"Double or half",desc:"Double the number or cut it in half. Quick maths practice for kids.",how:"Read the question and tap the right answer.",gen:function(sc){var n=ri(2,sc>80?60:25);if(Math.random()<.5)return gq("Double "+n,n*2,numOpts(n*2,8,1));return gq("Half of "+n*2,n,numOpts(n,6,1))}});
quiz({id:"bigger",title:"Bigger Number Quiz",icon:"⚖️",grad:["#84cc16","#3f6212"],label:"Which is bigger?",desc:"Two numbers, one tap. Pick the bigger number as fast as you can. Includes decimals.",how:"Tap the bigger number. Numbers get trickier as your score grows.",gen:function(sc){var a,b;if(sc>100){a=(ri(10,99)/10).toFixed(1);b=(ri(10,99)/10).toFixed(1)}else{a=String(ri(10,sc>40?999:99));b=String(ri(10,sc>40?999:99))}if(a===b)b=String(+b+1);return{q:a+" or "+b+"?",a:+a>+b?a:b,o:[a,b]}}});
/* ---------- Brick engine with layouts ---------- */
function bricks(S){reg({id:S.id,title:S.title,cat:"Arcade",icon:"🧱",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=480,H=360,cv=canvas(st,W,H),x=cv.getContext("2d");var px,pw=S.pw||80,ball,br,lives,score,state,level,sp0=S.speed||250,kl=0,kr=0;var cols=["#ef4444","#f97316","#facc15","#22c55e","#38bdf8","#a78bfa","#ec4899","#14b8a6"];
function fill(){br=[];var L=S.rows,bw=44,gx=3,ox=(W-(10*(bw+gx)-gx))/2;L.forEach(function(row,r){for(var c=0;c<row.length;c++){var ch=row.charAt(c);if(ch==="."||ch===" ")continue;br.push({x:ox+c*(bw+gx),y:36+r*19,w:bw,h:15,hp:+ch,c:cols[r%cols.length],a:true})}})}
function serve(){var sp=sp0*(1+(level-1)*.08);ball={x:px,y:H-40,vx:sp*.4,vy:-sp*.9,r:7}}
function reset(){px=W/2;lives=S.lives||3;score=0;level=1;fill();serve();state="ready";api.score(0)}
function pos(e){var t=e.touches?e.touches[0]:e,rc=cv.getBoundingClientRect();px=(t.clientX-rc.left)/rc.width*W}
function launch(){if(state==="ready")state="play";else if(state==="over")reset()}
function mv(e){pos(e);if(e.cancelable&&e.touches)e.preventDefault()}
cv.addEventListener("mousemove",mv);cv.addEventListener("touchmove",mv,{passive:false});cv.addEventListener("touchstart",function(e){pos(e);launch()},{passive:true});cv.addEventListener("mousedown",launch);
reset();
var stop=loop(function(dt){px+=(kr-kl)*340*dt;px=Math.max(pw/2,Math.min(W-pw/2,px));
if(state==="ready"){ball.x=px;ball.y=H-40}
if(state==="play"){var steps=2;for(var s=0;s<steps;s++){var d=dt/steps;ball.x+=ball.vx*d;ball.y+=ball.vy*d;if(ball.x<ball.r){ball.x=ball.r;ball.vx=Math.abs(ball.vx)}if(ball.x>W-ball.r){ball.x=W-ball.r;ball.vx=-Math.abs(ball.vx)}if(ball.y<ball.r){ball.y=ball.r;ball.vy=Math.abs(ball.vy)}
if(ball.vy>0&&ball.y+ball.r>=H-24&&ball.y+ball.r<=H-10&&Math.abs(ball.x-px)<pw/2+ball.r){var o=(ball.x-px)/(pw/2);var sp=Math.min(sp0*2,Math.hypot(ball.vx,ball.vy)*1.01);ball.vx=o*sp*.85;ball.vy=-Math.sqrt(Math.max(sp*sp-ball.vx*ball.vx,2500));ball.y=H-24-ball.r;sfx("click")}
for(var i=0;i<br.length;i++){var b=br[i];if(b.a&&ball.x>b.x-ball.r&&ball.x<b.x+b.w+ball.r&&ball.y>b.y-ball.r&&ball.y<b.y+b.h+ball.r){b.hp--;if(b.hp<=0){b.a=false;score+=10;api.score(score);sfx("coin")}else sfx("click");var ox=Math.min(ball.x-(b.x-ball.r),b.x+b.w+ball.r-ball.x),oy=Math.min(ball.y-(b.y-ball.r),b.y+b.h+ball.r-ball.y);if(ox<oy)ball.vx*=-1;else ball.vy*=-1;break}}}
if(!br.some(function(b){return b.a})){level++;score+=50;api.score(score);api.best(score);sfx("win");fill();state="ready";serve()}
if(ball.y>H+10){lives--;sfx("hurt");if(lives<=0){state="over";api.best(score)}else{state="ready";serve()}}}
x.fillStyle="#0b1020";x.fillRect(0,0,W,H);br.forEach(function(b){if(b.a){x.fillStyle=b.hp>1?"#94a3b8":b.c;rr(x,b.x,b.y,b.w,b.h,3);x.fill();if(b.hp>1){x.strokeStyle=b.c;x.lineWidth=2;x.stroke()}}});
x.fillStyle="#e2e8f0";rr(x,px-pw/2,H-24,pw,10,5);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(ball.x,ball.y,ball.r,0,7);x.fill();
x.fillStyle="#94a3b8";x.font="12px sans-serif";x.textAlign="left";x.fillText("Lives "+lives+"   Level "+level,8,16);
if(state==="ready")overlay(x,W,H,S.title,"Tap or press Space to launch");if(state==="over")overlay(x,W,H,"Game over","Score "+score+" · tap to retry")});
var k=keys({ArrowLeft:function(){kl=1},ArrowRight:function(){kr=1}," ":launch});var ku=function(e){if(e.key==="ArrowLeft")kl=0;if(e.key==="ArrowRight")kr=0};window.addEventListener("keyup",ku);
return cleanup([stop,k,function(){window.removeEventListener("keyup",ku)}])}})}
bricks({id:"brickpyramid",title:"Brick Breaker Pyramid",grad:["#f59e0b","#7c2d12"],rows:["....11....","...1111...","..111111..",".11111111.","1111111111"],desc:"Break a pyramid of bricks. The levels get faster as you clear them.",how:"Move the mouse, drag your finger, or use the arrow keys. Tap or press Space to launch the ball."});
bricks({id:"brickchecker",title:"Brick Breaker Checkers",grad:["#6366f1","#1e1b4b"],rows:["1.1.1.1.1.",".1.1.1.1.1","1.1.1.1.1.",".1.1.1.1.1","1.1.1.1.1."],desc:"A checkerboard of bricks with gaps. Aim carefully to thread the ball through.",how:"Move the mouse, drag your finger, or use the arrow keys. Tap or press Space to launch the ball."});
bricks({id:"brickarmor",title:"Brick Breaker Armor",grad:["#64748b","#0f172a"],rows:["2222222222","1111111111","2222222222","1111111111"],desc:"Grey armoured bricks take two hits to break. A tougher Brick Breaker.",how:"Move the mouse, drag your finger, or use the arrow keys. Grey bricks need two hits. Tap or press Space to launch."});
bricks({id:"bricktiny",title:"Brick Breaker Tiny Paddle",grad:["#ef4444","#450a0a"],pw:46,speed:280,rows:["1111111111","1111111111","1111111111"],desc:"A small paddle and a fast ball. Only for players with steady hands.",how:"Move the mouse, drag your finger, or use the arrow keys. The paddle is small, so watch the ball."});
bricks({id:"brickwide",title:"Brick Breaker Wide Paddle",grad:["#22c55e","#14532d"],pw:130,speed:230,lives:5,rows:["1111111111","1111111111","1111111111","1111111111","1111111111","1111111111"],desc:"A wide paddle, five lives and six rows. A relaxed Brick Breaker for beginners.",how:"Move the mouse, drag your finger, or use the arrow keys. Tap or press Space to launch the ball."});
bricks({id:"brickmaze",title:"Brick Breaker Maze",grad:["#14b8a6","#134e4a"],rows:["1111111111","1........1","1.111111.1","1.1....1.1","1.1.11.1.1"],desc:"Bricks arranged in a maze of walls. Find the gaps and break through.",how:"Move the mouse, drag your finger, or use the arrow keys. Tap or press Space to launch the ball."});
/* ---------- Quiz packs 5: Arabic and English ---------- */
var AAN=[["cat","قطة"],["dog","كلب"],["horse","حصان"],["cow","بقرة"],["sheep","خروف"],["bird","طائر"],["fish","سمكة"],["lion","أسد"],["elephant","فيل"],["camel","جمل"],["donkey","حمار"],["rabbit","أرنب"],["monkey","قرد"],["snake","ثعبان"],["duck","بطة"],["chicken","دجاجة"]];
var ACO=[["red","أحمر"],["blue","أزرق"],["green","أخضر"],["yellow","أصفر"],["black","أسود"],["white","أبيض"],["orange","برتقالي"],["pink","وردي"],["brown","بني"],["purple","بنفسجي"],["grey","رمادي"]];
var AFR=[["apple","تفاحة"],["banana","موز"],["orange","برتقال"],["grapes","عنب"],["mango","مانجو"],["strawberry","فراولة"],["watermelon","بطيخ"],["lemon","ليمون"],["tomato","طماطم"],["potato","بطاطس"],["onion","بصل"],["carrot","جزر"],["cucumber","خيار"],["dates","بلح"]];
var AFA=[["father","أب"],["mother","أم"],["brother","أخ"],["sister","أخت"],["grandfather","جد"],["grandmother","جدة"],["uncle","عم"],["aunt","عمة"],["son","ابن"],["daughter","ابنة"]];
var ABO=[["head","رأس"],["hand","يد"],["eye","عين"],["ear","أذن"],["nose","أنف"],["mouth","فم"],["leg","رجل"],["foot","قدم"],["hair","شعر"],["teeth","أسنان"],["heart","قلب"]];
var ASC=[["book","كتاب"],["pen","قلم"],["table","طاولة"],["chair","كرسي"],["door","باب"],["window","شباك"],["house","بيت"],["school","مدرسة"],["teacher","معلم"],["bag","شنطة"],["bed","سرير"]];
pk("enaranimals","English to Arabic: Animals","🐪",["#d97706","#78350f"],"Arabic word for...","Learn the Arabic names of 16 animals, from cat and dog to camel and elephant.","Read the English word and tap the Arabic word.",AAN);
pk("enarcolors","English to Arabic: Colours","🎨",["#ec4899","#4c1d95"],"Arabic word for...","Learn the Arabic words for 11 colours. A quick vocabulary quiz.","Read the English colour and tap the Arabic word.",ACO);
pk("enarfood","English to Arabic: Fruit and Vegetables","🍉",["#22c55e","#7f1d1d"],"Arabic word for...","Learn the Arabic names of fruit and vegetables such as apple, mango and tomato.","Read the English word and tap the Arabic word.",AFR);
pk("enarfamily","English to Arabic: Family","👪",["#0ea5e9","#312e81"],"Arabic word for...","Learn the Arabic words for family members: father, mother, brother, sister and more.","Read the English word and tap the Arabic word.",AFA);
pk("enarbody","English to Arabic: Body Parts","🖐️",["#f43f5e","#881337"],"Arabic word for...","Learn the Arabic words for parts of the body: head, hand, eye, ear and more.","Read the English word and tap the Arabic word.",ABO);
pk("enarschool","English to Arabic: School and Home","🏫",["#14b8a6","#134e4a"],"Arabic word for...","Learn Arabic words for things at school and at home: book, pen, door, chair and more.","Read the English word and tap the Arabic word.",ASC);
pk("arenanimals","Arabic to English: Animals","🦁",["#f59e0b","#7c2d12"],"English word for...","See an Arabic animal name and pick the English word. A reading practice quiz.","Read the Arabic word and tap the English word.",AAN.map(function(x){return[x[1],x[0]]}),function(a){return a});
pk("arenfood","Arabic to English: Fruit and Vegetables","🍌",["#84cc16","#365314"],"English word for...","See an Arabic fruit or vegetable name and pick the English word.","Read the Arabic word and tap the English word.",AFR.map(function(x){return[x[1],x[0]]}),function(a){return a});
quiz({id:"arabicdigits",title:"Arabic Numerals Quiz",icon:"٣",grad:["#10b981","#064e3b"],label:"Which number is this?",desc:"Read Arabic-Indic numerals like ٧ and ٣٤ and tap the matching number. Practice reading numbers on signs and prices.",how:"Read the Arabic-Indic number and tap the matching number. Numbers go up to 99.",gen:function(sc){var n=ri(0,sc>60?99:9),d="٠١٢٣٤٥٦٧٨٩",s=String(n).split("").map(function(c){return d.charAt(+c)}).join("");return gq(s,n,numOpts(n,sc>60?12:4,0))}});
pk("arabicdays","Days of the Week in Arabic Quiz","📅",["#6366f1","#312e81"],"English day of the week","Match the Arabic names of the days of the week to the English days.","Read the Arabic day and tap the English day.",[["السبت","Saturday"],["الأحد","Sunday"],["الاثنين","Monday"],["الثلاثاء","Tuesday"],["الأربعاء","Wednesday"],["الخميس","Thursday"],["الجمعة","Friday"]],function(a){return a});
pk("arabicmonths","Arabic Months to English Quiz","🗓️",["#a855f7","#581c87"],"English month","Match the Arabic names of the months to English. Yanayir, Fibrayir, Maris and the rest.","Read the Arabic month and tap the English month.",[["يناير","January"],["فبراير","February"],["مارس","March"],["أبريل","April"],["مايو","May"],["يونيو","June"],["يوليو","July"],["أغسطس","August"],["سبتمبر","September"],["أكتوبر","October"],["نوفمبر","November"],["ديسمبر","December"]],function(a){return a});
/* ---------- Quiz packs 6: more Arabic ---------- */
var AVB=[["eat","يأكل"],["drink","يشرب"],["sleep","ينام"],["go","يذهب"],["come","يأتي"],["write","يكتب"],["read","يقرأ"],["play","يلعب"],["run","يجري"],["walk","يمشي"],["open","يفتح"],["close","يغلق"],["sit","يجلس"],["give","يعطي"],["help","يساعد"],["wash","يغسل"]];
var ANU=[["one","واحد"],["two","اثنان"],["three","ثلاثة"],["four","أربعة"],["five","خمسة"],["six","ستة"],["seven","سبعة"],["eight","ثمانية"],["nine","تسعة"],["ten","عشرة"]];
var AWE=[["sun","شمس"],["rain","مطر"],["wind","رياح"],["cloud","سحابة"],["snow","ثلج"],["hot","حار"],["cold","بارد"],["moon","قمر"],["star","نجمة"],["sky","سماء"]];
var ANA=[["tree","شجرة"],["flower","وردة"],["sea","بحر"],["river","نهر"],["mountain","جبل"],["desert","صحراء"],["island","جزيرة"],["forest","غابة"],["grass","عشب"],["rock","صخرة"]];
var ATR=[["car","سيارة"],["bus","حافلة"],["train","قطار"],["plane","طائرة"],["ship","سفينة"],["bicycle","دراجة"],["road","طريق"],["airport","مطار"],["station","محطة"],["bridge","جسر"]];
var AOP=[["big","كبير"],["small","صغير"],["long","طويل"],["short","قصير"],["new","جديد"],["old","قديم"],["fast","سريع"],["slow","بطيء"],["happy","سعيد"],["sad","حزين"],["clean","نظيف"],["beautiful","جميل"]];
var ALT=[["أ","alif"],["ب","baa"],["ت","taa"],["ث","thaa"],["ج","jeem"],["ح","haa"],["خ","khaa"],["د","dal"],["ر","raa"],["ز","zay"],["س","seen"],["ش","sheen"],["ص","saad"],["ض","daad"],["ط","taa (heavy)"],["ع","ayn"],["غ","ghayn"],["ف","faa"],["ق","qaf"],["ك","kaf"],["ل","lam"],["م","meem"],["ن","noon"],["ه","haa (light)"],["و","waw"],["ي","yaa"]];
function rv(a){return a.map(function(x){return[x[1],x[0]]})}
pk("enarverbs","English to Arabic: Verbs","🏃",["#06b6d4","#164e63"],"Arabic word for...","Learn 16 common Arabic verbs such as eat, drink, write and play.","Read the English verb and tap the Arabic verb.",AVB);
pk("arenverbs","Arabic to English: Verbs","📖",["#14b8a6","#134e4a"],"English word for...","Read common Arabic verbs and pick the English meaning.","Read the Arabic verb and tap the English word.",rv(AVB),function(a){return a});
pk("enarnumbers","English to Arabic: Number Words","🔟",["#f59e0b","#78350f"],"Arabic word for...","Learn the Arabic words for the numbers one to ten.","Read the English number and tap the Arabic word.",ANU);
pk("arennumbers","Arabic to English: Number Words","٥",["#fb923c","#7c2d12"],"English number","Read Arabic number words from one to ten and pick the English number.","Read the Arabic word and tap the English number.",rv(ANU),function(a){return a});
pk("enarweather","English to Arabic: Weather and Sky","🌤️",["#38bdf8","#1e3a8a"],"Arabic word for...","Learn Arabic words for the sun, rain, wind, clouds and the sky.","Read the English word and tap the Arabic word.",AWE);
pk("enarnature","English to Arabic: Nature","🌳",["#22c55e","#14532d"],"Arabic word for...","Learn Arabic words for tree, sea, river, mountain, desert and more.","Read the English word and tap the Arabic word.",ANA);
pk("enartransport","English to Arabic: Transport","🚆",["#6366f1","#1e1b4b"],"Arabic word for...","Learn Arabic words for car, bus, train, plane and other transport.","Read the English word and tap the Arabic word.",ATR);
pk("enaropposites","English to Arabic: Adjectives","↔️",["#ec4899","#831843"],"Arabic word for...","Learn Arabic adjectives such as big, small, fast, slow, new and old.","Read the English word and tap the Arabic word.",AOP);
pk("arencolors","Arabic to English: Colours","🎨",["#a855f7","#3b0764"],"English colour","Read Arabic colour words and pick the English colour.","Read the Arabic word and tap the English colour.",rv(ACO),function(a){return a});
pk("arenfamily","Arabic to English: Family","👪",["#0ea5e9","#0c4a6e"],"English word for...","Read Arabic family words and pick the English meaning.","Read the Arabic word and tap the English word.",rv(AFA),function(a){return a});
pk("arenbody","Arabic to English: Body Parts","🖐️",["#f43f5e","#4c0519"],"English word for...","Read Arabic words for body parts and pick the English meaning.","Read the Arabic word and tap the English word.",rv(ABO),function(a){return a});
pk("arenschool","Arabic to English: School and Home","🏫",["#14b8a6","#042f2e"],"English word for...","Read Arabic words for school and home and pick the English meaning.","Read the Arabic word and tap the English word.",rv(ASC),function(a){return a});
pk("arabicletters","Arabic Letters Quiz","أ",["#10b981","#022c22"],"Letter name","See an Arabic letter and pick its name, such as alif, baa, taa and jeem.","Look at the Arabic letter and tap its name.",ALT,function(a){return a});
/* ---------- Quiz packs 7: more Arabic vocabulary ---------- */
var AKI=[["spoon","معلقة"],["fork","شوكة"],["knife","سكينة"],["plate","طبق"],["cup","كوب"],["pot","حلة"],["bottle","زجاجة"],["fridge","ثلاجة"],["oven","فرن"],["kettle","غلاية"]];
var ACL=[["shirt","قميص"],["trousers","بنطلون"],["dress","فستان"],["shoes","حذاء"],["hat","قبعة"],["socks","جوارب"],["coat","معطف"],["scarf","وشاح"],["gloves","قفازات"],["belt","حزام"],["glasses","نظارة"]];
var ARM=[["kitchen","مطبخ"],["bedroom","غرفة نوم"],["bathroom","حمام"],["living room","صالة"],["garden","حديقة"],["roof","سطح"],["stairs","سلم"],["balcony","شرفة"],["wall","حائط"],["floor","أرضية"]];
var AJB=[["doctor","طبيب"],["engineer","مهندس"],["farmer","فلاح"],["driver","سائق"],["cook","طباخ"],["pilot","طيار"],["police officer","شرطي"],["nurse","ممرضة"],["baker","خباز"],["tailor","خياط"],["singer","مغني"],["painter","رسام"]];
var AFD=[["water","ماء"],["milk","حليب"],["tea","شاي"],["coffee","قهوة"],["juice","عصير"],["bread","خبز"],["rice","أرز"],["cheese","جبن"],["egg","بيضة"],["meat","لحم"],["sugar","سكر"],["salt","ملح"]];
var ADI=[["right","يمين"],["left","يسار"],["up","فوق"],["down","تحت"],["near","قريب"],["far","بعيد"],["in front","أمام"],["behind","خلف"],["inside","داخل"],["outside","خارج"]];
var ATM=[["today","اليوم"],["tomorrow","غدًا"],["yesterday","أمس"],["morning","صباح"],["night","ليل"],["week","أسبوع"],["month","شهر"],["year","سنة"],["hour","ساعة"],["minute","دقيقة"]];
var APL=[["hospital","مستشفى"],["market","سوق"],["mosque","مسجد"],["park","منتزه"],["library","مكتبة"],["bank","بنك"],["restaurant","مطعم"],["shop","محل"],["street","شارع"],["city","مدينة"]];
function rv2(a){return a.map(function(x){return[x[1],x[0]]})}
pk("enarkitchen","English to Arabic: Kitchen","🍴",["#f97316","#7c2d12"],"Arabic word for...","Learn Arabic words for kitchen things: spoon, fork, plate, fridge and oven.","Read the English word and tap the Arabic word.",AKI);
pk("enarclothes","English to Arabic: Clothes","👕",["#3b82f6","#1e3a8a"],"Arabic word for...","Learn Arabic words for clothes: shirt, dress, shoes, hat and coat.","Read the English word and tap the Arabic word.",ACL);
pk("enarrooms","English to Arabic: Rooms and House","🏠",["#10b981","#064e3b"],"Arabic word for...","Learn Arabic words for rooms and parts of a house.","Read the English word and tap the Arabic word.",ARM);
pk("enarjobs","English to Arabic: Jobs","👷",["#eab308","#713f12"],"Arabic word for...","Learn Arabic words for jobs: doctor, engineer, farmer, pilot and more.","Read the English word and tap the Arabic word.",AJB);
pk("enardrinks","English to Arabic: Food and Drinks","🥛",["#06b6d4","#164e63"],"Arabic word for...","Learn Arabic words for everyday food and drinks: water, tea, bread, rice and cheese.","Read the English word and tap the Arabic word.",AFD);
pk("enardirections","English to Arabic: Directions","🧭",["#8b5cf6","#4c1d95"],"Arabic word for...","Learn Arabic words for directions and positions: right, left, near, far, inside and outside.","Read the English word and tap the Arabic word.",ADI);
pk("enartime","English to Arabic: Time Words","⏰",["#ec4899","#831843"],"Arabic word for...","Learn Arabic time words: today, tomorrow, yesterday, week, month and year.","Read the English word and tap the Arabic word.",ATM);
pk("enarplaces","English to Arabic: Places in Town","🏙️",["#64748b","#0f172a"],"Arabic word for...","Learn Arabic words for places in town: hospital, market, library and street.","Read the English word and tap the Arabic word.",APL);
pk("arenkitchen","Arabic to English: Kitchen","🍳",["#fb923c","#431407"],"English word for...","Read Arabic kitchen words and pick the English meaning.","Read the Arabic word and tap the English word.",rv2(AKI),function(a){return a});
pk("arenclothes","Arabic to English: Clothes","🧥",["#60a5fa","#172554"],"English word for...","Read Arabic clothing words and pick the English meaning.","Read the Arabic word and tap the English word.",rv2(ACL),function(a){return a});
pk("arenjobs","Arabic to English: Jobs","🧑‍🔧",["#facc15","#422006"],"English word for...","Read Arabic job names and pick the English meaning.","Read the Arabic word and tap the English word.",rv2(AJB),function(a){return a});
pk("arenplaces","Arabic to English: Places in Town","🏛️",["#94a3b8","#020617"],"English word for...","Read Arabic words for places in town and pick the English meaning.","Read the Arabic word and tap the English word.",rv2(APL),function(a){return a});
/* ---------- Quiz packs 8 ---------- */
var APH=[["hello","مرحبا"],["thank you","شكرا"],["please","من فضلك"],["sorry","آسف"],["goodbye","مع السلامة"],["welcome","أهلا وسهلا"],["good morning","صباح الخير"],["good night","تصبح على خير"],["yes","نعم"],["no","لا"]];
pk("enarphrases","English to Arabic: Everyday Phrases","💬",["#f59e0b","#78350f"],"Arabic for...","Learn everyday Arabic phrases: hello, thank you, please, sorry and goodbye.","Read the English phrase and tap the Arabic phrase.",APH);
pk("arenphrases","Arabic to English: Everyday Phrases","🗣️",["#fb7185","#4c0519"],"English for...","Read common Arabic phrases and pick the English meaning.","Read the Arabic phrase and tap the English meaning.",rv2(APH),function(a){return a});
pk("arendirections","Arabic to English: Directions","🧭",["#a78bfa","#2e1065"],"English word for...","Read Arabic direction words and pick the English meaning.","Read the Arabic word and tap the English word.",rv2(ADI),function(a){return a});
pk("arentime","Arabic to English: Time Words","⏰",["#f472b6","#500724"],"English word for...","Read Arabic time words and pick the English meaning.","Read the Arabic word and tap the English word.",rv2(ATM),function(a){return a});
pk("arenrooms","Arabic to English: Rooms and House","🏠",["#34d399","#022c22"],"English word for...","Read Arabic words for rooms and house parts and pick the English meaning.","Read the Arabic word and tap the English word.",rv2(ARM),function(a){return a});
pk("arendrinks","Arabic to English: Food and Drinks","🥤",["#22d3ee","#083344"],"English word for...","Read Arabic food and drink words and pick the English meaning.","Read the Arabic word and tap the English word.",rv2(AFD),function(a){return a});
pk("arabicletternames","Which Arabic Letter Is It? Quiz","ب",["#84cc16","#1a2e05"],"Pick the letter","Read a letter name such as meem or noon and tap the matching Arabic letter.","Read the letter name and tap the Arabic letter.",rv2(ALT),function(a){return a});
/* ---------- Quiz packs 9: Egyptian proverbs and dialect ---------- */
var QPROV=[["الجار قبل","الدار"],["الطيور على أشكالها","تقع"],["اللي فات","مات"],["خير الكلام ما قلّ و","دلّ"],["الصبر مفتاح","الفرج"],["الصديق وقت","الضيق"],["العلم في الصغر كالنقش على","الحجر"],["اليد الواحدة ما","تصفقش"],["درهم وقاية خير من قنطار","علاج"],["القناعة كنز لا","يفنى"],["الباب اللي يجيلك منه الريح سده و","استريح"],["خير الأمور","أوسطها"],["الوقت كالسيف إن لم تقطعه","قطعك"],["في التأني السلامة وفي العجلة","الندامة"],["العصفور في اليد خير من عشرة على","الشجرة"]];
pk("egyproverbs","Egyptian Proverbs: Complete the Saying","📜",["#f59e0b","#78350f"],"كمل المثل","Complete famous Egyptian proverbs. Read the first half and pick the right ending.","Read the first half of the proverb and tap the correct ending.",QPROV,function(a){return a+" ...؟"});
var QEGY=[["إزيك","كيف حالك"],["كويس","جيد"],["ليه","لماذا"],["إيه","ماذا"],["فين","أين"],["امتى","متى"],["مين","من"],["عايز","يريد"],["دلوقتي","الآن"],["النهاردة","اليوم"],["بكرة","غداً"],["أوضة","غرفة"],["عربية","سيارة"],["تلاجة","ثلاجة"],["شباك","نافذة"],["شغل","عمل"],["فلوس","نقود"],["جعان","جائع"],["عطشان","عطشى"],["تعبان","متعب"],["نعسان","يريد النوم"],["كدا","هكذا"],["بس","فقط"],["لسه","ما زال"]];
pk("egyptianmsa","Egyptian to Standard Arabic Quiz","🗒️",["#22d3ee","#083344"],"بالفصحى يعني","Learn Standard Arabic: read the Egyptian word and pick the Standard Arabic meaning.","Read the Egyptian word and tap the Standard Arabic meaning.",QEGY,function(a){return a+" يعني إيه بالفصحى؟"});
pk("msaegyptian","Standard Arabic to Egyptian Quiz","🗣️",["#fb7185","#4c0519"],"بالمصري يعني","Learn Egyptian Arabic: read the Standard Arabic word and pick how Egyptians say it.","Read the Standard Arabic word and tap the Egyptian meaning.",rv2(QEGY),function(a){return a+" يعني إيه بالمصري؟"});
/* ---------- Quiz packs 10: Arab capitals and flags ---------- */
var QAC=[["مصر","القاهرة"],["السعودية","الرياض"],["الإمارات","أبوظبي"],["الأردن","عمّان"],["لبنان","بيروت"],["سوريا","دمشق"],["العراق","بغداد"],["فلسطين","القدس"],["اليمن","صنعاء"],["عُمان","مسقط"],["قطر","الدوحة"],["البحرين","المنامة"],["ليبيا","طرابلس"],["المغرب","الرباط"],["السودان","الخرطوم"],["موريتانيا","نواكشوط"],["الصومال","مقديشو"],["جزر القمر","موروني"]];
pk("arabcapitals","Arab Countries Capitals Quiz","🏛️",["#f59e0b","#78350f"],"عاصمة...","Learn the capitals of the Arab countries in Arabic. Read the country and pick its capital.","Read the Arab country and tap its capital city.",QAC,function(a){return "ما عاصمة "+a+"؟"});
pk("arabcapitalsrev","Arab Capitals: Which Country? Quiz","🌍",["#34d399","#022c22"],"عاصمة مين...","Read the Arab capital city in Arabic and pick the country it belongs to.","Read the capital city and tap the Arab country.",rv2(QAC),function(a){return a+" عاصمة أي دولة؟"});
var QAF=[["🇪🇬","مصر"],["🇸🇦","السعودية"],["🇦🇪","الإمارات"],["🇯🇴","الأردن"],["🇱🇧","لبنان"],["🇸🇾","سوريا"],["🇮🇶","العراق"],["🇵🇸","فلسطين"],["🇾🇪","اليمن"],["🇴🇲","عُمان"],["🇶🇦","قطر"],["🇧🇭","البحرين"],["🇱🇾","ليبيا"],["🇲🇦","المغرب"],["🇸🇩","السودان"],["🇲🇷","موريتانيا"],["🇸🇴","الصومال"],["🇰🇲","جزر القمر"]];
pk("arabflags","Which Arab Country Flag? Quiz","🚩",["#38bdf8","#0c4a6e"],"علم مين...","See the flag and pick the Arab country. A quick way to learn the flags of the Arab world.","Look at the flag and tap the Arab country it belongs to.",QAF,function(a){return a});
/* ---------- Quiz packs 11: Arabic antonyms and Egyptian landmarks ---------- */
var QANT=[["حار","بارد"],["كبير","صغير"],["سريع","بطيء"],["سعيد","حزين"],["قوي","ضعيف"],["غني","فقير"],["طويل","قصير"],["جديد","قديم"],["نظيف","وسخ"],["ممتلئ","فارغ"],["خفيف","ثقيل"],["سهل","صعب"],["قريب","بعيد"],["نشيط","كسول"],["شجاع","جبان"],["صادق","كاذب"],["سخي","بخيل"],["هادئ","صاخب"],["مضيء","مظلم"],["جميل","قبيح"]];
pk("arabantonyms","Arabic Antonyms Quiz","↔️",["#8b5cf6","#4c1d95"],"ضد الكلمة","Find the opposite of each Arabic word. A quick vocabulary workout in Arabic.","Read the Arabic word and tap its opposite.",QANT.map(function(x){return[x[0]+"؟",x[1]]}).concat(QANT.map(function(x){return[x[1]+"؟",x[0]]})),function(a){return a});
var QLND=[["قلعة صلاح الدين","القاهرة"],["خان الخليلي","القاهرة"],["المتحف المصري","القاهرة"],["مكتبة الإسكندرية","الإسكندرية"],["قلعة قايتباي","الإسكندرية"],["معبد الكرنك","الأقصر"],["وادي الملوك","الأقصر"],["معبد حتشبسوت","الأقصر"],["معبد أبو سمبل","أسوان"],["السد العالي","أسوان"],["معبد إدفو","أسوان"],["دير سانت كاترين","سيناء"],["جبل موسى","سيناء"],["خليج نعمة","شرم الشيخ"]];
pk("egylandmarks","Egyptian Landmarks Quiz","🗺️",["#f59e0b","#78350f"],"فين المعلم ده؟","Where are Egypt's famous landmarks? Match each one to its city or region.","Read the landmark and tap the city or region where it is.",QLND,function(a){return a+" فين؟"});
/* ---------- Quiz packs 12: Arabic synonyms, Egyptian food, world landmarks ---------- */
var QSYN=[["شجاع","مقدام"],["ذكي","فطن"],["غني","ثري"],["فقير","معدم"],["سعيد","مسرور"],["هادئ","ساكن"],["كريم","سخي"],["مجتهد","مثابر"],["قديم","عتيق"],["ضعيف","واهن"],["صادق","أمين"],["قوي","متين"]];
pk("arabsynonyms","Arabic Synonyms Quiz","≈",["#22d3ee","#083344"],"مرادف الكلمة","Find the synonym of each Arabic word. Grow your Arabic vocabulary fast.","Read the Arabic word and tap its synonym.",QSYN,function(a){return "مرادف "+a+"؟"});
var QFD=[["مكرونة وأرز وعدس وصلصة ودقة","كشري"],["فول مطبوخ ببطء مع زيت وليمون","فول مدمس"],["أقراص فول مطحون مقلية خضرا","طعمية"],["شوربة ورق أخضر بتتقدم مع الفراخ","ملوخية"],["طير محشو برغل أو فريك وبيتشوى","حمام محشي"],["أرز وعيش محمر وخل وثوم في العيد","فتة"],["بتتقلي بالفلفل والثوم وبتتباع في عربات","كبدة إسكندراني"],["حلى سخن باللبن والمكسرات والعجين","أم علي"],["حلى بارد من اللبن والنشا","مهلبية"],["عصير برتقالي من المشمش في رمضان","قمر الدين"],["عصير أخضر طازج من نبات طويل","عصير قصب"],["حلى مقلي على شكل أصابع بشراب","بلح الشام"]];
pk("egyfood","Egyptian Food Quiz","🍲",["#fb923c","#7c2d12"],"إيه الأكلة دي؟","Read the description and guess the Egyptian dish. A tasty quiz for food lovers.","Read the description and tap the Egyptian dish.",QFD,function(a){return a});
var QWL=[["برج إيفل","فرنسا"],["تمثال الحرية","الولايات المتحدة"],["السور العظيم","الصين"],["تاج محل","الهند"],["الكولوسيوم","إيطاليا"],["بيغ بن","بريطانيا"],["برج بيزا المائل","إيطاليا"],["دار أوبرا سيدني","أستراليا"],["تمثال المسيح الفادي","البرازيل"],["الأهرامات","مصر"],["برج خليفة","الإمارات"],["جسر البوابة الذهبية","الولايات المتحدة"],["كاتدرائية سانت باسيل","روسيا"],["الأكروبوليس","اليونان"],["برج طوكيو","اليابان"]];
pk("worldlandmarks","World Landmarks in Arabic Quiz","🗼",["#34d399","#022c22"],"فين المعلم ده؟","Famous world landmarks in Arabic: match each landmark to its country.","Read the landmark and tap the country where it is.",QWL,function(a){return a+" فين؟"});
/* ---------- Quiz packs 13: Arabic plurals, countries in Arabic, odd one out ---------- */
var QPL=[["كتاب","كتب"],["قلم","أقلام"],["باب","أبواب"],["بيت","بيوت"],["شجرة","أشجار"],["ولد","أولاد"],["بنت","بنات"],["سيارة","سيارات"],["مدرسة","مدارس"],["كرسي","كراسي"],["قمر","أقمار"],["نجم","نجوم"],["جبل","جبال"],["بحر","بحار"],["صديق","أصدقاء"],["مدينة","مدن"]];
pk("arabplurals","Arabic Plurals Quiz","📚",["#f59e0b","#78350f"],"جمع...","Learn Arabic plurals: read the singular word and pick its plural.","Read the Arabic word and tap its plural.",QPL,function(a){return "جمع "+a+"؟"});
var QCT=[["Egypt","مصر"],["Saudi Arabia","السعودية"],["France","فرنسا"],["Germany","ألمانيا"],["China","الصين"],["Japan","اليابان"],["Brazil","البرازيل"],["India","الهند"],["Turkey","تركيا"],["Italy","إيطاليا"],["Spain","إسبانيا"],["Morocco","المغرب"],["Sudan","السودان"],["Greece","اليونان"],["Russia","روسيا"],["Kenya","كينيا"]];
pk("arcountries","Countries in Arabic Quiz","🗺️",["#38bdf8","#0c4a6e"],"بالعربي يعني","Read the country in English and pick its Arabic name. Learn country names in Arabic.","Read the English country name and tap the Arabic name.",QCT,function(a){return a+" بالعربي؟"});
var QODG=[["فواكه",["تفاحة","موزة","برتقالة","عنب","مانجو","بطيخ"]],["حيوانات",["كلب","قطة","أسد","حصان","حمار","عصفور","نمر"]],["مشروبات",["شاي","قهوة","عصير","لبن"]],["أكل",["رز","مكرونة","جبنة","بيض","عيش"]],["أماكن",["مستشفى","مدرسة","جامعة","بيت"]],["أوقات",["صيف","شتاء","صبح","ليل","ربيع"]]];
quiz({id:"araboddone",title:"Arabic Odd One Out Quiz",icon:"🔎",grad:["#f472b6","#500724"],label:"مين مختلف؟",desc:"Four Arabic words, one does not belong. Pick the odd one out. A quick thinking game in Arabic.",how:"Read the four Arabic words and tap the one that does not belong with the others.",gen:function(){var gi=Math.floor(Math.random()*QODG.length);var oi;do{oi=Math.floor(Math.random()*QODG.length)}while(oi===gi);
var base=QODG[gi][1],odd=QODG[oi][1][Math.floor(Math.random()*QODG[oi][1].length)];
var three=shuf(base).slice(0,3);if(three.indexOf(odd)>-1)three[three.indexOf(odd)]=base[base.length-1]===odd?base[0]:base[base.length-1];
return{q:"مين المختلف بين الأربعة؟",a:odd,o:shuf(three.concat([odd]))}}});
/* ---------- Quiz packs 14: Arabic antonyms, verb conjugation, Arabic numbers ---------- */
var QVB=[["كتب","أكتب","يكتب","تكتب","نكتب"],["درس","أدرس","يدرس","تدرس","ندرس"],["لعب","ألعب","يلعب","تلعب","نلعب"],["شرب","أشرب","يشرب","تشرب","نشرب"],["نزل","أنزل","ينزل","تنزل","ننزل"],["فتح","أفتح","يفتح","تفتح","نفتح"],["رسم","أرسم","يرسم","ترسم","نرسم"],["سمع","أسمع","يسمع","تسمع","نسمع"],["ذهب","أذهب","يذهب","تذهب","نذهب"],["نظف","أنظف","ينظف","تنظف","ننظف"],["حمل","أحمل","يحمل","تحمل","نحمل"],["عمل","أعمل","يعمل","تعمل","نعمل"]];
quiz({id:"arabverbs",title:"Arabic Verbs Quiz",icon:"✍️",grad:["#fb923c","#7c2d12"],label:"صيغة الفعل",desc:"Practice Arabic verb conjugation: pick the right form of the verb for the pronoun.","how":"Read the pronoun and the verb, then tap the correct conjugated form. Wrong answers show the right one.",gen:function(){var v=QVB[Math.floor(Math.random()*QVB.length)];var pr=Math.floor(Math.random()*4);
var pn=["أنا","هو","هي","نحن"][pr];
return{q:"("+v[0]+") مع \""+pn+"\"",a:v[1+pr],o:shuf(v.slice(1))}}});
var QNM=[["0","صفر"],["1","واحد"],["2","اثنان"],["3","ثلاثة"],["4","أربعة"],["5","خمسة"],["6","ستة"],["7","سبعة"],["8","ثمانية"],["9","تسعة"],["10","عشرة"],["11","أحد عشر"],["12","اثنا عشر"],["13","ثلاثة عشر"],["14","أربعة عشر"],["15","خمسة عشر"],["20","عشرون"]];
pk("arabnumbers","Arabic Numbers Quiz","🔢",["#2dd4bf","#065f46"],"بالعربي","Read the number and pick its name in Arabic. Learn to count in Arabic.","Read the number and tap its Arabic name.",QNM,function(a){return a+" يعني إيه بالعربي؟"});
/* ---------- Quiz packs 15: sports, world cities, clothes in Arabic ---------- */
var QSP=[["football","كرة القدم"],["basketball","كرة السلة"],["tennis","التنس"],["swimming","السباحة"],["running","الجري"],["boxing","الملاكمة"],["volleyball","الكرة الطائرة"],["cycling","ركوب الدراجات"],["wrestling","المصارعة"],["gymnastics","الجمباز"],["handball","كرة اليد"],["karate","الكاراتيه"],["fencing","المبارزة"],["rowing","التجديف"],["skiing","التزلج"],["table tennis","تنس الطاولة"]];
pk("arabsports","Sports in Arabic Quiz","⚽",["#4ade80","#14532d"],"بالعربي","Read the sport in English and pick its Arabic name.","Read the English sport name and tap the Arabic name.",QSP,function(a){return a+" بالعربي؟"});
var QCI=[["Cairo","القاهرة"],["London","لندن"],["Paris","باريس"],["Moscow","موسكو"],["Tokyo","طوكيو"],["New York","نيويورك"],["Riyadh","الرياض"],["Dubai","دبي"],["Istanbul","إسطنبول"],["Berlin","برلين"],["Rome","روما"],["Madrid","مدريد"],["Beijing","بكين"],["Baghdad","بغداد"],["Tunis","تونس"],["Amman","عمّان"]];
pk("arabcities","World Cities in Arabic Quiz","🏙️",["#38bdf8","#0c4a6e"],"بالعربي","Read the city in English and pick its Arabic name.","Read the English city name and tap the Arabic name.",QCI,function(a){return a+" بالعربي؟"});
var QCL=[["shirt","تيشيرت"],["pants","بنطلون"],["shoes","جزمة"],["hat","طاقية"],["jacket","جاكيت"],["dress","فستان"],["socks","شرابات"],["glasses","نظارة"],["watch","ساعة"],["bag","شنطة"],["scarf","إيشارب"],["belt","حزام"],["gloves","جوانتي"],["skirt","جيبة"],["coat","بالطو"],["pajamas","بيجاما"]];
pk("arabclothes","Clothes in Arabic Quiz","👕",["#f472b6","#500724"],"بالعربي","Read the clothing word in English and pick its Arabic name.","Read the English word and tap the Arabic word.",QCL,function(a){return a+" بالعربي؟"});
/* ---------- Quiz packs 16: weather, body, transport in Arabic ---------- */
var QWE=[["sun","شمس"],["rain","مطر"],["cloud","سحابة"],["wind","رياح"],["snow","ثلج"],["storm","عاصفة"],["fog","ضباب"],["lightning","برق"],["thunder","رعد"],["rainbow","قوس قزح"],["heat","حر"],["cold","برد"],["humidity","رطوبة"],["drought","جفاف"],["flood","فيضان"],["breeze","نسيم"]];
pk("arabweather","Weather in Arabic Quiz","🌦️",["#38bdf8","#0c4a6e"],"بالعربي","Read the weather word in English and pick its Arabic name.","Read the English word and tap the Arabic word.",QWE,function(a){return a+" بالعربي؟"});
var QBD=[["head","راس"],["eye","عين"],["ear","ودن"],["nose","مناخير"],["mouth","بق"],["hand","إيد"],["foot","قدم"],["finger","صباع"],["knee","ركبة"],["shoulder","كتف"],["hair","شعر"],["teeth","سنان"],["back","ضهر"],["heart","قلب"],["arm","دراع"],["leg","رجل"]];
pk("arabbody","Body Parts in Arabic Quiz","🖐️",["#c084fc","#4c1d95"],"بالعربي","Read the body part in English and pick its Arabic name.","Read the English word and tap the Arabic word.",QBD,function(a){return a+" بالعربي؟"});
var QTR=[["car","عربية"],["bus","أوتوبيس"],["train","قطار"],["plane","طيارة"],["boat","مركب"],["bicycle","بسكليتة"],["motorcycle","موتوسيكل"],["taxi","تاكسي"],["truck","نقل"],["metro","مترو"],["ship","سفينة"],["helicopter","هيليكوبتر"],["scooter","سكوتر"],["tram","ترام"],["ferry","عبّارة"],["rocket","صاروخ"]];
pk("arabtransport","Transport in Arabic Quiz","🚗",["#f59e0b","#78350f"],"بالعربي","Read the transport word in English and pick its Arabic name.","Read the English word and tap the Arabic word.",QTR,function(a){return a+" بالعربي؟"});
/* ---------- Quiz packs 17: family, kitchen, nature in Arabic ---------- */
var QFA=[["father","أب"],["mother","أم"],["brother","أخ"],["sister","أخت"],["grandfather","جد"],["grandmother","جدة"],["uncle","عم"],["aunt","عمة"],["son","ابن"],["daughter","بنت"],["cousin","ابن عم"],["husband","زوج"],["wife","زوجة"],["baby","بيبي"],["parents","والدين"],["children","أطفال"]];
pk("arabfamily","Family in Arabic Quiz","👨‍👩‍👧",["#f472b6","#500724"],"بالعربي","Read the family word in English and pick its Arabic name.","Read the English word and tap the Arabic word.",QFA,function(a){return a+" بالعربي؟"});
var QKI=[["knife","سكينة"],["spoon","ملعقة"],["fork","شوكة"],["plate","طبق"],["cup","كوباية"],["pot","حلة"],["pan","طاسة"],["oven","فرن"],["stove","بوتاجاز"],["sink","حوض"],["kettle","غلاية"],["cutting board","لوح تقطيع"],["blender","خلاط"],["microwave","ميكروويف"],["bowl","بولة"],["ladle","مغرفة"]];
pk("arabkitchen","Kitchen in Arabic Quiz","🍳",["#fb923c","#7c2d12"],"بالعربي","Read the kitchen word in English and pick its Arabic name.","Read the English word and tap the Arabic word.",QKI,function(a){return a+" بالعربي؟"});
var QNA=[["tree","شجرة"],["flower","وردة"],["river","نهر"],["mountain","جبل"],["sea","بحر"],["sky","سماء"],["star","نجمة"],["moon","قمر"],["desert","صحراء"],["forest","غابة"],["island","جزيرة"],["lake","بحيرة"],["valley","وادي"],["rock","صخرة"],["sand","رمل"],["grass","عشب"]];
pk("arabnature","Nature in Arabic Quiz","🌿",["#4ade80","#14532d"],"بالعربي","Read the nature word in English and pick its Arabic name.","Read the English word and tap the Arabic word.",QNA,function(a){return a+" بالعربي؟"});
/* ---------- Quiz packs 18: space, music, tools in Arabic ---------- */
var QSP2=[["planet","كوكب"],["star","نجمة"],["moon","قمر"],["sun","شمس"],["rocket","صاروخ"],["astronaut","رائد فضاء"],["galaxy","مجرة"],["comet","مذنب"],["satellite","قمر صناعي"],["telescope","تلسكوب"],["orbit","مدار"],["Mars","المريخ"],["Jupiter","المشتري"],["asteroid","كويكب"],["space station","محطة فضاء"],["satellite dish","طبق استقبال"]];
pk("arabspace","Space in Arabic Quiz","🚀",["#818cf8","#1e1b4b"],"بالعربي","Read the space word in English and pick its Arabic name.","Read the English word and tap the Arabic word.",QSP2,function(a){return a+" بالعربي؟"});
var QMU=[["guitar","جيتار"],["piano","بيانو"],["drums","طبول"],["violin","كمان"],["flute","ناي"],["trumpet","بوق"],["oud","عود"],["song","أغنية"],["singer","مطرب"],["band","فرقة"],["melody","لحن"],["rhythm","إيقاع"],["concert","حفلة"],["microphone","مايكروفون"],["keyboard","أورج"],["harp","هارب"]];
pk("arabmusic","Music in Arabic Quiz","🎵",["#f472b6","#500724"],"بالعربي","Read the music word in English and pick its Arabic name.","Read the English word and tap the Arabic word.",QMU,function(a){return a+" بالعربي؟"});
var QTO=[["hammer","شاكوش"],["screwdriver","مفك"],["wrench","مفتاح إنجليزي"],["saw","منشار"],["drill","شنيور"],["pliers","زرادية"],["nail","مسمار"],["screw","برغي"],["tape measure","شريط قياس"],["ladder","سلم"],["paintbrush","فرشاة دهان"],["shovel","جاروف"],["axe","فأس"],["chisel","إزميل"],["clamp","ملزمة"],["level","ميزان مية"]];
pk("arabtools","Tools in Arabic Quiz","🔨",["#94a3b8","#0f172a"],"بالعربي","Read the tool name in English and pick its Arabic name.","Read the English word and tap the Arabic word.",QTO,function(a){return a+" بالعربي؟"});
/* ---------- Quiz packs 19: more verbs, jobs, adjectives in Arabic ---------- */
var QV2=[["eat","ياكل"],["drink","يشرب"],["sleep","ينام"],["run","يجري"],["walk","يمشي"],["read","يقرا"],["write","يكتب"],["play","يلعب"],["cook","يطبخ"],["clean","ينظف"],["open","يفتح"],["close","يقفل"],["sit","يقعد"],["stand","يقف"],["swim","يعوم"],["dance","يرقص"]];
pk("arabverbs2","Verbs in Arabic Quiz","🏃",["#4ade80","#14532d"],"بالعربي","Read the verb in English and pick its Arabic translation.","Read the English verb and tap the Arabic word.",QV2,function(a){return a+" بالعربي؟"});
var QJB=[["doctor","دكتور"],["teacher","مدرس"],["engineer","مهندس"],["farmer","فلاح"],["baker","خباز"],["driver","سواق"],["pilot","طيار"],["nurse","ممرض"],["chef","طباخ"],["police officer","ضابط شرطة"],["carpenter","نجار"],["electrician","كهربائي"],["barber","حلاق"],["tailor","ترزي"],["singer","مطرب"],["painter","رسام"]];
pk("arabjobs","Jobs in Arabic Quiz","💼",["#f472b6","#500724"],"بالعربي","Read the job in English and pick its Arabic name.","Read the English job name and tap the Arabic word.",QJB,function(a){return a+" بالعربي؟"});
var QAJ=[["big","كبير"],["small","صغير"],["tall","طويل"],["short","قصير"],["fast","سريع"],["slow","بطيء"],["hot","سخن"],["cold","بارد"],["happy","مبسوط"],["sad","زعلان"],["strong","قوي"],["weak","ضعيف"],["new","جديد"],["old","قديم"],["clean","نظيف"],["dirty","وسخ"]];
pk("arabadjectives","Adjectives in Arabic Quiz","📏",["#38bdf8","#0c4a6e"],"بالعربي","Read the adjective in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QAJ,function(a){return a+" بالعربي؟"});
/* ---------- Quiz packs 20: days, months, time words in Arabic ---------- */
var QDY=[["Saturday","السبت"],["Sunday","الحد"],["Monday","الاتنين"],["Tuesday","التلات"],["Wednesday","الأربع"],["Thursday","الخميس"],["Friday","الجمعة"],["today","النهاردة"],["tomorrow","بكرة"],["yesterday","إمبارح"],["week","أسبوع"],["day","يوم"],["night","ليل"],["morning","صبح"],["evening","بالليل"],["weekend","الويك إند"]];
pk("arabdays","Days in Arabic Quiz","📅",["#f59e0b","#78350f"],"بالعربي","Read the day word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QDY,function(a){return a+" بالعربي؟"});
var QMO=[["January","يناير"],["February","فبراير"],["March","مارس"],["April","أبريل"],["May","مايو"],["June","يونيو"],["July","يوليو"],["August","أغسطس"],["September","سبتمبر"],["October","أكتوبر"],["November","نوفمبر"],["December","ديسمبر"],["month","شهر"],["year","سنة"],["season","فصل"],["calendar","تقويم"]];
pk("arabmonths","Months in Arabic Quiz","🗓️",["#38bdf8","#0c4a6e"],"بالعربي","Read the month in English and pick its Arabic name.","Read the English month and tap the Arabic name.",QMO,function(a){return a+" بالعربي؟"});
var QTM=[["hour","ساعة"],["minute","دقيقة"],["second","ثانية"],["early","بدري"],["late","متأخر"],["now","دلوقتي"],["later","بعدين"],["soon","قريب"],["always","دايمًا"],["never","أبدًا"],["sometimes","ساعات"],["noon","الضهر"],["midnight","نص الليل"],["morning","الصبح"],["week","أسبوع"],["year","سنة"]];
pk("arabtime","Time Words in Arabic Quiz","⏰",["#a78bfa","#2e1065"],"بالعربي","Read the time word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QTM,function(a){return a+" بالعربي؟"});
/* ---------- Quiz packs 21: greetings, emotions, birds in Arabic ---------- */
var QGR=[["hello","أهلا"],["thank you","شكرا"],["please","من فضلك"],["sorry","آسف"],["goodbye","مع السلامة"],["yes","أيوه"],["no","لأ"],["good morning","صباح الخير"],["good night","تصبح على خير"],["how are you","عامل إيه"],["excuse me","لو سمحت"],["congratulations","مبروك"],["welcome","أهلا بيك"],["good evening","مساء الخير"],["see you","أشوفك"],["take care","سلامتك"]];
pk("arabgreetings","Greetings in Arabic Quiz","👋",["#4ade80","#14532d"],"بالعربي","Read the greeting in English and pick its Arabic translation.","Read the English greeting and tap the Arabic one.",QGR,function(a){return a+" بالعربي؟"});
var QEM=[["happy","مبسوط"],["sad","زعلان"],["angry","غضبان"],["tired","تعبان"],["hungry","جوعان"],["thirsty","عطشان"],["scared","خايف"],["bored","زهقان"],["excited","متحمس"],["proud","فخور"],["shy","خجول"],["calm","هادي"],["worried","قلقان"],["sick","عيان"],["fine","كويس"],["sleepy","نعسان"]];
pk("arabemotions","Emotions in Arabic Quiz","😊",["#f472b6","#500724"],"بالعربي","Read the feeling in English and pick its Arabic word.","Read the English feeling and tap the Arabic word.",QEM,function(a){return a+" بالعربي؟"});
var QBI=[["eagle","نسر"],["owl","بومة"],["duck","بطة"],["pigeon","حمامة"],["parrot","ببغاء"],["peacock","طاووس"],["swan","بجعة"],["flamingo","فلامنجو"],["crow","غراب"],["falcon","صقر"],["stork","لقلق"],["seagull","نورس"],["rooster","ديك"],["turkey","ديك رومي"],["goose","وزة"],["canary","كناري"]];
pk("arabbirds","Birds in Arabic Quiz","🦅",["#fb923c","#7c2d12"],"بالعربي","Read the bird in English and pick its Arabic name.","Read the English bird and tap the Arabic name.",QBI,function(a){return a+" بالعربي؟"});
/* ---------- Flood It engine: flood the board to one color before moves run out ---------- */
function floodit(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🎨",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var n=S.n||12,k=S.k||5,limit=S.limit||22;
var PAL=["#ef4444","#fb923c","#facc15","#22c55e","#38bdf8","#a78bfa"].slice(0,k);
var board,moves,wins=0,state,t;
var cs=Math.min((W-40)/n,(H-150)/n),bx=(W-n*cs)/2,by=56;
var btns=[];for(var i=0;i<k;i++)btns.push({x:W*(i+.5)/k,y:H-48,r:24});
function reset(){board=[];for(var i=0;i<n*n;i++)board.push(Math.floor(Math.random()*k));moves=0;state="ready";t=0;api.score(wins)}
function region(){var c=board[0],seen={},q=[0],res=[];seen[0]=1;
while(q.length){var i=q.pop();res.push(i);var r=Math.floor(i/n),cc=i%n;
var nb=[[r-1,cc],[r+1,cc],[r,cc-1],[r,cc+1]];
for(var j=0;j<4;j++){var p=nb[j];if(p[0]<0||p[0]>=n||p[1]<0||p[1]>=n)continue;var u=p[0]*n+p[1];if(!seen[u]&&board[u]===c){seen[u]=1;q.push(u)}}}
return res}
function pick(c){if(c===board[0])return;
var reg=region();for(var i=0;i<reg.length;i++)board[reg[i]]=c;
moves++;sfx("click");
var filled=region().length;
if(filled===n*n){state="won";wins++;api.score(wins);api.best(wins);sfx("win");t=0}
else if(moves>=limit){state="over";api.best(wins);sfx("hurt");t=0}}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="play";return}
if(state==="won"||state==="over"){if(t>.6)reset();return}
var r=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r.left)*(W/r.width);
var cy=((e.touches?e.touches[0].clientY:e.clientY)-r.top)*(H/r.height);
for(var i=0;i<btns.length;i++){var b=btns[i];
if(Math.abs(cx-b.x)<b.r+8&&Math.abs(cy-b.y)<b.r+8){pick(i);return}}}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});reset();
var stop=loop(function(dt){t+=dt;
var filled=state==="ready"?0:region().length;
cv.dataset.state=state;cv.dataset.moves=moves;cv.dataset.filled=filled;cv.dataset.total=n*n;
cv.dataset.btns=btns.map(function(b){return (b.x/W).toFixed(3)}).join(",");cv.dataset.btny=(btns[0].y/H).toFixed(3);
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
for(var i=0;i<n*n;i++){var r=Math.floor(i/n),c=i%n;
x.fillStyle=PAL[board[i]];var pad=1.5;
rr(x,bx+c*cs+pad,by+r*cs+pad,cs-2*pad,cs-2*pad,3);x.fill()}
x.strokeStyle="#ffffff33";x.lineWidth=2;rr(x,bx-3,by-3,n*cs+6,n*cs+6,8);x.stroke();
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 20px system-ui";x.textAlign="center";
x.strokeText((S.mo||"Moves: ")+moves+"/"+limit,W/2,34);x.fillText((S.mo||"Moves: ")+moves+"/"+limit,W/2,34);
x.font="15px system-ui";x.fillText(Math.round(filled/(n*n)*100)+"%",W/2,by+n*cs+22);
for(var i=0;i<btns.length;i++){var b=btns[i];
x.fillStyle=PAL[i];x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.fill();
x.strokeStyle=i===board[0]?"#fff":"#ffffff44";x.lineWidth=i===board[0]?4:2;x.stroke()}
if(state==="ready"){x.fillStyle="#fffd";x.font="bold 22px system-ui";x.fillText(S.go||"Tap to start",W/2,by+n*cs/2)}
if(state==="won"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#4ade80";x.font="bold 30px system-ui";x.fillText(S.wint||"Flooded!",W/2,H/2-14);x.fillStyle="#fff";x.font="20px system-ui";x.fillText(S.again||"Tap for the next board",W/2,H/2+24)}
if(state==="over"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#fff";x.font="bold 30px system-ui";x.fillText(S.over||"Out of moves",W/2,H/2-14);x.font="20px system-ui";x.fillText(S.again2||"Tap to try again",W/2,H/2+24)}});
return function(){stop()}}})}
floodit({id:"floodit",title:"Flood It",n:12,k:5,limit:22,bg:["#0f172a","#1e3a8a"],grad:["#38bdf8","#1e3a8a"],desc:"Tap a color to flood the board from the corner. Make the whole board one color before your moves run out.",how:"Tap a color button at the bottom. The corner region and everything touching it takes that color and grows. Make the whole board one color within the move limit."});
floodit({id:"flooditbig",title:"Flood It: Big Board",n:16,k:6,limit:30,bg:["#0f172a","#4c1d95"],grad:["#c084fc","#4c1d95"],desc:"Flood It on a big 16 by 16 board with six colors. Plan your floods ahead.",how:"Tap a color button to flood the corner region. Make the whole board one color within the move limit. Bigger board, more colors, more planning."});
floodit({id:"floodithard",title:"Flood It: Tight Limit",n:12,k:6,limit:20,bg:["#0f172a","#7c2d12"],grad:["#fb923c","#7c2d12"],desc:"Flood It with six colors and a tight move limit. Every tap has to count.",how:"Tap a color button to flood the corner region. You have only 20 moves to make the whole board one color, so pick colors that swallow the most cells."});
floodit({id:"flooditar",title:"Flood It in Arabic",n:12,k:5,limit:22,bg:["#0f172a","#065f46"],grad:["#2dd4bf","#065f46"],mo:"محاولات: ",go:"اضغط للبدء",wint:"كسبت!",over:"خلصت المحاولات",again:"اضغط للوحة جديدة",again2:"اضغط عشان تحاول تاني",desc:"اضغط على لون عشان تغمر اللوحة من الركن. خلّي اللوحة كلها لون واحد قبل ما محاولاتك تخلص.",how:"اضغط على زرار لون تحت. المنطقة اللي في الركن وكل اللي لازق فيها بتاخد اللون ده وبتكبر. خلّي اللوحة كلها لون واحد جوّا عدد المحاولات."});
/* ---------- Pair memory themes: sports, sea animals, birds (EN-AR) ---------- */
PM.sports=[["football","كورة"],["basketball","كرة السلة"],["swimming","سباحة"],["running","جري"],["tennis","تنس"],["boxing","ملاكمة"],["cycling","عجلة"],["volleyball","كرة طائرة"],["handball","كرة يد"],["karate","كاراتيه"],["gymnastics","جمباز"],["wrestling","مصارعة"],["rowing","تجديف"],["diving","غطس"],["fencing","مبارزة"],["hockey","هوكي"]];
PM.sea=[["fish","سمكة"],["whale","حوت"],["dolphin","دولفين"],["shark","قرش"],["octopus","أخطبوط"],["crab","سلطعون"],["shrimp","جمبري"],["turtle","سلحفاة"],["starfish","نجمة البحر"],["jellyfish","قنديل بحر"],["seahorse","فرس البحر"],["squid","حبار"],["oyster","محار"],["lobster","استاكوزا"],["eel","أنقليس"],["coral","مرجان"]];
PM.birds=[["eagle","نسر"],["owl","بومة"],["duck","بطة"],["pigeon","حمامة"],["parrot","ببغاء"],["peacock","طاووس"],["swan","بجعة"],["flamingo","فلامنجو"],["crow","غراب"],["falcon","صقر"],["stork","لقلق"],["seagull","نورس"],["rooster","ديك"],["turkey","ديك رومي"],["goose","وزة"],["canary","كناري"]];
pairmem({id:"pmsports",title:"Memory Match: Sports Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.sports,desc:"Match English sports names with their Arabic words in a memory card game.",how:"Tap two cards. If an English sport and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmsea",title:"Memory Match: Sea Animals Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.sea,desc:"Match English sea animals with their Arabic words in a memory card game.",how:"Tap two cards. If an English sea animal and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmbirds",title:"Memory Match: Birds Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.birds,desc:"Match English bird names with their Arabic words in a memory card game.",how:"Tap two cards. If an English bird and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 22: insects, plants, hobbies in Arabic ---------- */
var QIN=[["ant","نملة"],["bee","نحلة"],["butterfly","فراشة"],["fly","ذبابة"],["mosquito","ناموسة"],["spider","عنكبوت"],["worm","دودة"],["beetle","خنفساء"],["grasshopper","جرادة"],["ladybug","دعسوقة"],["cockroach","صرصار"],["snail","حلزون"],["scorpion","عقرب"],["firefly","يراعة"],["mantis","فرس النبي"],["caterpillar","يرقة"]];
pk("arabinsects","Insects in Arabic Quiz","🐝",["#4ade80","#14532d"],"بالعربي","Read the insect in English and pick its Arabic name.","Read the English insect and tap the Arabic name.",QIN,function(a){return a+" بالعربي؟"});
var QPL=[["plant","نبات"],["flower","وردة"],["tree","شجرة"],["leaf","ورقة"],["grass","عشب"],["rose","جوري"],["sunflower","عباد الشمس"],["cactus","صبار"],["palm","نخلة"],["olive","زيتون"],["mint","نعناع"],["basil","ريحان"],["jasmine","ياسمين"],["wheat","قمح"],["corn","ذرة"],["cotton","قطن"]];
pk("arabplants","Plants in Arabic Quiz","🌿",["#38bdf8","#0c4a6e"],"بالعربي","Read the plant in English and pick its Arabic name.","Read the English plant and tap the Arabic name.",QPL,function(a){return a+" بالعربي؟"});
var QHO=[["reading","قراءة"],["drawing","رسم"],["singing","غنا"],["dancing","رقص"],["cooking","طبخ"],["fishing","صيد"],["photography","تصوير"],["traveling","سفر"],["writing","كتابة"],["gardening","زراعة"],["chess","شطرنج"],["camping","تخييم"],["hiking","مشي الجبال"],["music","موسيقى"],["painting","تلوين"],["games","لعب"]];
pk("arabhobbies","Hobbies in Arabic Quiz","🎨",["#fb923c","#7c2d12"],"بالعربي","Read the hobby in English and pick its Arabic word.","Read the English hobby and tap the Arabic word.",QHO,function(a){return a+" بالعربي؟"});
/* ---------- Pipe Connect engine: rotate tiles to rebuild the pipe network ---------- */
function rotm(m,k){for(;k>0;k--)m=((m<<1)|(m>>3))&15;return m}
function pipegame(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🔧",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var C=S.c||5,R=S.r||5;
var cs=Math.min((W-40)/C,(H-130)/R),bx=(W-C*cs)/2,by=44;
var base,rots,moves,solved=0,state,t;
function build(){base=[];for(var i=0;i<R*C;i++)base.push(0);
var seen={},fr=[],i;
seen[0]=1;fr.push([0,1,2]);fr.push([0,C,4]);
while(fr.length){
var j=Math.floor(Math.random()*fr.length);var e=fr.splice(j,1)[0];
var a=e[0],b=e[1],m=e[2];
if(seen[b])continue;
seen[b]=1;base[a]|=m;base[b]|=(m===1?4:m===4?1:m===2?8:2);
if(b%C>0&&!seen[b-1])fr.push([b,b-1,8]);
if(b%C<C-1&&!seen[b+1])fr.push([b,b+1,2]);
if(b-C>=0&&!seen[b-C])fr.push([b,b-C,1]);
if(b+C<R*C&&!seen[b+C])fr.push([b,b+C,4])}
rots=[];for(i=0;i<R*C;i++)rots.push(Math.floor(Math.random()*4));
var aligned=true;for(i=0;i<R*C;i++)if(rotm(base[i],rots[i])!==base[i]){aligned=false;break}
if(aligned)rots[Math.floor(Math.random()*R*C)]=1;
moves=0;state="ready";t=0;api.score(solved)}
function cur(i){return rotm(base[i],rots[i])}
function win(){for(var i=0;i<R*C;i++)if(cur(i)!==base[i])return false;return true}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="play";return}
if(state==="won"){if(t>.6)build();return}
var r=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r.left)*(W/r.width);
var cy=((e.touches?e.touches[0].clientY:e.clientY)-r.top)*(H/r.height);
var cc=Math.floor((cx-bx)/cs),rr_=Math.floor((cy-by)/cs);
if(cc<0||cc>=C||rr_<0||rr_>=R)return;
var i=rr_*C+cc;rots[i]=(rots[i]+1)%4;moves++;sfx("click");
if(win()){state="won";solved++;api.score(solved);api.best(solved);sfx("win");t=0}}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});build();
var stop=loop(function(dt){t+=dt;
cv.dataset.state=state;cv.dataset.moves=moves;cv.dataset.rots=rots.join(",");
cv.dataset.cell0=((bx+cs/2)/W).toFixed(3)+","+((by+cs/2)/H).toFixed(3);
cv.dataset.celln=((bx+(C-0.5)*cs)/W).toFixed(3)+","+((by+(R-0.5)*cs)/H).toFixed(3);
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 20px system-ui";x.textAlign="center";
var hdr=(S.mo||"Moves: ")+moves+(S.sv||"  ·  Solved: ")+solved;
x.strokeText(hdr,W/2,30);x.fillText(hdr,W/2,30);
for(var rr_=0;rr_<R;rr_++)for(var cc=0;cc<C;cc++){var i=rr_*C+cc,m=cur(i);
var px=bx+cc*cs,py=by+rr_*cs;
x.fillStyle=m===base[i]?"#22c55e22":"#ffffff10";rr(x,px+1,py+1,cs-2,cs-2,4);x.fill();
x.strokeStyle=m===base[i]?(S.ok||"#4ade80"):(S.pipe||"#38bdf8");x.lineWidth=Math.max(6,cs*.26);x.lineCap="round";
x.beginPath();var mx=px+cs/2,my=py+cs/2;
x.moveTo(mx,my);
if(m&1){x.moveTo(mx,my);x.lineTo(mx,py+2)}
if(m&2){x.moveTo(mx,my);x.lineTo(px+cs-2,my)}
if(m&4){x.moveTo(mx,my);x.lineTo(mx,py+cs-2)}
if(m&8){x.moveTo(mx,my);x.lineTo(px+2,my)}
x.stroke();
x.fillStyle=x.strokeStyle;x.beginPath();x.arc(mx,my,Math.max(4,cs*.14),0,7);x.fill()}
if(state==="ready"){x.fillStyle="#fffd";x.font="bold 21px system-ui";x.fillText(S.go||"Tap to start",W/2,H-24)}
if(state==="won"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#4ade80";x.font="bold 30px system-ui";x.fillText(S.wint||"Connected!",W/2,H/2-14);x.fillStyle="#fff";x.font="19px system-ui";x.fillText(S.again||"Tap for the next board",W/2,H/2+24)}});
return function(){stop()}}})}
pipegame({id:"pipeconnect",title:"Pipe Connect",c:5,r:5,bg:["#0f172a","#1e3a8a"],pipe:"#38bdf8",grad:["#38bdf8","#1e3a8a"],desc:"Rotate the pipe tiles until every pipe connects with no loose ends. A calm logic puzzle.",how:"Tap a tile to rotate it. Pipes glow green when they sit right. Connect the whole network to solve the board."});
pipegame({id:"pipemini",title:"Pipe Connect Mini",c:4,r:4,bg:["#0f172a","#14532d"],pipe:"#4ade80",grad:["#4ade80","#14532d"],desc:"Pipe Connect on a quick 4 by 4 board. A small puzzle for a short break.",how:"Tap a tile to rotate it. Pipes glow green when they sit right. Connect the whole network to solve the board."});
pipegame({id:"pipebig",title:"Pipe Connect: Tangle",c:7,r:7,bg:["#0f172a","#4c1d95"],pipe:"#c084fc",grad:["#c084fc","#4c1d95"],desc:"Pipe Connect on a tangled 7 by 7 board. Forty nine tiles between you and a full network.",how:"Tap a tile to rotate it. Work from the tiles that are already green and grow the solved region outward."});
pipegame({id:"pipear",title:"Pipe Connect in Arabic",c:5,r:5,bg:["#0f172a","#065f46"],pipe:"#2dd4bf",go:"اضغط للبدء",wint:"توصّلت!",again:"اضغط للوحة جديدة",mo:"محاولات: ",sv:"  ·  حليت: ",grad:["#2dd4bf","#065f46"],desc:"لفّ بلاطات المواسير لحد ما كل المواسير تتوصّل من غير أطراف مفتوحة. لغز هادي بيعتمد على المنطق.",how:"اضغط على البلاطة عشان تلفّها. المواسير بتنوّر أخضر لما تبقى في مكانها الصح. وصّل الشبكة كلها عشان تحل اللوحة."});
/* ---------- Pair memory themes: insects, plants, hobbies (EN-AR) ---------- */
PM.insects=[["ant","نملة"],["bee","نحلة"],["butterfly","فراشة"],["fly","ذبابة"],["mosquito","ناموسة"],["spider","عنكبوت"],["worm","دودة"],["beetle","خنفساء"],["grasshopper","جرادة"],["ladybug","دعسوقة"],["cockroach","صرصار"],["mantis","فرس النبي"],["caterpillar","يرقة"],["snail","حلزون"],["scorpion","عقرب"],["firefly","يراعة"]];
PM.plants=[["plant","نبات"],["flower","وردة"],["tree","شجرة"],["leaf","ورقة"],["grass","عشب"],["rose","جوري"],["sunflower","عباد الشمس"],["cactus","صبار"],["palm","نخلة"],["olive","زيتون"],["mint","نعناع"],["basil","ريحان"],["jasmine","ياسمين"],["wheat","قمح"],["corn","ذرة"],["cotton","قطن"]];
PM.hobbies=[["reading","قراءة"],["drawing","رسم"],["singing","غنا"],["dancing","رقص"],["cooking","طبخ"],["fishing","صيد"],["photography","تصوير"],["traveling","سفر"],["writing","كتابة"],["gardening","زراعة"],["chess","شطرنج"],["painting","تلوين"],["camping","تخييم"],["hiking","مشي الجبال"],["music","موسيقى"],["games","لعب"]];
pairmem({id:"pminsects",title:"Memory Match: Insects Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.insects,desc:"Match English insect names with their Arabic words in a memory card game.",how:"Tap two cards. If an English insect and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmplants",title:"Memory Match: Plants Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.plants,desc:"Match English plant names with their Arabic words in a memory card game.",how:"Tap two cards. If an English plant and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmhobbies",title:"Memory Match: Hobbies Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.hobbies,desc:"Match English hobby names with their Arabic words in a memory card game.",how:"Tap two cards. If an English hobby and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 23: vegetables, travel, health in Arabic ---------- */
var QVG=[["potato","بطاطس"],["tomato","طماطم"],["onion","بصل"],["garlic","ثوم"],["carrot","جزرة"],["cucumber","خيار"],["pepper","فلفل"],["eggplant","باذنجان"],["zucchini","كوسة"],["lettuce","خس"],["spinach","سبانخ"],["peas","بازلاء"],["beans","فاصوليا"],["mushroom","مشروم"],["cabbage","كرنب"],["parsley","بقدونس"]];
pk("arabvegetables","Vegetables in Arabic Quiz","🥕",["#fb923c","#7c2d12"],"بالعربي","Read the vegetable in English and pick its Arabic name.","Read the English vegetable and tap the Arabic name.",QVG,function(a){return a+" بالعربي؟"});
var QTR=[["ticket","تذكرة"],["passport","جواز سفر"],["airport","مطار"],["hotel","فندق"],["train","قطار"],["station","محطة"],["bag","شنطة"],["map","خريطة"],["taxi","تاكسي"],["visa","فيزا"],["tourist","سائح"],["trip","رحلة"],["beach","شاطئ"],["museum","متحف"],["guide","مرشد"],["camera","كاميرا"]];
pk("arabtravel","Travel Words in Arabic Quiz","✈️",["#38bdf8","#0c4a6e"],"بالعربي","Read the travel word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QTR,function(a){return a+" بالعربي؟"});
var QHE=[["medicine","دوا"],["hospital","مستشفى"],["pharmacy","صيدلية"],["fever","سخونية"],["cough","كحة"],["headache","صداع"],["pain","وجع"],["bandage","ضمادة"],["injection","حقنة"],["dentist","دكتور أسنان"],["rest","راحة"],["sleep","نوم"],["exercise","رياضة"],["vitamins","فيتامينات"],["appointment","ميعاد"],["emergency","طوارئ"]];
pk("arabhealth","Health Words in Arabic Quiz","🏥",["#f472b6","#500724"],"بالعربي","Read the health word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QHE,function(a){return a+" بالعربي؟"});
/* ---------- Mastermind engine: break the hidden color code ---------- */
function mastermind(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🎯",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var PAL=["#ef4444","#fb923c","#facc15","#22c55e","#38bdf8","#a78bfa","#f472b6","#94a3b8"].slice(0,S.k||6);
var n=S.n||4,limit=S.rows||10;
var secret,hist,cur,solved=0,over=false;
var board=el("div");board.style.cssText="display:flex;flex-direction:column;gap:8px;align-items:center;margin:8px 0";w.appendChild(board);
var curRow=el("div");curRow.style.cssText="display:flex;gap:10px;justify-content:center;margin:6px 0";w.appendChild(curRow);
var pal=el("div");pal.style.cssText="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:6px 0";w.appendChild(pal);
var ctrls=el("div");ctrls.style.cssText="display:flex;gap:10px;justify-content:center;margin-top:6px";w.appendChild(ctrls);
var slots=[];
function dot(color,sz){var d=el("div");d.style.cssText="width:"+sz+"px;height:"+sz+"px;border-radius:50%;background:"+(color||"#ffffff14")+";border:2px solid "+(color?"#0006":"#ffffff33");return d}
function drawInfo(){info.textContent=(S.rowt||"Row ")+(hist.length+1)+"/"+limit+(S.solt||"  ·  Solved: ")+solved}
function drawCur(){slots.forEach(function(s,i){s.style.background=cur[i]>-1?PAL[cur[i]]:"#ffffff14"})}
function addHist(g,pegs){var row=el("div");row.className="ms-row";row.style.cssText="display:flex;gap:10px;align-items:center";
var gwrap=el("div");gwrap.style.cssText="display:flex;gap:6px";
g.forEach(function(c){gwrap.appendChild(dot(PAL[c],26))});row.appendChild(gwrap);
var pw=el("div");pw.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:3px";
for(var i=0;i<n;i++){var p=el("div");p.className="ms-peg";
p.style.cssText="width:11px;height:11px;border-radius:50%;background:"+(i<pegs[0]?"#111827":i<pegs[0]+pegs[1]?"#f8fafc":"#ffffff14")+";border:1px solid #ffffff44";
pw.appendChild(p)}
row.appendChild(pw);board.appendChild(row)}
function build(){secret=[];for(var i=0;i<n;i++)secret.push(Math.floor(Math.random()*PAL.length));
hist=[];cur=[];for(var i=0;i<n;i++)cur.push(-1);
over=false;board.innerHTML="";drawInfo();drawCur();api.score(solved)}
function pegs(g){var ex=0,i;for(i=0;i<n;i++)if(g[i]===secret[i])ex++;
var cs={},cg={};for(i=0;i<n;i++){if(g[i]!==secret[i]){cs[secret[i]]=(cs[secret[i]]||0)+1;cg[g[i]]=(cg[g[i]]||0)+1}}
var cp=0;for(var k in cg)cp+=Math.min(cg[k],cs[k]||0);return [ex,cp]}
function submit(){if(over)return;
for(var i=0;i<n;i++)if(cur[i]<0){api.msg(S.fill||"Fill every slot first");return}
var pg=pegs(cur);addHist(cur.slice(),pg);hist.push(cur.slice());sfx("click");
if(pg[0]===n){over=true;solved++;api.score(solved);api.best(solved);sfx("win");api.msg(S.win||"Code broken! Tap Submit for a new round");cur=[];for(var i=0;i<n;i++)cur.push(-1);drawCur();
setTimeout(function(){if(over)build()},1600);return}
if(hist.length>=limit){over=true;sfx("hurt");api.msg(S.lose||"Out of rows! The code is shown above");
var rev=el("div");rev.style.cssText="display:flex;gap:6px;justify-content:center";
secret.forEach(function(c){rev.appendChild(dot(PAL[c],26))});board.appendChild(rev);
setTimeout(function(){if(over)build()},2600);return}
cur=[];for(var i=0;i<n;i++)cur.push(-1);drawCur();drawInfo()}
for(var i=0;i<n;i++)(function(i){var s=dot(null,44);s.className="ms-slot";s.style.cursor="pointer";
s.onclick=function(){if(over)return;cur[i]=-1;drawCur()};curRow.appendChild(s);slots.push(s)})(i);
PAL.forEach(function(c,ci){var b=dot(c,44);b.className="ms-pal";b.style.cursor="pointer";
b.onclick=function(){if(over)return;for(var i=0;i<n;i++)if(cur[i]<0){cur[i]=ci;sfx("click");drawCur();return}};
pal.appendChild(b)});
var go=el("button","btn",S.go||"Submit");go.className="btn ms-go";go.type="button";go.onclick=submit;ctrls.appendChild(go);
var clr=el("button","btn sec",S.clr||"Clear");clr.type="button";clr.onclick=function(){if(over)return;for(var i=0;i<n;i++)cur[i]=-1;drawCur()};ctrls.appendChild(clr);
build();api.msg(S.hint||"Guess the hidden code. Dark peg: right color, right place. Light peg: right color, wrong place.");
return function(){over=true}}})}
mastermind({id:"mastermind",title:"Mastermind",n:4,k:6,rows:10,grad:["#38bdf8","#1e3a8a"],desc:"Break the hidden 4-color code in 10 guesses. Pegs tell you how close each guess is.",how:"Tap colors to fill the slots, then Submit. A dark peg means right color in the right place; a light peg means right color in the wrong place. Break the code before the rows run out."});
mastermind({id:"mastermindeasy",title:"Mastermind Mini",n:3,k:5,rows:10,grad:["#4ade80","#14532d"],desc:"Mastermind with 3 slots and 5 colors. The gentle way to learn the game.",how:"Tap colors to fill the 3 slots, then Submit. A dark peg means right color in the right place; a light peg means right color, wrong place."});
mastermind({id:"mastermindhard",title:"Mastermind: Grand Master",n:5,k:8,rows:12,grad:["#c084fc","#4c1d95"],desc:"Mastermind with 5 slots and 8 colors. Twelve guesses for the toughest codes.",how:"Tap colors to fill the 5 slots, then Submit. Use the pegs to narrow down colors first, then positions. Duplicates are allowed."});
mastermind({id:"mastermindar",title:"Mastermind in Arabic",n:4,k:6,rows:10,go:"تأكيد",clr:"مسح",fill:"املأ كل الخانات الأول",win:"كسرت الكود! جولة جديدة جاية",lose:"خلصت المحاولات! الكود ظاهر فوق",hint:"خمّن الكود المخفي. الوتد الغامق: لون صح في مكان صح. الوتد الفاتح: لون صح في مكان غلط.",rowt:"صف ",solt:"  ·  كسرت: ",grad:["#2dd4bf","#065f46"],desc:"اكسر الكود المخفي من 4 ألوان في 10 محاولات. الوتاد بيقولك قريب قد إيه.",how:"اضغط على الألوان عشان تملأ الخانات، وبعدين تأكيد. الوتد الغامق يعني لون صح في مكان صح، والفاتح يعني لون صح في مكان غلط. اكسر الكود قبل ما الصفوف تخلص."});
/* ---------- Pair memory themes: emotions, greetings, vegetables (EN-AR) ---------- */
PM.emotions=[["happy","مبسوط"],["sad","زعلان"],["angry","غضبان"],["tired","تعبان"],["hungry","جوعان"],["thirsty","عطشان"],["scared","خايف"],["bored","زهقان"],["excited","متحمس"],["proud","فخور"],["shy","خجول"],["calm","هادي"],["worried","قلقان"],["sick","عيان"],["fine","كويس"],["sleepy","نعسان"]];
PM.greetings=[["hello","أهلا"],["thank you","شكرا"],["please","من فضلك"],["sorry","آسف"],["goodbye","مع السلامة"],["yes","أيوه"],["no","لأ"],["good morning","صباح الخير"],["good night","تصبح على خير"],["how are you","عامل إيه"],["excuse me","لو سمحت"],["congratulations","مبروك"],["welcome","أهلا بيك"],["good evening","مساء الخير"],["see you","أشوفك"],["take care","سلامتك"]];
PM.vegetables=[["potato","بطاطس"],["tomato","طماطم"],["onion","بصل"],["garlic","ثوم"],["carrot","جزرة"],["cucumber","خيار"],["pepper","فلفل"],["eggplant","باذنجان"],["zucchini","كوسة"],["lettuce","خس"],["spinach","سبانخ"],["peas","بازلاء"],["beans","فاصوليا"],["mushroom","مشروم"],["cabbage","كرنب"],["parsley","بقدونس"]];
pairmem({id:"pmemotions",title:"Memory Match: Emotions Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.emotions,desc:"Match English feelings with their Arabic words in a memory card game.",how:"Tap two cards. If an English feeling and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmgreetings",title:"Memory Match: Greetings Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.greetings,desc:"Match English greetings with their Arabic words in a memory card game.",how:"Tap two cards. If an English greeting and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmvegetables",title:"Memory Match: Vegetables Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.vegetables,desc:"Match English vegetables with their Arabic words in a memory card game.",how:"Tap two cards. If an English vegetable and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 24: furniture, stores, cooking in Arabic ---------- */
var QFU=[["table","ترابيزة"],["chair","كرسي"],["bed","سرير"],["sofa","أنتريه"],["window","شباك"],["lamp","أباجورة"],["mirror","مراية"],["shelf","رف"],["carpet","سجادة"],["curtain","ستارة"],["fridge","تلاجة"],["oven","فرن"],["washing machine","غسالة"],["fan","مروحة"],["heater","دفاية"],["wardrobe","دولاب"]];
pk("arabfurniture","Furniture in Arabic Quiz","🪑",["#fb923c","#7c2d12"],"بالعربي","Read the furniture word in English and pick its Arabic name.","Read the English word and tap the Arabic word.",QFU,function(a){return a+" بالعربي؟"});
var QST=[["market","سوق"],["bakery","فرن"],["bookstore","مكتبة"],["supermarket","سوبرماركت"],["butcher","جزارة"],["bank","بنك"],["post office","مكتب بريد"],["restaurant","مطعم"],["cafe","قهوة"],["gym","جيم"],["cinema","سينما"],["mosque","مسجد"],["church","كنيسة"],["barbershop","حلاقة"],["pharmacy","صيدلية"],["library","مكتبة عامة"]];
pk("arabstores","Places in Town in Arabic Quiz","🏪",["#4ade80","#14532d"],"بالعربي","Read the place in English and pick its Arabic name.","Read the English place and tap the Arabic name.",QST,function(a){return a+" بالعربي؟"});
var QCO=[["boil","اسلق"],["fry","اقلي"],["bake","اخبز"],["cut","قطّع"],["mix","اخلط"],["add","ضيف"],["taste","دوق"],["serve","قدّم"],["peel","قشّر"],["wash","اغسل"],["pour","صب"],["stir","قلّب"],["grate","ابشر"],["freeze","جمّد"],["melt","سيّح"],["season","تبّل"]];
pk("arabcooking","Cooking Verbs in Arabic Quiz","🍳",["#f472b6","#500724"],"بالعربي","Read the cooking verb in English and pick its Arabic translation.","Read the English verb and tap the Arabic one.",QCO,function(a){return a+" بالعربي؟"});
/* ---------- Sokoban engine: push every box onto a target ---------- */
function sokoban(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"📦",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var W=320,H=320,cv=canvas(w,W,H),x=cv.getContext("2d");
var pad=el("div");pad.style.cssText="display:grid;grid-template-columns:repeat(3,52px);gap:6px;justify-content:center;margin-top:8px";w.appendChild(pad);
var LVL=S.levels,li=0,moves,solved=0,hist,over=false;
var walls,targets,boxes,pl,LC,LR;
function load(i){var rows=LVL[i%LVL.length];LR=rows.length;LC=0;rows.forEach(function(r){LC=Math.max(LC,r.length)});
walls={};targets={};boxes={};pl=null;
rows.forEach(function(r,y){for(var xx=0;xx<r.length;xx++){var c=r[xx],k=xx+","+y;
if(c==="#")walls[k]=1;
if(c==="."||c==="*"||c==="+")targets[k]=1;
if(c==="$"||c==="*")boxes[k]=1;
if(c==="@"||c==="+")pl=[xx,y]}});
moves=0;hist=[];over=false;draw()}
function left(){var n=0;for(var k in targets)if(!boxes[k])n++;return n}
function key(p){return p[0]+","+p[1]}
function move(dx,dy){if(over)return;
var np=[pl[0]+dx,pl[1]+dy],k=key(np);
if(walls[k])return;
var push=null;
if(boxes[k]){var bp=[np[0]+dx,np[1]+dy],bk=key(bp);
if(walls[bk]||boxes[bk])return;push=[k,bk]}
hist.push([pl.slice(),push]);
if(push){delete boxes[push[0]];boxes[push[1]]=1}
pl=np;moves++;sfx(push?"coin":"click");
if(left()===0){solved++;api.score(solved);api.best(solved);sfx("win");over=true;
api.msg(S.win||"Level clear! Next one coming");
setTimeout(function(){li++;load(li);api.msg(S.hint||"Push every box onto a target square")},1400)}
draw()}
function undo(){if(!hist.length||over)return;
var h=hist.pop();pl=h[0];
if(h[1]){delete boxes[h[1][1]];boxes[h[1][0]]=1}
moves--;sfx("click");draw()}
function draw(){var cs=Math.min((W-20)/LC,(H-20)/LR),bx=(W-LC*cs)/2,by=(H-LR*cs)/2;
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
info.textContent=(S.lv||"Level ")+(li%LVL.length+1)+"/"+LVL.length+(S.mo||"  ·  Moves: ")+moves+(S.sv||"  ·  Solved: ")+solved;
cv.dataset.state=over?"won":"play";cv.dataset.moves=moves;cv.dataset.left=left();cv.dataset.px=pl[0];cv.dataset.py=pl[1];cv.dataset.lvl=li%LVL.length;
var y,xx;
for(y=0;y<LR;y++)for(xx=0;xx<LC;xx++){var k=xx+","+y;
if(walls[k]){x.fillStyle=S.wall||"#475569";rr(x,bx+xx*cs+1,by+y*cs+1,cs-2,cs-2,4);x.fill()}
else{x.fillStyle="#ffffff08";x.fillRect(bx+xx*cs+1,by+y*cs+1,cs-2,cs-2);
if(targets[k]){x.strokeStyle=S.tc||"#facc15";x.lineWidth=2;x.beginPath();x.arc(bx+(xx+.5)*cs,by+(y+.5)*cs,cs*.14,0,7);x.stroke()}}}
for(var k in boxes){var p=k.split(",");xx=+p[0];y=+p[1];
x.fillStyle=targets[k]?(S.bok||"#22c55e"):(S.box||"#b45309");
rr(x,bx+xx*cs+cs*.12,by+y*cs+cs*.12,cs*.76,cs*.76,5);x.fill();
x.strokeStyle="#0005";x.lineWidth=2;x.stroke()}
x.fillStyle=S.p1||"#38bdf8";x.beginPath();x.arc(bx+(pl[0]+.5)*cs,by+(pl[1]+.5)*cs,cs*.32,0,7);x.fill();
x.fillStyle="#fff";x.beginPath();x.arc(bx+(pl[0]+.4)*cs,by+(pl[1]+.42)*cs,cs*.06,0,7);x.arc(bx+(pl[0]+.6)*cs,by+(pl[1]+.42)*cs,cs*.06,0,7);x.fill()}
var padDef=[[1,0,"▲","0,-1"],[0,1,"◀","-1,0"],[1,1,"▼","0,1"],[2,1,"▶","1,0"]];
padDef.forEach(function(d){var b=el("button","btn sec sk-b",d[2]);b.type="button";b.dataset.d=d[3];
b.style.cssText="width:52px;height:52px;padding:0;font-size:20px";
b.style.gridColumn=d[0]+1;b.style.gridRow=d[1]+1;
var dd=d[3].split(",");b.onclick=function(){move(+dd[0],+dd[1])};pad.appendChild(b)});
var ub=el("button","btn sec",S.undo||"Undo");ub.type="button";ub.style.cssText="grid-column:1/4;height:40px;margin-top:2px";ub.onclick=undo;pad.appendChild(ub);
var kd=function(e){var m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
if(m){e.preventDefault();move(m[0],m[1])}};
document.addEventListener("keydown",kd);
var tsx=0,tsy=0;
cv.addEventListener("touchstart",function(e){tsx=e.touches[0].clientX;tsy=e.touches[0].clientY},{passive:true});
cv.addEventListener("touchend",function(e){var dx=e.changedTouches[0].clientX-tsx,dy=e.changedTouches[0].clientY-tsy;
if(Math.abs(dx)<24&&Math.abs(dy)<24)return;
if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1,0);else move(0,dy>0?1:-1)});
load(0);api.score(0);api.msg(S.hint||"Push every box onto a target square");
return function(){document.removeEventListener("keydown",kd)}}})}
var SK_E=[["#####","#@$.#","#####"],["######","#    #","# @$ #","#  . #","######"],["#######","#     #","# $$$ #","# ... #","#  @  #","#######"]];
var SK_B=[["########","#      #","# $$   #","#  @   #","# ..   #","########"],["#######","#     #","# $$$ #","# . . #","#  .  #","#  @  #","#######"],["#######","#     #","# $ $ #","# .@. #","# $ $ #","# . . #","#######"],["#######","#.    #","# $$$ #","#.@   #","#.    #","#######"]];
var SK_H=[["########","#  #   #","# .$@  #","#  $$  #","#  ..  #","########"],["########","#      #","# .$.  #","#  $@$ #","#  .   #","########"],["########","#     ##","# $ $  #","# .#.  #","# $@   #","# .   ##","########"],["########","#      #","# $$$  #","#  @   #","# . .  #","#  .   #","########"]];
sokoban({id:"sokoban",title:"Sokoban",levels:SK_B,bg:["#0f172a","#1e3a8a"],grad:["#38bdf8","#1e3a8a"],desc:"Push every box onto a target square. The classic warehouse puzzle, with undo for your mistakes.",how:"Move with the arrow buttons, arrow keys, or a swipe. Push boxes onto the target circles. You can only push, never pull, so think before you shove. Undo takes back your last move."});
sokoban({id:"sokobaneasy",title:"Sokoban: First Steps",levels:SK_E,bg:["#0f172a","#14532d"],grad:["#4ade80","#14532d"],box:"#65a30d",desc:"Sokoban with gentle starter levels. Learn to push, plan, and never trap a box.",how:"Move with the arrow buttons, arrow keys, or a swipe. Push each box onto a target circle. Boxes only move forward, so keep them away from walls and corners."});
sokoban({id:"sokobanhard",title:"Sokoban: Warehouse Master",levels:SK_H,bg:["#0f172a","#4c1d95"],grad:["#c084fc","#4c1d95"],desc:"Sokoban levels that fight back. Tight rooms, many boxes, no wasted moves.",how:"Move with the arrow buttons, arrow keys, or a swipe. Plan the order before you push: a box in a corner is stuck forever. Undo saves one mistake at a time."});
sokoban({id:"sokobanar",title:"Sokoban in Arabic",levels:SK_B,bg:["#0f172a","#065f46"],grad:["#2dd4bf","#065f46"],undo:"تراجع",win:"خلصت المرحلة! الجاية جاية",hint:"ادفع كل صندوق على مربع الهدف",lv:"مرحلة ",mo:"  ·  حركات: ",sv:"  ·  خلصت: ",desc:"ادفع كل صندوق على دايرة الهدف. لعبة المخزن الكلاسيكية، وفيه زرار تراجع.",how:"اتحرك بأسهم الشاشة أو أسهم الكيبورد أو اسحب على اللوحة. ادفع الصناديق على دواير الهدف. بتقدر تدفع بس، مش تسحب، ففكر قبل ما تزق. زرار تراجع بيرجع آخر حركة."});
/* ---------- Pair memory themes: travel, health, stores (EN-AR) ---------- */
PM.travel=[["ticket","تذكرة"],["passport","جواز سفر"],["airport","مطار"],["hotel","فندق"],["train","قطار"],["station","محطة"],["bag","شنطة"],["map","خريطة"],["taxi","تاكسي"],["visa","فيزا"],["tourist","سائح"],["trip","رحلة"],["beach","شاطئ"],["museum","متحف"],["guide","مرشد"],["camera","كاميرا"]];
PM.health=[["medicine","دوا"],["hospital","مستشفى"],["pharmacy","صيدلية"],["fever","سخونية"],["cough","كحة"],["headache","صداع"],["pain","وجع"],["bandage","ضمادة"],["injection","حقنة"],["dentist","دكتور أسنان"],["rest","راحة"],["sleep","نوم"],["exercise","رياضة"],["vitamins","فيتامينات"],["appointment","ميعاد"],["emergency","طوارئ"]];
PM.stores=[["market","سوق"],["bakery","فرن"],["bookstore","مكتبة"],["supermarket","سوبرماركت"],["butcher","جزارة"],["bank","بنك"],["post office","مكتب بريد"],["restaurant","مطعم"],["cafe","قهوة"],["gym","جيم"],["cinema","سينما"],["mosque","مسجد"],["church","كنيسة"],["barbershop","حلاقة"],["pharmacy","صيدلية"],["library","مكتبة عامة"]];
pairmem({id:"pmtravel",title:"Memory Match: Travel Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.travel,desc:"Match English travel words with their Arabic words in a memory card game.",how:"Tap two cards. If an English travel word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmhealth",title:"Memory Match: Health Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.health,desc:"Match English health words with their Arabic words in a memory card game.",how:"Tap two cards. If an English health word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmstores",title:"Memory Match: Places in Town Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.stores,desc:"Match English places around town with their Arabic words in a memory card game.",how:"Tap two cards. If an English place and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 25: money, city, restaurant in Arabic ---------- */
var QMO=[["pound","جنيه"],["wallet","محفظة"],["price","سعر"],["cheap","رخيص"],["expensive","غالي"],["change","فكة"],["receipt","إيصال"],["discount","خصم"],["bill","فاتورة"],["cash","كاش"],["card","كارت"],["seller","بياع"],["customer","زبون"],["offer","عرض"],["free","ببلاش"],["salary","مرتب"]];
pk("arabmoney","Money Words in Arabic Quiz","💰",["#4ade80","#14532d"],"بالعربي","Read the money word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QMO,function(a){return a+" بالعربي؟"});
var QCI=[["street","شارع"],["square","ميدان"],["bridge","كوبري"],["traffic light","إشارة"],["sidewalk","رصيف"],["building","عمارة"],["corner","ناصية"],["neighborhood","حي"],["downtown","وسط البلد"],["bus stop","موقف"],["metro","مترو"],["tunnel","نفق"],["roundabout","دوار"],["alley","زقاق"],["sign","لافتة"],["crowd","زحمة"]];
pk("arabcity","City Words in Arabic Quiz","🏙️",["#38bdf8","#0c4a6e"],"بالعربي","Read the city word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QCI,function(a){return a+" بالعربي؟"});
var QRE=[["menu","منيو"],["waiter","جرسون"],["order","أوردر"],["bill","الحساب"],["tip","بقشيش"],["plate","طبق"],["glass","كوباية"],["spoon","معلقة"],["fork","شوكة"],["knife","سكينة"],["napkin","فوطة"],["appetizer","مقبلات"],["dessert","حلو"],["drink","مشروب"],["chef","شيف"],["reservation","حجز"]];
pk("arabrestaurant","Restaurant Words in Arabic Quiz","🍽️",["#fb923c","#7c2d12"],"بالعربي","Read the restaurant word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QRE,function(a){return a+" بالعربي؟"});
/* ---------- Battleship engine: sink the hidden fleet ---------- */
function battleship(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🚢",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var n=S.n||8,SHIPS=S.ships||[3,2,2];
var sz=Math.min(48,Math.floor(300/n));
var enemy=el("div");enemy.style.cssText="display:grid;grid-template-columns:repeat("+n+","+sz+"px);gap:3px;justify-content:center";w.appendChild(enemy);
var lbl=el("div","pzi",S.yours||"Your fleet");lbl.style.marginTop="8px";w.appendChild(lbl);
var mine=el("div");mine.style.cssText="display:grid;grid-template-columns:repeat("+n+","+sz+"px);gap:3px;justify-content:center";w.appendChild(mine);
var eShips,pShips,eTried,pTried,wins=0,over,aiQ,ecells=[];
function place(){var g={};
SHIPS.forEach(function(L){var ok=false,tries=0;
while(!ok&&tries<200){tries++;
var horiz=Math.random()<.5,x0=Math.floor(Math.random()*n),y0=Math.floor(Math.random()*n),cells=[],bad=false;
for(var i=0;i<L;i++){var x=horiz?x0+i:x0,y=horiz?y0:y0+i;
if(x>=n||y>=n||g[x+","+y]){bad=true;break}cells.push(x+","+y)}
if(!bad){cells.forEach(function(k){g[k]=1});ok=true}}});
return g}
function drawMine(){mine.innerHTML="";
for(var y=0;y<n;y++)for(var x=0;x<n;x++){var k=x+","+y,d=el("div");
var bg="#1e3a8a44",txt="";
if(pShips[k]){bg="#64748b"}
if(pTried[k]){bg=pShips[k]?"#dc2626":"#334155";txt=pShips[k]?"💥":"·"}
d.style.cssText="width:"+sz+"px;height:"+sz+"px;border-radius:6px;background:"+bg+";display:flex;align-items:center;justify-content:center;font-size:"+Math.floor(sz*.5)+"px;color:#cbd5e1";
d.textContent=txt;mine.appendChild(d)}}
function leftIn(fleet,tried){var c=0;for(var k in fleet)if(!tried[k])c++;return c}
function end(won){over=true;
if(won){wins++;api.score(wins);api.best(wins);sfx("win");api.msg(S.win||"Fleet sunk! New battle starting")}
else{sfx("hurt");api.msg(S.lose||"Your fleet sank! New battle starting")}
setTimeout(build,2200)}
function aiFire(){if(over)return;
if(!aiQ.length){var opts=[];
for(var y=0;y<n;y++)for(var x=0;x<n;x++)if(!pTried[x+","+y])opts.push(x+","+y);
aiQ.push(opts[Math.floor(Math.random()*opts.length)])}
var k=aiQ.shift();pTried[k]=1;
var p=k.split(","),x=+p[0],y=+p[1];
if(pShips[k]){sfx("hurt");
[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var nk=(x+d[0])+","+(y+d[1]);
if(x+d[0]>=0&&x+d[0]<n&&y+d[1]>=0&&y+d[1]<n&&!pTried[nk])aiQ.push(nk)})}
else sfx("click");
drawMine();
if(leftIn(pShips,pTried)===0){end(false);return}
syncData()}
function fire(e2){if(over)return;
var k=e2.dataset.k;if(eTried[k])return;
eTried[k]=1;
if(eShips[k]){e2.style.background="#dc2626";e2.textContent="💥";sfx("coin")}
else{e2.style.background="#334155";e2.textContent="·";sfx("click")}
if(leftIn(eShips,eTried)===0){end(true);return}
setTimeout(aiFire,450);syncData()}
function syncData(){w.dataset.state=over?"over":"play";w.dataset.eleft=leftIn(eShips,eTried);w.dataset.pleft=leftIn(pShips,pTried);
w.dataset.shots=Object.keys(eTried).length;
info.textContent=(S.lt||"Enemy cells left: ")+leftIn(eShips,eTried)+(S.wn||"  ·  Battles won: ")+wins}
function build(){eShips=place();pShips=place();eTried={};pTried={};aiQ=[];over=false;
enemy.innerHTML="";ecells=[];
for(var y=0;y<n;y++)for(var x=0;x<n;x++){(function(x,y){var b=el("button","bs-e","");b.type="button";b.dataset.k=x+","+y;
b.style.cssText="width:"+sz+"px;height:"+sz+"px;border-radius:6px;border:0;background:#0ea5e966;cursor:pointer;font-size:"+Math.floor(sz*.5)+"px";
b.onclick=function(){fire(b)};enemy.appendChild(b);ecells.push(b)})(x,y)}
drawMine();syncData()}
build();api.score(0);api.msg(S.hint||"Tap the top grid to fire. Sink the whole hidden fleet before it sinks yours.");
return function(){over=true}}})}
battleship({id:"battleship",title:"Battleship",n:8,ships:[3,2,2],grad:["#38bdf8","#1e3a8a"],desc:"Tap the sea grid to fire and sink the hidden fleet before it sinks yours. Classic naval strategy.",how:"Tap a square on the top grid to fire. Explosions are hits. Fire where hits cluster: ships are straight lines. Sink all three enemy ships before yours go down."});
battleship({id:"battlemini",title:"Battleship: Quick Skirmish",n:6,ships:[3,2],grad:["#4ade80","#14532d"],desc:"Battleship on a small 6 by 6 sea. Two ships, fast battles, same tactics.",how:"Tap a square on the top grid to fire. Ships are straight lines, so chase your hits. Sink both enemy ships first."});
battleship({id:"battlebig",title:"Battleship: Full Fleet",n:10,ships:[4,3,3,2],grad:["#c084fc","#4c1d95"],desc:"Battleship on a full 10 by 10 ocean with a four-ship fleet. The complete hunt.",how:"Tap a square on the top grid to fire. Sweep in a spaced pattern to find ships, then close in on hits. Sink all four enemy ships first."});
battleship({id:"battlear",title:"Battleship in Arabic",n:8,ships:[3,2,2],yours:"أسطولك",win:"غرّقت الأسطول! معركة جديدة بتبدأ",lose:"أسطولك غرق! معركة جديدة بتبدأ",hint:"اضغط على الشبكة اللي فوق عشان تضرب. اغرق الأسطول المخفي قبل ما يغرقك.",lt:"خلايا العدو الباقية: ",wn:"  ·  معارك كسبتها: ",grad:["#2dd4bf","#065f46"],desc:"اضغط على شبكة البحر عشان تضرب وتغرق الأسطول المخفي قبل ما يغرق أسطولك.",how:"اضغط على مربع في الشبكة اللي فوق عشان تضرب. الانفجارات معناها إصابة. السفن خطوط مستقيمة، فكمّل حوالين الإصابات. اغرق سفن العدو التلاتة الأول."});
/* ---------- Pair memory themes: cooking, furniture, money (EN-AR) ---------- */
PM.cooking=[["boil","اسلق"],["fry","اقلي"],["bake","اخبز"],["cut","قطّع"],["mix","اخلط"],["add","ضيف"],["taste","دوق"],["serve","قدّم"],["peel","قشّر"],["wash","اغسل"],["pour","صب"],["stir","قلّب"],["grate","ابشر"],["freeze","جمّد"],["melt","سيّح"],["season","تبّل"]];
PM.furniture=[["table","ترابيزة"],["chair","كرسي"],["bed","سرير"],["sofa","أنتريه"],["window","شباك"],["lamp","أباجورة"],["mirror","مراية"],["shelf","رف"],["carpet","سجادة"],["curtain","ستارة"],["fridge","تلاجة"],["oven","فرن"],["washing machine","غسالة"],["fan","مروحة"],["heater","دفاية"],["wardrobe","دولاب"]];
PM.money=[["pound","جنيه"],["wallet","محفظة"],["price","سعر"],["cheap","رخيص"],["expensive","غالي"],["change","فكة"],["receipt","إيصال"],["discount","خصم"],["bill","فاتورة"],["cash","كاش"],["card","كارت"],["shop","محل"],["seller","بياع"],["customer","زبون"],["market","سوق"],["offer","عرض"]];
pairmem({id:"pmcooking",title:"Memory Match: Cooking Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.cooking,desc:"Match English cooking verbs with their Arabic words in a memory card game.",how:"Tap two cards. If an English cooking verb and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmfurniture",title:"Memory Match: Furniture Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.furniture,desc:"Match English furniture words with their Arabic words in a memory card game.",how:"Tap two cards. If an English furniture word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmmoney",title:"Memory Match: Money Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.money,desc:"Match English money words with their Arabic words in a memory card game.",how:"Tap two cards. If an English money word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 26: cars, shopping, school subjects in Arabic ---------- */
var QCA=[["engine","موتور"],["wheel","عجل"],["brakes","فرامل"],["steering wheel","دركسيون"],["trunk","شنطة العربية"],["license","رخصة"],["fuel","بنزين"],["oil","زيت"],["tire","كاوتش"],["headlight","نور العربية"],["horn","كلكس"],["key","مفتاح"],["garage","جراج"],["seat belt","حزام الأمان"],["speed","سرعة"],["driver","سواق"]];
pk("arabcars","Car Words in Arabic Quiz","🚗",["#38bdf8","#0c4a6e"],"بالعربي","Read the car word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QCA,function(a){return a+" بالعربي؟"});
var QSH=[["cart","عربية التسوق"],["queue","طابور"],["cashier","كاشير"],["size","مقاس"],["sale","تخفيضات"],["return","مرتجع"],["exchange","استبدال"],["warranty","ضمان"],["delivery","توصيل"],["pay","ادفع"],["try on","قيس"],["fitting room","غرفة القياس"],["receipt","إيصال"],["bag","كيس"],["brand","ماركة"],["new collection","تشكيلة جديدة"]];
pk("arabshopping","Shopping Words in Arabic Quiz","🛍️",["#f472b6","#500724"],"بالعربي","Read the shopping word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QSH,function(a){return a+" بالعربي؟"});
var QSU=[["math","رياضيات"],["science","علوم"],["history","تاريخ"],["geography","جغرافيا"],["art","رسم"],["arabic","لغة عربية"],["english","لغة إنجليزية"],["PE","ألعاب"],["computer","حاسب"],["chemistry","كيمياء"],["physics","فيزياء"],["biology","أحياء"],["religion","دين"],["social studies","دراسات"],["music","موسيقى"],["library","مكتبة"]];
pk("arabsubjects","School Subjects in Arabic Quiz","📚",["#4ade80","#14532d"],"بالعربي","Read the school subject in English and pick its Arabic name.","Read the English subject and tap the Arabic name.",QSU,function(a){return a+" بالعربي؟"});
/* ---------- Dots and Boxes engine: claim more boxes than the AI ---------- */
function dotsboxes(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"✏️",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=380,cv=canvas(st,W,H),x=cv.getContext("2d");
var d=S.d||5,cs=(W-60)/(d-1),bx0=30,by0=60;
var hE,vE,owner,turn,pscore,ascore,state,wins=0,t;
function reset(){hE={};vE={};owner={};turn=0;pscore=0;ascore=0;state="play";t=0;api.score(wins)}
function boxEdges(bx,by){return [["h",by,bx],["h",by+1,bx],["v",by,bx],["v",by,bx+1]]}
function boxCount(bx,by){var c=0;boxEdges(bx,by).forEach(function(e){var g=e[0]==="h"?hE:vE;if(g[e[1]+","+e[2]])c++});return c}
function place(side,xx,yy){var g=side==="h"?hE:vE,k=xx+","+yy;
if(g[k])return false;g[k]=1;sfx("click");
var got=0;
if(side==="h"){[[xx,yy-1],[xx,yy]].forEach(function(b){if(b[1]>=0&&b[1]<d-1&&b[0]>=0&&b[0]<d-1&&boxCount(b[0],b[1])===4){owner[b[0]+","+b[1]]=turn;got++}})}
else{[[xx-1,yy],[xx,yy]].forEach(function(b){if(b[1]>=0&&b[1]<d-1&&b[0]>=0&&b[0]<d-1&&boxCount(b[0],b[1])===4){owner[b[0]+","+b[1]]=turn;got++}})}
if(turn===0)pscore+=got;else ascore+=got;
var total=2*d*(d-1);
if(Object.keys(hE).length+Object.keys(vE).length>=total){state="over";t=0;
var won=pscore>ascore;
if(won){wins++;api.score(wins);api.best(wins);sfx("win")}
return true}
if(!got)turn=1-turn;
return true}
function aiMoves(){if(state!=="play"||turn!==1)return;
var sides=["h","v"],taking=null,safe=[],risky=[],si,xx,yy;
for(si=0;si<2;si++)for(var y=0;y<d;y++)for(var x2=0;x2<d-1;x2++){
var side=sides[si],g=side==="h"?hE:vE;
var ex=side==="h"?x2:y,ey=side==="h"?y:x2;
if(g[ex+","+ey])continue;
var makes3=false,takes=false;
var adj=side==="h"?[[x2,y-1],[x2,y]]:[[y-1,x2],[y,x2]];
for(var ai2=0;ai2<2;ai2++){var b=adj[ai2];
if(b[0]>=0&&b[0]<d-1&&b[1]>=0&&b[1]<d-1){var c=boxCount(b[0],b[1]);
if(c===3)takes=true;else if(c===2)makes3=true}}
if(takes){taking=[side,side==="h"?x2:y,side==="h"?y:x2];break}
if(makes3)risky.push([side,ex,ey]);else safe.push([side,ex,ey])}
var mv=taking||(safe.length?safe[Math.floor(Math.random()*safe.length)]:risky[Math.floor(Math.random()*risky.length)]);
if(mv)place(mv[0],mv[1],mv[2]);
if(state==="play"&&turn===1)setTimeout(aiMoves,450)}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="over"){if(t>.8)reset();return}
if(turn!==0)return;
var r=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r.left)*(W/r.width);
var cy=((e.touches?e.touches[0].clientY:e.clientY)-r.top)*(H/r.height);
var best=null,bd=1e9,xx,yy;
for(yy=0;yy<d;yy++)for(xx=0;xx<d-1;xx++){if(hE[xx+","+yy])continue;
var mx=bx0+(xx+.5)*cs,my=by0+yy*cs,dd=(cx-mx)*(cx-mx)+(cy-my)*(cy-my);
if(dd<bd){bd=dd;best=["h",xx,yy]}}
for(yy=0;yy<d-1;yy++)for(xx=0;xx<d;xx++){if(vE[xx+","+yy])continue;
var mx=bx0+xx*cs,my=by0+(yy+.5)*cs,dd=(cx-mx)*(cx-mx)+(cy-my)*(cy-my);
if(dd<bd){bd=dd;best=["v",xx,yy]}}
if(best&&bd<(cs*.55)*(cs*.55)){place(best[0],best[1],best[2]);
if(state==="play"&&turn===1)setTimeout(aiMoves,500)}}
reset();
var stop=loop(function(dt){t+=dt;
var xx,yy;
cv.dataset.state=state;cv.dataset.edges=Object.keys(hE).length+Object.keys(vE).length;
cv.dataset.total=2*d*(d-1);cv.dataset.ps=pscore;cv.dataset.as=ascore;cv.dataset.turn=turn;
cv.dataset.grid=(bx0/W).toFixed(3)+","+(by0/H).toFixed(3)+","+(cs/W).toFixed(3)+","+(cs/H).toFixed(3);
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 20px system-ui";x.textAlign="center";
var hdr=(S.you||"You: ")+pscore+(S.ai||"  ·  AI: ")+ascore;
x.strokeText(hdr,W/2,30);x.fillText(hdr,W/2,30);
var bx,by;
for(by=0;by<d-1;by++)for(bx=0;bx<d-1;bx++){var o=owner[bx+","+by];
if(o!=null){x.fillStyle=o===0?(S.pc||"#38bdf8")+"66":(S.ac||"#f87171")+"66";
x.fillRect(bx0+bx*cs+3,by0+by*cs+3,cs-6,cs-6)}}
x.lineCap="round";
for(yy=0;yy<d;yy++)for(var xh=0;xh<d-1;xh++){var k=xh+","+yy;
x.strokeStyle=hE[k]?"#f8fafc":"#ffffff22";x.lineWidth=hE[k]?6:3;
x.beginPath();x.moveTo(bx0+xh*cs,by0+yy*cs);x.lineTo(bx0+(xh+1)*cs,by0+yy*cs);x.stroke()}
for(var yv=0;yv<d-1;yv++)for(xx=0;xx<d;xx++){var k=xx+","+yv;
x.strokeStyle=vE[k]?"#f8fafc":"#ffffff22";x.lineWidth=vE[k]?6:3;
x.beginPath();x.moveTo(bx0+xx*cs,by0+yv*cs);x.lineTo(bx0+xx*cs,by0+(yv+1)*cs);x.stroke()}
for(yy=0;yy<d;yy++)for(xx=0;xx<d;xx++){x.fillStyle="#f8fafc";x.beginPath();x.arc(bx0+xx*cs,by0+yy*cs,5,0,7);x.fill()}
if(state==="over"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle=pscore>ascore?"#4ade80":pscore<ascore?"#f87171":"#facc15";
x.font="bold 30px system-ui";x.fillText(pscore>ascore?(S.wint||"You win!"):pscore<ascore?(S.loset||"AI wins"):(S.drawt||"Draw!"),W/2,H/2-14);
x.fillStyle="#fff";x.font="19px system-ui";x.fillText(S.again||"Tap to play again",W/2,H/2+24)}});
return function(){stop()}}})}
dotsboxes({id:"dotsboxes",title:"Dots and Boxes",d:5,bg:["#0f172a","#1e3a8a"],grad:["#38bdf8","#1e3a8a"],desc:"Draw lines between dots. Complete a box to claim it and go again. Beat the AI on boxes.",how:"Tap between two dots to draw a line. When your line closes a box, you claim it and take another turn. Most boxes at the end wins."});
dotsboxes({id:"dotsmini",title:"Dots and Boxes Mini",d:4,bg:["#0f172a","#14532d"],grad:["#4ade80","#14532d"],pc:"#4ade80",desc:"Dots and Boxes on a small grid. Nine boxes, quick games, sharp tactics.",how:"Tap between two dots to draw a line. Closing a box claims it and earns another turn. Most boxes wins."});
dotsboxes({id:"dotsbig",title:"Dots and Boxes: Big Grid",d:6,bg:["#0f172a","#4c1d95"],grad:["#c084fc","#4c1d95"],pc:"#c084fc",desc:"Dots and Boxes on a big grid. Twenty five boxes and long chain battles.",how:"Tap between two dots to draw a line. On big grids, avoid giving the third side of a box. Chains decide the game."});
dotsboxes({id:"dotsar",title:"Dots and Boxes in Arabic",d:5,bg:["#0f172a","#065f46"],grad:["#2dd4bf","#065f46"],pc:"#2dd4bf",you:"انت: ",ai:"  ·  الكمبيوتر: ",wint:"كسبت!",loset:"الكمبيوتر كسب",drawt:"تعادل!",again:"اضغط للعب تاني",desc:"وصّل خطوط بين النقط. اقفل مربع عشان تاخده وتلعب تاني. اكسب الكمبيوتر في عدد المربعات.",how:"اضغط بين نقطتين عشان ترسم خط. لما خطك يقفل مربع، بتاخده وبتلعب دور زيادة. اللي معاه مربعات أكتر في الآخر يكسب."});
/* ---------- Pair memory themes: restaurant, city, school subjects (EN-AR) ---------- */
PM.restaurant=[["menu","منيو"],["waiter","جرسون"],["order","أوردر"],["bill","الحساب"],["tip","بقشيش"],["plate","طبق"],["glass","كوباية"],["spoon","معلقة"],["fork","شوكة"],["knife","سكينة"],["napkin","فوطة"],["appetizer","مقبلات"],["dessert","حلو"],["drink","مشروب"],["chef","شيف"],["reservation","حجز"]];
PM.city=[["street","شارع"],["square","ميدان"],["bridge","كوبري"],["traffic light","إشارة"],["sidewalk","رصيف"],["building","عمارة"],["corner","ناصية"],["neighborhood","حي"],["downtown","وسط البلد"],["bus stop","موقف"],["metro","مترو"],["tunnel","نفق"],["roundabout","دوار"],["alley","زقاق"],["sign","لافتة"],["crowd","زحمة"]];
PM.subjects=[["math","رياضيات"],["science","علوم"],["history","تاريخ"],["geography","جغرافيا"],["art","رسم"],["arabic","لغة عربية"],["english","لغة إنجليزية"],["PE","ألعاب"],["computer","حاسب"],["chemistry","كيمياء"],["physics","فيزياء"],["biology","أحياء"],["religion","دين"],["social studies","دراسات"],["music","موسيقى"],["library","مكتبة"]];
pairmem({id:"pmrestaurant",title:"Memory Match: Restaurant Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.restaurant,desc:"Match English restaurant words with their Arabic words in a memory card game.",how:"Tap two cards. If an English restaurant word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmcity",title:"Memory Match: City Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.city,desc:"Match English city words with their Arabic words in a memory card game.",how:"Tap two cards. If an English city word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmsubjects",title:"Memory Match: School Subjects Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.subjects,desc:"Match English school subjects with their Arabic words in a memory card game.",how:"Tap two cards. If an English subject and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 27: desserts, stationery, gym in Arabic ---------- */
var QDE=[["cake","جاتوه"],["ice cream","أيس كريم"],["chocolate","شوكولاتة"],["cookie","بسكوت"],["candy","حلاوة"],["pudding","مهلبية"],["honey","عسل"],["jam","مربى"],["donut","دونات"],["pie","فطيرة"],["nuts","مكسرات"],["dates","بلح"],["kunafa","كنافة"],["baklava","بقلاوة"],["rice pudding","رز بلبن"],["caramel","كراميل"]];
pk("arabdesserts","Desserts in Arabic Quiz","🍰",["#fb923c","#7c2d12"],"بالعربي","Read the dessert in English and pick its Arabic name.","Read the English dessert and tap the Arabic name.",QDE,function(a){return a+" بالعربي؟"});
var QSN=[["pen","قلم"],["pencil","قلم رصاص"],["notebook","كشكول"],["eraser","استيكة"],["ruler","مسطرة"],["scissors","مقص"],["glue","صمغ"],["paper","ورق"],["marker","ماركر"],["calculator","آلة حاسبة"],["desk","مكتب"],["board","سبورة"],["exam","امتحان"],["homework","واجب"],["backpack","شنطة مدرسة"],["sharpener","براية"]];
pk("arabstationery","School Supplies in Arabic Quiz","✏️",["#38bdf8","#0c4a6e"],"بالعربي","Read the school supply in English and pick its Arabic name.","Read the English word and tap the Arabic name.",QSN,function(a){return a+" بالعربي؟"});
var QGY=[["workout","تمرين"],["weights","حديد"],["treadmill","جهاز جري"],["dumbbell","دامبل"],["coach","كابتن"],["muscle","عضلة"],["stretch","إطالة"],["warmup","إحماء"],["cardio","كارديو"],["protein","بروتين"],["sweat","عرق"],["yoga","يوجا"],["push-ups","تمرين ضغط"],["membership","اشتراك"],["locker","خزنة"],["water bottle","زجاجة مية"]];
pk("arabgym","Gym Words in Arabic Quiz","🏋️",["#4ade80","#14532d"],"بالعربي","Read the gym word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QGY,function(a){return a+" بالعربي؟"});
/* ---------- Peg Solitaire engine: jump pegs until only one remains ---------- */
function pegsol(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"📍",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=400,cv=canvas(st,W,H),x=cv.getContext("2d");
var cells,dirs,cs,bx0,by0,pegs,sel,moves,wins=0,state,t;
var DIRS4=[[1,0],[-1,0],[0,1],[0,-1]];
var DIRS6=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
function setup(){
if(S.shape==="tri"){cells=[];for(var r=0;r<5;r++)for(var c=0;c<=r;c++)cells.push(r+","+c);
dirs=DIRS6;cs=52;bx0=W/2;by0=80}
else{cells=[];for(var y=0;y<7;y++)for(var xx=0;xx<7;xx++){
if((xx<2||xx>4)&&(y<2||y>4))continue;cells.push(xx+","+y)}
dirs=DIRS4;cs=40;bx0=W/2-3*cs;by0=56}
pegs={};cells.forEach(function(k){pegs[k]=1});
delete pegs[S.start||"3,3"];
sel=null;moves=0;state="play";t=0;api.score(wins)}
function pos(k){var p=k.split(","),a=+p[0],b=+p[1];
if(S.shape==="tri")return [bx0+(b-a/2)*cs*1.08,by0+a*cs*.95];
return [bx0+a*cs,by0+b*cs]}
function legal(a,m,t2){return pegs[a]&&pegs[m]&&cells.indexOf(t2)>-1&&!pegs[t2]}
function anyMove(){for(var i=0;i<cells.length;i++){var k=cells[i];if(!pegs[k])continue;
var p=k.split(","),a=+p[0],b=+p[1];
for(var di=0;di<dirs.length;di++){var d=dirs[di];
if(legal(k,(a+d[0])+","+(b+d[1]),(a+2*d[0])+","+(b+2*d[1])))return true}}
return false}
function tap(e){if(e.cancelable)e.preventDefault();
if(state!=="play"){if(t>.8){setup();}return}
var r=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r.left)*(W/r.width);
var cy=((e.touches?e.touches[0].clientY:e.clientY)-r.top)*(H/r.height);
var best=null,bd=1e9;
for(var i=0;i<cells.length;i++){var pp=pos(cells[i]);
var dd=(cx-pp[0])*(cx-pp[0])+(cy-pp[1])*(cy-pp[1]);
if(dd<bd){bd=dd;best=cells[i]}}
if(!best||bd>(cs*.55)*(cs*.55))return;
if(pegs[best]){sel=best===sel?null:best;sfx("click");return}
if(sel){var a=sel.split(","),b2=best.split(","),ax=+a[0],ay=+a[1],tx=+b2[0],ty=+b2[1];
var mx=(ax+tx)/2,my=(ay+ty)/2,mk=mx+","+my;
if(Math.abs(tx-ax)+Math.abs(ty-ay)>0&&Number.isInteger(mx)&&Number.isInteger(my)&&legal(sel,mk,best)){
delete pegs[sel];delete pegs[mk];pegs[best]=1;sel=null;moves++;sfx("coin");
if(!anyMove()){state=Object.keys(pegs).length===1?"won":"over";t=0;
if(state==="won"){wins++;api.score(wins);api.best(wins);sfx("win")}
else sfx("hurt")}return}
sel=null}}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});
setup();
var stop=loop(function(dt){t+=dt;
cv.dataset.state=state;cv.dataset.pegs=Object.keys(pegs).length;cv.dataset.moves=moves;
cv.dataset.cells=cells.map(function(k){var pp=pos(k);return k.replace(",",":")+":"+(pp[0]/W).toFixed(3)+":"+(pp[1]/H).toFixed(3)}).join(";");
cv.dataset.peglist=Object.keys(pegs).join(";");
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 20px system-ui";x.textAlign="center";
var hdr=(S.pg||"Pegs: ")+Object.keys(pegs).length+(S.mv||"  ·  Moves: ")+moves;
x.strokeText(hdr,W/2,30);x.fillText(hdr,W/2,30);
for(var i=0;i<cells.length;i++){var k=cells[i],pp=pos(k);
x.fillStyle="#00000033";x.beginPath();x.arc(pp[0],pp[1],cs*.34,0,7);x.fill();
if(pegs[k]){x.fillStyle=k===sel?"#facc15":(S.peg||"#38bdf8");
x.beginPath();x.arc(pp[0],pp[1],cs*.3,0,7);x.fill();
x.fillStyle="#ffffff44";x.beginPath();x.arc(pp[0]-cs*.09,pp[1]-cs*.09,cs*.08,0,7);x.fill()}}
if(state==="won"||state==="over"){x.fillStyle="#000a";x.fillRect(0,0,W,H);
x.fillStyle=state==="won"?"#4ade80":"#f8fafc";x.font="bold 28px system-ui";
x.fillText(state==="won"?(S.wint||"One peg left!"):(S.overt||("Stuck with "+Object.keys(pegs).length+" pegs")),W/2,H/2-14);
x.fillStyle="#fff";x.font="19px system-ui";x.fillText(S.again||"Tap to play again",W/2,H/2+24)}});
return function(){stop()}}})}
pegsol({id:"pegsol",title:"Peg Solitaire",shape:"cross",start:"3,3",bg:["#0f172a","#1e3a8a"],peg:"#38bdf8",grad:["#38bdf8","#1e3a8a"],desc:"Jump pegs over each other and remove them. Leave exactly one peg standing to win.",how:"Tap a peg, then tap the empty hole two spaces away to jump. The jumped peg is removed. Win by leaving one peg, ideally in the center."});
pegsol({id:"pegtri",title:"Peg Solitaire: Triangle",shape:"tri",start:"0,0",bg:["#0f172a","#14532d"],peg:"#4ade80",grad:["#4ade80","#14532d"],desc:"Peg solitaire on the classic 15-hole triangle board. Jump, remove, and chase the last peg.",how:"Tap a peg, then tap the empty hole two spaces away along a line. The jumped peg is removed. Leave one peg to win."});
pegsol({id:"pegplus",title:"Peg Solitaire: Off Center",shape:"cross",start:"3,1",bg:["#0f172a","#4c1d95"],peg:"#c084fc",grad:["#c084fc","#4c1d95"],desc:"Peg solitaire starting with an off-center hole. A different puzzle hiding in the same board.",how:"Tap a peg, then tap the empty hole two spaces away to jump. The jumped peg is removed. Leave one peg to win."});
pegsol({id:"pegar",title:"Peg Solitaire in Arabic",shape:"cross",start:"3,3",bg:["#0f172a","#065f46"],peg:"#2dd4bf",pg:"الأوتاد: ",mv:"  ·  حركات: ",wint:"فضل وتد واحد!",overt:"اتحشرت",again:"اضغط للعب تاني",grad:["#2dd4bf","#065f46"],desc:"اقفز بالأوتاد فوق بعضها وشيلها. سيب وتد واحد بس عشان تكسب.",how:"اضغط على وتد، وبعدين اضغط على الفتحة الفاضية اللي بعده بمكانين عشان يقفز. الوتد اللي اتقفز فوقه بيترمي. اكسب لما يفضل وتد واحد."});
/* ---------- Pair memory themes: cars, shopping, desserts (EN-AR) ---------- */
PM.cars=[["engine","موتور"],["wheel","عجل"],["brakes","فرامل"],["steering wheel","دركسيون"],["trunk","شنطة العربية"],["license","رخصة"],["fuel","بنزين"],["oil","زيت"],["tire","كاوتش"],["headlight","نور العربية"],["horn","كلكس"],["key","مفتاح"],["garage","جراج"],["seat belt","حزام الأمان"],["speed","سرعة"],["driver","سواق"]];
PM.shopping=[["cart","عربية التسوق"],["queue","طابور"],["cashier","كاشير"],["size","مقاس"],["sale","تخفيضات"],["return","مرتجع"],["exchange","استبدال"],["warranty","ضمان"],["delivery","توصيل"],["pay","ادفع"],["fitting room","غرفة القياس"],["receipt","إيصال"],["bag","كيس"],["brand","ماركة"],["price","سعر"],["shop","محل"]];
PM.desserts=[["cake","جاتوه"],["ice cream","أيس كريم"],["chocolate","شوكولاتة"],["cookie","بسكوت"],["candy","حلاوة"],["pudding","مهلبية"],["honey","عسل"],["jam","مربى"],["donut","دونات"],["pie","فطيرة"],["nuts","مكسرات"],["dates","بلح"],["figs","تين"],["kunafa","كنافة"],["baklava","بقلاوة"],["rice pudding","رز بلبن"]];
pairmem({id:"pmcars",title:"Memory Match: Cars Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.cars,desc:"Match English car words with their Arabic words in a memory card game.",how:"Tap two cards. If an English car word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmshopping",title:"Memory Match: Shopping Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.shopping,desc:"Match English shopping words with their Arabic words in a memory card game.",how:"Tap two cards. If an English shopping word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmdesserts",title:"Memory Match: Desserts Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.desserts,desc:"Match English dessert names with their Arabic words in a memory card game.",how:"Tap two cards. If an English dessert and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 28: bathroom, phone, verbs 3 in Arabic ---------- */
var QBA=[["soap","صابون"],["towel","منشفة"],["toothbrush","فرشة أسنان"],["toothpaste","معجون أسنان"],["shampoo","شامبو"],["shower","دش"],["comb","مشط"],["razor","موس"],["sink","حوض"],["tap","حنفية"],["hot water","مية سخنة"],["cold water","مية ساقعة"],["sponge","اسفنجة"],["cream","كريم"],["mirror","مراية"],["toilet paper","ورق تواليت"]];
pk("arabbathroom","Bathroom Words in Arabic Quiz","🚿",["#38bdf8","#0c4a6e"],"بالعربي","Read the bathroom word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QBA,function(a){return a+" بالعربي؟"});
var QPH=[["phone","موبايل"],["charger","شاحن"],["screen","شاشة"],["battery","بطارية"],["message","رسالة"],["call","مكالمة"],["ringtone","نغمة"],["settings","إعدادات"],["wifi","واي فاي"],["password","باسورد"],["app","تطبيق"],["photo","صورة"],["video","فيديو"],["internet","نت"],["headphones","سماعات"],["keyboard","كيبورد"]];
pk("arabphone","Phone Words in Arabic Quiz","📱",["#f472b6","#500724"],"بالعربي","Read the phone word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QPH,function(a){return a+" بالعربي؟"});
var QV3=[["understand","افهم"],["forget","انسى"],["remember","افتكر"],["learn","اتعلم"],["teach","علّم"],["help","ساعد"],["carry","شيل"],["open","افتح"],["close","اقفل"],["bring","هات"],["take","خد"],["give","ادّي"],["wait","استنى"],["come","تعالى"],["go","روح"],["sit","اقعد"]];
pk("arabverbs3","More Verbs in Arabic Quiz","🏃",["#4ade80","#14532d"],"بالعربي","Read the verb in English and pick its Arabic translation.","Read the English verb and tap the Arabic one.",QV3,function(a){return a+" بالعربي؟"});
/* ---------- Nonogram engine: fill cells to match the clues ---------- */
function nonogram(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🧩",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=400,cv=canvas(st,W,H),x=cv.getContext("2d");
var pad=el("div");pad.style.cssText="display:flex;gap:10px;justify-content:center;margin-top:8px";st.appendChild(pad);
var n=S.n||8,off=74;
var cs=Math.min((W-16-off)/n,(H-96-off)/n);
var gx0=(W-(off+n*cs))/2+off,gy0=64+off;
var target,grid,mode=1,solved=0,state,t;
var bF=el("button","btn ng-mode",S.fill||"Fill");bF.type="button";pad.appendChild(bF);
var bX=el("button","btn sec ng-mode",S.mark||"X");bX.type="button";pad.appendChild(bX);
function clues(rows){return rows.map(function(r){var out=[],c=0;
r.forEach(function(v){if(v)c++;else if(c){out.push(c);c=0}});
if(c)out.push(c);return out.length?out:[0]})}
function build(){target=[];var any=false;
for(var y=0;y<n;y++){var row=[];for(var xx=0;xx<n;xx++){var v=Math.random()<(S.dens||.55)?1:0;row.push(v);if(v)any=true}target.push(row)}
if(!any)target[Math.floor(Math.random()*n)][Math.floor(Math.random()*n)]=1;
grid=[];for(var y=0;y<n;y++){var g=[];for(var xx=0;xx<n;xx++)g.push(0);grid.push(g)}
state="play";t=0;api.score(solved);syncBtns()}
function syncBtns(){bF.className="btn ng-mode"+(mode===1?"":" sec");bX.className="btn ng-mode"+(mode===2?"":" sec")}
bF.onclick=function(){mode=1;syncBtns()};bX.onclick=function(){mode=2;syncBtns()};
function check(){for(var y=0;y<n;y++)for(var xx=0;xx<n;xx++)if((grid[y][xx]===1?1:0)!==target[y][xx])return false;return true}
function tap(e){if(e.cancelable)e.preventDefault();
if(state!=="play"){if(t>.8)build();return}
var r=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r.left)*(W/r.width);
var cy=((e.touches?e.touches[0].clientY:e.clientY)-r.top)*(H/r.height);
var xx=Math.floor((cx-gx0)/cs),yy=Math.floor((cy-gy0)/cs);
if(xx<0||xx>=n||yy<0||yy>=n)return;
grid[yy][xx]=grid[yy][xx]===mode?0:mode;sfx("click");
if(check()){state="won";solved++;api.score(solved);api.best(solved);sfx("win");t=0}}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});
build();
var stop=loop(function(dt){t+=dt;
cv.dataset.state=state;
cv.dataset.target=target.map(function(r){return r.join("")}).join(";");
cv.dataset.grid=((gx0)/W).toFixed(3)+","+((gy0)/H).toFixed(3)+","+(cs/W).toFixed(3)+","+(cs/H).toFixed(3)+","+n;
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 20px system-ui";x.textAlign="center";
x.strokeText((S.sv||"Solved: ")+solved,W/2,30);x.fillText((S.sv||"Solved: ")+solved,W/2,30);
var rc=clues(target),cc=clues(target[0].map(function(_,i){return target.map(function(r){return r[i]})}));
x.fillStyle="#cbd5e1";x.font="bold "+Math.max(11,Math.floor(cs*.42))+"px system-ui";
for(var y=0;y<n;y++){x.textAlign="right";x.fillText(rc[y].join(" "),gx0-8,gy0+y*cs+cs*.62)}
for(var xx=0;xx<n;xx++){x.textAlign="center";
for(var k=0;k<cc[xx].length;k++)x.fillText(cc[xx][k],gx0+xx*cs+cs/2,gy0-6-(cc[xx].length-1-k)*(cs*.5))}
for(var y2=0;y2<n;y2++)for(var x2=0;x2<n;x2++){var v=grid[y2][x2];
x.fillStyle=v===1?(S.c1||"#38bdf8"):v===2?"#334155":"#ffffff12";
x.fillRect(gx0+x2*cs+1,gy0+y2*cs+1,cs-2,cs-2);
if(v===2){x.strokeStyle="#94a3b8";x.lineWidth=2;x.beginPath();
x.moveTo(gx0+x2*cs+cs*.25,gy0+y2*cs+cs*.25);x.lineTo(gx0+(x2+.75)*cs,gy0+(y2+.75)*cs);
x.moveTo(gx0+(x2+.75)*cs,gy0+y2*cs+cs*.25);x.lineTo(gx0+x2*cs+cs*.25,gy0+(y2+.75)*cs);x.stroke()}}
x.strokeStyle="#ffffff2a";x.lineWidth=1;
for(var i=0;i<=n;i++){x.beginPath();x.moveTo(gx0+i*cs,gy0);x.lineTo(gx0+i*cs,gy0+n*cs);x.stroke();
x.beginPath();x.moveTo(gx0,gy0+i*cs);x.lineTo(gx0+n*cs,gy0+i*cs);x.stroke()}
x.strokeStyle="#ffffff66";x.lineWidth=2;x.strokeRect(gx0,gy0,n*cs,n*cs);
if(state==="won"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#4ade80";x.font="bold 30px system-ui";x.textAlign="center";
x.fillText(S.wint||"Solved!",W/2,H/2-14);x.fillStyle="#fff";x.font="19px system-ui";x.fillText(S.again||"Tap for a new puzzle",W/2,H/2+24)}});
return function(){stop()}}})}
nonogram({id:"nonogram5",title:"Nonogram 5x5",n:5,bg:["#0f172a","#14532d"],c1:"#4ade80",grad:["#4ade80","#14532d"],desc:"Fill cells by the number clues to reveal the hidden picture. A gentle 5 by 5 start.",how:"Numbers beside each row and column say how many cells to fill and in what groups. Tap Fill to mark cells, X to mark cells that must stay empty. Match the clues to solve."});
nonogram({id:"nonogram8",title:"Nonogram 8x8",n:8,bg:["#0f172a","#1e3a8a"],c1:"#38bdf8",grad:["#38bdf8","#1e3a8a"],desc:"Fill cells by the number clues to reveal the hidden picture. The classic size.",how:"Numbers beside each row and column say how many cells to fill and in what groups. Use X on cells you rule out. Match every clue to solve."});
nonogram({id:"nonogram10",title:"Nonogram 10x10",n:10,bg:["#0f172a","#4c1d95"],c1:"#c084fc",grad:["#c084fc","#4c1d95"],desc:"Fill cells by the number clues on a full 10 by 10 grid. A real logic workout.",how:"Numbers beside each row and column say how many cells to fill and in what groups. Start with the biggest clues. Match every clue to solve."});
nonogram({id:"nonogramar",title:"Nonogram in Arabic",n:8,bg:["#0f172a","#065f46"],c1:"#2dd4bf",fill:"لوّن",mark:"×",sv:"حليت: ",wint:"حليتها!",again:"اضغط للغز جديد",grad:["#2dd4bf","#065f46"],desc:"لوّن خانات حسب الأرقام عشان تكشف الشكل المخفي. لغز منطق هادي.",how:"الأرقام جنب كل صف وعمود بتقول عدد الخانات المتلونة وتوزيعها. دوس لوّن للتلوين و × للخانات اللي أكيد فاضية. طابق كل الأرقام عشان تحل."});
/* ---------- Pair memory themes: gym, stationery, bathroom (EN-AR) ---------- */
PM.gym=[["workout","تمرين"],["weights","حديد"],["treadmill","جهاز جري"],["dumbbell","دامبل"],["coach","كابتن"],["muscle","عضلة"],["stretch","إطالة"],["warmup","إحماء"],["cardio","كارديو"],["protein","بروتين"],["sweat","عرق"],["yoga","يوجا"],["push-ups","تمرين ضغط"],["membership","اشتراك"],["locker","خزنة"],["water bottle","زجاجة مية"]];
PM.stationery=[["pen","قلم"],["pencil","قلم رصاص"],["notebook","كشكول"],["eraser","استيكة"],["ruler","مسطرة"],["scissors","مقص"],["glue","صمغ"],["paper","ورق"],["marker","ماركر"],["calculator","آلة حاسبة"],["desk","مكتب"],["board","سبورة"],["exam","امتحان"],["homework","واجب"],["backpack","شنطة مدرسة"],["sharpener","براية"]];
PM.bathroom=[["soap","صابون"],["towel","منشفة"],["toothbrush","فرشة أسنان"],["toothpaste","معجون أسنان"],["shampoo","شامبو"],["shower","دش"],["comb","مشط"],["razor","موس"],["toilet","تواليت"],["sink","حوض"],["tap","حنفية"],["hot water","مية سخنة"],["cold water","مية ساقعة"],["sponge","اسفنجة"],["cream","كريم"],["mirror","مراية"]];
pairmem({id:"pmgym",title:"Memory Match: Gym Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.gym,desc:"Match English gym words with their Arabic words in a memory card game.",how:"Tap two cards. If an English gym word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmstationery",title:"Memory Match: School Supplies Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.stationery,desc:"Match English school supplies with their Arabic words in a memory card game.",how:"Tap two cards. If an English supply and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmbathroom",title:"Memory Match: Bathroom Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.bathroom,desc:"Match English bathroom words with their Arabic words in a memory card game.",how:"Tap two cards. If an English bathroom word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 29: desert, office, verbs 4 in Arabic ---------- */
var QDS=[["camel","جمل"],["sand","رمل"],["oasis","واحة"],["dune","كثيب"],["tent","خيمة"],["lizard","سحلية"],["heat","حر"],["well","بئر"],["fox","ثعلب"],["snake","حية"],["caravan","قافلة"],["compass","بوصلة"],["sunset","غروب"],["mirage","سراب"],["rock","صخرة"],["star","نجمة"]];
pk("arabdesert","Desert Words in Arabic Quiz","🐪",["#fb923c","#7c2d12"],"بالعربي","Read the desert word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QDS,function(a){return a+" بالعربي؟"});
var QOF=[["office","مكتب"],["meeting","اجتماع"],["boss","مدير"],["colleague","زميل"],["contract","عقد"],["email","إيميل"],["printer","طابعة"],["file","ملف"],["deadline","موعد نهائي"],["interview","مقابلة"],["job","شغل"],["vacation","أجازة"],["signature","توقيع"],["stamp","ختم"],["salary","مرتب"],["promotion","ترقية"]];
pk("araboffice","Office Words in Arabic Quiz","💼",["#38bdf8","#0c4a6e"],"بالعربي","Read the office word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QOF,function(a){return a+" بالعربي؟"});
var QV4=[["smile","ابتسم"],["cry","اعيط"],["laugh","اضحك"],["wake up","اصحى"],["eat","كل"],["drink","اشرب"],["walk","امشي"],["stand","قف"],["read","اقرا"],["write","اكتب"],["speak","اتكلم"],["listen","اسمع"],["look","بص"],["think","فكّر"],["dream","احلم"],["count","عدّ"]];
pk("arabverbs4","Everyday Verbs in Arabic Quiz","🗣️",["#4ade80","#14532d"],"بالعربي","Read the verb in English and pick its Arabic translation.","Read the English verb and tap the Arabic one.",QV4,function(a){return a+" بالعربي؟"});
/* ---------- Tower of Hanoi engine: move the stack, never big on small ---------- */
function hanoi(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🗼",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=360,cv=canvas(st,W,H),x=cv.getContext("2d");
var n=S.n||3,pegs,sel,moves,solved=0,state,t;
var px=[W/6,W/2,5*W/6],baseY=H-60,pw=W/3-24;
function reset(){pegs=[[],[],[]];
for(var i=n;i>=1;i--)pegs[0].push(i);
sel=null;moves=0;state="play";t=0;api.score(solved)}
function tap(e){if(e.cancelable)e.preventDefault();
if(state!=="play"){if(t>.8)reset();return}
var r=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r.left)*(W/r.width);
var p=cx<W/3?0:cx<2*W/3?1:2;
if(sel===null){if(pegs[p].length){sel=p;sfx("click")}return}
if(p===sel){sel=null;return}
var src=pegs[sel],dst=pegs[p];
var disk=src[src.length-1];
if(dst.length&&dst[dst.length-1]<disk){sfx("hurt");sel=null;
api.msg(S.bad||"A bigger disk cannot sit on a smaller one");return}
src.pop();dst.push(disk);moves++;sel=null;sfx("coin");
if(pegs[2].length===n){state="won";solved++;api.score(solved);api.best(solved);sfx("win");t=0}}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});
reset();
var stop=loop(function(dt){t+=dt;
cv.dataset.state=state;cv.dataset.moves=moves;
cv.dataset.pegs=pegs.map(function(p){return p.join(",")}).join(";");
cv.dataset.pegx=px.map(function(v){return (v/W).toFixed(3)}).join(",");cv.dataset.pegy=((baseY-40)/H).toFixed(3);
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 20px system-ui";x.textAlign="center";
var hdr=(S.mo||"Moves: ")+moves+(S.mn||"  ·  Best: ")+((1<<n)-1)+(S.sv||"  ·  Solved: ")+solved;
x.strokeText(hdr,W/2,30);x.fillText(hdr,W/2,30);
for(var p=0;p<3;p++){
x.fillStyle="#ffffff22";x.fillRect(px[p]-4,baseY-n*30-16,8,n*30+16);
x.fillRect(px[p]-pw/2,baseY,pw,10);
var peg=pegs[p];
for(var i=0;i<peg.length;i++){var d2=peg[i];
var w2=30+d2*(pw-40)/n;
var yy=baseY-12-i*30;
x.fillStyle=(sel===p&&i===peg.length-1)?"#facc15":(S.c1||"#38bdf8");
rr(x,px[p]-w2/2,yy-26,w2,24,8);x.fill();
x.fillStyle="#ffffff33";rr(x,px[p]-w2/2+6,yy-23,w2-12,6,3);x.fill()}}
if(state==="won"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#4ade80";x.font="bold 30px system-ui";
x.fillText(S.wint||"Tower moved!",W/2,H/2-14);x.fillStyle="#fff";x.font="19px system-ui";x.fillText(S.again||"Tap to play again",W/2,H/2+24)}});
return function(){stop()}}})}
hanoi({id:"hanoi3",title:"Tower of Hanoi 3",n:3,bg:["#0f172a","#14532d"],c1:"#4ade80",grad:["#4ade80","#14532d"],desc:"Move the 3-disk tower to the last peg. Never put a big disk on a small one. Solvable in 7 moves.",how:"Tap a peg to lift its top disk, then tap another peg to drop it. A disk can only land on an empty peg or a bigger disk. Move the whole tower to the right peg."});
hanoi({id:"hanoi4",title:"Tower of Hanoi 4",n:4,bg:["#0f172a","#1e3a8a"],c1:"#38bdf8",grad:["#38bdf8","#1e3a8a"],desc:"Move the 4-disk tower to the last peg. Fifteen perfect moves if you find them.",how:"Tap a peg to lift its top disk, then tap another peg to drop it. Big disks never sit on small ones. Move the whole tower right."});
hanoi({id:"hanoi5",title:"Tower of Hanoi 5",n:5,bg:["#0f172a","#4c1d95"],c1:"#c084fc",grad:["#c084fc","#4c1d95"],desc:"Move the 5-disk tower to the last peg. Thirty one moves stand between you and perfection.",how:"Tap a peg to lift its top disk, then tap another peg to drop it. Plan around the biggest disk: it moves exactly once."});
hanoi({id:"hanoiar",title:"Tower of Hanoi in Arabic",n:4,bg:["#0f172a","#065f46"],c1:"#2dd4bf",mo:"حركات: ",mn:"  ·  أقل عدد: ",sv:"  ·  حليت: ",wint:"نقلت البرج!",again:"اضغط للعب تاني",bad:"قرص كبير مينفعش يقعد على قرص صغير",grad:["#2dd4bf","#065f46"],desc:"انقل برج الأقراص للعمود الأخير. قرص كبير مينفعش يتتحط على قرص صغير.",how:"اضغط على عمود عشان ترفع أعلى قرص فيه، وبعدين اضغط على عمود تاني عشان تحطه. القرص بيركب على عمود فاضي أو قرص أكبر بس. انقل البرج كله للعمود اللي على اليمين."});
/* ---------- Pair memory themes: phone, verbs 3, desert (EN-AR) ---------- */
PM.phone=[["phone","موبايل"],["charger","شاحن"],["screen","شاشة"],["battery","بطارية"],["message","رسالة"],["call","مكالمة"],["ringtone","نغمة"],["settings","إعدادات"],["wifi","واي فاي"],["password","باسورد"],["app","تطبيق"],["photo","صورة"],["video","فيديو"],["internet","نت"],["headphones","سماعات"],["keyboard","كيبورد"]];
PM.verbs3=[["understand","افهم"],["forget","انسى"],["remember","افتكر"],["learn","اتعلم"],["teach","علّم"],["help","ساعد"],["carry","شيل"],["open","افتح"],["close","اقفل"],["bring","هات"],["take","خد"],["give","ادّي"],["wait","استنى"],["come","تعالى"],["go","روح"],["sit","اقعد"]];
PM.desert=[["camel","جمل"],["sand","رمل"],["oasis","واحة"],["dune","كثيب"],["tent","خيمة"],["lizard","سحلية"],["heat","حر"],["well","بئر"],["fox","ثعلب"],["snake","حية"],["caravan","قافلة"],["compass","بوصلة"],["sunset","غروب"],["mirage","سراب"],["rock","صخرة"],["star","نجمة"]];
pairmem({id:"pmphone",title:"Memory Match: Phone Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.phone,desc:"Match English phone words with their Arabic words in a memory card game.",how:"Tap two cards. If an English phone word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmverbs3",title:"Memory Match: Verbs Arabic 2",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.verbs3,desc:"Match more English verbs with their Arabic words in a memory card game.",how:"Tap two cards. If an English verb and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmdesert",title:"Memory Match: Desert Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.desert,desc:"Match English desert words with their Arabic words in a memory card game.",how:"Tap two cards. If an English desert word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 30: winter, Ramadan, verbs 5 in Arabic ---------- */
var QWI=[["winter","شتا"],["rain","مطر"],["snow","تلج"],["umbrella","شمسية"],["coat","بالطو"],["boots","جزمة"],["scarf","لفحة"],["gloves","جونتي"],["wind","ريح"],["storm","عاصفة"],["fog","ضباب"],["ice","جليد"],["cold","برد"],["cloud","سحابة"],["thunder","رعد"],["lightning","برق"]];
pk("arabwinter","Winter Words in Arabic Quiz","❄️",["#38bdf8","#0c4a6e"],"بالعربي","Read the winter word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QWI,function(a){return a+" بالعربي؟"});
var QRM=[["fasting","صيام"],["iftar","فطار"],["suhoor","سحور"],["lantern","فانوس"],["prayer","صلاة"],["charity","زكاة"],["crescent","هلال"],["cannon","مدفع"],["celebration","عيد"],["sweets","حلويات"],["invitation","عزومة"],["quran","قرآن"],["dates","بلح"],["month","شهر"],["family","عيلة"],["table","سفرة"]];
pk("arabramadan","Ramadan Words in Arabic Quiz","🌙",["#f59e0b","#78350f"],"بالعربي","Read the Ramadan word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QRM,function(a){return a+" بالعربي؟"});
var QV5=[["buy","اشتري"],["sell","بيع"],["spend","اصرف"],["save","وفّر"],["borrow","استلف"],["lend","سلّف"],["win","اكسب"],["lose","اخسر"],["try","حاول"],["choose","اختار"],["decide","قرر"],["promise","وعد"],["lie","اكذب"],["joke","اهزر"],["agree","وافق"],["refuse","ارفض"]];
pk("arabverbs5","Action Verbs in Arabic Quiz","🤝",["#4ade80","#14532d"],"بالعربي","Read the verb in English and pick its Arabic translation.","Read the English verb and tap the Arabic one.",QV5,function(a){return a+" بالعربي؟"});
/* ---------- Mancala (Kalah) engine: sow stones, win the store ---------- */
function mancala(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🫘",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var board=el("div");board.style.cssText="display:grid;grid-template-columns:repeat(8,1fr);gap:8px;align-items:center;max-width:340px;margin:8px auto 0";w.appendChild(board);
var st2=S.stones||4,pits,wins=0,state,turn,busy=false;
var cells=[];
function mkStore(){var d=el("div","mn-s");d.style.cssText="grid-row:span 2;background:#ffffff12;border-radius:12px;min-height:110px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px";return d}
function render(){var i;
for(i=0;i<14;i++){var c=cells[i];if(!c)continue;
c.textContent=pits[i];
if(c.className.indexOf("mn-p")===0){c.style.opacity=(turn===0&&i<6&&pits[i]>0&&!busy&&state==="play")?"1":".55"}}
info.textContent=(S.you||"You: ")+pits[6]+(S.ai||"  ·  AI: ")+pits[13]+(S.wn||"  ·  Won: ")+wins;
w.dataset.pits=pits.join(",");w.dataset.pstore=pits[6];w.dataset.astore=pits[13];
w.dataset.turn=turn;w.dataset.state=state}
function reset(){pits=[];for(var i=0;i<14;i++)pits.push(i===6||i===13?0:st2);
state="play";turn=0;busy=false;api.score(wins);render()}
function sideEmpty(s){var a=s===0?0:7;for(var i=0;i<6;i++)if(pits[a+i]>0)return false;return true}
function sweep(){var i;for(i=0;i<6;i++){pits[6]+=pits[i];pits[i]=0}for(i=7;i<13;i++){pits[13]+=pits[i];pits[i]=0}}
function finish(){sweep();
if(pits[6]>pits[13]){state="won";wins++;api.score(wins);api.best(wins);sfx("win");api.msg(S.win||"You win! New game starting")}
else if(pits[6]<pits[13]){state="over";sfx("hurt");api.msg(S.lose||"AI wins this one. New game starting")}
else{state="over";api.msg(S.draw||"Draw! New game starting")}
render();setTimeout(reset,2200)}
function sow(i,who){var stones=pits[i];pits[i]=0;
var own=who===0?6:13,opp=who===0?13:6;
while(stones>0){i=(i+1)%14;if(i===opp)continue;pits[i]++;stones--}
var extra=i===own,cap=false;
if(!extra&&((who===0&&i<6)||(who===1&&i>6&&i<13))&&pits[i]===1){
var o=12-i;if(pits[o]>0){pits[own]+=pits[o]+1;pits[o]=0;pits[i]=0;cap=true}}
return extra}
function playerTap(i){if(state!=="play"||turn!==0||busy||i>5||pits[i]===0)return;
busy=true;sfx("click");
var extra=sow(i,0);
if(sideEmpty(0)||sideEmpty(1)){finish();return}
if(extra){busy=false;render();return}
turn=1;render();
setTimeout(aiTurn,600)}
function aiTurn(){if(state!=="play")return;
var mv=bestMove(5);
if(mv<0){finish();return}
sfx("click");
var extra=sow(mv,1);
if(sideEmpty(0)||sideEmpty(1)){finish();return}
if(extra){render();setTimeout(aiTurn,600);return}
turn=0;busy=false;render()}
function evalB(){return pits[13]-pits[6]}
function movesOf(who){var a=who===0?0:7,out=[];
for(var i=0;i<6;i++)if(pits[a+i]>0)out.push(a+i);return out}
function sim(i,who){var save=pits.slice();var extra=sow(i,who);
var end=sideEmpty(0)||sideEmpty(1);
if(end)sweep();
return {extra:extra,end:end,save:save}}
function search(who,depth,alpha,beta){var mv=movesOf(who);
if(!mv.length||depth===0)return evalB();
var best=who===1?-1e9:1e9;
for(var k=0;k<mv.length;k++){var r=sim(mv[k],who);
var v;
if(r.end)v=evalB();
else if(r.extra)v=search(who,depth-1,alpha,beta);
else v=search(1-who,depth-1,alpha,beta);
for(var j=0;j<14;j++)pits[j]=r.save[j];
if(who===1){if(v>best)best=v;if(best>alpha)alpha=best}
else{if(v<best)best=v;if(best<beta)beta=best}
if(beta<=alpha)break}
return best}
function bestMove(depth){var mv=movesOf(1);
if(!mv.length)return -1;
var best=-1,bv=-1e9,alpha=-1e9;
for(var k=0;k<mv.length;k++){var r=sim(mv[k],1);
var v;
if(r.end)v=evalB();
else if(r.extra)v=search(1,depth-1,alpha,1e9);
else v=search(0,depth-1,alpha,1e9);
for(var j=0;j<14;j++)pits[j]=r.save[j];
if(v>bv){bv=v;best=mv[k];if(bv>alpha)alpha=bv}}
return best}
/* layout: AI store | ai pits (top, 12..7) | player pits (0..5) | player store */
var aiStore=mkStore();aiStore.style.gridRow="1/3";aiStore.style.gridColumn="1";board.appendChild(aiStore);
var pStore=mkStore();pStore.style.gridRow="1/3";pStore.style.gridColumn="8";board.appendChild(pStore);
for(var i=0;i<6;i++){(function(i){var b=el("button","mn-p","");b.type="button";
b.style.cssText="height:52px;border-radius:12px;border:0;background:#ffffff18;color:#fff;font-weight:800;font-size:18px;cursor:pointer";
b.style.gridRow="1";b.style.gridColumn=(7-i);board.appendChild(b);cells[12-i]=b})(i)}
for(var i=0;i<6;i++){(function(i){var b=el("button","mn-p","");b.type="button";
b.style.cssText="height:52px;border-radius:12px;border:0;background:#38bdf833;color:#fff;font-weight:800;font-size:18px;cursor:pointer";
b.style.gridRow="2";b.style.gridColumn=(2+i);
b.onclick=function(){playerTap(i)};board.appendChild(b);cells[i]=b})(i)}
cells[6]=pStore;cells[13]=aiStore;
reset();api.msg(S.hint||"Tap one of your pits to sow its stones. Land in your store for a free turn; land in an empty pit to capture.");
return function(){state="over"}}})}
mancala({id:"mancala",title:"Mancala",stones:4,grad:["#38bdf8","#1e3a8a"],desc:"Sow stones around the board, earn free turns, and capture into your store. The ancient strategy game.",how:"Tap one of your six pits to sow its stones one by one. Landing your last stone in your store earns another turn; landing it in your empty pit captures the stones opposite. Most stones in your store at the end wins."});
mancala({id:"mancala3",title:"Mancala: Quick Pots",stones:3,grad:["#4ade80","#14532d"],desc:"Mancala with 3 stones per pit. Faster games, same sharp tactics.",how:"Tap one of your pits to sow its stones. Last stone in your store earns another turn; last stone in an empty pit captures. Most stones wins."});
mancala({id:"mancala6",title:"Mancala: Deep Game",stones:6,grad:["#c084fc","#4c1d95"],desc:"Mancala with 6 stones per pit. Long games where planning really pays.",how:"Tap one of your pits to sow its stones. Chain free turns together and watch the capture lanes. Most stones wins."});
mancala({id:"mancalaar",title:"Mancala in Arabic",stones:4,you:"انت: ",ai:"  ·  الكمبيوتر: ",wn:"  ·  كسبت: ",win:"كسبت! لعبة جديدة بتبدأ",lose:"الكمبيوتر كسب الجولة دي. لعبة جديدة بتبدأ",draw:"تعادل! لعبة جديدة بتبدأ",hint:"اضغط على حفرة من حفرك عشان توزع حصاها. لو آخر حصاة وقعت في مخزنك تلعب تاني، ولو وقعت في حفرة فاضية بتاخد اللي قصدها.",grad:["#2dd4bf","#065f46"],desc:"وزع الحصى حوالين اللوحة، واخد أدوار زيادة، واكسب أكتر حصى في مخزنك. لعبة المنقلة القديمة.",how:"اضغط على حفرة من حفرك الست عشان توزع حصاها واحدة واحدة. لو آخر حصاة وقعت في مخزنك بتاخد دور زيادة، ولو وقعت في حفرة فاضية من حفرك بتاخد الحصى اللي قصدها. اللي معاه حصى أكتر في مخزنه في الآخر يكسب."});
/* ---------- Pair memory themes: office, winter, verbs 4 (EN-AR) ---------- */
PM.office=[["office","مكتب"],["meeting","اجتماع"],["boss","مدير"],["colleague","زميل"],["contract","عقد"],["email","إيميل"],["printer","طابعة"],["file","ملف"],["deadline","موعد نهائي"],["interview","مقابلة"],["job","شغل"],["vacation","أجازة"],["signature","توقيع"],["stamp","ختم"],["salary","مرتب"],["promotion","ترقية"]];
PM.winter=[["winter","شتا"],["rain","مطر"],["snow","تلج"],["umbrella","شمسية"],["coat","بالطو"],["boots","جزمة"],["scarf","لفحة"],["gloves","جونتي"],["wind","ريح"],["storm","عاصفة"],["fog","ضباب"],["ice","جليد"],["cold","برد"],["cloud","سحابة"],["thunder","رعد"],["lightning","برق"]];
PM.verbs4=[["smile","ابتسم"],["cry","اعيط"],["laugh","اضحك"],["wake up","اصحى"],["eat","كل"],["drink","اشرب"],["walk","امشي"],["stand","قف"],["read","اقرا"],["write","اكتب"],["speak","اتكلم"],["listen","اسمع"],["look","بص"],["think","فكّر"],["dream","احلم"],["count","عدّ"]];
pairmem({id:"pmoffice",title:"Memory Match: Office Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.office,desc:"Match English office words with their Arabic words in a memory card game.",how:"Tap two cards. If an English office word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmwinter",title:"Memory Match: Winter Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.winter,desc:"Match English winter words with their Arabic words in a memory card game.",how:"Tap two cards. If an English winter word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmverbs4",title:"Memory Match: Everyday Verbs Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.verbs4,desc:"Match everyday English verbs with their Arabic words in a memory card game.",how:"Tap two cards. If an English verb and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 31: summer, computer, verbs 6 in Arabic ---------- */
var QSU=[["summer","صيف"],["sun","شمس"],["beach","شط"],["sea","بحر"],["swim","عوم"],["sand","رمل"],["fan","مروحة"],["hot","حر"],["sunglasses","نظارة شمس"],["juice","عصير"],["watermelon","بطيخ"],["mango","مانجو"],["trip","رحلة"],["tent","خيمة"],["wave","موجة"],["ice cream","آيس كريم"]];
pk("arabsummer","Summer Words in Arabic Quiz","☀️",["#fb923c","#7c2d12"],"بالعربي","Read the summer word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QSU,function(a){return a+" بالعربي؟"});
var QPC=[["computer","كمبيوتر"],["screen","شاشة"],["keyboard","كيبورد"],["mouse","ماوس"],["laptop","لابتوب"],["program","برنامج"],["internet","نت"],["password","باسورد"],["charger","شاحن"],["battery","بطارية"],["camera","كاميرا"],["headphones","سماعات"],["website","موقع"],["message","رسالة"],["download","تحميل"],["game","لعبة"]];
pk("arabcomputer","Computer Words in Arabic Quiz","💻",["#38bdf8","#0c4a6e"],"بالعربي","Read the computer word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QPC,function(a){return a+" بالعربي؟"});
var QV6=[["run","اركض"],["jump","اقفز"],["climb","اتسلق"],["go down","انزل"],["go up","اطلع"],["enter","ادخل"],["return","ارجع"],["arrive","اوصل"],["leave","اسيب"],["take","اخد"],["put","احط"],["open","افتح"],["close","اقفل"],["carry","اشيل"],["throw","ارمي"],["catch","الحق"]];
pk("arabverbs6","Movement Verbs in Arabic Quiz","🏃",["#4ade80","#14532d"],"بالعربي","Read the movement verb in English and pick its Arabic translation.","Read the English verb and tap the Arabic one.",QV6,function(a){return a+" بالعربي؟"});
/* ---------- Checkers (Dama) engine: jumps, kings, minimax AI ---------- */
function checkers(S){reg({id:S.id,title:S.title,cat:"Board",icon:S.icon||"🔴",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var bd=el("div");bd.style.cssText="display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-width:360px;margin:8px auto 0";w.appendChild(bd);
var DEPTH=S.depth||3,wins=0,state,turn,B,sel=null,targets=[],busy=false;
var cells=[];
for(var i=0;i<64;i++){(function(i){var b=el("button","ck-c","");b.type="button";
var r=(i/8)|0,c=i%8;
b.style.cssText="aspect-ratio:1;border:0;border-radius:4px;font-size:clamp(16px,5vw,26px);line-height:1;cursor:pointer;background:"+(((r+c)%2)?"#7c5a3a":"#e8d5b5")+";color:#fff";
b.dataset.dark=((r+c)%2)?"1":"0";
b.onclick=function(){tap(i)};bd.appendChild(b);cells[i]=b})(i)}
function newBoard(){var b=[];for(var i=0;i<64;i++){var r=(i/8)|0,c=i%8;
if((r+c)%2===0)b.push(0);else if(r<3)b.push(3);else if(r>4)b.push(1);else b.push(0)}return b}
function own(v,side){return side===0?(v===1||v===2):(v===3||v===4)}
function foe(v,side){return side===0?(v===3||v===4):(v===1||v===2)}
function king(v){return v===2||v===4}
function dirs(v,side){if(king(v))return [[-1,-1],[-1,1],[1,-1],[1,1]];return side===0?[[-1,-1],[-1,1]]:[[1,-1],[1,1]]}
function inb(r,c){return r>=0&&r<8&&c>=0&&c<8}
function capsFrom(B2,r,c,side,steps,caps,out){var v=B2[r*8+c];var found=false;
var ds=dirs(v,side);
for(var k=0;k<ds.length;k++){var dr=ds[k][0],dc=ds[k][1];
var mr=r+dr,mc=c+dc,lr=r+2*dr,lc=c+2*dc;
if(!inb(lr,lc))continue;
var mid=B2[mr*8+mc],land=B2[lr*8+lc];
if(foe(mid,side)&&land===0){
B2[mr*8+mc]=0;B2[r*8+c]=0;B2[lr*8+lc]=v;
var crowned=(side===0&&lr===0&&v===1)||(side===1&&lr===7&&v===3);
if(crowned)B2[lr*8+lc]=side===0?2:4;
var ns=steps.concat([[lr,lc]]),nc=caps.concat([[mr,mc]]);
if(!crowned)capsFrom(B2,lr,lc,side,ns,nc,out);
else out.push({steps:ns,caps:nc});
B2[mr*8+mc]=mid;B2[r*8+c]=v;B2[lr*8+lc]=0;
found=true}}
if(!found&&caps.length)out.push({steps:steps,caps:caps})}
function movesFor(B2,side){var caps=[],quiet=[];
for(var r=0;r<8;r++)for(var c=0;c<8;c++){var v=B2[r*8+c];
if(!own(v,side))continue;
capsFrom(B2,r,c,side,[[r,c]],[],caps);
if(!caps.length){var ds=dirs(v,side);
for(var k=0;k<ds.length;k++){var nr=r+ds[k][0],nc=c+ds[k][1];
if(inb(nr,nc)&&B2[nr*8+nc]===0)quiet.push({steps:[[r,c],[nr,nc]],caps:[]})}}}
return caps.length?caps:quiet}
function applyMove(B2,m,side){var from=m.steps[0],to=m.steps[m.steps.length-1];
var v=B2[from[0]*8+from[1]];
B2[from[0]*8+from[1]]=0;
for(var k=0;k<m.caps.length;k++)B2[m.caps[k][0]*8+m.caps[k][1]]=0;
if(side===0&&to[0]===0&&v===1)v=2;
if(side===1&&to[0]===7&&v===3)v=4;
B2[to[0]*8+to[1]]=v}
function count(B2,side){var n=0;for(var i=0;i<64;i++)if(own(B2[i],side))n++;return n}
function evalB(B2){var s=0;for(var i=0;i<64;i++){var v=B2[i];var r=(i/8)|0;
if(v===1)s-=100+r*4;else if(v===2)s-=160;
else if(v===3)s+=100+(7-r)*4;else if(v===4)s+=160}return s}
function search(B2,side,depth,alpha,beta){var mv=movesFor(B2,side);
if(!mv.length)return side===1?-99999-depth:99999+depth;
if(depth===0)return evalB(B2);
var best=side===1?-1e9:1e9;
for(var k=0;k<mv.length;k++){var B3=B2.slice();applyMove(B3,mv[k],side);
var v=search(B3,1-side,depth-1,alpha,beta);
if(side===1){if(v>best)best=v;if(best>alpha)alpha=best}
else{if(v<best)best=v;if(best<beta)beta=best}
if(beta<=alpha)break}
return best}
function aiPick(){var mv=movesFor(B,1);if(!mv.length)return null;
var best=null,bv=-1e9;
for(var k=0;k<mv.length;k++){var B3=B.slice();applyMove(B3,mv[k],1);
var v=search(B3,0,DEPTH-1,-1e9,1e9);
if(v>bv){bv=v;best=mv[k]}}
return best}
function drawPieces(){for(var i=0;i<64;i++){var b=cells[i],v=B[i];
b.textContent=v===0?"":(king(v)?"♛":"●");
b.style.color=v===0?"#fff":(v<=2?"#1d4ed8":"#b91c1c");
b.style.textShadow=v===0?"none":"0 1px 2px rgba(0,0,0,.5)";
var isT=false;for(var k=0;k<targets.length;k++){var t=targets[k].steps;var last=t[t.length-1];
if(last[0]*8+last[1]===i)isT=true}
b.style.boxShadow=sel===i?"inset 0 0 0 3px #facc15":(isT?"inset 0 0 0 3px #4ade80":"none")}}
function render(){drawPieces();
info.textContent=(S.you||"You: ")+count(B,0)+(S.ai||"  ·  AI: ")+count(B,1)+(S.wn||"  ·  Won: ")+wins;
w.dataset.state=state;w.dataset.turn=turn;
w.dataset.pcount=count(B,0);w.dataset.acount=count(B,1);w.dataset.sel=sel===null?"":sel;
w.dataset.board=B.join("")}
function reset(){B=newBoard();state="play";turn=0;sel=null;targets=[];busy=false;api.score(wins);render()}
function endGame(){var pm=count(B,0),am=count(B,1);
if(pm===0||!movesFor(B,0).length){state="over";sfx("hurt");api.msg(S.lose||"AI wins this one. New game starting")}
else if(am===0||!movesFor(B,1).length){state="won";wins++;api.score(wins);api.best(wins);sfx("win");api.msg(S.win||"You win! New game starting")}
else return false;
render();setTimeout(reset,2400);return true}
function tap(i){if(state!=="play"||turn!==0||busy)return;
var r=(i/8)|0,c=i%8,v=B[i];
if(sel!==null){var cont=null;
for(var k=0;k<targets.length;k++){var m=targets[k];
if(m.steps.length>1&&m.steps[1][0]*8+m.steps[1][1]===i){cont=m;break}}
if(!cont){var last=targets.length?targets[0].steps[targets[0].steps.length-1]:null;
for(var k=0;k<targets.length;k++){var m=targets[k];var t=m.steps[m.steps.length-1];
if(t[0]*8+t[1]===i){cont=m;break}}}
if(cont){
var wasCap=cont.caps.length>0;
applyMove(B,{steps:cont.steps.slice(0,2),caps:cont.caps.length?cont.caps.slice(0,1):[]},0);
sfx("click");
var sr=(sel/8)|0,sc2=sel%8;
if(wasCap&&!((cont.steps[1][0]===0)&&B[cont.steps[1][0]*8+cont.steps[1][1]]===2)){
var more=[];capsFrom(B,cont.steps[1][0],cont.steps[1][1],0,[cont.steps[1]],[],more);
if(more.length){sel=cont.steps[1][0]*8+cont.steps[1][1];targets=more;render();return}}
sel=null;targets=[];
if(endGame())return;
turn=1;busy=true;render();
setTimeout(aiMove,550);return}
sel=null;targets=[];render();return}
if(own(v,0)){var mv=movesFor(B,0);var mine=[];
for(var k=0;k<mv.length;k++)if(mv[k].steps[0][0]===r&&mv[k].steps[0][1]===c)mine.push(mv[k]);
if(mine.length){sel=i;targets=mine;sfx("click");render()}}}
function aiMove(){if(state!=="play")return;
var m=aiPick();
if(!m){endGame();return}
applyMove(B,m,1);sfx("click");
if(endGame())return;
turn=0;busy=false;render()}
reset();api.msg(S.hint||"Tap one of your blue pieces, then tap a green square to move. Jumps are forced. Reach the far row to crown a king.");
return function(){state="over"}}})}
checkers({id:"checkers",title:"Checkers",depth:3,grad:["#dc2626","#450a0a"],desc:"Classic checkers against the computer. Jump, capture, crown kings, and clear the board.",how:"Tap one of your blue pieces, then tap a highlighted square to move. Jumps over enemy pieces capture them and are forced when available. Reach the far row to crown a king that moves both ways. Capture all enemy pieces or block them to win."});
checkers({id:"checkerseasy",title:"Checkers: Easy",depth:1,grad:["#4ade80","#14532d"],desc:"Checkers against a gentle computer opponent. Learn the jumps and crowns at your pace.",how:"Tap a blue piece, then a highlighted square. Jumps capture and are forced. Reach the far row for a king. Capture everything to win."});
checkers({id:"checkershard",title:"Checkers: Expert",depth:5,grad:["#c084fc","#4c1d95"],desc:"Checkers against a deep-searching computer. Every trade matters.",how:"Tap a blue piece, then a highlighted square. Jumps capture and are forced. Kings move both directions. Capture everything or block the computer to win."});
checkers({id:"checkersar",title:"Checkers in Arabic",depth:3,you:"انت: ",ai:"  ·  الكمبيوتر: ",wn:"  ·  كسبت: ",win:"كسبت! لعبة جديدة بتبدأ",lose:"الكمبيوتر كسب الجولة دي. لعبة جديدة بتبدأ",hint:"اضغط على قطعة زرقا من قطعك، وبعدين على مربع أخضر عشان تتحرك. النط إجباري لما يكون متاح. أوصل للصف الأخير عشان تتوّج ملك.",grad:["#2dd4bf","#065f46"],desc:"الداما ضد الكمبيوتر: انط، كول، وتوّج ملوك. اللي ياكل كل قطع التاني يكسب.",how:"اضغط على قطعة زرقا، وبعدين على مربع مضيء عشان تتحرك. النط فوق قطع الخصم بياكلها وهو إجباري لما يكون موجود. أوصل للصف البعيد عشان تتوّج ملك بيتحرك في الاتجاهين. كُل كل قطع الخصم أو احصرها عشان تكسب."});
/* ---------- Pair memory themes: summer, computer, verbs 5 ---------- */
PM.summer=[["summer","صيف"],["sun","شمس"],["beach","شط"],["sea","بحر"],["swim","عوم"],["sand","رمل"],["fan","مروحة"],["hot","حر"],["sunglasses","نظارة شمس"],["juice","عصير"],["watermelon","بطيخ"],["mango","مانجو"],["trip","رحلة"],["tent","خيمة"],["wave","موجة"],["ice cream","آيس كريم"]];
PM.computer=[["computer","كمبيوتر"],["screen","شاشة"],["keyboard","كيبورد"],["mouse","ماوس"],["laptop","لابتوب"],["program","برنامج"],["internet","نت"],["password","باسورد"],["charger","شاحن"],["battery","بطارية"],["camera","كاميرا"],["headphones","سماعات"],["website","موقع"],["message","رسالة"],["download","تحميل"],["game","لعبة"]];
PM.verbs5=[["run","اركض"],["jump","اقفز"],["climb","اتسلق"],["go down","انزل"],["go up","اطلع"],["enter","ادخل"],["return","ارجع"],["arrive","اوصل"],["leave","اسيب"],["take","اخد"],["put","احط"],["open","افتح"],["close","اقفل"],["carry","اشيل"],["throw","ارمي"],["catch","الحق"]];
pairmem({id:"pmsummer",title:"Memory Match: Summer Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.summer,desc:"Match English summer words with their Arabic words in a memory card game.",how:"Tap two cards. If an English summer word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmcomputer",title:"Memory Match: Computer Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.computer,desc:"Match English computer words with their Arabic words in a memory card game.",how:"Tap two cards. If an English computer word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmverbs5",title:"Memory Match: Movement Verbs Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.verbs5,desc:"Match English movement verbs with their Arabic words in a memory card game.",how:"Tap two cards. If an English movement verb and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 32: hospital, farm, house verbs in Arabic ---------- */
var QHO=[["doctor","دكتور"],["nurse","ممرضة"],["hospital","مستشفى"],["medicine","دوا"],["injection","حقنة"],["appointment","ميعاد"],["surgery","عملية"],["x-ray","أشعة"],["bandage","ضمادة"],["pills","حبوب"],["fever","سخونية"],["pain","وجع"],["emergency","طوارئ"],["pharmacy","صيدلية"],["ambulance","إسعاف"],["thermometer","ترمومتر"]];
pk("arabhospital","Hospital Words in Arabic Quiz","🏥",["#f472b6","#500724"],"بالعربي","Read the hospital word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QHO,function(a){return a+" بالعربي؟"});
var QFA=[["farm","مزرعة"],["farmer","فلاح"],["cow","بقرة"],["chicken","فرخة"],["sheep","خروف"],["horse","حصان"],["duck","بطة"],["goat","ماعزة"],["field","حقل"],["crop","محصول"],["tractor","جرار"],["harvest","حصاد"],["eggs","بيض"],["milk","لبن"],["wheat","قمح"],["barn","عنبر"]];
pk("arabfarm","Farm Words in Arabic Quiz","🚜",["#4ade80","#14532d"],"بالعربي","Read the farm word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QFA,function(a){return a+" بالعربي؟"});
var QV7=[["clean","نضّف"],["wash","اغسل"],["cook","اطبخ"],["sweep","اكنس"],["iron","اكوي"],["tidy","رتّب"],["fix","صلّح"],["break","اكسر"],["cut","اقطع"],["fold","اطوي"],["hang","علّق"],["dust","انفض"],["mop","امسح"],["fry","اقلي"],["boil","اسلق"],["serve","قدّم"]];
pk("arabverbs7","House Verbs in Arabic Quiz","🧹",["#38bdf8","#0c4a6e"],"بالعربي","Read the housework verb in English and pick its Arabic translation.","Read the English verb and tap the Arabic one.",QV7,function(a){return a+" بالعربي؟"});
/* ---------- Flow Path engine: connect matching dots without crossing ---------- */
function flowpath(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🟣",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var bd=el("div");bd.style.cssText="display:grid;gap:4px;max-width:360px;margin:8px auto 0";w.appendChild(bd);
var COLORS=["#ef4444","#3b82f6","#22c55e","#eab308","#a855f7","#f97316"];
var levelIdx=0,done=0,state,paths,sel=-1,moves=0,cells=[];
var LV=S.levels;
function N(){return LV[levelIdx].n}
function dots(){return LV[levelIdx].dots}
function render(){var n=N(),dt=dots(),i,r,c;
bd.style.gridTemplateColumns="repeat("+n+",1fr)";
for(i=0;i<n*n;i++){var b=cells[i];r=(i/n)|0;c=i%n;
var owner=-1,dot=-1;
for(var k=0;k<dt.length;k++){
if(paths[k].indexOf(i)>=0)owner=k;
if(dt[k][0]===i||dt[k][1]===i)dot=k}
if(dot>=0){b.style.background=COLORS[dot];b.style.borderRadius="50%";b.textContent=""}
else if(owner>=0){b.style.background=COLORS[owner];b.style.borderRadius="6px";b.textContent=""}
else{b.style.background="#ffffff14";b.style.borderRadius="6px";b.textContent=""}
b.style.boxShadow=(sel>=0&&dot===sel)?"0 0 0 3px #fff":"none"}
info.textContent=(S.lv||"Level: ")+(levelIdx+1)+(S.pr||"  ·  Pairs: ")+done+"/"+dt.length+(S.won||"  ·  Done: ")+moves;
w.dataset.state=state;w.dataset.level=levelIdx;w.dataset.done=done;w.dataset.total=dt.length;
w.dataset.paths=paths.map(function(p){return p.join(".")}).join("|")}
function connected(k){var n=N(),dt=dots(),p=paths[k];
return p.indexOf(dt[k][0])>=0&&p.indexOf(dt[k][1])>=0}
function countDone(){var d=0;for(var k=0;k<dots().length;k++)if(connected(k))d++;return d}
function occupied(i){for(var k=0;k<paths.length;k++)if(paths[k].indexOf(i)>=0)return k;return -1}
function loadLevel(li){levelIdx=li%LV.length;paths=[];
for(var k=0;k<dots().length;k++)paths.push([]);
sel=-1;state="play";api.score(moves);render()}
function tap(i){if(state!=="play")return;
var n=N(),dt=dots(),k;
for(k=0;k<dt.length;k++){if(dt[k][0]===i||dt[k][1]===i){
if(sel===k&&paths[k].length>0){
var od2=(dt[k][0]===paths[k][0])?dt[k][1]:dt[k][0];
if(i===od2){var lt=paths[k][paths[k].length-1];
var lr2=(lt/n)|0,lc2=lt%n,ir2=(i/n)|0,ic2=i%n;
if(Math.abs(lr2-ir2)+Math.abs(lc2-ic2)===1){
paths[k].push(i);sfx("click");done=countDone();
if(done===dt.length){state="won";moves++;api.score(moves);api.best(moves);sfx("win");api.msg(S.win||"Level complete! Next one loading");render();setTimeout(function(){loadLevel(levelIdx+1)},1600);return}
render();return}}}
if(paths[k].length===0){paths[k]=[i]}
else if(connected(k)){paths[k]=[i]}
sel=k;sfx("click");render();return}}
if(sel<0)return;
var p=paths[sel],at=p.indexOf(i);
if(at>=0){paths[sel]=p.slice(0,at+1);sfx("click");render();return}
var last=p[p.length-1],lr=(last/n)|0,lc=last%n,ir=(i/n)|0,ic=i%n;
if(Math.abs(lr-ir)+Math.abs(lc-ic)!==1)return;
if(occupied(i)>=0)return;
var isDot=-1;for(k=0;k<dt.length;k++)if(dt[k][0]===i||dt[k][1]===i)isDot=k;
if(isDot>=0&&isDot!==sel)return;
p.push(i);sfx("click");
var od=(dt[sel][0]===p[0])?dt[sel][1]:dt[sel][0];
if(i===od){done=countDone();
if(done===dt.length){state="won";moves++;api.score(moves);api.best(moves);sfx("win");
api.msg(S.win||"Level complete! Next one loading");
render();setTimeout(function(){loadLevel(levelIdx+1)},1600);return}}
done=countDone();render()}
var maxN=0;for(var li=0;li<LV.length;li++)if(LV[li].n>maxN)maxN=LV[li].n;
for(var i=0;i<maxN*maxN;i++){(function(i){var b=el("button","fl-c","");b.type="button";
b.style.cssText="aspect-ratio:1;border:0;border-radius:6px;cursor:pointer;min-width:0";
b.onclick=function(){tap(i)};bd.appendChild(b);cells.push(b)})(i)}
var origRender=render;
render=function(){var n=N();
for(var i=0;i<cells.length;i++){var r=(i/n)|0,c=i%n;
cells[i].style.display=(r<n&&c<n&&i<n*n)?"":"none"}
origRender()}
loadLevel(0);api.msg(S.hint||"Tap a colored dot, then tap neighboring squares to draw a path to its match. Paths cannot cross. Connect every pair to finish the level.");
return function(){state="over"}}})}
var FL5A={n:5,dots:[[0,4],[5,9],[10,14],[19,15],[20,24]]};
var FL5B={n:5,dots:[[0,5],[2,8],[14,10],[15,21],[17,22]]};
var FL4A={n:4,dots:[[0,3],[4,7],[8,11],[12,15]]};
var FL4B={n:4,dots:[[0,5],[2,7],[8,13],[10,15]]};
var FL6A={n:6,dots:[[0,30],[31,1],[2,32],[33,3],[4,34],[35,5]]};
flowpath({id:"flowpath",title:"Flow Path",levels:[FL5A,FL5B],grad:["#a855f7","#3b0764"],desc:"Connect every pair of matching dots with paths that never cross. A calm logic puzzle.",how:"Tap a colored dot, then tap neighboring squares to draw a path to its matching dot. Paths cannot cross or overlap. Connect every pair to finish the level. Tap a path square to erase back to it."});
flowpath({id:"floweasy",title:"Flow Path: Easy",levels:[FL4A,FL4B],grad:["#4ade80","#14532d"],desc:"Flow Path on a small 4x4 board. Learn the flow in a minute.",how:"Tap a colored dot, then tap neighboring squares to reach its match. Paths cannot cross. Connect every pair to finish the level."});
flowpath({id:"flowbig",title:"Flow Path: Big Board",levels:[FL6A],grad:["#38bdf8","#0c4a6e"],desc:"Flow Path on a 6x6 board with six color pairs. More room, more planning.",how:"Tap a colored dot, then tap neighboring squares to reach its match. Paths cannot cross. Connect every pair to finish the level."});
flowpath({id:"flowar",title:"Flow Path in Arabic",levels:[FL5A,FL5B],lv:"مستوى: ",pr:"  ·  أزواج: ",won:"  ·  خلصت: ",win:"المستوى خلص! اللي بعده بيحمل",hint:"اضغط على نقطة ملوّنة، وبعدين على المربعات اللي جنبها عشان ترسم مسار لنقطة زيها. المسارات متتقاطعش. وصّل كل الأزواج عشان تخلص المستوى.",grad:["#2dd4bf","#065f46"],desc:"وصّل كل زوج نقط بنفس اللون بمسارات متتقاطعش. لغز هادي وبسيط.",how:"اضغط على نقطة ملوّنة، وبعدين على المربعات اللي جنبها عشان توصل للنقطة اللي زيها. المسارات متتقاطعش ولا بتتداخل. وصّل كل الأزواج عشان تخلص المستوى. اضغط على مربع في المسار عشان تمسح لحد عنده."});
/* ---------- Pair memory themes: hospital, farm, verbs 6 ---------- */
PM.hospital=[["doctor","دكتور"],["nurse","ممرضة"],["hospital","مستشفى"],["medicine","دوا"],["injection","حقنة"],["appointment","ميعاد"],["surgery","عملية"],["x-ray","أشعة"],["bandage","ضمادة"],["pills","حبوب"],["fever","سخونية"],["pain","وجع"],["emergency","طوارئ"],["pharmacy","صيدلية"],["ambulance","إسعاف"],["thermometer","ترمومتر"]];
PM.farm=[["farm","مزرعة"],["farmer","فلاح"],["cow","بقرة"],["chicken","فرخة"],["sheep","خروف"],["horse","حصان"],["duck","بطة"],["goat","ماعزة"],["field","حقل"],["crop","محصول"],["tractor","جرار"],["harvest","حصاد"],["eggs","بيض"],["milk","لبن"],["wheat","قمح"],["barn","عنبر"]];
PM.verbs6=[["clean","نضّف"],["wash","اغسل"],["cook","اطبخ"],["sweep","اكنس"],["iron","اكوي"],["tidy","رتّب"],["fix","صلّح"],["break","اكسر"],["cut","اقطع"],["fold","اطوي"],["hang","علّق"],["dust","انفض"],["mop","امسح"],["fry","اقلي"],["boil","اسلق"],["serve","قدّم"]];
pairmem({id:"pmhospital",title:"Memory Match: Hospital Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.hospital,desc:"Match English hospital words with their Arabic words in a memory card game.",how:"Tap two cards. If an English hospital word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmfarm",title:"Memory Match: Farm Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.farm,desc:"Match English farm words with their Arabic words in a memory card game.",how:"Tap two cards. If an English farm word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmverbs6",title:"Memory Match: House Verbs Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.verbs6,desc:"Match English housework verbs with their Arabic words in a memory card game.",how:"Tap two cards. If an English verb and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 33: market, cafe, adjectives 2 in Arabic ---------- */
var QMK=[["price","سعر"],["discount","خصم"],["kilo","كيلو"],["scale","ميزان"],["seller","بياع"],["customer","زبون"],["bag","كيس"],["change","فكة"],["receipt","إيصال"],["offer","عرض"],["wholesale","جملة"],["market","سوق"],["meat","لحمة"],["fish","سمك"],["quality","جودة"],["retail","قطاعي"]];
pk("arabmarket","Market Words in Arabic Quiz","🛒",["#fb923c","#7c2d12"],"بالعربي","Read the market word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QMK,function(a){return a+" بالعربي؟"});
var QCF=[["coffee","قهوة"],["tea","شاي"],["sugar","سكر"],["menu","منيو"],["table","ترابيزة"],["bill","حساب"],["waiter","جارسون"],["mint","نعناع"],["cinnamon","قرفة"],["water","ميه"],["cup","كوباية"],["spoon","معلقة"],["chair","كرسي"],["shisha","شيشة"],["cappuccino","كابتشينو"],["cake","جاتوه"]];
pk("arabcafe","Cafe Words in Arabic Quiz","☕",["#a16207","#422006"],"بالعربي","Read the cafe word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QCF,function(a){return a+" بالعربي؟"});
var QA2=[["light","خفيف"],["heavy","تقيل"],["easy","سهل"],["hard","صعب"],["rich","غني"],["poor","فقير"],["wide","واسع"],["narrow","ضيق"],["full","مليان"],["empty","فاضي"],["near","قريب"],["far","بعيد"],["cheap","رخيص"],["expensive","غالي"],["beautiful","جميل"],["ugly","وحش"]];
pk("arabadjectives2","Adjectives in Arabic Quiz 2","📏",["#38bdf8","#0c4a6e"],"بالعربي","Read the adjective in English and pick its Arabic translation.","Read the English adjective and tap the Arabic one.",QA2,function(a){return a+" بالعربي؟"});
/* ---------- Nim engine: take stones, don't take the last one... or do ---------- */
function nim(S){reg({id:S.id,title:S.title,cat:"Board",icon:S.icon||"🪨",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var bd=el("div");bd.style.cssText="max-width:340px;margin:8px auto 0;display:flex;flex-direction:column;gap:10px";w.appendChild(bd);
var ROWS=S.rows,wins=0,state,turn,rows,busy=false,rowEls=[];
function reset(){rows=ROWS.slice();state="play";turn=0;busy=false;api.score(wins);render()}
function total(){var t=0;for(var i=0;i<rows.length;i++)t+=rows[i];return t}
function render(){for(var r=0;r<rows.length;r++){var btns=rowEls[r];
for(var i=0;i<btns.length;i++){var b=btns[i];
b.style.opacity=i<rows[r]?"1":".15";
b.style.transform=i<rows[r]?"scale(1)":"scale(.7)"}}
info.textContent=(S.st||"Stones: ")+total()+(S.wn||"  ·  Won: ")+wins;
w.dataset.state=state;w.dataset.turn=turn;w.dataset.rows=rows.join("-")}
function endByPlayer(){state="won";wins++;api.score(wins);api.best(wins);sfx("win");
api.msg(S.win||"You took the last stone - you win! New game starting");render();setTimeout(reset,2200)}
function endByAI(){state="over";sfx("hurt");
api.msg(S.lose||"The computer took the last stone. New game starting");render();setTimeout(reset,2200)}
function tap(r,i){if(state!=="play"||turn!==0||busy)return;
if(i>=rows[r])return;
rows[r]=i;sfx("click");
if(total()===0){endByPlayer();return}
turn=1;busy=true;render();
setTimeout(aiMove,650)}
function aiMove(){if(state!=="play")return;
var r=-1,take=1,k;
if(!S.random){var xs=0;for(k=0;k<rows.length;k++)xs^=rows[k];
if(xs!==0){for(k=0;k<rows.length;k++){var t=rows[k]^xs;if(t<rows[k]){r=k;take=rows[k]-t;break}}}}
if(r<0){var non=[];for(k=0;k<rows.length;k++)if(rows[k]>0)non.push(k);
r=non[(Math.random()*non.length)|0];
take=1+((Math.random()*rows[r])|0)}
rows[r]-=take;sfx("click");
if(total()===0){endByAI();return}
turn=0;busy=false;render()}
for(var r=0;r<ROWS.length;r++){(function(r){var row=el("div");row.style.cssText="display:flex;gap:8px;justify-content:center";bd.appendChild(row);
var btns=[];
for(var i=0;i<ROWS[r];i++){(function(i){var b=el("button","nm-s","🪨");b.type="button";
b.style.cssText="width:44px;height:44px;border:0;border-radius:50%;background:#ffffff18;font-size:22px;cursor:pointer;transition:all .15s";
b.onclick=function(){tap(r,i)};row.appendChild(b);btns.push(b)})(i)}
rowEls.push(btns)})(r)}
reset();api.msg(S.hint||"Tap a stone to take it and every stone to its right in that row. Whoever takes the very last stone wins.");
return function(){state="over"}}})}
nim({id:"nim",title:"Nim",rows:[3,5,7],grad:["#78716c","#1c1917"],desc:"The ancient strategy game of Nim. Take stones from the rows, but think: the last stone wins.",how:"Tap a stone to take it and every stone to its right in that row. You and the computer take turns. Whoever takes the very last stone wins."});
nim({id:"nimeasy",title:"Nim: Easy",rows:[3,5,7],random:true,grad:["#4ade80","#14532d"],desc:"Nim against a carefree computer. A gentle way to learn the rows.",how:"Tap a stone to take it and every stone to its right in that row. Whoever takes the last stone wins."});
nim({id:"nimbig",title:"Nim: Four Rows",rows:[1,3,5,7],grad:["#38bdf8","#0c4a6e"],desc:"Nim with four rows of 1, 3, 5 and 7 stones. Deeper strategy, sharper traps.",how:"Tap a stone to take it and every stone to its right in that row. Whoever takes the last stone wins."});
nim({id:"nimar",title:"Nim in Arabic",rows:[3,5,7],st:"حجارة: ",wn:"  ·  كسبت: ",win:"انت خدت آخر حجر - كسبت! لعبة جديدة بتبدأ",lose:"الكمبيوتر خد آخر حجر. لعبة جديدة بتبدأ",hint:"اضغط على حجر عشان تاخده هو وكل اللي على يمينه في الصف. اللي ياخد آخر حجر خالص يكسب.",grad:["#2dd4bf","#065f46"],desc:"لعبة النيم القديمة: خد حجارة من الصفوف، واللي ياخد آخر حجر يكسب.",how:"اضغط على حجر عشان تاخده هو وكل الحجارة اللي على يمينه في نفس الصف. انت والكمبيوتر بتتلاعبوا بالدور. اللي ياخد آخر حجر خالص يكسب."});
/* ---------- Pair memory themes: market, cafe, adjectives 2 ---------- */
PM.market=[["price","سعر"],["discount","خصم"],["kilo","كيلو"],["scale","ميزان"],["seller","بياع"],["customer","زبون"],["bag","كيس"],["change","فكة"],["receipt","إيصال"],["offer","عرض"],["wholesale","جملة"],["market","سوق"],["meat","لحمة"],["fish","سمك"],["quality","جودة"],["retail","قطاعي"]];
PM.cafe=[["coffee","قهوة"],["tea","شاي"],["sugar","سكر"],["menu","منيو"],["table","ترابيزة"],["bill","حساب"],["waiter","جارسون"],["mint","نعناع"],["cinnamon","قرفة"],["water","ميه"],["cup","كوباية"],["spoon","معلقة"],["chair","كرسي"],["shisha","شيشة"],["cappuccino","كابتشينو"],["cake","جاتوه"]];
PM.adjectives2=[["light","خفيف"],["heavy","تقيل"],["easy","سهل"],["hard","صعب"],["rich","غني"],["poor","فقير"],["wide","واسع"],["narrow","ضيق"],["full","مليان"],["empty","فاضي"],["near","قريب"],["far","بعيد"],["cheap","رخيص"],["expensive","غالي"],["beautiful","جميل"],["ugly","وحش"]];
pairmem({id:"pmmarket",title:"Memory Match: Market Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.market,desc:"Match English market words with their Arabic words in a memory card game.",how:"Tap two cards. If an English market word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmcafe",title:"Memory Match: Cafe Arabic",icon:"🃏",grad:["#a16207","#422006"],pairs:PM.cafe,desc:"Match English cafe words with their Arabic words in a memory card game.",how:"Tap two cards. If an English cafe word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmadjectives2",title:"Memory Match: Adjectives Arabic 2",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.adjectives2,desc:"Match more English adjectives with their Arabic words in a memory card game.",how:"Tap two cards. If an English adjective and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 34: bank, wedding, cooking verbs in Arabic ---------- */
var QBK=[["bank","بنك"],["account","حساب بنكي"],["card","كارت"],["balance","رصيد"],["withdraw","سحب"],["deposit","إيداع"],["transfer","تحويل"],["visa","فيزا"],["atm","صراف آلي"],["currency","عملة"],["gold","دهب"],["silver","فضة"],["loan","قرض"],["interest","فايدة"],["wallet","محفظة"],["cashier","خزينة"]];
pk("arabbank","Bank Words in Arabic Quiz","🏦",["#4ade80","#14532d"],"بالعربي","Read the bank word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QBK,function(a){return a+" بالعربي؟"});
var QWD=[["wedding","فرح"],["groom","عريس"],["bride","عروسة"],["ring","دبلة"],["dress","فستان"],["suit","بدلة"],["cake","تورتة"],["guests","معازيم"],["hall","قاعة"],["flowers","ورود"],["henna","حناء"],["music","موسيقى"],["dance","رقصة"],["invitation","كارت فرح"],["party","حفلة"],["celebration","زفة"]];
pk("arabwedding","Wedding Words in Arabic Quiz","💍",["#f472b6","#500724"],"بالعربي","Read the wedding word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QWD,function(a){return a+" بالعربي؟"});
var QV8=[["chop","قطّع"],["grill","اشوي"],["add","اضيف"],["mix","اخلط"],["taste","ذوق"],["sprinkle","رش"],["knead","اعجن"],["mince","افرم"],["heat","سخّن"],["cool","برّد"],["freeze","جمّد"],["melt","ذوّب"],["peel","قشّر"],["pour","اصب"],["stir","قلّب"],["cover","غطّي"]];
pk("arabverbs8","Kitchen Actions in Arabic Quiz","🍳",["#fb923c","#7c2d12"],"بالعربي","Read the kitchen action in English and pick its Arabic meaning.","Read the English action and tap the Arabic word.",QV8,function(a){return a+" بالعربي؟"});
/* ---------- Word Guess engine: five letters, color clues, six tries ---------- */
function wordguess(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🟩",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var grid=el("div");grid.style.cssText="display:flex;flex-direction:column;gap:5px;align-items:center;margin:8px auto";w.appendChild(grid);
var kb=el("div");kb.style.cssText="display:flex;flex-direction:column;gap:5px;align-items:center;margin-top:10px";w.appendChild(kb);
var LEN=S.len,TRIES=S.tries||6,WORDS=S.words,streak=0,state,answer,guesses,cur;
var tiles=[],keyEls={};
function pick(){return WORDS[(Math.random()*WORDS.length)|0]}
function reset(){answer=pick();guesses=[];cur="";state="play";api.score(streak);
for(var t=0;t<TRIES;t++)for(var i=0;i<LEN;i++){var tl=tiles[t][i];tl.textContent="";tl.style.background="#ffffff12";tl.style.color="#fff";tl.style.borderColor="#ffffff33"}
for(var k in keyEls)keyEls[k].style.background="#ffffff18";
render()}
function render(){info.textContent=(S.tr||"Tries: ")+(TRIES-guesses.length)+(S.sk||"  ·  Streak: ")+streak;
w.dataset.state=state;w.dataset.round=guesses.length;w.dataset.cur=cur;w.dataset.streak=streak;w.dataset.answer=answer}
function grade(g){var res=[],i;for(i=0;i<LEN;i++)res.push("x");
var rem={};
for(i=0;i<LEN;i++){if(g[i]===answer[i])res[i]="g";else{var c=answer[i];rem[c]=(rem[c]||0)+1}}
for(i=0;i<LEN;i++){if(res[i]==="g")continue;var c=g[i];
if(rem[c]>0){res[i]="y";rem[c]--}}
return res}
function submit(){if(cur.length<LEN)return;
if(WORDS.indexOf(cur)<0){api.msg(S.nw||"Not in the word list");sfx("hurt");return}
var g=cur;cur="";
guesses.push(g);sfx("click");
var res=grade(g),row=tiles[guesses.length-1];
for(var i=0;i<LEN;i++){var col=res[i]==="g"?"#22c55e":res[i]==="y"?"#eab308":"#3f3f46";
row[i].style.background=col;row[i].style.borderColor=col;
var ke=keyEls[g[i]];
if(ke){var cur2=ke.style.background;
if(res[i]==="g")ke.style.background="#22c55e";
else if(res[i]==="y"&&cur2!=="rgb(34, 197, 94)")ke.style.background="#eab308";
else if(res[i]==="x"&&cur2!=="rgb(34, 197, 94)"&&cur2!=="rgb(234, 179, 8)")ke.style.background="#3f3f46"}}
if(g===answer){state="won";streak++;api.score(streak);api.best(streak);sfx("win");
api.msg(S.win||"You got it! Next word loading");render();setTimeout(reset,2000);return}
if(guesses.length>=TRIES){state="over";sfx("hurt");
api.msg((S.lose||"The word was ")+answer);render();setTimeout(function(){streak=0;reset()},2600);return}
render()}
function type(ch){if(state!=="play")return;
if(ch==="⌫"){cur=cur.slice(0,-1)}
else if(ch==="✓"){submit();return}
else if(cur.length<LEN)cur+=ch;
var row=tiles[guesses.length];
for(var i=0;i<LEN;i++)row[i].textContent=cur[i]||"";
render()}
for(var t=0;t<TRIES;t++){var tr=el("div");tr.style.cssText="display:flex;gap:5px"+(S.ar?";direction:rtl":"");
grid.appendChild(tr);var rowT=[];
for(var i=0;i<LEN;i++){var tl=el("div","wg-t","");tl.style.cssText="width:46px;height:46px;border:2px solid #ffffff33;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px";
tr.appendChild(tl);rowT.push(tl)}
tiles.push(rowT)}
S.keys.forEach(function(rowK){var kr=el("div");kr.style.cssText="display:flex;gap:4px;justify-content:center;width:100%;max-width:372px"+(S.ar?";direction:rtl":"");kb.appendChild(kr);
rowK.forEach(function(ch){var b=el("button","wg-k",ch);b.type="button";
var wide=(ch==="⌫"||ch==="✓");
b.style.cssText=(wide?"flex:1.6 1 0;min-width:0;max-width:56px;":"flex:1 1 0;min-width:0;max-width:34px;")+"height:44px;border:0;border-radius:6px;background:#ffffff18;color:#fff;font-weight:700;font-size:"+(S.ar?"17px":"15px")+";cursor:pointer";
b.onclick=function(){type(ch)};kr.appendChild(b);if(!wide)keyEls[ch]=b})});
if(!S.ar){st.tabIndex=0;st.onkeydown=function(e){var k=e.key.toUpperCase();
if(k==="ENTER")type("✓");else if(k==="BACKSPACE")type("⌫");
else if(/^[A-Z]$/.test(k)&&keyEls[k])type(k)}}
reset();api.msg(S.hint||"Guess the hidden word. Green means the right letter in the right place; yellow means the letter is in the word somewhere else.");
return function(){state="over"}}})}
var WG5=["APPLE","BEACH","BREAD","BRAIN","CHAIR","CLOUD","DREAM","EARTH","FLAME","FLOUR","GLASS","GRAPE","HEART","HONEY","HOUSE","LEMON","LIGHT","MANGO","MELON","MONEY","MOUSE","MUSIC","OCEAN","PAINT","PAPER","PEACH","PHONE","PIANO","PLANT","RIVER","ROBOT","SHIRT","SMILE","SNAKE","SOUND","STONE","SUGAR","TABLE","TIGER","TRAIN","WATER","WHEEL","WORLD","ZEBRA","CAMEL","EAGLE","FROGS","HORSE","SHEEP","WHALE","SHARK","STORM","CROWN","SWORD","ARROW","SPEAR","TOWER","CANDY","SALAD","PIZZA","PASTA","JUICE","DRINK","COCOA","SPICE","ONION","DANCE","WRITE","SPEAK","LAUGH","THINK","SLEEP","STAND","CLIMB","DRIVE","HAPPY","ANGRY","TIRED","PROUD","BRAVE","SMART","QUICK","QUIET","FRESH","CLEAN","DIRTY","HEAVY","EMPTY","SHARP","SWEET","SALTY"];
var WG4=["CAKE","FISH","MILK","RICE","SOUP","MEAT","EGGS","SALT","BEEF","LAMB","CORN","BEAN","PEAR","PLUM","KIWI","DATE","LIME","CRAB","DUCK","GOAT","LION","BEAR","WOLF","FROG","BIRD","CROW","DOVE","SWAN","DEER","MOON","STAR","RAIN","SNOW","WIND","LEAF","TREE","SEED","ROOT","ROSE","LILY","GOLD","IRON","ROCK","SAND","LAKE","POND","WAVE","SHIP","BOAT","DOOR","WALL","ROOF","BOOK","PAGE","WORD","SONG","DRUM","BELL","RING","COIN","CASH"];
var WG6=["CASTLE","BRIDGE","MARKET","GARDEN","FLOWER","WINDOW","BOTTLE","POCKET","SILVER","GOLDEN","COPPER","BUTTER","CHEESE","GARLIC","CARROT","TOMATO","POTATO","BANANA","ORANGE","CHERRY","COFFEE","DONKEY","MONKEY","RABBIT","TURTLE","PARROT","SPIDER","LIZARD","FALCON","DESERT","ISLAND","JUNGLE","PLANET","ROCKET","SUMMER","WINTER","SPRING","SUNSET","SCHOOL","OFFICE","DOCTOR","FAMILY","MOTHER","FATHER","SISTER","COUSIN","PIRATE","DRAGON","WIZARD","KNIGHT","TEMPLE","PALACE","STREET","SQUARE","CIRCLE"];
var WGAR=["مدرسة","جميلة","كبيرة","صغيرة","سريعة","مصرية","فرحان","زعلان","مبسوط","تعبان","جوعان","عطشان","بيتنا","حبيبي","سلامة","كلمات","رسالة","شمسنا","ليلنا","نهارك","زهرة","شجرة","عصفور","حمامة","تفاحة","بطيخ","مانجو","شوربة","طعمية","عربية","طيارة","سفينة","مدارس","دكتور","ممرضة","مهندس","محامي"];
var KBEN=[["Q","W","E","R","T","Y","U","I","O","P"],["A","S","D","F","G","H","J","K","L"],["✓","Z","X","C","V","B","N","M","⌫"]];
var KBAR=[["ا","ب","ت","ث","ج","ح","خ","د","ذ","ر"],["ز","س","ش","ص","ض","ط","ظ","ع","غ","ف"],["✓","ق","ك","ل","م","ن","ه","و","ي","ة","⌫"]];
wordguess({id:"wordfive",title:"Word Five",len:5,words:WG5,keys:KBEN,grad:["#22c55e","#052e16"],desc:"Guess the hidden 5-letter word in six tries. Green and yellow tiles show how close you are.",how:"Type or tap letters to guess the hidden word. Green means the right letter in the right place; yellow means the letter is in the word somewhere else. You have 6 tries."});
wordguess({id:"wordfour",title:"Word Four",len:4,tries:5,words:WG4,keys:KBEN,grad:["#38bdf8","#0c4a6e"],desc:"Guess the hidden 4-letter word in five tries. Quick rounds, same clever clues.",how:"Type or tap letters to guess the hidden word. Green is the right letter in the right place; yellow means it is in the word somewhere else. You have 5 tries."});
wordguess({id:"wordsix",title:"Word Six",len:6,tries:6,words:WG6,keys:KBEN,grad:["#c084fc","#4c1d95"],desc:"Guess the hidden 6-letter word. Longer words, deeper deductions.",how:"Type or tap letters to guess the hidden word. Green is the right letter in the right place; yellow means it is in the word somewhere else. You have 6 tries."});
wordguess({id:"wordarab",title:"Word Guess in Arabic",len:5,words:WGAR,keys:KBAR,ar:true,tr:"محاولات: ",sk:"  ·  متتالية: ",nw:"الكلمة مش في القايمة",win:"صح! كلمة جديدة بتحمل",lose:"الكلمة كانت ",hint:"خمّن الكلمة المخفية. الأخضر يعني حرف صح في مكانه الصح، والأصفر يعني الحرف موجود في الكلمة بس في مكان تاني.",grad:["#2dd4bf","#065f46"],desc:"خمّن الكلمة العربية المخفية من 5 حروف في 6 محاولات. البلاطات الملوّنة بتقولك انت قريب قد إيه.",how:"اكتب أو اضغط على الحروف عشان تخمّن الكلمة المخفية. الأخضر يعني الحرف الصح في المكان الصح، والأصفر يعني الحرف موجود في الكلمة بس في مكان تاني. عندك 6 محاولات."});
/* ---------- Pair memory themes: bank, wedding, verbs 7 (cooking) ---------- */
PM.bank=[["bank","بنك"],["account","حساب بنكي"],["card","كارت"],["balance","رصيد"],["withdraw","سحب"],["deposit","إيداع"],["transfer","تحويل"],["visa","فيزا"],["atm","صراف آلي"],["currency","عملة"],["gold","دهب"],["silver","فضة"],["loan","قرض"],["interest","فايدة"],["wallet","محفظة"],["cashier","خزينة"]];
PM.wedding=[["wedding","فرح"],["groom","عريس"],["bride","عروسة"],["ring","دبلة"],["dress","فستان"],["suit","بدلة"],["cake","تورتة"],["guests","معازيم"],["hall","قاعة"],["flowers","ورود"],["henna","حناء"],["music","موسيقى"],["dance","رقصة"],["invitation","كارت فرح"],["party","حفلة"],["celebration","زفة"]];
PM.verbs7=[["chop","قطّع"],["grill","اشوي"],["add","اضيف"],["mix","اخلط"],["taste","ذوق"],["sprinkle","رش"],["knead","اعجن"],["mince","افرم"],["heat","سخّن"],["cool","برّد"],["freeze","جمّد"],["melt","ذوّب"],["peel","قشّر"],["pour","اصب"],["stir","قلّب"],["cover","غطّي"]];
pairmem({id:"pmbank",title:"Memory Match: Bank Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.bank,desc:"Match English bank words with their Arabic words in a memory card game.",how:"Tap two cards. If an English bank word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmwedding",title:"Memory Match: Wedding Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.wedding,desc:"Match English wedding words with their Arabic words in a memory card game.",how:"Tap two cards. If an English wedding word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmverbs7",title:"Memory Match: Cooking Verbs Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.verbs7,desc:"Match English cooking verbs with their Arabic words in a memory card game.",how:"Tap two cards. If an English cooking verb and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 35: salon, toys, feelings in Arabic ---------- */
var QSL=[["barber","حلاق"],["razor","موس"],["scissors","مقص"],["comb","مشط"],["hair","شعر"],["beard","لحية"],["dye","صبغة"],["mirror","مراية"],["dryer","استشوار"],["gel","جيل"],["powder","بودرة"],["hair oil","زيت شعر"],["salon","صالون"],["haircut","حلاقة"],["brush","فرشة"],["shampoo","شامبو"]];
pk("arabsalon","Salon Words in Arabic Quiz","💈",["#f472b6","#500724"],"بالعربي","Read the salon word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QSL,function(a){return a+" بالعربي؟"});
var QTY=[["ball","كورة"],["doll","دمية"],["blocks","مكعبات"],["balloon","بالون"],["puzzle","بازل"],["drum","طبلة"],["kite","طيارة ورق"],["bike","عجلة"],["scooter","سكوتر"],["swing","مرجيحة"],["slide","زلّاقية"],["robot","روبوت"],["train","قطار"],["chess","شطرنج"],["dice","نرد"],["cards","كوتشينة"]];
pk("arabtoys","Toy Words in Arabic Quiz","🧸",["#4ade80","#14532d"],"بالعربي","Read the toy word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QTY,function(a){return a+" بالعربي؟"});
var QFE=[["nervous","متوتر"],["excited","متحمس"],["bored","زهقان"],["surprised","متفاجئ"],["scared","خايف"],["angry","معصب"],["calm","هادي"],["proud","فخور"],["shy","خجول"],["jealous","غيران"],["lonely","وحيد"],["grateful","ممنون"],["confused","مشوش"],["curious","فضولي"],["lazy","كسلان"],["energetic","نشيط"]];
pk("arabfeelings","Feelings in Arabic Quiz","🙂",["#38bdf8","#0c4a6e"],"بالعربي","Read the feeling word in English and pick its Arabic translation.","Read the English word and tap the Arabic one.",QFE,function(a){return a+" بالعربي؟"});
/* ---------- Ice Slide engine: slide the puck to the goal, walls stop you ---------- */
function iceslide(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🧊",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var bd=el("div");bd.style.cssText="display:grid;gap:3px;max-width:340px;margin:8px auto 0";w.appendChild(bd);
var pad=el("div");pad.style.cssText="display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center;margin-top:10px";w.appendChild(pad);
var LV=S.levels,levelIdx=0,done=0,state,pos,moves=0,cells=[];
function grid(){return LV[levelIdx]}
function N(){return grid().length}
function findStart(){var g=grid();for(var r=0;r<g.length;r++)for(var c=0;c<g[r].length;c++)if(g[r][c]==="S")return{r:r,c:c};return{r:0,c:0}}
function free(r,c){var g=grid();return r>=0&&r<g.length&&c>=0&&c<g[r].length&&g[r][c]!=="#"}
function isGoal(r,c){var g=grid();return g[r][c]==="G"}
function render(){var n=N();
bd.style.gridTemplateColumns="repeat("+n+",1fr)";
for(var i=0;i<cells.length;i++){var r=(i/n)|0,c=i%n;
var b=cells[i];
b.style.display=(r<n&&c<n&&i<n*n)?"":"none";
if(i>=n*n)continue;
var g=grid();
if(g[r][c]==="#"){b.style.background="#475569";b.textContent=""}
else if(g[r][c]==="G"){b.style.background="#22c55e55";b.textContent=(pos.r===r&&pos.c===c)?"🧊":"⭐"}
else{b.style.background="#ffffff12";b.textContent=(pos.r===r&&pos.c===c)?"🧊":""}}
info.textContent=(S.lv||"Level: ")+(levelIdx+1)+(S.mv||"  ·  Moves: ")+moves+(S.dn||"  ·  Done: ")+done;
w.dataset.state=state;w.dataset.level=levelIdx;w.dataset.moves=moves;w.dataset.pos=pos.r+","+pos.c}
function loadLevel(li){levelIdx=li%LV.length;pos=findStart();moves=0;state="play";api.score(done);render()}
function slide(dr,dc){if(state!=="play")return;
var r=pos.r,c=pos.c,moved=false;
while(free(r+dr,c+dc)){r+=dr;c+=dc;moved=true}
if(!moved){sfx("hurt");return}
pos={r:r,c:c};moves++;sfx("click");
if(isGoal(r,c)){state="won";done++;api.score(done);api.best(done);sfx("win");
api.msg(S.win||"Goal! Next level loading");render();
setTimeout(function(){loadLevel(levelIdx+1)},1400);return}
render()}
[["",0,0],["▲",-1,0],["",0,0],["◀",0,-1],["",0,0],["▶",0,1],["",0,0],["▼",1,0],["",0,0]].forEach(function(a){
var b=el("button","ic-a",a[0]);b.type="button";
b.style.cssText="height:52px;border:0;border-radius:12px;background:"+(a[0]?"#38bdf833":"transparent")+";color:#fff;font-size:20px;cursor:pointer";
if(a[0])b.onclick=function(){slide(a[1],a[2])};
pad.appendChild(b)});
var maxN=0;for(var li=0;li<LV.length;li++)if(LV[li].length>maxN)maxN=LV[li].length;
for(var i=0;i<maxN*maxN;i++){(function(i){var b=el("button","ic-c","");b.type="button";
b.style.cssText="aspect-ratio:1;border:0;border-radius:6px;font-size:clamp(14px,4.5vw,24px);cursor:default";
bd.appendChild(b);cells.push(b)})(i)}
var tx=0,ty=0;
bd.ontouchstart=function(e){var t=e.touches[0];tx=t.clientX;ty=t.clientY};
bd.ontouchend=function(e){var t=e.changedTouches[0];var dx=t.clientX-tx,dy=t.clientY-ty;
if(Math.abs(dx)<24&&Math.abs(dy)<24)return;
if(Math.abs(dx)>Math.abs(dy))slide(0,dx>0?1:-1);else slide(dy>0?1:-1,0)};
st.tabIndex=0;st.onkeydown=function(e){var k=e.key;
if(k==="ArrowUp")slide(-1,0);else if(k==="ArrowDown")slide(1,0);
else if(k==="ArrowLeft")slide(0,-1);else if(k==="ArrowRight")slide(0,1)};
loadLevel(0);api.msg(S.hint||"Swipe or use the arrows to slide the ice puck. It slides until something stops it. Land on the star to finish the level.");
return function(){state="over"}}})}
var I5A=["S.#..",".....",".#.#.","...#.","..#.G"];
var I5B=["S.#..","..#..","#....","...##",".#..G"];
var I5C=["S...#","..#..",".#...","...#.",".#..G"];
var I4A=["S.#.","....",".#..","..#G"];
var I4B=["S..#",".#..","...#",".#.G"];
var I4C=["S#..","....","..#.","..#G"];
var I7A=["S....#.",".#.....","...#..#","..#....",".#..#..","....#..",".#....G"];
var I7B=["S..#...","...#.#.",".#.....","....#..","#..#...","..#..#.","...#..G"];
var I7C=["S.#....","....#..",".#.....",".....#.","..#....","....#..",".#...#G"];
iceslide({id:"iceslide",title:"Ice Slide",levels:[I5A,I5B,I5C],grad:["#38bdf8","#0c4a6e"],desc:"Slide the ice puck across the board. It only stops at walls, so plan every push.",how:"Swipe or use the arrows to slide the puck. It keeps sliding until a wall or the edge stops it. Land on the star to finish the level."});
iceslide({id:"iceeasy",title:"Ice Slide: Easy",levels:[I4A,I4B,I4C],grad:["#4ade80","#14532d"],desc:"Ice Slide on small 4x4 boards. Learn the slide in a minute.",how:"Swipe or use the arrows to slide the puck. It stops only at walls and edges. Land on the star to finish the level."});
iceslide({id:"icebig",title:"Ice Slide: Big Boards",levels:[I7A,I7B,I7C],grad:["#c084fc","#4c1d95"],desc:"Ice Slide on 7x7 boards. Longer slides, trickier walls.",how:"Swipe or use the arrows to slide the puck. It stops only at walls and edges. Land on the star to finish the level."});
iceslide({id:"icear",title:"Ice Slide in Arabic",levels:[I5A,I5B,I5C],lv:"مستوى: ",mv:"  ·  حركات: ",dn:"  ·  خلصت: ",win:"الهدف! المستوى اللي بعده بيحمل",hint:"اسحب أو استخدم الأسهم عشان تحرّك قطعة التلج. بتفضل ماشية لحد ما حيطة أو حرف يقفها. وقّف على النجمة عشان تخلص المستوى.",grad:["#2dd4bf","#065f46"],desc:"حرّك قطعة التلج على اللوحة. بتقف بس عند الحيطان، فخطط لكل دفعة.",how:"اسحب أو استخدم الأسهم عشان تحرّك قطعة التلج. بتفضل ماشية لحد ما حيطة أو حرف اللوحة يقفها. وقّف على النجمة عشان تخلص المستوى."});
/* ---------- Pair memory themes: salon, toys, feelings ---------- */
PM.salon=[["barber","حلاق"],["razor","موس"],["scissors","مقص"],["comb","مشط"],["hair","شعر"],["beard","لحية"],["dye","صبغة"],["mirror","مراية"],["dryer","استشوار"],["gel","جيل"],["powder","بودرة"],["hair oil","زيت شعر"],["salon","صالون"],["haircut","حلاقة"],["brush","فرشة"],["shampoo","شامبو"]];
PM.toys=[["ball","كورة"],["doll","دمية"],["blocks","مكعبات"],["balloon","بالون"],["puzzle","بازل"],["drum","طبلة"],["kite","طيارة ورق"],["bike","عجلة"],["scooter","سكوتر"],["swing","مرجيحة"],["slide","زلّاقية"],["robot","روبوت"],["train","قطار"],["chess","شطرنج"],["dice","نرد"],["cards","كوتشينة"]];
PM.feelings=[["nervous","متوتر"],["excited","متحمس"],["bored","زهقان"],["surprised","متفاجئ"],["scared","خايف"],["angry","معصب"],["calm","هادي"],["proud","فخور"],["shy","خجول"],["jealous","غيران"],["lonely","وحيد"],["grateful","ممنون"],["confused","مشوش"],["curious","فضولي"],["lazy","كسلان"],["energetic","نشيط"]];
pairmem({id:"pmsalon",title:"Memory Match: Salon Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.salon,desc:"Match English salon words with their Arabic words in a memory card game.",how:"Tap two cards. If an English salon word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmtoys",title:"Memory Match: Toys Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.toys,desc:"Match English toy words with their Arabic words in a memory card game.",how:"Tap two cards. If an English toy word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmfeelings",title:"Memory Match: Feelings Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.feelings,desc:"Match English feeling words with their Arabic words in a memory card game.",how:"Tap two cards. If an English feeling word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 36: park, driving, football in Arabic ---------- */
var QPK=[["park","جناينة"],["bench","دكة"],["grass","نجيلة"],["flower","وردة"],["tree","شجرة"],["fountain","نافورة"],["path","ممشى"],["picnic","فسحة"],["butterfly","فراشة"],["squirrel","سنجاب"],["playground","ملعب أطفال"],["lake","بحيرة"],["bridge","كوبري"],["gate","بوابة"],["lights","لمبات"],["shade","ضل"]];
pk("arabpark","Park Words in Arabic Quiz","🌳",["#4ade80","#14532d"],"بالعربي","Read the park word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QPK,function(a){return a+" بالعربي؟"});
var QDR=[["driving","سواقة"],["license","رخصة"],["steering","طارة"],["brake","فرامل"],["fuel","بنزين"],["engine","موتور"],["tire","كاوتش"],["road","طريق"],["signal","إشارة"],["speed","سرعة"],["driver","سواق"],["seat","مقعد"],["window","شباك"],["key","مفتاح"],["horn","كلاكس"],["accident","حادثة"]];
pk("arabdriving","Driving Words in Arabic Quiz","🚗",["#38bdf8","#0c4a6e"],"بالعربي","Read the driving word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QDR,function(a){return a+" بالعربي؟"});
var QFB=[["match","ماتش"],["goal","جون"],["keeper","حارس"],["referee","حكم"],["stadium","استاد"],["jersey","تيشيرت"],["whistle","صافرة"],["penalty","ضربة جزاء"],["corner","كورنر"],["offside","تسلل"],["fans","جمهور"],["league","دوري"],["cup","كاس"],["player","لاعب"],["team","فريق"],["coach","كابتن"]];
pk("arabfootball","Football Words in Arabic Quiz","⚽",["#fb923c","#7c2d12"],"بالعربي","Read the football word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QFB,function(a){return a+" بالعربي؟"});
/* ---------- Block Clear engine: tap groups of same color, gravity pulls down ---------- */
function blockclear(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🧱",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var bd=el("div");bd.style.cssText="display:grid;gap:2px;max-width:360px;margin:8px auto 0";w.appendChild(bd);
var COLS=S.cols,ROWS=S.rows,NC=S.colors,COLORS=["#ef4444","#3b82f6","#22c55e","#eab308","#a855f7"];
var score=0,boards=0,state,B,cells=[];
function newBoard(){B=[];for(var i=0;i<COLS*ROWS;i++)B.push((Math.random()*NC)|0)}
function group(i){var c=B[i];if(c<0)return null;
var seen={},st2=[i],out=[];
while(st2.length){var j=st2.pop();if(seen[j])continue;seen[j]=1;out.push(j);
var r=(j/COLS)|0,cc=j%COLS;
var nb=[[r-1,cc],[r+1,cc],[r,cc-1],[r,cc+1]];
for(var k=0;k<4;k++){var rr=nb[k][0],rc=nb[k][1];
if(rr<0||rr>=ROWS||rc<0||rc>=COLS)continue;
var n=rr*COLS+rc;if(B[n]===c&&!seen[n])st2.push(n)}}
return out}
function collapse(){for(var c=0;c<COLS;c++){var stack=[];
for(var r=ROWS-1;r>=0;r--)if(B[r*COLS+c]>=0)stack.push(B[r*COLS+c]);
for(var r=ROWS-1;r>=0;r--)B[r*COLS+c]=stack.length?stack.shift():-1}
var non=[],c2;
for(c2=0;c2<COLS;c2++){var has=false;
for(var r2=0;r2<ROWS;r2++)if(B[r2*COLS+c2]>=0){has=true;break}
if(has)non.push(c2)}
if(non.length<COLS){var B2=[];
for(var r3=0;r3<ROWS;r3++)for(var c3=0;c3<COLS;c3++)B2.push(c3<non.length?B[r3*COLS+non[c3]]:-1);
B=B2}}
function anyMoves(){for(var i=0;i<B.length;i++){if(B[i]<0)continue;
var g=group(i);if(g&&g.length>=2)return true}return false}
function left(){var n=0;for(var i=0;i<B.length;i++)if(B[i]>=0)n++;return n}
function render(){bd.style.gridTemplateColumns="repeat("+COLS+",1fr)";
for(var i=0;i<B.length;i++){var b=cells[i];
b.style.background=B[i]<0?"transparent":COLORS[B[i]];
b.style.boxShadow=B[i]<0?"none":"inset 0 -3px 0 rgba(0,0,0,.25)"}
info.textContent=(S.sc||"Score: ")+score+(S.lf||"  ·  Left: ")+left()+(S.bd||"  ·  Boards: ")+boards;
w.dataset.state=state;w.dataset.score=score;w.dataset.left=left();w.dataset.board=B.join(",")}
function tap(i){if(state!=="play")return;
var g=group(i);
if(!g||g.length<2){sfx("hurt");return}
for(var k=0;k<g.length;k++)B[g[k]]=-1;
score+=g.length*(g.length-1);
sfx("click");collapse();
api.score(score);
if(!anyMoves()){state="won";boards++;api.best(score);sfx("win");
var bonus=left()===0?1000:0;score+=bonus;
api.msg((S.win||"Board cleared of moves! ")+(bonus?(S.bn||"Perfect bonus +1000! "):"")+(S.nx||"Next board loading"));
render();setTimeout(function(){newBoard();state="play";api.score(score);render()},1800);
return}
render()}
for(var i=0;i<COLS*ROWS;i++){(function(i){var b=el("button","bc-c","");b.type="button";
b.style.cssText="aspect-ratio:1;border:0;border-radius:5px;cursor:pointer;min-width:0";
b.onclick=function(){tap(i)};bd.appendChild(b);cells.push(b)})(i)}
newBoard();state="play";render();
api.msg(S.hint||"Tap a group of 2 or more blocks of the same color to clear them. Bigger groups score more. Clear the board for a perfect bonus.");
return function(){state="over"}}})}
blockclear({id:"blockclear",title:"Block Clear",cols:10,rows:10,colors:4,grad:["#ef4444","#450a0a"],desc:"Tap groups of matching blocks to clear them. Plan the collapses and chase the perfect board.",how:"Tap a group of 2 or more blocks of the same color to clear it. Blocks above fall down and empty columns slide left. Bigger groups score much more. When no moves remain, a new board starts and a fully cleared board earns +1000."});
blockclear({id:"blocktiny",title:"Block Clear: Tiny",cols:8,rows:8,colors:3,grad:["#4ade80","#14532d"],desc:"Block Clear on a small board with 3 colors. Big groups are easy to build.",how:"Tap a group of 2 or more blocks of the same color. Blocks fall and columns slide. Bigger groups score more. Clear the board for +1000."});
blockclear({id:"blockbig",title:"Block Clear: Big",cols:12,rows:12,colors:5,grad:["#38bdf8","#0c4a6e"],desc:"Block Clear on a 12x12 board with 5 colors. Huge groups, huge scores.",how:"Tap a group of 2 or more blocks of the same color. Blocks fall and columns slide. Bigger groups score more. Clear the board for +1000."});
blockclear({id:"blockar",title:"Block Clear in Arabic",cols:10,rows:10,colors:4,sc:"نقاط: ",lf:"  ·  فاضل: ",bd:"  ·  لوحات: ",win:"اللوحة خلصت من الحركات! ",bn:"بونص الكمال +1000! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على مجموعة من 2 مربع أو أكتر من نفس اللون عشان تمسحها. المجموعات الكبيرة بتجيب نقاط أكتر. امسح اللوحة كلها وخد بونص الكمال.",grad:["#2dd4bf","#065f46"],desc:"اضغط على مجموعات المربعات المتطابقة عشان تمسحها. خطط للانهيارات ودوّر على اللوحة المثالية.",how:"اضغط على مجموعة من 2 مربع أو أكتر من نفس اللون عشان تمسحها. المربعات اللي فوق بتنزل والأعمدة الفاضية بتتحرك شمال. المجموعات الكبيرة بتجيب نقاط أكتر بكتير. لما ميبقاش فيه حركات، لوحة جديدة بتبدأ، واللوحة الممسوحة بالكامل بتدي +1000."});
/* ---------- Pair memory themes: park, driving, football ---------- */
PM.park=[["park","جناينة"],["bench","دكة"],["grass","نجيلة"],["flower","وردة"],["tree","شجرة"],["fountain","نافورة"],["path","ممشى"],["picnic","فسحة"],["butterfly","فراشة"],["squirrel","سنجاب"],["playground","ملعب أطفال"],["lake","بحيرة"],["bridge","كوبري"],["gate","بوابة"],["lights","لمبات"],["shade","ضل"]];
PM.driving=[["driving","سواقة"],["license","رخصة"],["steering","طارة"],["brake","فرامل"],["fuel","بنزين"],["engine","موتور"],["tire","كاوتش"],["road","طريق"],["signal","إشارة"],["speed","سرعة"],["driver","سواق"],["seat","مقعد"],["window","شباك"],["key","مفتاح"],["horn","كلاكس"],["accident","حادثة"]];
PM.football=[["match","ماتش"],["goal","جون"],["keeper","حارس"],["referee","حكم"],["stadium","استاد"],["jersey","تيشيرت"],["whistle","صافرة"],["penalty","ضربة جزاء"],["corner","كورنر"],["offside","تسلل"],["fans","جمهور"],["league","دوري"],["cup","كاس"],["player","لاعب"],["team","فريق"],["coach","كابتن"]];
pairmem({id:"pmpark",title:"Memory Match: Park Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.park,desc:"Match English park words with their Arabic words in a memory card game.",how:"Tap two cards. If an English park word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmdriving",title:"Memory Match: Driving Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.driving,desc:"Match English driving words with their Arabic words in a memory card game.",how:"Tap two cards. If an English driving word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmfootball",title:"Memory Match: Football Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.football,desc:"Match English football words with their Arabic words in a memory card game.",how:"Tap two cards. If an English football word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 37: pharmacy, photography, cinema in Arabic ---------- */
var QPH=[["pharmacy","صيدلية"],["medicine","دوا"],["pills","حبوب"],["syrup","شراب"],["bandage","ضمادة"],["thermometer","ميزان حرارة"],["injection","حقنة"],["vitamins","فيتامينات"],["prescription","روشتة"],["ointment","مرهم"],["gloves","جوانتي"],["gauze","شاش"],["drops","نقط"],["antiseptic","مطهر"],["fever","سخونية"],["pharmacist","صيدلي"]];
pk("arabpharmacy","Pharmacy Words in Arabic Quiz","💊",["#4ade80","#14532d"],"بالعربي","Read the pharmacy word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QPH,function(a){return a+" بالعربي؟"});
var QPT=[["camera","كاميرا"],["photo","صورة"],["lens","عدسة"],["flash","فلاش"],["tripod","ستاند"],["film","فيلم"],["zoom","زوم"],["portrait","بورتريه"],["album","ألبوم"],["selfie","سيلفي"],["lighting","إضاءة"],["editing","مونتاج"],["studio","استوديو"],["photographer","مصور"],["memory card","كارت ميموري"],["frame","إطار"]];
pk("arabphoto","Photography Words in Arabic Quiz","📷",["#f472b6","#500724"],"بالعربي","Read the photography word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QPT,function(a){return a+" بالعربي؟"});
var QCN=[["movie","فيلم سينما"],["cinema","سينما"],["actor","ممثل"],["star","نجم"],["screen","شاشة"],["ticket","تذكرة"],["popcorn","فشار"],["scene","مشهد"],["director","مخرج"],["series","مسلسل"],["episode","حلقة"],["comedy","كوميديا"],["action","أكشن"],["drama","دراما"],["cartoon","كرتون"],["hero","بطل"]];
pk("arabcinema","Cinema Words in Arabic Quiz","🎬",["#38bdf8","#0c4a6e"],"بالعربي","Read the cinema word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QCN,function(a){return a+" بالعربي؟"});
/* ---------- Kakurasu engine: select cells so weighted sums match every clue ---------- */
function kakurasu(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🧮",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var tbl=el("div");tbl.style.cssText="display:grid;gap:3px;max-width:400px;margin:8px auto 0";w.appendChild(tbl);
var N=S.n,sel,level=1,state,rowC,colC,cells=[],clueEls=[];
function newBoard(){sel=[];var i,j;
for(i=0;i<N*N;i++)sel.push(Math.random()<0.5?1:0);
var any=0;for(i=0;i<N*N;i++)any+=sel[i];
if(!any)sel[(Math.random()*N*N)|0]=1;
rowC=[];colC=[];
for(i=0;i<N;i++){var rs=0,cs=0;
for(j=0;j<N;j++){rs+=sel[i*N+j]*(j+1);cs+=sel[j*N+i]*(j+1)}
rowC.push(rs);colC.push(cs)}
state="play"}
function curSums(){var rs=[],cs=[],i,j;
for(i=0;i<N;i++){var a=0,b=0;
for(j=0;j<N;j++){if(cells[i*N+j].classList.contains("on"))a+=j+1;
if(cells[j*N+i].classList.contains("on"))b+=j+1}
rs.push(a);cs.push(b)}
return[rs,cs]}
function render(){var sums=curSums(),rs=sums[0],cs=sums[1],i,j,ok=true;
for(i=0;i<N;i++){var e=clueEls[i];
e.textContent=rowC[i];
e.style.background=rs[i]===rowC[i]?"#22c55e":"rgba(255,255,255,.12)";
if(rs[i]!==rowC[i])ok=false}
for(j=0;j<N;j++){var e2=clueEls[N+j];
e2.textContent=colC[j];
e2.style.background=cs[j]===colC[j]?"#22c55e":"rgba(255,255,255,.12)";
if(cs[j]!==colC[j])ok=false}
info.textContent=(S.lv||"Level: ")+level;
var bits="";for(i=0;i<N*N;i++)bits+=cells[i].classList.contains("on")?"1":"0";
w.dataset.state=state;w.dataset.level=level;w.dataset.sel=bits;
w.dataset.rows=rowC.join(",");w.dataset.cols=colC.join(",");
if(ok&&state==="play"){state="won";api.best(level);api.score(level);sfx("win");
w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
function toggle(i){if(state!=="play")return;
cells[i].classList.toggle("on");
sfx("click");render()}
var r,c,idx=0,leftClues=[],topClues=[];
tbl.style.gridTemplateColumns="repeat("+(N+1)+",1fr)";
var corner=el("div","",S.mark||"S");
corner.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;opacity:.5";
tbl.appendChild(corner);
for(c=0;c<N;c++){var h=el("div","kkc","0");
h.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;padding:6px 0;border-radius:7px;background:rgba(255,255,255,.12)";
tbl.appendChild(h);topClues.push(h)}
for(r=0;r<N;r++){var lh=el("div","kkc","0");
lh.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;border-radius:7px;background:rgba(255,255,255,.12)";
tbl.appendChild(lh);leftClues.push(lh);
for(c=0;c<N;c++){(function(i){var b=el("button","kk-c","");b.type="button";
b.style.cssText="aspect-ratio:1;border:2px solid rgba(255,255,255,.25);border-radius:7px;cursor:pointer;background:rgba(255,255,255,.06);min-width:0";
b.onclick=function(){toggle(i)};tbl.appendChild(b);cells.push(b)})(idx);
idx++}}
clueEls=leftClues.concat(topClues);
var style=el("style","","");style.textContent=".kk-c.on{background:#38bdf8;border-color:#7dd3fc}";
w.appendChild(style);
newBoard();
render();
api.msg(S.hint||"Tap cells to select them. Each row clue is the sum of the column numbers of its selected cells, and each column clue is the sum of the row numbers. A clue turns green when it matches. Make every clue green to solve the board.");
return function(){state="over"}}})}
kakurasu({id:"kakurasu",title:"Kakurasu",n:5,grad:["#38bdf8","#0c4a6e"],desc:"Select cells so every weighted sum matches its clue. A pure logic puzzle.",how:"Tap cells to select them. A selected cell adds its column number to the row clue and its row number to the column clue. A clue turns green when the current sum matches it. Make every clue green to solve the board."});
kakurasu({id:"kakutiny",title:"Kakurasu: Tiny",n:4,grad:["#4ade80","#14532d"],desc:"Kakurasu on a 4x4 board. Small sums, quick wins.",how:"Tap cells to select them. A selected cell adds its column number to the row clue and its row number to the column clue. Make every clue green to solve the board."});
kakurasu({id:"kakubig",title:"Kakurasu: Big",n:7,grad:["#c084fc","#4c1d95"],desc:"Kakurasu on a 7x7 board. Big sums, deep logic.",how:"Tap cells to select them. A selected cell adds its column number to the row clue and its row number to the column clue. Make every clue green to solve the board."});
kakurasu({id:"kakuar",title:"Kakurasu in Arabic",n:5,lv:"مستوى: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على الخلايا عشان تختارها. الخلية المختارة بتضيف رقم عمودها لمجموع الصف ورقم صفها لمجموع العمود. المجموع بيتحول للأخضر لما يطابق. خلّي كل المجاميع خضرا عشان تحل اللوحة.",grad:["#2dd4bf","#065f46"],desc:"اختار الخلايا بحيث كل مجموع موزون يطابق الرقم المطلوب. لغز منطقي خالص.",how:"اضغط على الخلايا عشان تختارها. الخلية المختارة بتضيف رقم عمودها لمجموع الصف ورقم صفها لمجموع العمود. المجموع بيتحول للأخضر لما يطابق. خلّي كل المجاميع خضرا عشان تحل اللوحة."});
/* ---------- Pair memory themes: pharmacy, photography, cinema ---------- */
PM.pharmacy=[["pharmacy","صيدلية"],["medicine","دوا"],["pills","حبوب"],["syrup","شراب"],["bandage","ضمادة"],["thermometer","ميزان حرارة"],["injection","حقنة"],["vitamins","فيتامينات"],["prescription","روشتة"],["ointment","مرهم"],["gloves","جوانتي"],["gauze","شاش"],["drops","نقط"],["antiseptic","مطهر"],["fever","سخونية"],["pharmacist","صيدلي"]];
PM.photography=[["camera","كاميرا"],["photo","صورة"],["lens","عدسة"],["flash","فلاش"],["tripod","ستاند"],["film","فيلم"],["zoom","زوم"],["portrait","بورتريه"],["album","ألبوم"],["selfie","سيلفي"],["lighting","إضاءة"],["editing","مونتاج"],["studio","استوديو"],["photographer","مصور"],["memory card","كارت ميموري"],["frame","إطار"]];
PM.cinema=[["movie","فيلم سينما"],["cinema","سينما"],["actor","ممثل"],["star","نجم"],["screen","شاشة"],["ticket","تذكرة"],["popcorn","فشار"],["scene","مشهد"],["director","مخرج"],["series","مسلسل"],["episode","حلقة"],["comedy","كوميديا"],["action","أكشن"],["drama","دراما"],["cartoon","كرتون"],["hero","بطل"]];
pairmem({id:"pmpharmacy",title:"Memory Match: Pharmacy Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.pharmacy,desc:"Match English pharmacy words with their Arabic words in a memory card game.",how:"Tap two cards. If an English pharmacy word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmphotography",title:"Memory Match: Photography Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.photography,desc:"Match English photography words with their Arabic words in a memory card game.",how:"Tap two cards. If an English photography word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmcinema",title:"Memory Match: Cinema Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.cinema,desc:"Match English cinema words with their Arabic words in a memory card game.",how:"Tap two cards. If an English cinema word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 38: party, zoo, camping in Arabic ---------- */
var QPR=[["party","حفلة"],["cake","تورتة"],["balloon","بالون"],["gift","هدية"],["candle","شمعة"],["song","أغنية"],["dance","رقص"],["invitation","دعوة"],["decoration","زينة"],["confetti","قصاصات ملونة"],["hat","قبعة حفلة"],["guests","ضيوف"],["surprise","مفاجأة"],["cards","كروت معايدة"],["sweets","حلويات"],["games","لعب"]];
pk("arabparty","Party Words in Arabic Quiz","🎉",["#f472b6","#500724"],"بالعربي","Read the party word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QPR,function(a){return a+" بالعربي؟"});
var QZO=[["zoo","جنينة حيوانات"],["giraffe","زرافة"],["zebra","حمار وحشي"],["monkey","قرد"],["crocodile","تمساح"],["hippo","فرس النهر"],["kangaroo","كنغر"],["panda","باندا"],["penguin","بطريق"],["tiger","نمر"],["wolf","ذئب"],["fox","ثعلب"],["deer","غزالة"],["ostrich","نعامة"],["snake","تعبان"],["turtle","سلحفاة"]];
pk("arabzoo","Zoo Words in Arabic Quiz","🦁",["#4ade80","#14532d"],"بالعربي","Read the zoo word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZO,function(a){return a+" بالعربي؟"});
var QCP=[["camp","مخيم"],["tent","خيمة"],["campfire","نار المخيم"],["backpack","شنطة ظهر"],["lantern","فانوس"],["sleeping bag","كيس نوم"],["map","خريطة"],["compass","بوصلة"],["rope","حبل"],["matches","كبريت"],["marshmallow","مارشميلو"],["trail","درب"],["mountain","جبل"],["fishing","صيد سمك"],["binoculars","منظار"],["hike","مشي طويل"]];
pk("arabcamping","Camping Words in Arabic Quiz","⛺",["#fb923c","#7c2d12"],"بالعربي","Read the camping word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QCP,function(a){return a+" بالعربي؟"});
/* ---------- Shikaku engine: partition the grid into rectangles, each with its area number ---------- */
function shikaku(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"▦",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var tbl=el("div");tbl.style.cssText="display:grid;gap:2px;max-width:400px;margin:8px auto 0";w.appendChild(tbl);
var W=S.w,H=S.h,level=1,state,nums,owner,rects,cells=[],selFirst=-1;
var PALETTE=["#38bdf8","#4ade80","#fb923c","#f472b6","#c084fc","#facc15","#2dd4bf","#f87171","#a3e635"];
function gen(){var R=[{r:0,c:0,h:H,w:W}],i;
var guard=0;
while(guard++<200){var cands=[];
for(i=0;i<R.length;i++){var t=R[i];
if(t.w>1&&t.h*(t.w-1)>=1&&t.w*(t.h)<=9*2&&t.w*t.h>1&&t.w>1)cands.push({t:t,d:'v'});
if(t.h>1&&t.w*t.h>1)cands.push({t:t,d:'h'})}
if(!cands.length)break;
var maxA=0;for(i=0;i<R.length;i++)maxA=Math.max(maxA,R[i].w*R[i].h);
if(R.length>=S.rects&&maxA<=9)break;
var pick=cands[(Math.random()*cands.length)|0],t2=pick.t;
var idx=R.indexOf(t2);
if(pick.d==='v'&&t2.w>1){var cut=1+((Math.random()*(t2.w-1))|0);
R.splice(idx,1,{r:t2.r,c:t2.c,h:t2.h,w:cut},{r:t2.r,c:t2.c+cut,h:t2.h,w:t2.w-cut})}
else if(pick.d==='h'&&t2.h>1){var cut2=1+((Math.random()*(t2.h-1))|0);
R.splice(idx,1,{r:t2.r,c:t2.c,h:cut2,w:t2.w},{r:t2.r+cut2,c:t2.c,h:t2.h-cut2,w:t2.w})}
var ok=true;
for(i=0;i<R.length;i++)if(R[i].w*R[i].h>9){ok=false;break}
if(!ok){var big=[];
for(i=R.length-1;i>=0;i--)if(R[i].w*R[i].h>9)big.push(i);
if(!big.length){}}}
return R}
function newBoard(){var guard=0;
do{rects=gen();guard++}while(rects.length<3&&guard<20);
nums={};owner=[];var i;
for(i=0;i<W*H;i++)owner.push(-1);
for(i=0;i<rects.length;i++){var t=rects[i];
nums[t.r*W+t.c]=t.w*t.h;
for(var r=t.r;r<t.r+t.h;r++)for(var c=t.c;c<t.c+t.w;c++)owner[r*W+c]=-1}
state="play";selFirst=-1}
function render(){var covered=0,i;
for(i=0;i<W*H;i++){var b=cells[i],o=owner[i];
b.textContent=nums[i]!==undefined?nums[i]:"";
if(o>=0){covered++;b.style.background=PALETTE[o%PALETTE.length];b.style.borderColor="rgba(255,255,255,.15)"}
else{b.style.background=i===selFirst?"rgba(56,189,248,.5)":"rgba(255,255,255,.06)";
b.style.borderColor=i===selFirst?"#38bdf8":"rgba(255,255,255,.25)"}}
info.textContent=(S.lv||"Level: ")+level+(S.cv||"  ·  Covered: ")+covered+"/"+(W*H);
w.dataset.state=state;w.dataset.level=level;w.dataset.covered=covered;
w.dataset.sol=rects.map(function(t){return t.r+","+t.c+","+t.h+","+t.w}).join(";")}
function tap(i){if(state!=="play")return;
if(owner[i]>=0){selFirst=-1;render();return}
if(selFirst<0){selFirst=i;sfx("click");render();return}
/* a second tap on the same cell attempts a 1x1 rectangle */
var r1=Math.min((selFirst/W)|0,(i/W)|0),r2=Math.max((selFirst/W)|0,(i/W)|0);
var c1=Math.min(selFirst%W,i%W),c2=Math.max(selFirst%W,i%W);
var area=(r2-r1+1)*(c2-c1+1),numCount=0,numVal=0,blocked=false;
for(var r=r1;r<=r2;r++)for(var c=c1;c<=c2;c++){var j=r*W+c;
if(owner[j]>=0)blocked=true;
if(nums[j]!==undefined){numCount++;numVal=nums[j]}}
if(blocked||numCount!==1||numVal!==area){sfx("hurt");
api.msg(S.bad||"Rectangle must cover free cells and exactly one number equal to its size.");
selFirst=-1;render();return}
var rid=rects.length+1;
var freeId=0;for(var k=0;k<W*H;k++){}
var colorId=((function(){var mx=-1;for(var q=0;q<W*H;q++)mx=Math.max(mx,owner[q]);return mx+1})());
for(var r3=r1;r3<=r2;r3++)for(var c3=c1;c3<=c2;c3++)owner[r3*W+c3]=colorId;
selFirst=-1;sfx("click");
var covered=0;for(var q2=0;q2<W*H;q2++)if(owner[q2]>=0)covered++;
api.score(covered);
if(covered===W*H){state="won";api.best(level);sfx("win");
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
render();
setTimeout(function(){level++;newBoard();render()},1800);
return}
render()}
tbl.style.gridTemplateColumns="repeat("+W+",1fr)";
for(var i=0;i<W*H;i++){(function(i){var b=el("button","sk-c","");b.type="button";
b.style.cssText="aspect-ratio:1;border:2px solid rgba(255,255,255,.25);border-radius:5px;cursor:pointer;background:rgba(255,255,255,.06);min-width:0;font-weight:800;color:#fff;font-size:15px";
b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i)}
newBoard();
render();
api.msg(S.hint||"Tap two opposite corners to draw a rectangle. Each rectangle must cover exactly one number, and that number must equal its size. Cover the whole grid to solve the board.");
return function(){state="over"}}})}
shikaku({id:"shikaku",title:"Shikaku",w:5,h:5,rects:6,grad:["#38bdf8","#0c4a6e"],desc:"Split the grid into rectangles so each one holds exactly one number equal to its size.",how:"Tap two opposite corners to draw a rectangle. It must cover only free cells, contain exactly one number, and that number must equal the rectangle's size in cells. Cover the whole grid to solve the board."});
shikaku({id:"shiktiny",title:"Shikaku: Tiny",w:4,h:4,rects:5,grad:["#4ade80","#14532d"],desc:"Shikaku on a 4x4 grid. Small rectangles, quick boards.",how:"Tap two opposite corners to draw a rectangle. It must contain exactly one number equal to its size. Cover the whole grid to solve the board."});
shikaku({id:"shikbig",title:"Shikaku: Big",w:7,h:7,rects:9,grad:["#c084fc","#4c1d95"],desc:"Shikaku on a 7x7 grid. More rectangles, deeper planning.",how:"Tap two opposite corners to draw a rectangle. It must contain exactly one number equal to its size. Cover the whole grid to solve the board."});
shikaku({id:"shikar",title:"Shikaku in Arabic",w:5,h:5,rects:6,lv:"مستوى: ",cv:"  ·  مغطّى: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",bad:"المستطيل لازم يغطي خلايا فاضية وفيه رقم واحد بس يساوي مساحته.",hint:"اضغط على ركنين متقابلين عشان ترسم مستطيل. كل مستطيل لازم يحتوي على رقم واحد بس، والرقم ده يساوي مساحة المستطيل. غطّي الشبكة كلها عشان تحل اللوحة.",grad:["#2dd4bf","#065f46"],desc:"قسّم الشبكة لمستطيلات بحيث كل واحد يحتوي رقم واحد يساوي مساحته.",how:"اضغط على ركنين متقابلين عشان ترسم مستطيل. لازم يغطي خلايا فاضية بس ويحتوي على رقم واحد يساوي مساحته بالخلايا. غطّي الشبكة كلها عشان تحل اللوحة."});
/* ---------- Pair memory themes: party, zoo, camping ---------- */
PM.party=[["party","حفلة"],["cake","تورتة"],["balloon","بالون"],["gift","هدية"],["candle","شمعة"],["song","أغنية"],["dance","رقص"],["invitation","دعوة"],["decoration","زينة"],["confetti","قصاصات ملونة"],["hat","قبعة حفلة"],["guests","ضيوف"],["surprise","مفاجأة"],["cards","كروت معايدة"],["sweets","حلويات"],["games","لعب"]];
PM.zoo=[["zoo","جنينة حيوانات"],["giraffe","زرافة"],["zebra","حمار وحشي"],["monkey","قرد"],["crocodile","تمساح"],["hippo","فرس النهر"],["kangaroo","كنغر"],["panda","باندا"],["penguin","بطريق"],["tiger","نمر"],["wolf","ذئب"],["fox","ثعلب"],["deer","غزالة"],["ostrich","نعامة"],["snake","تعبان"],["turtle","سلحفاة"]];
PM.camping=[["camp","مخيم"],["tent","خيمة"],["campfire","نار المخيم"],["backpack","شنطة ظهر"],["lantern","فانوس"],["sleeping bag","كيس نوم"],["map","خريطة"],["compass","بوصلة"],["rope","حبل"],["matches","كبريت"],["marshmallow","مارشميلو"],["trail","درب"],["mountain","جبل"],["fishing","صيد سمك"],["binoculars","منظار"],["hike","مشي طويل"]];
pairmem({id:"pmparty",title:"Memory Match: Party Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.party,desc:"Match English party words with their Arabic words in a memory card game.",how:"Tap two cards. If an English party word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmzoo",title:"Memory Match: Zoo Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.zoo,desc:"Match English zoo words with their Arabic words in a memory card game.",how:"Tap two cards. If an English zoo word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmcamping",title:"Memory Match: Camping Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.camping,desc:"Match English camping words with their Arabic words in a memory card game.",how:"Tap two cards. If an English camping word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 39: airport, beach, museum in Arabic ---------- */
var QAP=[["airport","مطار"],["flight","رحلة"],["ticket","تذكرة طيران"],["passport","باسبور"],["luggage","شونط"],["gate","بوابة صعود"],["pilot","طيار"],["runway","مدرج"],["security","تفتيش"],["boarding","صعود"],["delay","تأخير"],["arrival","وصول"],["departure","مغادرة"],["seatbelt","حزام الأمان"],["crew","طاقم"],["terminal","صالة"]];
pk("arabairport","Airport Words in Arabic Quiz","✈️",["#38bdf8","#0c4a6e"],"بالعربي","Read the airport word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QAP,function(a){return a+" بالعربي؟"});
var QBC=[["beach","شط"],["sand","رمل"],["wave","موجة"],["umbrella","شمسية"],["towel","فوطة"],["swimming","عوم"],["shell","صدفة"],["crab","كابوريا"],["sunscreen","واقي شمس"],["lifeguard","منقذ"],["boat","مركب"],["palm","نخلة"],["ice cream","آيس كريم"],["flip flops","شبشب"],["sunglasses","نضارة شمس"],["sandcastle","قلعة رملية"]];
pk("arabbeach","Beach Words in Arabic Quiz","🏖️",["#facc15","#713f12"],"بالعربي","Read the beach word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QBC,function(a){return a+" بالعربي؟"});
var QMS=[["museum","متحف"],["statue","تمثال"],["painting","لوحة فنية"],["mummies","مومياوات"],["artifact","أثر"],["guide","مرشد"],["ticket office","شباك تذاكر"],["exhibition","معرض"],["ancient","قديم"],["history","تاريخ"],["gallery","قاعة فنية"],["sculpture","نحت"],["pharaoh","فرعون"],["coin","عملة قديمة"],["pottery","فخار"],["visitor","زائر"]];
pk("arabmuseum","Museum Words in Arabic Quiz","🏛️",["#f472b6","#500724"],"بالعربي","Read the museum word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QMS,function(a){return a+" بالعربي؟"});
/* ---------- Tents engine: one tent per tree, tents never touch, row/col counts ---------- */
function tents(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"⛺",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var tbl=el("div");tbl.style.cssText="display:grid;gap:2px;max-width:400px;margin:8px auto 0";w.appendChild(tbl);
var N=S.n,K=S.k,level=1,state,trees,tentsP,rowC,colC,cells=[],leftClues=[],botClues=[];
function neighbors(i,diag){var r=(i/N)|0,c=i%N,out=[];
for(var dr=-1;dr<=1;dr++)for(var dc=-1;dc<=1;dc++){
if(!dr&&!dc)continue;
if(!diag&&Math.abs(dr)+Math.abs(dc)===2)continue;
var rr=r+dr,cc=c+dc;
if(rr<0||rr>=N||cc<0||cc>=N)continue;
out.push(rr*N+cc)}
return out}
function gen(){var guard=0,i,j;
while(guard++<300){
trees={};var tpos=[];
var placed=[];
outer:
while(placed.length<K&&guard<20000){guard++;
var i2=(Math.random()*N*N)|0;
if(placed.indexOf(i2)>=0)continue;
var ok=true,nb=neighbors(i2,true);
for(j=0;j<nb.length;j++)if(placed.indexOf(nb[j])>=0){ok=false;break}
if(!ok)continue;
placed.push(i2)}
if(placed.length<K)continue;
/* assign a tree to each tent */
var order=placed.slice();
for(var s2=order.length-1;s2>0;s2--){var r2=(Math.random()*(s2+1))|0;var tmp=order[s2];order[s2]=order[r2];order[r2]=tmp}
var usedTent={},okAll=true;
for(i=0;i<order.length;i++){var nb2=neighbors(order[i],false),opts=[];
for(j=0;j<nb2.length;j++){var c2=nb2[j];
if(placed.indexOf(c2)>=0)continue;
if(trees[c2]!==undefined)continue;
opts.push(c2)}
if(!opts.length){okAll=false;break}
trees[opts[(Math.random()*opts.length)|0]]=order[i]}
if(!okAll)continue;
tentsP={};for(i=0;i<placed.length;i++)tentsP[placed[i]]=true;
rowC=[];colC=[];
for(i=0;i<N;i++){var rs=0,cs=0;
for(j=0;j<N;j++){if(tentsP[i*N+j])rs++;if(tentsP[j*N+i])cs++}
rowC.push(rs);colC.push(cs)}
return placed}
return null}
var sol=[];
function newBoard(){var g=gen();
if(!g){/* extremely unlikely: fall back to fewer tents */K=Math.max(3,K-1);g=gen()}
sol=g;player={};state="play"}
var player={};
function adjConflict(i){var nb=neighbors(i,true);
for(var k=0;k<nb.length;k++)if(player[nb[k]])return true;return false}
function curCounts(){var rs=[],cs=[],i,j;
for(i=0;i<N;i++){var a=0,b=0;
for(j=0;j<N;j++){if(player[i*N+j])a++;if(player[j*N+i])b++}
rs.push(a);cs.push(b)}
return[rs,cs]}
function checkWin(){var key,ts=[];
for(key in player)ts.push(+key);
if(ts.length!==sol.length)return false;
var cs=curCounts(),i;
for(i=0;i<N;i++)if(cs[0][i]!==rowC[i]||cs[1][i]!==colC[i])return false;
for(i=0;i<ts.length;i++)if(adjConflict(ts[i]))return false;
/* every tent next to a tree + perfect matching */
var tkeys=Object.keys(trees).map(Number);
var adjTentToTree={};
for(i=0;i<ts.length;i++){var nb=neighbors(ts[i],false),opts=[];
for(var j=0;j<nb.length;j++)if(trees[nb[j]]!==undefined)opts.push(nb[j]);
if(!opts.length)return false;
adjTentToTree[ts[i]]=opts}
/* bipartite matching tents->trees */
var match={};
function aug(t,seen){var opts=adjTentToTree[t];
for(var k=0;k<opts.length;k++){var tr=opts[k];
if(seen[tr])continue;seen[tr]=true;
if(match[tr]===undefined||aug(match[tr],seen)){match[tr]=t;return true}}
return false}
for(i=0;i<ts.length;i++){if(!aug(ts[i],{}))return false}
return true}
function render(){var i;for(i=0;i<N*N;i++){var b=cells[i];
if(trees[i]!==undefined){b.textContent="🌳";b.style.background="rgba(34,197,94,.25)"}
else if(player[i]){b.textContent="⛺";b.style.background=adjConflict(i)?"rgba(239,68,68,.5)":"rgba(56,189,248,.4)"}
else{b.textContent="";b.style.background="rgba(255,255,255,.06)"}}
var cs=curCounts();
for(i=0;i<N;i++){leftClues[i].textContent=rowC[i];
leftClues[i].style.background=cs[0][i]===rowC[i]?"#22c55e":(cs[0][i]>rowC[i]?"#ef4444":"rgba(255,255,255,.12)");
botClues[i].textContent=colC[i];
botClues[i].style.background=cs[1][i]===colC[i]?"#22c55e":(cs[1][i]>colC[i]?"#ef4444":"rgba(255,255,255,.12)")}
info.textContent=(S.lv||"Level: ")+level+(S.tp||"  ·  Tents: ")+Object.keys(player).length+"/"+sol.length;
w.dataset.state=state;w.dataset.level=level;w.dataset.placed=Object.keys(player).length;
w.dataset.sol=sol.join(",");w.dataset.rows=rowC.join(",");w.dataset.cols=colC.join(",")}
function tap(i){if(state!=="play")return;
if(trees[i]!==undefined){sfx("hurt");return}
if(player[i]){delete player[i]}else{player[i]=true}
sfx("click");render();
if(checkWin()){state="won";api.best(level);api.score(level);sfx("win");
w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
tbl.style.gridTemplateColumns="repeat("+(N+1)+",1fr)";
tbl.appendChild(el("div","",""));
var c,i;
for(c=0;c<N;c++){var h=el("div","tnc","0");
h.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;padding:4px 0;border-radius:6px;background:rgba(255,255,255,.12)";
tbl.appendChild(h);botClues.push(h)}
for(var r=0;r<N;r++){var lh=el("div","tnc","0");
lh.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;border-radius:6px;background:rgba(255,255,255,.12)";
tbl.appendChild(lh);leftClues.push(lh);
for(c=0;c<N;c++){(function(i){var b=el("button","tn-c","");b.type="button";
b.style.cssText="aspect-ratio:1;border:1px solid rgba(255,255,255,.15);border-radius:5px;cursor:pointer;background:rgba(255,255,255,.06);min-width:0;font-size:16px";
b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(r*N+c)}}
newBoard();render();
api.msg(S.hint||"Tap a free cell to place a tent. Every tree needs exactly one tent next to it (up, down, left or right), tents can never touch each other even diagonally, and the row and column counts must match. Match every clue to solve the board.");
return function(){state="over"}}})}
tents({id:"tents",title:"Tents",n:6,k:8,grad:["#4ade80","#14532d"],desc:"Place a tent for every tree. Tents never touch, and every row and column count must match.",how:"Tap a free cell to place a tent, tap again to remove it. Each tree needs exactly one tent beside it (up, down, left or right). Tents can never touch, not even diagonally. The row and column numbers must match the tents in them."});
tents({id:"tenttiny",title:"Tents: Tiny",n:5,k:5,grad:["#38bdf8","#0c4a6e"],desc:"Tents on a 5x5 grid. A quick logic warm-up.",how:"Tap a free cell to place a tent. Each tree needs exactly one tent beside it, tents never touch even diagonally, and the row and column counts must match."});
tents({id:"tentbig",title:"Tents: Big",n:8,k:12,grad:["#c084fc","#4c1d95"],desc:"Tents on an 8x8 grid. More trees, tighter spaces.",how:"Tap a free cell to place a tent. Each tree needs exactly one tent beside it, tents never touch even diagonally, and the row and column counts must match."});
tents({id:"tentar",title:"Tents in Arabic",n:6,k:8,lv:"مستوى: ",tp:"  ·  خيام: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على خلية فاضية عشان تحط خيمة. كل شجرة محتاجة خيمة واحدة جنبها (فوق أو تحت أو يمين أو شمال)، والخيام مينفعش تلمس بعضها ولا حتى بالقطري، وأرقام الصفوف والأعمدة لازم تطابق.",grad:["#2dd4bf","#065f46"],desc:"حط خيمة لكل شجرة. الخيام مبتلمسش بعض، وأرقام الصفوف والأعمدة لازم تطابق.",how:"اضغط على خلية فاضية عشان تحط خيمة، واضغط تاني عشان تشيلها. كل شجرة محتاجة خيمة واحدة جنبها (فوق أو تحت أو يمين أو شمال). الخيام مينفعش تلمس بعضها ولا حتى بالقطري. أرقام الصفوف والأعمدة لازم تطابق عدد الخيام فيها."});
/* ---------- Pair memory themes: airport, beach, museum ---------- */
PM.airport=[["airport","مطار"],["flight","رحلة"],["ticket","تذكرة طيران"],["passport","باسبور"],["luggage","شونط"],["gate","بوابة صعود"],["pilot","طيار"],["runway","مدرج"],["security","تفتيش"],["boarding","صعود"],["delay","تأخير"],["arrival","وصول"],["departure","مغادرة"],["seatbelt","حزام الأمان"],["crew","طاقم"],["terminal","صالة"]];
PM.beach=[["beach","شط"],["sand","رمل"],["wave","موجة"],["umbrella","شمسية"],["towel","فوطة"],["swimming","عوم"],["shell","صدفة"],["crab","كابوريا"],["sunscreen","واقي شمس"],["lifeguard","منقذ"],["boat","مركب"],["palm","نخلة"],["ice cream","آيس كريم"],["flip flops","شبشب"],["sunglasses","نضارة شمس"],["sandcastle","قلعة رملية"]];
PM.museum=[["museum","متحف"],["statue","تمثال"],["painting","لوحة فنية"],["mummies","مومياوات"],["artifact","أثر"],["guide","مرشد"],["ticket office","شباك تذاكر"],["exhibition","معرض"],["ancient","قديم"],["history","تاريخ"],["gallery","قاعة فنية"],["sculpture","نحت"],["pharaoh","فرعون"],["coin","عملة قديمة"],["pottery","فخار"],["visitor","زائر"]];
pairmem({id:"pmairport",title:"Memory Match: Airport Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.airport,desc:"Match English airport words with their Arabic words in a memory card game.",how:"Tap two cards. If an English airport word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmbeach",title:"Memory Match: Beach Arabic",icon:"🃏",grad:["#facc15","#713f12"],pairs:PM.beach,desc:"Match English beach words with their Arabic words in a memory card game.",how:"Tap two cards. If an English beach word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmmuseum",title:"Memory Match: Museum Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.museum,desc:"Match English museum words with their Arabic words in a memory card game.",how:"Tap two cards. If an English museum word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 40 ---------- */
var QLB=[["library","مكتبة"],["book","كتاب"],["shelf","رف"],["librarian","أمين المكتبة"],["novel","رواية"],["magazine","مجلة"],["dictionary","قاموس"],["reading","قراءة"],["silence","هدوء"],["borrow","استعارة"],["return","إرجاع"],["card","بطاقة"],["page","صفحة"],["author","مؤلف"],["story","حكاية"],["table","ترابيزة"]];
pk("arablibrary","Library Words in Arabic Quiz","📚",["#94a3b8","#1e293b"],"بالعربي","Read the library word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QLB,function(a){return a+" بالعربي؟"});
var QBF=[["breakfast","فطار"],["bread","عيش"],["egg","بيضة"],["cheese","جبنة"],["beans","فول"],["falafel","طعمية"],["milk","لبن"],["tea","شاي"],["honey","عسل"],["jam","مربى"],["butter","زبدة"],["olives","زيتون"],["yogurt","زبادي"],["cucumber","خيار"],["tomato","طماطم"],["plate","طبق"]];
pk("arabbreakfast","Breakfast Words in Arabic Quiz","🍳",["#fb923c","#7c2d12"],"بالعربي","Read the breakfast word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QBF,function(a){return a+" بالعربي؟"});
var QSC=[["whale","حوت"],["dolphin","دلفين"],["shark","قرش"],["octopus","أخطبوط"],["jellyfish","قنديل بحر"],["starfish","نجم البحر"],["seahorse","حصان البحر"],["lobster","استاكوزا"],["shrimp","جمبري"],["seal","فقمة"],["squid","حبار"],["coral","مرجان"],["eel","ثعبان البحر"],["clam","محار"],["stingray","أسماك الشفنين"],["sea turtle","سلحفاة بحرية"]];
pk("arabseacreatures","Sea Creatures in Arabic Quiz","🐙",["#38bdf8","#0c4a6e"],"بالعربي","Read the sea creature word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QSC,function(a){return a+" بالعربي؟"});
/* ---------- Hitori engine: shade duplicates, no touching shades, unshaded stay connected ---------- */
function hitori(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"⬛",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var tbl=el("div");tbl.style.cssText="display:grid;gap:3px;max-width:400px;margin:8px auto 0";w.appendChild(tbl);
var N=S.n,level=1,state,V,sol,shade,cells=[];
function nbs(i){var r=(i/N)|0,c=i%N,o=[];
if(r>0)o.push(i-N);if(r<N-1)o.push(i+N);if(c>0)o.push(i-1);if(c<N-1)o.push(i+1);return o}
function connected(sh){var start=-1,total=0,i;
for(i=0;i<N*N;i++)if(!sh[i]){total++;if(start<0)start=i}
if(start<0)return false;
var seen={},stk=[start],cnt=0;
while(stk.length){var j=stk.pop();if(seen[j])continue;seen[j]=1;cnt++;
var n=nbs(j);for(var k=0;k<n.length;k++)if(!sh[n[k]]&&!seen[n[k]])stk.push(n[k])}
return cnt===total}
function shuf(a){for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function newBoard(){var i,j,r,c;
var pr=shuf(Array.apply(null,Array(N)).map(function(_,k){return k})),pc=shuf(Array.apply(null,Array(N)).map(function(_,k){return k})),ps=shuf(Array.apply(null,Array(N)).map(function(_,k){return k+1}));
V=[];for(r=0;r<N;r++)for(c=0;c<N;c++)V.push(ps[(pr[r]+pc[c])%N]);
var guard=0,target=Math.round(N*N*0.22);
do{sol={};var cnt=0,tries=0;
while(cnt<target&&tries++<400){var x=(Math.random()*N*N)|0;
if(sol[x])continue;
var nb=nbs(x),bad=false;
for(j=0;j<nb.length;j++)if(sol[nb[j]]){bad=true;break}
if(bad)continue;
sol[x]=true;
if(!connected(sol)){delete sol[x];continue}
cnt++}
guard++}while(Object.keys(sol).length<3&&guard<20);
for(var key in sol){var i2=+key,rr=(i2/N)|0,cc=i2%N,opts=[];
for(j=0;j<N;j++){if(j!==cc&&!sol[rr*N+j])opts.push(V[rr*N+j]);
if(j!==rr&&!sol[j*N+cc])opts.push(V[j*N+cc])}
V[i2]=opts[(Math.random()*opts.length)|0]}
shade={};state="play"}
function valid(){var i,j,r,c;
for(var k in shade){var n=nbs(+k);for(j=0;j<n.length;j++)if(shade[n[j]])return false}
for(r=0;r<N;r++){var seen={};
for(c=0;c<N;c++){var p=r*N+c;if(shade[p])continue;if(seen[V[p]])return false;seen[V[p]]=1}}
for(c=0;c<N;c++){var seen2={};
for(r=0;r<N;r++){var p2=r*N+c;if(shade[p2])continue;if(seen2[V[p2]])return false;seen2[V[p2]]=1}}
return connected(shade)}
function dupCell(p){if(shade[p])return false;var r=(p/N)|0,c=p%N,j;
for(j=0;j<N;j++){if(j!==c&&!shade[r*N+j]&&V[r*N+j]===V[p])return true;
if(j!==r&&!shade[j*N+c]&&V[j*N+c]===V[p])return true}return false}
function render(){var i,sc=0;
for(i=0;i<N*N;i++){var b=cells[i];b.textContent=V[i];
if(shade[i]){sc++;b.style.background="#0f172a";b.style.color="rgba(255,255,255,.25)"}
else{b.style.background="rgba(255,255,255,.12)";b.style.color=dupCell(i)?"#fca5a5":"#fff"}}
info.textContent=(S.lv||"Level: ")+level+(S.sh||"  ·  Shaded: ")+sc;
w.dataset.state=state;w.dataset.level=level;w.dataset.shaded=sc;
w.dataset.sol=Object.keys(sol).join(",")}
function tap(i){if(state!=="play")return;
if(shade[i])delete shade[i];else shade[i]=true;
sfx("click");render();
if(valid()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
tbl.style.gridTemplateColumns="repeat("+N+",1fr)";
for(var i=0;i<N*N;i++){(function(i){var b=el("button","ht-c","");b.type="button";
b.style.cssText="aspect-ratio:1;border:1px solid rgba(255,255,255,.2);border-radius:6px;cursor:pointer;min-width:0;font-weight:800;font-size:18px;color:#fff";
b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i)}
newBoard();render();
api.msg(S.hint||"Tap numbers to shade them. No number may repeat in any row or column among the unshaded cells. Shaded cells never touch each other by side, and all unshaded cells must stay connected. Repeats show in red.");
return function(){state="over"}}})}
hitori({id:"hitori",title:"Hitori",n:5,grad:["#94a3b8","#0f172a"],desc:"Shade the repeated numbers so no row or column repeats, shaded cells never touch, and the rest stays connected.",how:"Tap a number to shade it, tap again to unshade. Among unshaded cells no number may repeat in a row or column. Shaded cells never touch by side, and all unshaded cells must stay connected. Repeated numbers show in red."});
hitori({id:"hitoritiny",title:"Hitori: Tiny",n:4,grad:["#4ade80","#14532d"],desc:"Hitori on a 4x4 grid. A quick start to the shading logic.",how:"Tap a number to shade it. No number may repeat among unshaded cells in a row or column, shaded cells never touch, and unshaded cells stay connected."});
hitori({id:"hitoribig",title:"Hitori: Big",n:7,grad:["#c084fc","#4c1d95"],desc:"Hitori on a 7x7 grid. More numbers, deeper deduction.",how:"Tap a number to shade it. No number may repeat among unshaded cells in a row or column, shaded cells never touch, and unshaded cells stay connected."});
hitori({id:"hitoriar",title:"Hitori in Arabic",n:5,lv:"مستوى: ",sh:"  ·  مظلّل: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على رقم عشان تظلله. مينفعش رقم يتكرر في أي صف أو عمود بين الخلايا غير المظللة. الخلايا المظللة مبتلمسش بعض من الجنب، وكل الخلايا غير المظللة لازم تفضل متصلة. الأرقام المتكررة بتظهر بالأحمر.",grad:["#2dd4bf","#065f46"],desc:"ظلّل الأرقام المتكررة بحيث مفيش تكرار في أي صف أو عمود، والخلايا المظللة مبتلمسش بعض.",how:"اضغط على رقم عشان تظلله، واضغط تاني عشان تشيل التظليل. مينفعش رقم يتكرر في صف أو عمود بين الخلايا غير المظللة. المظللة مبتلمسش بعض من الجنب، وغير المظللة لازم تفضل متصلة."});
PM.library=[["library","مكتبة"],["book","كتاب"],["shelf","رف"],["librarian","أمين المكتبة"],["novel","رواية"],["magazine","مجلة"],["dictionary","قاموس"],["reading","قراءة"],["silence","هدوء"],["borrow","استعارة"],["return","إرجاع"],["card","بطاقة"],["page","صفحة"],["author","مؤلف"],["story","حكاية"],["table","ترابيزة"]];
PM.breakfast=[["breakfast","فطار"],["bread","عيش"],["egg","بيضة"],["cheese","جبنة"],["beans","فول"],["falafel","طعمية"],["milk","لبن"],["tea","شاي"],["honey","عسل"],["jam","مربى"],["butter","زبدة"],["olives","زيتون"],["yogurt","زبادي"],["cucumber","خيار"],["tomato","طماطم"],["plate","طبق"]];
PM.seacreatures=[["whale","حوت"],["dolphin","دلفين"],["shark","قرش"],["octopus","أخطبوط"],["jellyfish","قنديل بحر"],["starfish","نجم البحر"],["seahorse","حصان البحر"],["lobster","استاكوزا"],["shrimp","جمبري"],["seal","فقمة"],["squid","حبار"],["coral","مرجان"],["eel","ثعبان البحر"],["clam","محار"],["stingray","أسماك الشفنين"],["sea turtle","سلحفاة بحرية"]];
pairmem({id:"pmlibrary",title:"Memory Match: Library Arabic",icon:"🃏",grad:["#94a3b8","#1e293b"],pairs:PM.library,desc:"Match English library words with their Arabic words in a memory card game.",how:"Tap two cards. If an English library word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmbreakfast",title:"Memory Match: Breakfast Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.breakfast,desc:"Match English breakfast words with their Arabic words in a memory card game.",how:"Tap two cards. If an English breakfast word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmseacreatures",title:"Memory Match: Sea Creatures Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.seacreatures,desc:"Match English sea creature words with their Arabic words in a memory card game.",how:"Tap two cards. If an English sea creature word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 41 ---------- */
var QGD=[["garden","حديقة"],["seed","بذرة"],["soil","تراب"],["water","مية"],["hose","خرطوم"],["shovel","جاروف"],["rose","وردة جورية"],["grass","حشيش"],["fence","سور"],["bucket","جردل"],["pot","أصيص"],["leaf","ورقة شجر"],["bee","نحلة"],["worm","دودة"],["gardener","جنايني"],["fruit tree","شجرة فاكهة"]];
pk("arabgarden","Garden Words in Arabic Quiz","🌷",["#4ade80","#14532d"],"بالعربي","Read the garden word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QGD,function(a){return a+" بالعربي؟"});
var QBK=[["bakery","مخبز"],["baker","خباز"],["oven","فرن"],["dough","عجين"],["flour","دقيق"],["loaf","رغيف"],["croissant","كرواسون"],["cake","كيكة"],["biscuit","بسكويت"],["pie","فطيرة"],["yeast","خميرة"],["sugar","سكر"],["donut","دونات"],["toast","توست"],["cookie","كوكيز"],["basket","سبت"]];
pk("arabbakery","Bakery Words in Arabic Quiz","🥖",["#fb923c","#7c2d12"],"بالعربي","Read the bakery word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QBK,function(a){return a+" بالعربي؟"});
var QHT=[["hotel","فندق"],["room","أوضة"],["reception","استقبال"],["key card","كارت الأوضة"],["bed","سرير"],["pool","حمام سباحة"],["elevator","أسانسير"],["suite","جناح"],["guest","نزيل"],["booking","حجز"],["lobby","لوبي"],["balcony","بلكونة"],["towel","فوطة"],["maid","عاملة نظافة"],["view","إطلالة"],["checkout","مغادرة الفندق"]];
pk("arabhotel","Hotel Words in Arabic Quiz","🏨",["#c084fc","#4c1d95"],"بالعربي","Read the hotel word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QHT,function(a){return a+" بالعربي؟"});
/* ---------- Binairo engine: fill 0/1, no three in a row, equal counts, unique lines ---------- */
function binairo(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"⚫",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var tbl=el("div");tbl.style.cssText="display:grid;gap:3px;max-width:380px;margin:8px auto 0";w.appendChild(tbl);
var N=S.n,level=1,state,sol,given,cur,cells=[];
function lineOk(a){var i,z=0,o=0;
for(i=0;i<a.length;i++){if(a[i]===0)z++;else if(a[i]===1)o++;
if(i>=2&&a[i]>=0&&a[i]===a[i-1]&&a[i]===a[i-2])return false}
return z<=N/2&&o<=N/2}
function fullOk(g){var r,c,i;
var rows=[],cols=[];
for(r=0;r<N;r++){var a=[],b=[];for(c=0;c<N;c++){a.push(g[r*N+c]);b.push(g[c*N+r])}
if(!lineOk(a)||!lineOk(b))return false;rows.push(a.join(""));cols.push(b.join(""))}
for(i=0;i<N;i++)for(var j=i+1;j<N;j++)if(rows[i]===rows[j]||cols[i]===cols[j])return false;
return true}
function gen(){var g=[];for(var i=0;i<N*N;i++)g.push(-1);
function rec(p){if(p===N*N)return fullOk(g);
var r=(p/N)|0,c=p%N,vals=Math.random()<.5?[0,1]:[1,0];
for(var k=0;k<2;k++){g[p]=vals[k];
var row=[],col=[],j;
for(j=0;j<=c;j++)row.push(g[r*N+j]);
for(j=0;j<=r;j++)col.push(g[j*N+c]);
if(lineOk(row)&&lineOk(col)&&rec(p+1))return true}
g[p]=-1;return false}
rec(0);return g}
function newBoard(){sol=gen();given={};cur=[];var i;
var keep=Math.round(N*N*S.keep);
var idx=[];for(i=0;i<N*N;i++)idx.push(i);
for(i=idx.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=idx[i];idx[i]=idx[j];idx[j]=t}
for(i=0;i<N*N;i++)cur.push(-1);
for(i=0;i<keep;i++){given[idx[i]]=true;cur[idx[i]]=sol[idx[i]]}
state="play"}
function conflict(i){var r=(i/N)|0,c=i%N,v=cur[i];if(v<0)return false;
function tri(a,b,d){return cur[a]===v&&cur[b]===v&&cur[d]===v}
if(c>=2&&tri(i,i-1,i-2))return true;
if(c>=1&&c<N-1&&tri(i-1,i,i+1))return true;
if(c<N-2&&tri(i,i+1,i+2))return true;
if(r>=2&&tri(i,i-N,i-2*N))return true;
if(r>=1&&r<N-1&&tri(i-N,i,i+N))return true;
if(r<N-2&&tri(i,i+N,i+2*N))return true;
var cnt=0,j;for(j=0;j<N;j++)if(cur[r*N+j]===v)cnt++;
if(cnt>N/2)return true;
cnt=0;for(j=0;j<N;j++)if(cur[j*N+c]===v)cnt++;
return cnt>N/2}
function render(){var i,filled=0;
for(i=0;i<N*N;i++){var b=cells[i],v=cur[i];
if(v>=0)filled++;
b.textContent=v<0?"":(v===0?"●":"○");
b.style.background=given[i]?"rgba(255,255,255,.22)":"rgba(255,255,255,.07)";
b.style.color=conflict(i)?"#fca5a5":"#fff"}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Filled: ")+filled+"/"+(N*N);
w.dataset.state=state;w.dataset.level=level;w.dataset.filled=filled;
w.dataset.sol=sol.join(",");w.dataset.given=Object.keys(given).join(",")}
function tap(i){if(state!=="play"||given[i]){if(given[i])sfx("hurt");return}
cur[i]=cur[i]<0?0:(cur[i]===0?1:-1);
sfx("click");render();
var full=true;for(var k=0;k<N*N;k++)if(cur[k]<0){full=false;break}
if(full&&fullOk(cur)){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
tbl.style.gridTemplateColumns="repeat("+N+",1fr)";
for(var i=0;i<N*N;i++){(function(i){var b=el("button","bn-c","");b.type="button";
b.style.cssText="aspect-ratio:1;border:1px solid rgba(255,255,255,.2);border-radius:8px;cursor:pointer;min-width:0;font-weight:800;font-size:22px;color:#fff";
b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i)}
newBoard();render();
api.msg(S.hint||"Tap a cell to cycle empty, black circle, white circle, empty. No more than two of the same in a row or column, every row and column holds equal blacks and whites, and no two rows or columns are identical. Grey cells are fixed. Conflicts show in red.");
return function(){state="over"}}})}
binairo({id:"binairo",title:"Binairo",n:6,keep:.35,grad:["#94a3b8","#0f172a"],desc:"Fill the grid with black and white circles. No three in a row, equal counts, no identical lines.",how:"Tap a cell to cycle empty, black circle, white circle. No more than two of the same in a row or column, each row and column has equal blacks and whites, and no two rows or columns are identical. Grey cells are fixed."});
binairo({id:"binatiny",title:"Binairo: Tiny",n:4,keep:.4,grad:["#4ade80","#14532d"],desc:"Binairo on a 4x4 grid. Quick logic with circles.",how:"Tap a cell to cycle empty, black, white. No three of the same in a row or column, equal counts per line, and no identical lines."});
binairo({id:"binabig",title:"Binairo: Big",n:8,keep:.3,grad:["#c084fc","#4c1d95"],desc:"Binairo on an 8x8 grid. Longer lines, deeper deduction.",how:"Tap a cell to cycle empty, black, white. No three of the same in a row or column, equal counts per line, and no identical lines."});
binairo({id:"binaar",title:"Binairo in Arabic",n:6,keep:.35,lv:"مستوى: ",fl:"  ·  معبّى: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على خلية عشان تغيرها بين فاضية ودايرة سودا ودايرة بيضا. مينفعش أكتر من اتنين زي بعض ورا بعض في صف أو عمود، وكل صف وعمود فيه نفس عدد السود والبيض، ومفيش صفين أو عمودين متطابقين. الخلايا الرمادية ثابتة. الأخطاء بتظهر بالأحمر.",grad:["#2dd4bf","#065f46"],desc:"املا الشبكة بدواير سودا وبيضا. مفيش تلاتة ورا بعض، والأعداد متساوية، ومفيش خطوط متطابقة.",how:"اضغط على الخلية عشان تغيرها بين فاضية ودايرة سودا ودايرة بيضا. مينفعش أكتر من اتنين زي بعض ورا بعض في صف أو عمود، وكل صف وعمود فيه نفس عدد السود والبيض، ومفيش صفين أو عمودين متطابقين. الخلايا الرمادية ثابتة."});
PM.garden=[["garden","حديقة"],["seed","بذرة"],["soil","تراب"],["water","مية"],["hose","خرطوم"],["shovel","جاروف"],["rose","وردة جورية"],["grass","حشيش"],["fence","سور"],["bucket","جردل"],["pot","أصيص"],["leaf","ورقة شجر"],["bee","نحلة"],["worm","دودة"],["gardener","جنايني"],["fruit tree","شجرة فاكهة"]];
PM.bakery=[["bakery","مخبز"],["baker","خباز"],["oven","فرن"],["dough","عجين"],["flour","دقيق"],["loaf","رغيف"],["croissant","كرواسون"],["cake","كيكة"],["biscuit","بسكويت"],["pie","فطيرة"],["yeast","خميرة"],["sugar","سكر"],["donut","دونات"],["toast","توست"],["cookie","كوكيز"],["basket","سبت"]];
PM.hotel=[["hotel","فندق"],["room","أوضة"],["reception","استقبال"],["key card","كارت الأوضة"],["bed","سرير"],["pool","حمام سباحة"],["elevator","أسانسير"],["suite","جناح"],["guest","نزيل"],["booking","حجز"],["lobby","لوبي"],["balcony","بلكونة"],["towel","فوطة"],["maid","عاملة نظافة"],["view","إطلالة"],["checkout","مغادرة الفندق"]];
pairmem({id:"pmgarden",title:"Memory Match: Garden Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.garden,desc:"Match English garden words with their Arabic words in a memory card game.",how:"Tap two cards. If an English garden word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmbakery",title:"Memory Match: Bakery Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.bakery,desc:"Match English bakery words with their Arabic words in a memory card game.",how:"Tap two cards. If an English bakery word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmhotel",title:"Memory Match: Hotel Arabic",icon:"🃏",grad:["#c084fc","#4c1d95"],pairs:PM.hotel,desc:"Match English hotel words with their Arabic words in a memory card game.",how:"Tap two cards. If an English hotel word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 42 ---------- */
var QPL=[["police","شرطة"],["officer","ظابط"],["badge","شارة"],["handcuffs","كلبشات"],["patrol car","عربية دورية"],["thief","حرامي"],["report","محضر"],["station","قسم"],["law","قانون"],["radio","جهاز لاسلكي"],["siren","سارينة"],["uniform","لبس رسمي"],["traffic","مرور"],["prison","سجن"],["witness","شاهد"],["emergency","طوارئ"]];
pk("arabpolice","Police Words in Arabic Quiz","🚓",["#38bdf8","#0c4a6e"],"بالعربي","Read the police word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QPL,function(a){return a+" بالعربي؟"});
var QFR=[["firefighter","رجل مطافي"],["fire truck","عربية مطافي"],["flame","لهب"],["smoke","دخان"],["ladder","سلم"],["helmet","خوذة"],["alarm","إنذار"],["rescue","إنقاذ"],["extinguisher","طفاية حريق"],["water hose","خرطوم مية"],["fire","حريق"],["exit","مخرج"],["siren","سارينة"],["danger","خطر"],["ash","رماد"],["brave","شجاع"]];
pk("arabfire","Fire Station Words in Arabic Quiz","🚒",["#f87171","#7f1d1d"],"بالعربي","Read the fire station word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QFR,function(a){return a+" بالعربي؟"});
var QSM=[["supermarket","سوبر ماركت"],["cart","عربية تسوق"],["shelf","رف"],["cashier","كاشير"],["receipt","فاتورة"],["basket","سبت"],["bag","كيس"],["discount","خصم"],["price","سعر"],["aisle","ممر"],["fridge","تلاجة"],["queue","طابور"],["barcode","باركود"],["cash","كاش"],["offer","عرض"],["change","فكة"]];
pk("arabsupermarket","Supermarket Words in Arabic Quiz","🛒",["#4ade80","#14532d"],"بالعربي","Read the supermarket word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QSM,function(a){return a+" بالعربي؟"});
/* ---------- Futoshiki engine: Latin square with inequality signs ---------- */
function futoshiki(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🔢",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var tbl=el("div");tbl.style.cssText="display:grid;gap:2px;max-width:380px;margin:8px auto 0;align-items:center";w.appendChild(tbl);
var N=S.n,level=1,state,sol,given,cur,hs,vs,cells=[],hEl=[],vEl=[];
function shuf(a){for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function seq(n,o){var a=[];for(var i=0;i<n;i++)a.push(i+o);return a}
function newBoard(){var pr=shuf(seq(N,0)),pc=shuf(seq(N,0)),ps=shuf(seq(N,1)),r,c,i;
sol=[];for(r=0;r<N;r++)for(c=0;c<N;c++)sol.push(ps[(pr[r]+pc[c])%N]);
hs={};vs={};
for(r=0;r<N;r++)for(c=0;c<N-1;c++)if(Math.random()<S.sg){var a=sol[r*N+c],b=sol[r*N+c+1];hs[r*N+c]=a<b?"<":">"}
for(r=0;r<N-1;r++)for(c=0;c<N;c++)if(Math.random()<S.sg){var a2=sol[r*N+c],b2=sol[(r+1)*N+c];vs[r*N+c]=a2<b2?"<":">"}
given={};cur=[];for(i=0;i<N*N;i++)cur.push(0);
var idx=shuf(seq(N*N,0)),keep=Math.max(1,Math.round(N*N*S.keep));
for(i=0;i<keep;i++){given[idx[i]]=true;cur[idx[i]]=sol[idx[i]]}
state="play"}
function bad(i){var v=cur[i];if(!v)return false;var r=(i/N)|0,c=i%N,j;
for(j=0;j<N;j++){if(j!==c&&cur[r*N+j]===v)return true;if(j!==r&&cur[j*N+c]===v)return true}
function chk(sign,a,b){return a&&b&&((sign==="<"&&!(a<b))||(sign===">"&&!(a>b)))}
if(c<N-1&&hs[i]&&chk(hs[i],v,cur[i+1]))return true;
if(c>0&&hs[i-1]&&chk(hs[i-1],cur[i-1],v))return true;
if(r<N-1&&vs[i]&&chk(vs[i],v,cur[i+N]))return true;
if(r>0&&vs[i-N]&&chk(vs[i-N],cur[i-N],v))return true;
return false}
function solved(){var i;for(i=0;i<N*N;i++){if(!cur[i]||bad(i))return false}return true}
function render(){var i,f=0;
for(i=0;i<N*N;i++){var b=cells[i];if(cur[i])f++;
b.textContent=cur[i]||"";
b.style.background=given[i]?"rgba(255,255,255,.22)":"rgba(255,255,255,.07)";
b.style.color=bad(i)?"#fca5a5":"#fff"}
for(i=0;i<hEl.length;i++)hEl[i].textContent=hs[i]||"";
for(i=0;i<vEl.length;i++)vEl[i].textContent=vs[i]?(vs[i]==="<"?"∧":"∨"):"";
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Filled: ")+f+"/"+(N*N);
w.dataset.state=state;w.dataset.level=level;
w.dataset.sol=sol.join(",");w.dataset.given=Object.keys(given).join(",")}
function tap(i){if(state!=="play")return;if(given[i]){sfx("hurt");return}
cur[i]=(cur[i]+1)%(N+1);sfx("click");render();
if(solved()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
var cols=[];for(var q=0;q<2*N-1;q++)cols.push(q%2?".35fr":"1fr");
tbl.style.gridTemplateColumns=cols.join(" ");
function sgn(){var d=el("div","","");d.style.cssText="text-align:center;font-weight:800;font-size:15px;opacity:.85;min-height:14px";return d}
for(var r=0;r<N;r++){
for(var c=0;c<N;c++){(function(i){var b=el("button","fu-c","");b.type="button";
b.style.cssText="aspect-ratio:1;border:1px solid rgba(255,255,255,.2);border-radius:8px;cursor:pointer;min-width:0;font-weight:800;font-size:20px;color:#fff";
b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(r*N+c);
if(c<N-1){var h=sgn();tbl.appendChild(h);hEl.push(h)}}
if(r<N-1){for(var c2=0;c2<N;c2++){var v=sgn();tbl.appendChild(v);vEl.push(v);
if(c2<N-1)tbl.appendChild(el("div","",""))}}}
newBoard();render();
api.msg(S.hint||"Tap a cell to cycle numbers. Each number appears once in every row and column. The signs between cells show which side is smaller: < means the left cell is smaller, and the arrows between rows point the same way. Grey cells are fixed. Conflicts show in red.");
return function(){state="over"}}})}
futoshiki({id:"futoshiki",title:"Futoshiki",n:5,sg:.45,keep:.12,grad:["#94a3b8","#0f172a"],desc:"Fill the grid with 1 to 5 so no number repeats and every inequality sign holds.",how:"Tap a cell to cycle numbers. Each number appears once per row and column. A < or > between two cells shows which is smaller, and the arrows between rows work the same way. Grey cells are fixed."});
futoshiki({id:"futotiny",title:"Futoshiki: Tiny",n:4,sg:.5,keep:.1,grad:["#4ade80","#14532d"],desc:"Futoshiki on a 4x4 grid. A gentle start with 1 to 4.",how:"Tap a cell to cycle numbers 1 to 4. No repeats in a row or column, and every inequality sign must hold."});
futoshiki({id:"futobig",title:"Futoshiki: Big",n:6,sg:.4,keep:.1,grad:["#c084fc","#4c1d95"],desc:"Futoshiki on a 6x6 grid with numbers 1 to 6.",how:"Tap a cell to cycle numbers 1 to 6. No repeats in a row or column, and every inequality sign must hold."});
futoshiki({id:"futoar",title:"Futoshiki in Arabic",n:5,sg:.45,keep:.12,lv:"مستوى: ",fl:"  ·  معبّى: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على خلية عشان تغير الرقم. كل رقم بيظهر مرة واحدة في كل صف وعمود. العلامات بين الخلايا بتوضح مين الأصغر: علامة < معناها إن الخلية اللي على الشمال أصغر، والأسهم بين الصفوف بنفس الفكرة. الخلايا الرمادية ثابتة. الأخطاء بتظهر بالأحمر.",grad:["#2dd4bf","#065f46"],desc:"املا الشبكة بالأرقام من 1 لـ 5 من غير تكرار وبحيث كل علامة أكبر وأصغر تتحقق.",how:"اضغط على الخلية عشان تغير الرقم. كل رقم مرة واحدة في كل صف وعمود. علامة < أو > بين خليتين بتوضح مين الأصغر، والأسهم بين الصفوف بنفس الفكرة. الخلايا الرمادية ثابتة."});
PM.police=[["police","شرطة"],["officer","ظابط"],["badge","شارة"],["handcuffs","كلبشات"],["patrol car","عربية دورية"],["thief","حرامي"],["report","محضر"],["station","قسم"],["law","قانون"],["radio","جهاز لاسلكي"],["siren","سارينة"],["uniform","لبس رسمي"],["traffic","مرور"],["prison","سجن"],["witness","شاهد"],["emergency","طوارئ"]];
PM.fire=[["firefighter","رجل مطافي"],["fire truck","عربية مطافي"],["flame","لهب"],["smoke","دخان"],["ladder","سلم"],["helmet","خوذة"],["alarm","إنذار"],["rescue","إنقاذ"],["extinguisher","طفاية حريق"],["water hose","خرطوم مية"],["fire","حريق"],["exit","مخرج"],["siren","سارينة"],["danger","خطر"],["ash","رماد"],["brave","شجاع"]];
PM.supermarket=[["supermarket","سوبر ماركت"],["cart","عربية تسوق"],["shelf","رف"],["cashier","كاشير"],["receipt","فاتورة"],["basket","سبت"],["bag","كيس"],["discount","خصم"],["price","سعر"],["aisle","ممر"],["fridge","تلاجة"],["queue","طابور"],["barcode","باركود"],["cash","كاش"],["offer","عرض"],["change","فكة"]];
pairmem({id:"pmpolice",title:"Memory Match: Police Arabic",icon:"🃏",grad:["#38bdf8","#0c4a6e"],pairs:PM.police,desc:"Match English police words with their Arabic words in a memory card game.",how:"Tap two cards. If an English police word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmfire",title:"Memory Match: Fire Station Arabic",icon:"🃏",grad:["#f87171","#7f1d1d"],pairs:PM.fire,desc:"Match English fire station words with their Arabic words in a memory card game.",how:"Tap two cards. If an English fire station word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmsupermarket",title:"Memory Match: Supermarket Arabic",icon:"🃏",grad:["#4ade80","#14532d"],pairs:PM.supermarket,desc:"Match English supermarket words with their Arabic words in a memory card game.",how:"Tap two cards. If an English supermarket word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 43 ---------- */
var QPT=[["pet","حيوان أليف"],["cat","قطة"],["dog","كلب"],["rabbit","أرنب"],["parrot","ببغاء"],["goldfish","سمكة ذهبية"],["hamster","هامستر"],["cage","قفص"],["leash","رباط"],["collar","طوق"],["bowl","وعاء"],["vet","دكتور بيطري"],["paw","مخلب"],["tail","ديل"],["kitten","قطة صغيرة"],["puppy","جرو"]];
pk("arabpets","Pet Words in Arabic Quiz","🐶",["#fb923c","#7c2d12"],"بالعربي","Read the pet word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QPT,function(a){return a+" بالعربي؟"});
var QWK=[["weekend","إجازة"],["friday","جمعة"],["saturday","سبت"],["sleep","نوم"],["trip","رحلة"],["family","أسرة"],["relax","راحة"],["visit","زيارة"],["lunch","غدا"],["movie","فيلم"],["walk","مشوار"],["friends","صحاب"],["shopping","تسوق"],["match","ماتش"],["picnic","فسحة"],["rest","ارتياح"]];
pk("arabweekend","Weekend Words in Arabic Quiz","🛋️",["#f472b6","#500724"],"بالعربي","Read the weekend word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QWK,function(a){return a+" بالعربي؟"});
var QSB=[["school bus","أتوبيس المدرسة"],["driver","سواق"],["student","طالب"],["seat","كرسي"],["stop","موقف"],["door","باب"],["bag","شنطة"],["morning","صباح"],["road","طريق"],["window","شباك"],["line","صف"],["late","متأخر"],["ride","ركوب"],["map","خريطة"],["horn","كلاكس"],["trip","مشوار"]];
pk("arabschoolbus","School Bus Words in Arabic Quiz","🚌",["#facc15","#713f12"],"بالعربي","Read the school bus word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QSB,function(a){return a+" بالعربي؟"});
/* ---------- Skyscrapers engine: Latin square of heights with visibility clues ---------- */
function skyscr(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🏙️",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var tbl=el("div");tbl.style.cssText="display:grid;gap:3px;max-width:380px;margin:8px auto 0";w.appendChild(tbl);
var N=S.n,level=1,state,sol,given,cur,top=[],bot=[],lef=[],rig=[],cells=[],clueEl={};
function shuf(a){for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function seq(n,o){var a=[];for(var i=0;i<n;i++)a.push(i+o);return a}
function vis(a){var m=0,c=0;for(var i=0;i<a.length;i++){if(a[i]>m){m=a[i];c++}}return c}
function line(r,c,dr,dc,arr){var a=[];for(var k=0;k<N;k++)a.push(arr[(r+dr*k)*N+(c+dc*k)]);return a}
function newBoard(){var pr=shuf(seq(N,0)),pc=shuf(seq(N,0)),ps=shuf(seq(N,1)),r,c,i;
sol=[];for(r=0;r<N;r++)for(c=0;c<N;c++)sol.push(ps[(pr[r]+pc[c])%N]);
top=[];bot=[];lef=[];rig=[];
for(c=0;c<N;c++){top.push(vis(line(0,c,1,0,sol)));bot.push(vis(line(N-1,c,-1,0,sol)))}
for(r=0;r<N;r++){lef.push(vis(line(r,0,0,1,sol)));rig.push(vis(line(r,N-1,0,-1,sol)))}
given={};cur=[];for(i=0;i<N*N;i++)cur.push(0);
var idx=shuf(seq(N*N,0)),keep=Math.round(N*N*S.keep);
for(i=0;i<keep;i++){given[idx[i]]=true;cur[idx[i]]=sol[idx[i]]}
state="play"}
function dup(i){var v=cur[i];if(!v)return false;var r=(i/N)|0,c=i%N,j;
for(j=0;j<N;j++){if(j!==c&&cur[r*N+j]===v)return true;if(j!==r&&cur[j*N+c]===v)return true}return false}
function full(a){for(var i=0;i<a.length;i++)if(!a[i])return false;return true}
function clueState(){var res={},r,c,a;
for(c=0;c<N;c++){a=line(0,c,1,0,cur);res["t"+c]=full(a)?(vis(a)===top[c]):null;
a=line(N-1,c,-1,0,cur);res["b"+c]=full(a)?(vis(a)===bot[c]):null}
for(r=0;r<N;r++){a=line(r,0,0,1,cur);res["l"+r]=full(a)?(vis(a)===lef[r]):null;
a=line(r,N-1,0,-1,cur);res["r"+r]=full(a)?(vis(a)===rig[r]):null}
return res}
function render(){var i,f=0,cs=clueState(),ok=true;
for(i=0;i<N*N;i++){var b=cells[i];if(cur[i])f++;
b.textContent=cur[i]||"";
b.style.background=given[i]?"rgba(255,255,255,.22)":"rgba(255,255,255,.07)";
b.style.color=dup(i)?"#fca5a5":"#fff";if(!cur[i]||dup(i))ok=false}
var vals={},k;
for(k=0;k<N;k++){vals["t"+k]=top[k];vals["b"+k]=bot[k];vals["l"+k]=lef[k];vals["r"+k]=rig[k]}
for(k in clueEl){clueEl[k].textContent=vals[k];
clueEl[k].style.color=cs[k]===true?"#4ade80":(cs[k]===false?"#fca5a5":"#fff");
if(cs[k]!==true)ok=false}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Filled: ")+f+"/"+(N*N);
w.dataset.state=state;w.dataset.level=level;w.dataset.sol=sol.join(",");w.dataset.given=Object.keys(given).join(",");
return ok}
function tap(i){if(state!=="play")return;if(given[i]){sfx("hurt");return}
cur[i]=(cur[i]+1)%(N+1);sfx("click");
if(render()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
tbl.style.gridTemplateColumns="repeat("+(N+2)+",1fr)";
function clue(key){var d=el("div","","");d.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px";clueEl[key]=d;return d}
tbl.appendChild(el("div","",""));
for(var c=0;c<N;c++)tbl.appendChild(clue("t"+c));
tbl.appendChild(el("div","",""));
for(var r=0;r<N;r++){tbl.appendChild(clue("l"+r));
for(var c2=0;c2<N;c2++){(function(i){var b=el("button","sk2-c","");b.type="button";
b.style.cssText="aspect-ratio:1;border:1px solid rgba(255,255,255,.2);border-radius:8px;cursor:pointer;min-width:0;font-weight:800;font-size:20px;color:#fff";
b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(r*N+c2)}
tbl.appendChild(clue("r"+r))}
tbl.appendChild(el("div","",""));
for(var c3=0;c3<N;c3++)tbl.appendChild(clue("b"+c3));
tbl.appendChild(el("div","",""));
newBoard();render();
api.msg(S.hint||"Tap a cell to cycle building heights. Each height appears once per row and column. A number on the edge tells how many buildings you can see from there: taller buildings hide shorter ones behind them. Clues turn green when correct.");
return function(){state="over"}}})}
skyscr({id:"skyscrapers",title:"Skyscrapers",n:5,keep:.1,grad:["#38bdf8","#1e3a8a"],desc:"Place building heights 1 to 5 so every edge clue shows the right number of visible buildings.",how:"Tap a cell to cycle heights. Each height appears once per row and column. The number on an edge is how many buildings you can see looking along that line, since taller ones hide shorter ones. Clues turn green when correct."});
skyscr({id:"skytiny",title:"Skyscrapers: Tiny",n:4,keep:.1,grad:["#4ade80","#14532d"],desc:"Skyscrapers on a 4x4 city block. A friendly start.",how:"Tap a cell to cycle heights 1 to 4. Each height appears once per row and column. Edge numbers show how many buildings are visible along that line."});
skyscr({id:"skybig",title:"Skyscrapers: Big",n:6,keep:.08,grad:["#c084fc","#4c1d95"],desc:"Skyscrapers on a 6x6 city block with heights 1 to 6.",how:"Tap a cell to cycle heights 1 to 6. Each height appears once per row and column. Edge numbers show how many buildings are visible along that line."});
skyscr({id:"skyar",title:"Skyscrapers in Arabic",n:5,keep:.1,lv:"مستوى: ",fl:"  ·  معبّى: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على خلية عشان تغير ارتفاع المبنى. كل ارتفاع مرة واحدة في كل صف وعمود. الرقم على الحافة بيقولك كام مبنى تقدر تشوفه من هناك، لأن المباني الأطول بتخفي الأقصر اللي وراها. الأرقام بتبقى خضرا لما تتطابق.",grad:["#2dd4bf","#065f46"],desc:"حط ارتفاعات المباني من 1 لـ 5 بحيث كل رقم على الحافة يطابق عدد المباني اللي بتتشاف.",how:"اضغط على الخلية عشان تغير الارتفاع. كل ارتفاع مرة واحدة في كل صف وعمود. الرقم على الحافة هو عدد المباني اللي تقدر تشوفها على الخط ده، لأن الأطول بيخفي الأقصر. الأرقام بتبقى خضرا لما تتطابق."});
PM.pets=[["pet","حيوان أليف"],["cat","قطة"],["dog","كلب"],["rabbit","أرنب"],["parrot","ببغاء"],["goldfish","سمكة ذهبية"],["hamster","هامستر"],["cage","قفص"],["leash","رباط"],["collar","طوق"],["bowl","وعاء"],["vet","دكتور بيطري"],["paw","مخلب"],["tail","ديل"],["kitten","قطة صغيرة"],["puppy","جرو"]];
PM.weekend=[["weekend","إجازة"],["friday","جمعة"],["saturday","سبت"],["sleep","نوم"],["trip","رحلة"],["family","أسرة"],["relax","راحة"],["visit","زيارة"],["lunch","غدا"],["movie","فيلم"],["walk","مشوار"],["friends","صحاب"],["shopping","تسوق"],["match","ماتش"],["picnic","فسحة"],["rest","ارتياح"]];
PM.schoolbus=[["school bus","أتوبيس المدرسة"],["driver","سواق"],["student","طالب"],["seat","كرسي"],["stop","موقف"],["door","باب"],["bag","شنطة"],["morning","صباح"],["road","طريق"],["window","شباك"],["line","صف"],["late","متأخر"],["ride","ركوب"],["map","خريطة"],["horn","كلاكس"],["trip","مشوار"]];
pairmem({id:"pmpets",title:"Memory Match: Pets Arabic",icon:"🃏",grad:["#fb923c","#7c2d12"],pairs:PM.pets,desc:"Match English pet words with their Arabic words in a memory card game.",how:"Tap two cards. If an English pet word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmweekend",title:"Memory Match: Weekend Arabic",icon:"🃏",grad:["#f472b6","#500724"],pairs:PM.weekend,desc:"Match English weekend words with their Arabic words in a memory card game.",how:"Tap two cards. If an English weekend word and its Arabic word match, they stay open. Match all 8 pairs."});
pairmem({id:"pmschoolbus",title:"Memory Match: School Bus Arabic",icon:"🃏",grad:["#facc15","#713f12"],pairs:PM.schoolbus,desc:"Match English school bus words with their Arabic words in a memory card game.",how:"Tap two cards. If an English school bus word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 44 ---------- */
var QMQ=[["mosque","مسجد"],["minaret","مئذنة"],["prayer","صلاة"],["carpet","سجادة"],["Quran","قرآن"],["imam","إمام"],["dawn","فجر"],["lantern","فانوس"],["charity","صدقة"],["fasting","صيام"],["dome","قبة"],["call to prayer","أذان"],["shoes","جزم"],["Friday","جمعة"],["crescent","هلال"],["blessing","بركة"]];
pk("arabmosque","Mosque Words in Arabic Quiz","🕌",["#2dd4bf","#065f46"],"بالعربي","Read the mosque word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QMQ,function(a){return a+" بالعربي؟"});
var QBD=[["birthday","عيد ميلاد"],["cake","تورتة"],["candle","شمعة"],["gift","هدية"],["balloon","بالون"],["age","سن"],["wish","أمنية"],["song","أغنية"],["card","كارت"],["friends","صحاب"],["party hat","طاقية حفلة"],["toast","نخب"],["photo","صورة"],["ribbon","شريطة"],["cream","كريمة"],["smile","ابتسامة"]];
pk("arabbirthday","Birthday Words in Arabic Quiz","🎂",["#f472b6","#500724"],"بالعربي","Read the birthday word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QBD,function(a){return a+" بالعربي؟"});
var QMT=[["mountain","جبل"],["peak","قمة"],["valley","وادي"],["cliff","جرف"],["cave","كهف"],["snow","تلج"],["rock","صخرة"],["slope","منحدر"],["climb","تسلق"],["eagle","نسر"],["goat","ماعز"],["trail","ممر"],["fog","ضباب"],["cold","برد"],["spring","عين مية"],["tower","برج"]];
pk("arabmountain","Mountain Words in Arabic Quiz","⛰️",["#94a3b8","#1e293b"],"بالعربي","Read the mountain word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QMT,function(a){return a+" بالعربي؟"});
/* ---------- Thermometers engine: fill each thermometer from its bulb to match row and column counts ---------- */
function thermo(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🌡️",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,M=N+1,level=1,state,sol,cur,th,tid,pos,rc,cc,cells=[],hs=[];
var tbl=el("div");tbl.style.cssText="display:grid;gap:0;max-width:380px;margin:8px auto 0";tbl.style.gridTemplateColumns="repeat("+M+",1fr)";w.appendChild(tbl);
function shuf(a){for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function seq(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a}
function nbs(i){var r=(i/N)|0,c=i%N,o=[];if(r>0)o.push(i-N);if(r<N-1)o.push(i+N);if(c>0)o.push(i-1);if(c<N-1)o.push(i+1);return o}
function newBoard(){var i,j,k;tid=[];for(i=0;i<N*N;i++)tid.push(-1);th=[];pos=[];
var order=shuf(seq(N*N));
for(var oi=0;oi<order.length;oi++){var s=order[oi];if(tid[s]>=0)continue;
var id=th.length,path=[s];tid[s]=id;var maxL=2+((Math.random()*3)|0);
while(path.length<maxL){var tail=path[path.length-1],o=nbs(tail).filter(function(x){return tid[x]<0});
if(!o.length)break;var p=o[(Math.random()*o.length)|0];tid[p]=id;path.push(p)}
th.push(path)}
for(i=0;i<N*N;i++)pos.push(0);
for(k=0;k<th.length;k++)for(j=0;j<th[k].length;j++)pos[th[k][j]]=j;
sol=[];for(i=0;i<N*N;i++)sol.push(0);
for(k=0;k<th.length;k++){var L=th[k].length,f=(Math.random()*(L+1))|0;for(j=0;j<f;j++)sol[th[k][j]]=1}
rc=[];cc=[];for(i=0;i<N;i++){rc.push(0);cc.push(0)}
for(i=0;i<N*N;i++)if(sol[i]){rc[(i/N)|0]++;cc[i%N]++}
cur=[];for(i=0;i<N*N;i++)cur.push(0);state="play"}
function bad(i){if(!cur[i])return false;var p=th[tid[i]],j;for(j=0;j<pos[i];j++)if(!cur[p[j]])return true;return false}
function render(){var i,r,c,ok=true,rs=[],cs=[],f=0;
for(i=0;i<N;i++){rs.push(0);cs.push(0)}
for(i=0;i<N*N;i++)if(cur[i]){rs[(i/N)|0]++;cs[i%N]++;f++}
for(i=0;i<N*N;i++){var b=cells[i],hue=(tid[i]*47)%360,v=cur[i];r=(i/N)|0;c=i%N;
b.style.background=v?(bad(i)?"#b45309":"#ef4444"):"hsl("+hue+",35%,22%)";
b.firstChild.textContent=pos[i]===0?"●":"";b.firstChild.style.color=v?"#fff":"hsl("+hue+",70%,65%)";
if(bad(i))ok=false;
function e(oc,o){return(oc&&tid[o]===tid[i])?"1px solid transparent":"3px solid rgba(255,255,255,.55)"}
b.style.borderTop=e(r>0,i-N);b.style.borderBottom=e(r<N-1,i+N);b.style.borderLeft=e(c>0,i-1);b.style.borderRight=e(c<N-1,i+1)}
for(i=0;i<N;i++){hs[i].textContent=cc[i];hs[i].style.color=cs[i]===cc[i]?"#4ade80":(cs[i]>cc[i]?"#fca5a5":"#fde68a");if(cs[i]!==cc[i])ok=false;
hs[N+i].textContent=rc[i];hs[N+i].style.color=rs[i]===rc[i]?"#4ade80":(rs[i]>rc[i]?"#fca5a5":"#fde68a");if(rs[i]!==rc[i])ok=false}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Filled: ")+f;
w.dataset.state=state;w.dataset.level=level;w.dataset.sol=sol.join("");
return ok}
function tap(i){if(state!=="play")return;cur[i]=cur[i]?0:1;sfx("click");
if(render()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
var ci=0,cr=0;
var corner=el("div","","");corner.style.cssText="aspect-ratio:1";tbl.appendChild(corner);
for(var c=0;c<N;c++){var h=el("div","","");h.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;aspect-ratio:1";tbl.appendChild(h);hs.push(h)}
var rh=[];
for(var r=0;r<N;r++){var h2=el("div","","");h2.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;aspect-ratio:1";tbl.appendChild(h2);rh.push(h2);
for(var c2=0;c2<N;c2++){(function(i){var b=el("button","th-c","");b.type="button";
b.style.cssText="position:relative;aspect-ratio:1;cursor:pointer;min-width:0;font-weight:800;font-size:20px;color:#fff;padding:0;margin:0";
var dg=el("span","th-d","");b.appendChild(dg);b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(r*N+c2)}}
hs=hs.concat(rh);
newBoard();render();
api.msg(S.hint||"Tap a cell to fill or clear it. Each thermometer fills from its round bulb end with no gaps. The numbers on the edges say how many cells must be filled in each row and column. Numbers turn green when they match.");
return function(){state="over"}}})}
thermo({id:"thermo",title:"Thermometers",n:5,grad:["#f87171","#450a0a"],desc:"Fill the thermometers from the bulb so the filled cells match the counts on every row and column.",how:"Tap a cell to fill or clear it. Each thermometer fills from its round bulb end with no gaps. The numbers on the edges say how many cells must be filled in each row and column. Numbers turn green when they match."});
thermo({id:"thermotiny",title:"Thermometers: Tiny",n:4,grad:["#4ade80","#14532d"],desc:"Thermometers on a 4x4 grid, a gentle start.",how:"Tap a cell to fill or clear it. Fill each thermometer from its bulb with no gaps so every row and column matches its number."});
thermo({id:"thermobig",title:"Thermometers: Big",n:7,grad:["#c084fc","#4c1d95"],desc:"Thermometers on a 7x7 grid for a bigger challenge.",how:"Tap a cell to fill or clear it. Fill each thermometer from its bulb with no gaps so every row and column matches its number."});
thermo({id:"thermoar",title:"Thermometers in Arabic",n:5,lv:"مستوى: ",fl:"  ·  معبّى: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على الخلية عشان تملاها أو تفضيها. كل ترمومتر بيتملي من الفقاعة الدايرة من غير فراغات. الأرقام على الحواف بتقول كام خلية لازم تتملي في كل صف وعمود. الرقم بيبقى أخضر لما يتطابق.",grad:["#2dd4bf","#065f46"],desc:"املا الترمومترات من الفقاعة بحيث يطابق عدد الخلايا المملوءة أرقام الصفوف والأعمدة.",how:"اضغط على الخلية عشان تملاها أو تفضيها. كل ترمومتر بيتملي من الفقاعة الدايرة من غير فراغات. الأرقام على الحواف بتقول كام خلية لازم تتملي في كل صف وعمود. الرقم بيبقى أخضر لما يتطابق."});
PM.river=[["river", "نهر"], ["boat", "مركب"], ["bridge", "كوبري"], ["fish", "سمكة"], ["water", "مية"], ["shore", "شط"], ["wave", "موجة"], ["sand", "رمل"], ["fisherman", "صياد"], ["net", "شبكة"], ["oar", "مجداف"], ["duck", "بطة"], ["mud", "طين"], ["reed", "بوص"], ["current", "تيار"], ["palm", "نخلة"]];
pairmem({id:"pmriver",title:"Memory Match: River Arabic",icon:"🃏",grad:["#38bdf8", "#0c4a6e"],pairs:PM.river,desc:"Match English river words with their Arabic words in a memory card game.",how:"Tap two cards. If an English river word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.tailor=[["tailor", "ترزي"], ["needle", "إبرة"], ["thread", "خيط"], ["fabric", "قماش"], ["button", "زرار"], ["scissors", "مقص"], ["sleeve", "كم"], ["collar", "ياقة"], ["pocket", "جيب"], ["zipper", "سوستة"], ["size", "مقاس"], ["shirt", "قميص"], ["dress", "فستان"], ["stitch", "غرزة"], ["pants", "بنطلون"], ["tape", "شريط"]];
pairmem({id:"pmtailor",title:"Memory Match: Tailor Arabic",icon:"🃏",grad:["#fb7185", "#4c0519"],pairs:PM.tailor,desc:"Match English tailor words with their Arabic words in a memory card game.",how:"Tap two cards. If an English tailor word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.island=[["island", "جزيرة"], ["sea", "بحر"], ["coconut", "جوز هند"], ["shell", "صدفة"], ["beach", "شاطئ"], ["sun", "شمس"], ["tide", "مد"], ["crab", "سلطعون"], ["lighthouse", "منارة"], ["treasure", "كنز"], ["map", "خريطة"], ["sail", "شراع"], ["turtle", "سلحفاة"], ["rope", "حبل"], ["storm", "عاصفة"], ["seagull", "نورس"]];
pairmem({id:"pmisland",title:"Memory Match: Island Arabic",icon:"🃏",grad:["#fbbf24", "#78350f"],pairs:PM.island,desc:"Match English island words with their Arabic words in a memory card game.",how:"Tap two cards. If an English island word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 46 ---------- */
var QZ_stadium=[["stadium", "ملعب"], ["ball", "كورة"], ["goal", "هدف"], ["referee", "حكم"], ["coach", "مدرب"], ["fans", "جمهور"], ["whistle", "صفارة"], ["team", "فريق"], ["match", "ماتش"], ["player", "لاعب"], ["jersey", "فانلة"], ["grass", "عشب"], ["trophy", "كأس"], ["penalty", "ضربة جزاء"], ["corner", "ركنية"], ["ticket", "تذكرة"]];
pk("arabstadium","Stadium Words in Arabic Quiz","🏟️",["#4ade80", "#14532d"],"بالعربي","Read the stadium word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_stadium,function(a){return a+" بالعربي؟"});
var QZ_ocean=[["ocean", "محيط"], ["whale", "حوت"], ["shark", "قرش"], ["wave", "موجة"], ["dolphin", "دولفين"], ["octopus", "أخطبوط"], ["coral", "مرجان"], ["ship", "سفينة"], ["anchor", "مرساة"], ["depth", "عمق"], ["salt", "ملح"], ["diver", "غواص"], ["jellyfish", "قنديل البحر"], ["seaweed", "طحلب"], ["pearl", "لؤلؤة"], ["fin", "زعنفة"]];
pk("arabocean","Ocean Words in Arabic Quiz","🐋",["#22d3ee", "#164e63"],"بالعربي","Read the ocean word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_ocean,function(a){return a+" بالعربي؟"});
var QZ_rain=[["rain", "مطر"], ["cloud", "سحابة"], ["umbrella", "شمسية"], ["thunder", "رعد"], ["lightning", "برق"], ["puddle", "بركة مية"], ["storm", "عاصفة"], ["wet", "مبلول"], ["drop", "نقطة"], ["coat", "معطف"], ["wind", "ريح"], ["flood", "سيل"], ["rainbow", "قوس قزح"], ["mud", "طين"], ["cold", "برد"], ["boots", "جزمة"]];
pk("arabrain","Rain Words in Arabic Quiz","🌧️",["#94a3b8", "#1e293b"],"بالعربي","Read the rain word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_rain,function(a){return a+" بالعربي؟"});
/* ---------- Star Battle engine: one star per row, column and region, stars never touch ---------- */
function starbattle(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"⭐",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,level=1,state,sol,cur,reg2,cells=[];
var tbl=el("div");tbl.style.cssText="display:grid;gap:0;max-width:380px;margin:8px auto 0";tbl.style.gridTemplateColumns="repeat("+N+",1fr)";w.appendChild(tbl);
function shuf(a){for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function nbs(i){var r=(i/N)|0,c=i%N,o=[];if(r>0)o.push(i-N);if(r<N-1)o.push(i+N);if(c>0)o.push(i-1);if(c<N-1)o.push(i+1);return o}
function perm(){for(var t=0;t<500;t++){var p=[];for(var i=0;i<N;i++)p.push(i);shuf(p);var ok=true;for(i=0;i<N-1;i++)if(Math.abs(p[i]-p[i+1])<2){ok=false;break}if(ok)return p}
var q=[],h=N>>1,k;for(k=0;k<N;k++)q.push(k%2?h+(k>>1)+(N%2?1:0):(k>>1));return q}
function newBoard(){var p=perm(),i,r;sol=[];for(i=0;i<N*N;i++)sol.push(0);
for(r=0;r<N;r++)sol[r*N+p[r]]=1;
reg2=[];for(i=0;i<N*N;i++)reg2.push(-1);
var fr=[],id=0;for(r=0;r<N;r++){reg2[r*N+p[r]]=id++;fr.push(r*N+p[r])}
var left=N*N-N;
while(left>0){var cands=[];for(i=0;i<N*N;i++)if(reg2[i]<0){var nb=nbs(i);for(var j=0;j<nb.length;j++)if(reg2[nb[j]]>=0){cands.push([i,reg2[nb[j]]])}}
if(!cands.length)break;var c=cands[(Math.random()*cands.length)|0];reg2[c[0]]=c[1];left--}
cur=[];for(i=0;i<N*N;i++)cur.push(0);state="play"}
function render(){var i,r,c,ok=true,rs=[],cs=[],gs=[],f=0;
for(i=0;i<N;i++){rs.push(0);cs.push(0);gs.push(0)}
for(i=0;i<N*N;i++)if(cur[i]){rs[(i/N)|0]++;cs[i%N]++;gs[reg2[i]]++;f++}
for(i=0;i<N*N;i++){var b=cells[i],v=cur[i];r=(i/N)|0;c=i%N;
var hue=(reg2[i]*53)%360,bad=false;
if(v){if(rs[r]>1||cs[c]>1||gs[reg2[i]]>1)bad=true;
for(var dr=-1;dr<=1;dr++)for(var dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;var rr=r+dr,cc=c+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N&&cur[rr*N+cc])bad=true}}
b.style.background="hsl("+hue+",40%,24%)";
b.firstChild.textContent=v?"★":"";b.firstChild.style.color=bad?"#fca5a5":"#fde047";
if(bad)ok=false;
function e(oc,o){return(oc&&reg2[o]===reg2[i])?"1px solid rgba(255,255,255,.08)":"3px solid rgba(255,255,255,.7)"}
b.style.borderTop=e(r>0,i-N);b.style.borderBottom=e(r<N-1,i+N);b.style.borderLeft=e(c>0,i-1);b.style.borderRight=e(c<N-1,i+1)}
for(i=0;i<N;i++)if(rs[i]!==1||cs[i]!==1||gs[i]!==1)ok=false;
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Stars: ")+f+"/"+N;
w.dataset.state=state;w.dataset.level=level;w.dataset.sol=sol.join("");
return ok}
function tap(i){if(state!=="play")return;cur[i]=cur[i]?0:1;sfx("click");
if(render()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
for(var i=0;i<N*N;i++){(function(i){var b=el("button","th-c","");b.type="button";
b.style.cssText="position:relative;aspect-ratio:1;cursor:pointer;min-width:0;font-weight:800;font-size:22px;padding:0;margin:0";
var dg=el("span","th-d","");b.appendChild(dg);b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i)}
newBoard();render();
api.msg(S.hint||"Tap a cell to place or remove a star. Put exactly one star in every row, every column and every coloured region. Stars may never touch, not even diagonally.");
return function(){state="over"}}})}
starbattle({id:"starbattle",title:"Star Battle",n:6,grad:["#fde047","#713f12"],desc:"Place one star in every row, column and coloured region, with no two stars touching.",how:"Tap a cell to place or remove a star. Put exactly one star in every row, every column and every coloured region. Stars may never touch, not even diagonally."});
starbattle({id:"starbattletiny",title:"Star Battle: Tiny",n:5,grad:["#4ade80","#14532d"],desc:"Star Battle on a 5x5 grid, a gentle start.",how:"Tap a cell to place or remove a star. One star per row, column and coloured region, and no two stars may touch."});
starbattle({id:"starbattlebig",title:"Star Battle: Big",n:8,grad:["#c084fc","#4c1d95"],desc:"Star Battle on an 8x8 grid for a bigger challenge.",how:"Tap a cell to place or remove a star. One star per row, column and coloured region, and no two stars may touch."});
starbattle({id:"starbattlear",title:"Star Battle in Arabic",n:6,lv:"مستوى: ",fl:"  ·  نجوم: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على الخلية عشان تحط نجمة أو تشيلها. لازم نجمة واحدة بالظبط في كل صف وعمود ومنطقة ملونة. النجوم مينفعش تلمس بعض حتى بالقُطر.",grad:["#2dd4bf","#065f46"],desc:"حط نجمة واحدة في كل صف وعمود ومنطقة ملونة من غير ما نجمتين يلمسوا بعض.",how:"اضغط على الخلية عشان تحط نجمة أو تشيلها. لازم نجمة واحدة بالظبط في كل صف وعمود ومنطقة ملونة. النجوم مينفعش تلمس بعض حتى بالقُطر."});
PM.stadium=[["stadium", "ملعب"], ["ball", "كورة"], ["goal", "هدف"], ["referee", "حكم"], ["coach", "مدرب"], ["fans", "جمهور"], ["whistle", "صفارة"], ["team", "فريق"], ["match", "ماتش"], ["player", "لاعب"], ["jersey", "فانلة"], ["grass", "عشب"], ["trophy", "كأس"], ["penalty", "ضربة جزاء"], ["corner", "ركنية"], ["ticket", "تذكرة"]];
pairmem({id:"pmstadium",title:"Memory Match: Stadium Arabic",icon:"🃏",grad:["#4ade80", "#14532d"],pairs:PM.stadium,desc:"Match English stadium words with their Arabic words in a memory card game.",how:"Tap two cards. If an English stadium word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.ocean=[["ocean", "محيط"], ["whale", "حوت"], ["shark", "قرش"], ["wave", "موجة"], ["dolphin", "دولفين"], ["octopus", "أخطبوط"], ["coral", "مرجان"], ["ship", "سفينة"], ["anchor", "مرساة"], ["depth", "عمق"], ["salt", "ملح"], ["diver", "غواص"], ["jellyfish", "قنديل البحر"], ["seaweed", "طحلب"], ["pearl", "لؤلؤة"], ["fin", "زعنفة"]];
pairmem({id:"pmocean",title:"Memory Match: Ocean Arabic",icon:"🃏",grad:["#22d3ee", "#164e63"],pairs:PM.ocean,desc:"Match English ocean words with their Arabic words in a memory card game.",how:"Tap two cards. If an English ocean word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.rain=[["rain", "مطر"], ["cloud", "سحابة"], ["umbrella", "شمسية"], ["thunder", "رعد"], ["lightning", "برق"], ["puddle", "بركة مية"], ["storm", "عاصفة"], ["wet", "مبلول"], ["drop", "نقطة"], ["coat", "معطف"], ["wind", "ريح"], ["flood", "سيل"], ["rainbow", "قوس قزح"], ["mud", "طين"], ["cold", "برد"], ["boots", "جزمة"]];
pairmem({id:"pmrain",title:"Memory Match: Rain Arabic",icon:"🃏",grad:["#94a3b8", "#1e293b"],pairs:PM.rain,desc:"Match English rain words with their Arabic words in a memory card game.",how:"Tap two cards. If an English rain word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 47 ---------- */
var QZ_laundry=[["laundry", "مغسلة"], ["soap", "صابون"], ["washing machine", "غسالة"], ["iron", "مكواة"], ["towel", "فوطة"], ["basket", "سلة"], ["clothes", "هدوم"], ["hanger", "شماعة"], ["clean", "نضيف"], ["dirty", "وسخ"], ["fold", "يطوي"], ["dry", "ينشف"], ["bleach", "كلور"], ["sock", "شراب"], ["shirt", "قميص"], ["rope", "حبل"]];
pk("arablaundry","Laundry Words in Arabic Quiz","🧺",["#60a5fa", "#1e3a8a"],"بالعربي","Read the laundry word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_laundry,function(a){return a+" بالعربي؟"});
var QZ_barber=[["barber", "حلاق"], ["haircut", "قصة شعر"], ["razor", "موس"], ["comb", "مشط"], ["mirror", "مراية"], ["scissors", "مقص"], ["beard", "دقن"], ["shampoo", "شامبو"], ["towel", "فوطة"], ["chair", "كرسي"], ["trim", "تهذيب"], ["mustache", "شنب"], ["hair", "شعر"], ["cream", "كريم"], ["brush", "فرشاة"], ["shave", "حلاقة"]];
pk("arabbarber","Barber Words in Arabic Quiz","💈",["#f87171", "#450a0a"],"بالعربي","Read the barber word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_barber,function(a){return a+" بالعربي؟"});
var QZ_village=[["village", "قرية"], ["farmer", "فلاح"], ["well", "بير"], ["field", "حقل"], ["donkey", "حمار"], ["canal", "ترعة"], ["bread", "عيش"], ["oven", "فرن"], ["cow", "بقرة"], ["mud brick", "لبن"], ["rooster", "ديك"], ["harvest", "حصاد"], ["cotton", "قطن"], ["tractor", "جرار"], ["neighbor", "جار"], ["market", "سوق"]];
pk("arabvillage","Village Words in Arabic Quiz","🏡",["#a3e635", "#365314"],"بالعربي","Read the village word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_village,function(a){return a+" بالعربي؟"});
/* ---------- Kuromasu engine: shade cells so every number sees exactly that many white cells ---------- */
function kuromasu(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"⬛",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,level=1,state,sol,cur,clue,cells=[];
var tbl=el("div");tbl.style.cssText="display:grid;gap:3px;max-width:380px;margin:8px auto 0";tbl.style.gridTemplateColumns="repeat("+N+",1fr)";w.appendChild(tbl);
function nbs(i){var r=(i/N)|0,c=i%N,o=[];if(r>0)o.push(i-N);if(r<N-1)o.push(i+N);if(c>0)o.push(i-1);if(c<N-1)o.push(i+1);return o}
function connected(bl){var i,start=-1,tot=0;for(i=0;i<N*N;i++)if(!bl[i]){tot++;if(start<0)start=i}
if(start<0)return false;var seen={},q=[start],n=0;seen[start]=1;
while(q.length){var x=q.pop();n++;var nb=nbs(x);for(var j=0;j<nb.length;j++)if(!bl[nb[j]]&&!seen[nb[j]]){seen[nb[j]]=1;q.push(nb[j])}}
return n===tot}
function see(bl,i){var r=(i/N)|0,c=i%N,n=1,k;
for(k=c+1;k<N&&!bl[r*N+k];k++)n++;for(k=c-1;k>=0&&!bl[r*N+k];k--)n++;
for(k=r+1;k<N&&!bl[k*N+c];k++)n++;for(k=r-1;k>=0&&!bl[k*N+c];k--)n++;return n}
function newBoard(){var i,tries=0,target=Math.round(N*N*0.22);sol=[];for(i=0;i<N*N;i++)sol.push(0);
var cnt=0;while(cnt<target&&tries<400){tries++;var p=(Math.random()*N*N)|0;if(sol[p])continue;
var bad=false,nb=nbs(p);for(var j=0;j<nb.length;j++)if(sol[nb[j]])bad=true;if(bad)continue;
sol[p]=1;if(!connected(sol)){sol[p]=0;continue}cnt++}
clue=[];for(i=0;i<N*N;i++)clue.push(0);
for(i=0;i<N*N;i++)if(!sol[i]&&Math.random()<0.55)clue[i]=see(sol,i);
cur=[];for(i=0;i<N*N;i++)cur.push(0);state="play"}
function render(){var i,ok=true,f=0;
for(i=0;i<N*N;i++){var b=cells[i],v=cur[i],bad=false,nb=nbs(i);if(v)f++;
if(v)for(var j=0;j<nb.length;j++)if(cur[nb[j]])bad=true;
var sv=clue[i]?see(cur,i):0;if(clue[i]&&sv<clue[i])bad=true;if(clue[i]&&sv>clue[i])ok=false;
b.style.background=v?"#0f172a":"#e2e8f0";b.style.color=bad?"#dc2626":"#0f172a";
b.style.outline=v?"2px solid #475569":"none";
b.firstChild.textContent=clue[i]?String(clue[i]):"";
if(bad)ok=false}
if(ok&&!connected(cur))ok=false;
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Shaded: ")+f;
w.dataset.state=state;w.dataset.level=level;w.dataset.sol=sol.join("");
return ok}
function tap(i){if(state!=="play"||clue[i])return;cur[i]=cur[i]?0:1;sfx("click");
if(render()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
for(var i=0;i<N*N;i++){(function(i){var b=el("button","th-c","");b.type="button";
b.style.cssText="aspect-ratio:1;cursor:pointer;min-width:0;font-weight:800;font-size:19px;padding:0;margin:0;border:0;border-radius:6px";
var dg=el("span","th-d","");b.appendChild(dg);b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i)}
newBoard();render();
api.msg(S.hint||"Tap a white cell to shade it. A number counts the white cells it can see in a straight line, including itself, until a shaded cell or the edge. Shaded cells never touch side by side, and all white cells stay connected. Numbers turn red when wrong.");
return function(){state="over"}}})}
kuromasu({id:"kuromasu",title:"Kuromasu",n:6,grad:["#94a3b8","#0f172a"],desc:"Shade cells so every number sees exactly that many white cells, with no touching shaded cells.",how:"Tap a white cell to shade it. A number counts the white cells it can see in a straight line, including itself, until a shaded cell or the edge. Shaded cells never touch side by side, and all white cells stay connected. Numbers turn red when wrong."});
kuromasu({id:"kuromasutiny",title:"Kuromasu: Tiny",n:5,grad:["#4ade80","#14532d"],desc:"Kuromasu on a 5x5 grid, a gentle start.",how:"Tap a white cell to shade it. Each number counts the white cells it sees in straight lines, including itself. Shaded cells never touch and white cells stay connected."});
kuromasu({id:"kuromasubig",title:"Kuromasu: Big",n:8,grad:["#c084fc","#4c1d95"],desc:"Kuromasu on an 8x8 grid for a bigger challenge.",how:"Tap a white cell to shade it. Each number counts the white cells it sees in straight lines, including itself. Shaded cells never touch and white cells stay connected."});
kuromasu({id:"kuromasuar",title:"Kuromasu in Arabic",n:6,lv:"مستوى: ",fl:"  ·  مظلل: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على خلية بيضا عشان تظللها. الرقم بيعد الخلايا البيضا اللي بيشوفها في خط مستقيم بما فيها خليته لحد خلية مظللة أو الحافة. المظللة مينفعش تلمس بعض، وكل البيضا لازم تفضل متصلة. الرقم بيحمر لما يبقى غلط.",grad:["#2dd4bf","#065f46"],desc:"ظلل الخلايا بحيث كل رقم يشوف نفس عدد الخلايا البيضا من غير ما المظللة تلمس بعض.",how:"اضغط على خلية بيضا عشان تظللها. الرقم بيعد الخلايا البيضا اللي بيشوفها في خط مستقيم بما فيها خليته لحد خلية مظللة أو الحافة. المظللة مينفعش تلمس بعض، وكل البيضا لازم تفضل متصلة."});
PM.laundry=[["laundry", "مغسلة"], ["soap", "صابون"], ["washing machine", "غسالة"], ["iron", "مكواة"], ["towel", "فوطة"], ["basket", "سلة"], ["clothes", "هدوم"], ["hanger", "شماعة"], ["clean", "نضيف"], ["dirty", "وسخ"], ["fold", "يطوي"], ["dry", "ينشف"], ["bleach", "كلور"], ["sock", "شراب"], ["shirt", "قميص"], ["rope", "حبل"]];
pairmem({id:"pmlaundry",title:"Memory Match: Laundry Arabic",icon:"🃏",grad:["#60a5fa", "#1e3a8a"],pairs:PM.laundry,desc:"Match English laundry words with their Arabic words in a memory card game.",how:"Tap two cards. If an English laundry word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.barber=[["barber", "حلاق"], ["haircut", "قصة شعر"], ["razor", "موس"], ["comb", "مشط"], ["mirror", "مراية"], ["scissors", "مقص"], ["beard", "دقن"], ["shampoo", "شامبو"], ["towel", "فوطة"], ["chair", "كرسي"], ["trim", "تهذيب"], ["mustache", "شنب"], ["hair", "شعر"], ["cream", "كريم"], ["brush", "فرشاة"], ["shave", "حلاقة"]];
pairmem({id:"pmbarber",title:"Memory Match: Barber Arabic",icon:"🃏",grad:["#f87171", "#450a0a"],pairs:PM.barber,desc:"Match English barber words with their Arabic words in a memory card game.",how:"Tap two cards. If an English barber word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.village=[["village", "قرية"], ["farmer", "فلاح"], ["well", "بير"], ["field", "حقل"], ["donkey", "حمار"], ["canal", "ترعة"], ["bread", "عيش"], ["oven", "فرن"], ["cow", "بقرة"], ["mud brick", "لبن"], ["rooster", "ديك"], ["harvest", "حصاد"], ["cotton", "قطن"], ["tractor", "جرار"], ["neighbor", "جار"], ["market", "سوق"]];
pairmem({id:"pmvillage",title:"Memory Match: Village Arabic",icon:"🃏",grad:["#a3e635", "#365314"],pairs:PM.village,desc:"Match English village words with their Arabic words in a memory card game.",how:"Tap two cards. If an English village word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 48 ---------- */
var QZ_mechanic=[["mechanic", "ميكانيكي"], ["engine", "موتور"], ["wheel", "عجلة"], ["tire", "كاوتش"], ["oil", "زيت"], ["wrench", "مفتاح ربط"], ["battery", "بطارية"], ["brake", "فرامل"], ["key", "مفتاح"], ["horn", "كلاكس"], ["lights", "أنوار"], ["hood", "كبوت"], ["gas", "بنزين"], ["repair", "تصليح"], ["car", "عربية"], ["jack", "عفريتة"]];
pk("arabmechanic","Mechanic Words in Arabic Quiz","🔧",["#fb923c", "#431407"],"بالعربي","Read the mechanic word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_mechanic,function(a){return a+" بالعربي؟"});
var QZ_dentist=[["dentist", "دكتور أسنان"], ["tooth", "سنة"], ["teeth", "أسنان"], ["brush", "فرشاة"], ["toothpaste", "معجون"], ["floss", "خيط"], ["cavity", "تسوس"], ["filling", "حشو"], ["mouth", "بقّ"], ["smile", "ابتسامة"], ["gum", "لثة"], ["chair", "كرسي"], ["mirror", "مراية"], ["pain", "وجع"], ["braces", "تقويم"], ["cleaning", "تنضيف"]];
pk("arabdentist","Dentist Words in Arabic Quiz","🦷",["#67e8f9", "#164e63"],"بالعربي","Read the dentist word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_dentist,function(a){return a+" بالعربي؟"});
var QZ_postoffice=[["post office", "بوسطة"], ["letter", "جواب"], ["stamp", "طابع"], ["parcel", "طرد"], ["envelope", "ظرف"], ["address", "عنوان"], ["mailbox", "صندوق بريد"], ["courier", "ساعي"], ["package", "شحنة"], ["weight", "وزن"], ["queue", "طابور"], ["counter", "شباك"], ["postcard", "كارت بوستال"], ["signature", "توقيع"], ["delivery", "توصيل"], ["code", "كود"]];
pk("arabpostoffice","Post Office Words in Arabic Quiz","📮",["#fca5a5", "#7f1d1d"],"بالعربي","Read the post office word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_postoffice,function(a){return a+" بالعربي؟"});
/* ---------- Light Up engine: place lamps so every white cell is lit, no lamp sees another, numbers count adjacent lamps ---------- */
function lightup(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"💡",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,level=1,state,blk,clue,sol,cur,cells=[];
var tbl=el("div");tbl.style.cssText="display:grid;gap:2px;max-width:380px;margin:8px auto 0";tbl.style.gridTemplateColumns="repeat("+N+",1fr)";w.appendChild(tbl);
function nbs(i){var r=(i/N)|0,c=i%N,o=[];if(r>0)o.push(i-N);if(r<N-1)o.push(i+N);if(c>0)o.push(i-1);if(c<N-1)o.push(i+1);return o}
function lit(lamps){var L=[],i,k;for(i=0;i<N*N;i++)L.push(0);
for(i=0;i<N*N;i++)if(lamps[i]){var r=(i/N)|0,c=i%N;L[i]++;
for(k=c+1;k<N&&!blk[r*N+k];k++)L[r*N+k]++;for(k=c-1;k>=0&&!blk[r*N+k];k--)L[r*N+k]++;
for(k=r+1;k<N&&!blk[k*N+c];k++)L[k*N+c]++;for(k=r-1;k>=0&&!blk[k*N+c];k--)L[k*N+c]++}
return L}
function newBoard(){var i,j;blk=[];clue=[];sol=[];cur=[];
for(i=0;i<N*N;i++){blk.push(Math.random()<0.17?1:0);clue.push(-1);sol.push(0);cur.push(0)}
var order=[];for(i=0;i<N*N;i++)if(!blk[i])order.push(i);
for(i=order.length-1;i>0;i--){j=(Math.random()*(i+1))|0;var t=order[i];order[i]=order[j];order[j]=t}
var L=lit(sol);
for(i=0;i<order.length;i++){var p=order[i];if(L[p]===0){sol[p]=1;L=lit(sol)}}
for(i=0;i<N*N;i++)if(blk[i]&&Math.random()<0.55){var n=0,nb=nbs(i);for(j=0;j<nb.length;j++)if(sol[nb[j]])n++;clue[i]=n}
state="play"}
function render(){var i,ok=true,L=lit(cur),f=0;
for(i=0;i<N*N;i++){var b=cells[i],t=b.firstChild;
if(blk[i]){b.style.background="#000";b.style.outline="2px solid #94a3b8";b.style.outlineOffset="-2px";t.style.color="#e2e8f0";t.textContent=clue[i]>=0?String(clue[i]):"";
if(clue[i]>=0){var n=0,nb=nbs(i);for(var j=0;j<nb.length;j++)if(cur[nb[j]])n++;
t.style.color=n===clue[i]?"#4ade80":(n>clue[i]?"#fca5a5":"#e2e8f0");if(n!==clue[i])ok=false}continue}
if(cur[i])f++;
var bad=cur[i]&&L[i]>1;
b.style.background=L[i]>0?"#fde68a":"#64748b";
t.textContent=cur[i]?"💡":"";t.style.color="#0f172a";
if(bad){b.style.background="#fca5a5";ok=false}
if(L[i]===0)ok=false}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Lamps: ")+f;
w.dataset.state=state;w.dataset.level=level;w.dataset.sol=sol.join("");
return ok}
function tap(i){if(state!=="play"||blk[i])return;cur[i]=cur[i]?0:1;sfx("click");
if(render()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
for(var i=0;i<N*N;i++){(function(i){var b=el("button","th-c","");b.type="button";
b.style.cssText="aspect-ratio:1;cursor:pointer;min-width:0;font-weight:800;font-size:18px;padding:0;margin:0;border:0;border-radius:5px";
var dg=el("span","th-d","");b.appendChild(dg);b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i)}
newBoard();render();
api.msg(S.hint||"Tap a white cell to place or remove a lamp. A lamp lights its whole row and column until a black cell. Light every white cell, never let two lamps see each other, and make each number match the lamps touching that black cell.");
return function(){state="over"}}})}
lightup({id:"lightup",title:"Light Up",n:6,grad:["#fde047","#78350f"],desc:"Place lamps so every white cell is lit, no two lamps see each other and every number is matched.",how:"Tap a white cell to place or remove a lamp. A lamp lights its whole row and column until a black cell. Light every white cell, never let two lamps see each other, and make each number match the lamps touching that black cell."});
lightup({id:"lightuptiny",title:"Light Up: Tiny",n:5,grad:["#4ade80","#14532d"],desc:"Light Up on a 5x5 grid, a gentle start.",how:"Tap a white cell to place or remove a lamp. Light every white cell, keep lamps from seeing each other, and match the numbers on black cells."});
lightup({id:"lightupbig",title:"Light Up: Big",n:8,grad:["#c084fc","#4c1d95"],desc:"Light Up on an 8x8 grid for a bigger challenge.",how:"Tap a white cell to place or remove a lamp. Light every white cell, keep lamps from seeing each other, and match the numbers on black cells."});
lightup({id:"lightupar",title:"Light Up in Arabic",n:6,lv:"مستوى: ",fl:"  ·  لمبات: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على خلية بيضا عشان تحط لمبة أو تشيلها. اللمبة بتنور الصف والعمود بتوعها لحد أول خلية سودا. نور كل الخلايا البيضا، ومتخليش لمبتين يشوفوا بعض، وخلي كل رقم يساوي عدد اللمبات اللي جنب الخلية السودا.",grad:["#2dd4bf","#065f46"],desc:"حط لمبات بحيث كل الخلايا البيضا تنور من غير ما لمبتين يشوفوا بعض وكل رقم يتطابق.",how:"اضغط على خلية بيضا عشان تحط لمبة أو تشيلها. اللمبة بتنور الصف والعمود بتوعها لحد أول خلية سودا. نور كل الخلايا البيضا، ومتخليش لمبتين يشوفوا بعض، وخلي كل رقم يساوي عدد اللمبات اللي جنب الخلية السودا."});
PM.mechanic=[["mechanic", "ميكانيكي"], ["engine", "موتور"], ["wheel", "عجلة"], ["tire", "كاوتش"], ["oil", "زيت"], ["wrench", "مفتاح ربط"], ["battery", "بطارية"], ["brake", "فرامل"], ["key", "مفتاح"], ["horn", "كلاكس"], ["lights", "أنوار"], ["hood", "كبوت"], ["gas", "بنزين"], ["repair", "تصليح"], ["car", "عربية"], ["jack", "عفريتة"]];
pairmem({id:"pmmechanic",title:"Memory Match: Mechanic Arabic",icon:"🃏",grad:["#fb923c", "#431407"],pairs:PM.mechanic,desc:"Match English mechanic words with their Arabic words in a memory card game.",how:"Tap two cards. If an English mechanic word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.dentist=[["dentist", "دكتور أسنان"], ["tooth", "سنة"], ["teeth", "أسنان"], ["brush", "فرشاة"], ["toothpaste", "معجون"], ["floss", "خيط"], ["cavity", "تسوس"], ["filling", "حشو"], ["mouth", "بقّ"], ["smile", "ابتسامة"], ["gum", "لثة"], ["chair", "كرسي"], ["mirror", "مراية"], ["pain", "وجع"], ["braces", "تقويم"], ["cleaning", "تنضيف"]];
pairmem({id:"pmdentist",title:"Memory Match: Dentist Arabic",icon:"🃏",grad:["#67e8f9", "#164e63"],pairs:PM.dentist,desc:"Match English dentist words with their Arabic words in a memory card game.",how:"Tap two cards. If an English dentist word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.postoffice=[["post office", "بوسطة"], ["letter", "جواب"], ["stamp", "طابع"], ["parcel", "طرد"], ["envelope", "ظرف"], ["address", "عنوان"], ["mailbox", "صندوق بريد"], ["courier", "ساعي"], ["package", "شحنة"], ["weight", "وزن"], ["queue", "طابور"], ["counter", "شباك"], ["postcard", "كارت بوستال"], ["signature", "توقيع"], ["delivery", "توصيل"], ["code", "كود"]];
pairmem({id:"pmpostoffice",title:"Memory Match: Post Office Arabic",icon:"🃏",grad:["#fca5a5", "#7f1d1d"],pairs:PM.postoffice,desc:"Match English post office words with their Arabic words in a memory card game.",how:"Tap two cards. If an English post office word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 49 ---------- */
var QZ_camel=[["camel", "جمل"], ["desert", "صحراء"], ["hump", "سنام"], ["sand", "رمل"], ["caravan", "قافلة"], ["oasis", "واحة"], ["thirst", "عطش"], ["dates", "تمر"], ["saddle", "سرج"], ["tent", "خيمة"], ["sun", "شمس"], ["milk", "لبن"], ["wool", "صوف"], ["journey", "رحلة"], ["dune", "كثيب"], ["rider", "راكب"]];
pk("arabcamel","Camel Words in Arabic Quiz","🐪",["#fcd34d", "#78350f"],"بالعربي","Read the camel word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_camel,function(a){return a+" بالعربي؟"});
var QZ_plumber=[["plumber", "سباك"], ["pipe", "ماسورة"], ["tap", "حنفية"], ["leak", "تسريب"], ["sink", "حوض"], ["toilet", "مرحاض"], ["wrench", "مفتاح"], ["bucket", "جردل"], ["drain", "بلاعة"], ["water", "مية"], ["heater", "سخان"], ["valve", "محبس"], ["bathtub", "بانيو"], ["tank", "خزان"], ["shower", "دش"], ["tools", "عدة"]];
pk("arabplumber","Plumber Words in Arabic Quiz","🚰",["#5eead4", "#134e4a"],"بالعربي","Read the plumber word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_plumber,function(a){return a+" بالعربي؟"});
var QZ_grocer=[["grocer", "بقال"], ["shop", "دكان"], ["rice", "رز"], ["sugar", "سكر"], ["oil", "زيت"], ["tea", "شاي"], ["bread", "عيش"], ["eggs", "بيض"], ["cheese", "جبنة"], ["milk", "لبن"], ["scale", "ميزان"], ["bag", "كيس"], ["change", "فكة"], ["price", "سعر"], ["shelf", "رف"], ["bill", "فاتورة"]];
pk("arabgrocer","Grocer Words in Arabic Quiz","🛒",["#86efac", "#14532d"],"بالعربي","Read the grocer word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_grocer,function(a){return a+" بالعربي؟"});
/* ---------- Slitherlink engine: draw one loop so each number matches the lines around its cell ---------- */
function slither(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"➰",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,M=2*N+1,level=1,state,inside,clue,sol,cur,edges=[],cellEls=[],eIndex;
var T=Math.max(16,Math.min(22,Math.round(180/N)));
var tbl=el("div");tbl.style.cssText="display:grid;gap:0;max-width:380px;margin:8px auto 0;justify-content:center";
var cols=[];for(var q=0;q<M;q++)cols.push(q%2?"minmax(0,1fr)":T+"px");tbl.style.gridTemplateColumns=cols.join(" ");w.appendChild(tbl);
function shuf(a){for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function ins(r,c){return r>=0&&r<N&&c>=0&&c<N&&inside[r*N+c]}
function okShape(){var r,c,a,b,d,e;
for(r=-1;r<N;r++)for(c=-1;c<N;c++){a=ins(r,c);b=ins(r,c+1);d=ins(r+1,c);e=ins(r+1,c+1);if((a&&e&&!b&&!d)||(b&&d&&!a&&!e))return false}
var seen={},q=[],i,n=0,tot=0;for(i=0;i<N*N;i++)if(!inside[i])tot++;
/* outside connectivity via border-extended grid */
var W2=N+2,out=[];for(r=0;r<W2;r++)for(c=0;c<W2;c++)out.push(r===0||c===0||r===W2-1||c===W2-1||!inside[(r-1)*N+(c-1)]);
var s2={},st2=[0],cnt=0,tot2=0;for(i=0;i<out.length;i++)if(out[i])tot2++;s2[0]=1;
while(st2.length){var x=st2.pop();cnt++;var rr=(x/W2)|0,cc=x%W2,nb=[[rr-1,cc],[rr+1,cc],[rr,cc-1],[rr,cc+1]];
for(var k=0;k<4;k++){var y=nb[k][0],z=nb[k][1];if(y<0||z<0||y>=W2||z>=W2)continue;var id=y*W2+z;if(out[id]&&!s2[id]){s2[id]=1;st2.push(id)}}}
return cnt===tot2}
function connIn(){var s=-1,tot=0,i;for(i=0;i<N*N;i++)if(inside[i]){tot++;if(s<0)s=i}
var seen={},q=[s],n=0;seen[s]=1;while(q.length){var x=q.pop();n++;var r=(x/N)|0,c=x%N,nb=[];if(r>0)nb.push(x-N);if(r<N-1)nb.push(x+N);if(c>0)nb.push(x-1);if(c<N-1)nb.push(x+1);
for(var k=0;k<nb.length;k++)if(inside[nb[k]]&&!seen[nb[k]]){seen[nb[k]]=1;q.push(nb[k])}}return n===tot}
function eid(r,c){return eIndex[r*M+c]}
function insC(r,c){return r>=0&&r<N&&c>=0&&c<N&&inside[r*N+c]?1:0}
function newBoard(){var i,r,c,tries=0;
inside=[];for(i=0;i<N*N;i++)inside.push(0);
inside[(Math.random()*N*N)|0]=1;var target=Math.round(N*N*0.5),cnt=1;
while(cnt<target&&tries<800){tries++;var p=(Math.random()*N*N)|0;if(inside[p])continue;
var rr=(p/N)|0,cc=p%N;if(!(ins(rr-1,cc)||ins(rr+1,cc)||ins(rr,cc-1)||ins(rr,cc+1)))continue;
inside[p]=1;if(okShape()){cnt++}else inside[p]=0}
sol=[];cur=[];for(i=0;i<edges.length;i++){var e=edges[i];sol.push(insC(e.ar,e.ac)!==insC(e.br,e.bc)?1:0);cur.push(0)}
clue=[];for(i=0;i<N*N;i++){r=(i/N)|0;c=i%N;var n=sol[eid(2*r,2*c+1)]+sol[eid(2*r+2,2*c+1)]+sol[eid(2*r+1,2*c)]+sol[eid(2*r+1,2*c+2)];
clue.push(Math.random()<0.65?n:-1)}
state="play"}
function cnt4(i){var r=(i/N)|0,c=i%N;return cur[eid(2*r,2*c+1)]+cur[eid(2*r+2,2*c+1)]+cur[eid(2*r+1,2*c)]+cur[eid(2*r+1,2*c+2)]}
function loopOK(){var adj={},tot=0,i,k;
for(i=0;i<edges.length;i++)if(cur[i]){tot++;var e=edges[i];(adj[e.k1]=adj[e.k1]||[]).push(e.k2);(adj[e.k2]=adj[e.k2]||[]).push(e.k1)}
if(!tot)return false;
for(k in adj)if(adj[k].length!==2)return false;
var keys=Object.keys(adj),seen={},st2=[keys[0]],n=0;seen[keys[0]]=1;
while(st2.length){var x=st2.pop();n++;for(var j=0;j<adj[x].length;j++)if(!seen[adj[x][j]]){seen[adj[x][j]]=1;st2.push(adj[x][j])}}
return n===keys.length}
function render(){var i,ok=true,f=0;
for(i=0;i<edges.length;i++){edges[i].bar.style.background=cur[i]?"#fde047":"rgba(255,255,255,.16)";if(cur[i])f++}
for(i=0;i<N*N;i++){var n=cnt4(i),cl=clue[i],t=cellEls[i];
if(cl<0){t.textContent="";continue}
t.textContent=String(cl);t.style.color=n===cl?"#4ade80":(n>cl?"#fca5a5":"#e2e8f0");if(n!==cl)ok=false}
if(ok&&!loopOK())ok=false;
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Lines: ")+f;
w.dataset.state=state;w.dataset.level=level;w.dataset.sol=sol.join("");
return ok}
function tap(k){if(state!=="play")return;cur[k]=cur[k]?0:1;sfx("click");
if(render()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
eIndex={};
for(var r=0;r<M;r++)for(var c=0;c<M;c++){
if(r%2===0&&c%2===0){var d=el("div","","");d.style.cssText="height:"+T+"px";var dot=el("div","","");dot.style.cssText="width:6px;height:6px;border-radius:50%;background:#94a3b8;margin:"+((T-6)/2)+"px auto";d.appendChild(dot);tbl.appendChild(d)}
else if(r%2===1&&c%2===1){var ce=el("div","","");ce.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;font-size:19px;aspect-ratio:1;color:#e2e8f0";tbl.appendChild(ce);cellEls.push(ce)}
else{(function(r,c){var b=el("button","th-c","");b.type="button";var hz=(r%2===0);
b.style.cssText="padding:0;margin:0;border:0;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;"+(hz?"height:"+T+"px;min-width:0":"width:"+T+"px;min-height:0");
var bar=el("span","","");bar.style.cssText=hz?"display:block;width:100%;height:6px;border-radius:3px":"display:block;height:100%;width:6px;border-radius:3px";b.appendChild(bar);
var idx=edges.length;eIndex[r*M+c]=idx;var e;
if(hz){var vr=r/2,vc=(c-1)/2;e={ar:vr-1,ac:vc,br:vr,bc:vc,k1:vr+","+vc,k2:vr+","+(vc+1)}}
else{var vr2=(r-1)/2,vc2=c/2;e={ar:vr2,ac:vc2-1,br:vr2,bc:vc2,k1:vr2+","+vc2,k2:(vr2+1)+","+vc2}}
e.bar=bar;edges.push(e);
b.onclick=function(){tap(idx)};tbl.appendChild(b)})(r,c)}}
newBoard();render();
api.msg(S.hint||"Tap the gaps between dots to draw lines. Make one single closed loop that never crosses or branches. A number says how many of the four sides of its square the loop uses. Numbers turn green when right.");
return function(){state="over"}}})}
slither({id:"slitherlink",title:"Slitherlink",n:5,grad:["#fde047","#1e3a8a"],desc:"Draw one closed loop through the dots so every number matches the lines around its square.",how:"Tap the gaps between dots to draw lines. Make one single closed loop that never crosses or branches. A number says how many of the four sides of its square the loop uses. Numbers turn green when right."});
slither({id:"slitherlinktiny",title:"Slitherlink: Tiny",n:4,grad:["#4ade80","#14532d"],desc:"Slitherlink on a 4x4 grid of squares, a gentle start.",how:"Tap the gaps between dots to draw lines. Make one closed loop with no crossings. Each number counts the sides of its square that the loop uses."});
slither({id:"slitherlinkbig",title:"Slitherlink: Big",n:6,grad:["#c084fc","#4c1d95"],desc:"Slitherlink on a 6x6 grid of squares for a bigger challenge.",how:"Tap the gaps between dots to draw lines. Make one closed loop with no crossings. Each number counts the sides of its square that the loop uses."});
slither({id:"slitherlinkar",title:"Slitherlink in Arabic",n:5,lv:"مستوى: ",fl:"  ·  خطوط: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على المسافات بين النقط عشان ترسم خطوط. ارسم حلقة واحدة مقفولة من غير تقاطع أو تفرع. الرقم بيقول كام ضلع من أضلاع مربعه الحلقة بتمر عليه. الرقم بيبقى أخضر لما يكون صح.",grad:["#2dd4bf","#065f46"],desc:"ارسم حلقة واحدة مقفولة بين النقط بحيث كل رقم يتطابق مع الخطوط حوالين مربعه.",how:"اضغط على المسافات بين النقط عشان ترسم خطوط. ارسم حلقة واحدة مقفولة من غير تقاطع أو تفرع. الرقم بيقول كام ضلع من أضلاع مربعه الحلقة بتمر عليه. الرقم بيبقى أخضر لما يكون صح."});
PM.camel=[["camel", "جمل"], ["desert", "صحراء"], ["hump", "سنام"], ["sand", "رمل"], ["caravan", "قافلة"], ["oasis", "واحة"], ["thirst", "عطش"], ["dates", "تمر"], ["saddle", "سرج"], ["tent", "خيمة"], ["sun", "شمس"], ["milk", "لبن"], ["wool", "صوف"], ["journey", "رحلة"], ["dune", "كثيب"], ["rider", "راكب"]];
pairmem({id:"pmcamel",title:"Memory Match: Camel Arabic",icon:"🃏",grad:["#fcd34d", "#78350f"],pairs:PM.camel,desc:"Match English camel words with their Arabic words in a memory card game.",how:"Tap two cards. If an English camel word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.plumber=[["plumber", "سباك"], ["pipe", "ماسورة"], ["tap", "حنفية"], ["leak", "تسريب"], ["sink", "حوض"], ["toilet", "مرحاض"], ["wrench", "مفتاح"], ["bucket", "جردل"], ["drain", "بلاعة"], ["water", "مية"], ["heater", "سخان"], ["valve", "محبس"], ["bathtub", "بانيو"], ["tank", "خزان"], ["shower", "دش"], ["tools", "عدة"]];
pairmem({id:"pmplumber",title:"Memory Match: Plumber Arabic",icon:"🃏",grad:["#5eead4", "#134e4a"],pairs:PM.plumber,desc:"Match English plumber words with their Arabic words in a memory card game.",how:"Tap two cards. If an English plumber word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.grocer=[["grocer", "بقال"], ["shop", "دكان"], ["rice", "رز"], ["sugar", "سكر"], ["oil", "زيت"], ["tea", "شاي"], ["bread", "عيش"], ["eggs", "بيض"], ["cheese", "جبنة"], ["milk", "لبن"], ["scale", "ميزان"], ["bag", "كيس"], ["change", "فكة"], ["price", "سعر"], ["shelf", "رف"], ["bill", "فاتورة"]];
pairmem({id:"pmgrocer",title:"Memory Match: Grocer Arabic",icon:"🃏",grad:["#86efac", "#14532d"],pairs:PM.grocer,desc:"Match English grocer words with their Arabic words in a memory card game.",how:"Tap two cards. If an English grocer word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 50 ---------- */
var QZ_carpenter=[["carpenter", "نجار"], ["wood", "خشب"], ["hammer", "شاكوش"], ["nail", "مسمار"], ["saw", "منشار"], ["plank", "لوح"], ["drill", "مثقاب"], ["glue", "غراء"], ["chair", "كرسي"], ["table", "ترابيزة"], ["door", "باب"], ["window", "شباك"], ["measure", "مقاس"], ["screw", "برغي"], ["sandpaper", "صنفرة"], ["workshop", "ورشة"]];
pk("arabcarpenter","Carpenter Words in Arabic Quiz","🪚",["#d6a76b", "#451a03"],"بالعربي","Read the carpenter word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_carpenter,function(a){return a+" بالعربي؟"});
var QZ_painter=[["painter", "نقاش"], ["brush", "فرشاة"], ["paint", "دهان"], ["wall", "حيطة"], ["ladder", "سلم"], ["color", "لون"], ["roller", "رولة"], ["bucket", "جردل"], ["canvas", "لوحة"], ["red", "أحمر"], ["blue", "أزرق"], ["green", "أخضر"], ["yellow", "أصفر"], ["white", "أبيض"], ["black", "أسود"], ["mix", "يخلط"]];
pk("arabpainter","Painter Words in Arabic Quiz","🎨",["#f9a8d4", "#831843"],"بالعربي","Read the painter word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_painter,function(a){return a+" بالعربي؟"});
var QZ_electrician=[["electrician", "كهربائي"], ["wire", "سلك"], ["plug", "فيشة"], ["switch", "مفتاح النور"], ["bulb", "لمبة"], ["socket", "بريزة"], ["fuse", "فيوز"], ["current", "تيار"], ["cable", "كابل"], ["meter", "عداد"], ["power", "كهرباء"], ["battery", "بطارية"], ["shock", "صعقة"], ["light", "نور"], ["tape", "شريط عازل"], ["fan", "مروحة"]];
pk("arabelectrician","Electrician Words in Arabic Quiz","🔌",["#fde047", "#422006"],"بالعربي","Read the electrician word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_electrician,function(a){return a+" بالعربي؟"});
/* ---------- Magic Square engine: fill the grid with 1..N*N so every row, column and diagonal has the same sum ---------- */
function magicsq(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🔢",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,T=N*(N*N+1)/2,level=1,state,sol,given,cur,sel=-1,cells=[],pad=[];
var tbl=el("div");tbl.style.cssText="display:grid;gap:4px;max-width:320px;margin:8px auto 0";tbl.style.gridTemplateColumns="repeat("+N+",1fr)";w.appendChild(tbl);
var pd=el("div");pd.style.cssText="display:grid;gap:4px;max-width:380px;margin:10px auto 0;grid-template-columns:repeat("+(N>4?7:6)+",1fr)";w.appendChild(pd);
function rot(m){var n=m.length,o=[],r,c;for(r=0;r<n;r++){o.push([]);for(c=0;c<n;c++)o[r].push(m[n-1-c][r])}return o}
function flip(m){return m.map(function(r){return r.slice().reverse()})}
function base(){if(N===3)return[[2,7,6],[9,5,1],[4,3,8]];
if(N===4)return[[16,3,2,13],[5,10,11,8],[9,6,7,12],[4,15,14,1]];
var m=[],r,c;for(r=0;r<N;r++){m.push([]);for(c=0;c<N;c++)m[r].push(0)}
r=0;c=(N-1)/2;for(var k=1;k<=N*N;k++){m[r][c]=k;var nr=(r-1+N)%N,nc=(c+1)%N;if(m[nr][nc]){nr=(r+1)%N;nc=c}r=nr;c=nc}return m}
function newBoard(){var m=base(),t=(Math.random()*4)|0,i;while(t--)m=rot(m);if(Math.random()<.5)m=flip(m);
sol=[];for(var r=0;r<N;r++)for(var c=0;c<N;c++)sol.push(m[r][c]);
given=[];cur=[];var keep=Math.round(N*N*(N===3?0.45:0.4));
var idx=[];for(i=0;i<N*N;i++)idx.push(i);for(i=idx.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,x=idx[i];idx[i]=idx[j];idx[j]=x}
for(i=0;i<N*N;i++){given.push(0);cur.push(0)}
for(i=0;i<keep;i++){given[idx[i]]=1;cur[idx[i]]=sol[idx[i]]}
sel=-1;for(i=0;i<N*N;i++)if(!given[i]){sel=i;break}
state="play"}
function check(){var r,c,s,i,seen={},ok=true;
for(i=0;i<N*N;i++){if(!cur[i])return false;if(seen[cur[i]])return false;seen[cur[i]]=1}
var d1=0,d2=0;
for(r=0;r<N;r++){s=0;var s2=0;for(c=0;c<N;c++){s+=cur[r*N+c];s2+=cur[c*N+r]}if(s!==T||s2!==T)return false;d1+=cur[r*N+r];d2+=cur[r*N+N-1-r]}
return d1===T&&d2===T}
function render(){var i,f=0,dup={};
for(i=0;i<N*N;i++)if(cur[i]){f++;dup[cur[i]]=(dup[cur[i]]||0)+1}
for(i=0;i<N*N;i++){var b=cells[i];b.firstChild.textContent=cur[i]?String(cur[i]):"";
b.style.background=given[i]?"#334155":(i===sel?"#facc15":"rgba(255,255,255,.12)");
b.style.color=given[i]?"#e2e8f0":(i===sel?"#1f2937":(dup[cur[i]]>1?"#fca5a5":"#fff"))}
for(i=0;i<pad.length;i++){var v=pad[i].v;pad[i].b.style.opacity=(v&&dup[v])?".4":"1"}
info.textContent=(S.lv||"Level: ")+level+(S.tg||"  ·  Each line adds up to: ")+T;
w.dataset.state=state;w.dataset.level=level;w.dataset.sol=sol.join(",");w.dataset.given=given.map(function(g,i){return g?i:""}).filter(function(x){return x!==""}).join(",");
return check()}
function win(){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}
function put(v){if(state!=="play"||sel<0||given[sel])return;cur[sel]=v;sfx("click");if(render())win()}
for(var i=0;i<N*N;i++){(function(i){var b=el("button","mg-c","");b.type="button";
b.style.cssText="aspect-ratio:1;cursor:pointer;min-width:0;font-weight:800;font-size:"+(N>4?18:22)+"px;padding:0;margin:0;border:0;border-radius:8px";
var dg=el("span","","");b.appendChild(dg);b.onclick=function(){if(state==="play"&&!given[i]){sel=i;render()}};tbl.appendChild(b);cells.push(b)})(i)}
for(var v=0;v<=N*N;v++){(function(v){var b=el("button","mg-p","");b.type="button";b.textContent=v?String(v):"⌫";
b.style.cssText="min-height:42px;border-radius:8px;border:0;background:rgba(255,255,255,.14);color:#fff;font-weight:800;font-size:16px;cursor:pointer;padding:0";
b.onclick=function(){put(v)};pd.appendChild(b);pad.push({b:b,v:v})})(v)}
newBoard();render();
api.msg(S.hint||"Tap an empty cell, then tap a number below. Use each number from 1 to "+(N*N)+" once. Every row, every column and both diagonals must add up to the same total shown above.");
return function(){state="over"}}})}
magicsq({id:"magicsquare",title:"Magic Square",n:3,grad:["#a78bfa","#312e81"],desc:"Fill the 3x3 grid with 1 to 9 so every row, column and diagonal adds up to 15.",how:"Tap an empty cell, then tap a number below. Use each number from 1 to 9 once. Every row, every column and both diagonals must add up to the same total shown above."});
magicsq({id:"magicfour",title:"Magic Square: 4x4",n:4,grad:["#f472b6","#831843"],desc:"Fill the 4x4 grid with 1 to 16 so every row, column and diagonal adds up to 34.",how:"Tap an empty cell, then tap a number below. Use each number from 1 to 16 once. Every row, column and both diagonals must add up to the same total."});
magicsq({id:"magicbig",title:"Magic Square: 5x5",n:5,grad:["#c084fc","#4c1d95"],desc:"Fill the 5x5 grid with 1 to 25 so every row, column and diagonal adds up to 65.",how:"Tap an empty cell, then tap a number below. Use each number from 1 to 25 once. Every row, column and both diagonals must add up to the same total."});
magicsq({id:"magicar",title:"Magic Square in Arabic",n:3,lv:"مستوى: ",tg:"  ·  مجموع كل خط: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على خلية فاضية وبعدين اضغط على رقم من تحت. استخدم كل رقم من 1 لـ 9 مرة واحدة. كل صف وكل عمود والقُطرين لازم يطلع مجموعهم نفس الرقم اللي فوق.",grad:["#2dd4bf","#065f46"],desc:"املا الشبكة بالأرقام من 1 لـ 9 بحيث كل صف وعمود وقُطر يطلع مجموعه 15.",how:"اضغط على خلية فاضية وبعدين اضغط على رقم من تحت. استخدم كل رقم من 1 لـ 9 مرة واحدة. كل صف وكل عمود والقُطرين لازم يطلع مجموعهم نفس الرقم اللي فوق."});
PM.carpenter=[["carpenter", "نجار"], ["wood", "خشب"], ["hammer", "شاكوش"], ["nail", "مسمار"], ["saw", "منشار"], ["plank", "لوح"], ["drill", "مثقاب"], ["glue", "غراء"], ["chair", "كرسي"], ["table", "ترابيزة"], ["door", "باب"], ["window", "شباك"], ["measure", "مقاس"], ["screw", "برغي"], ["sandpaper", "صنفرة"], ["workshop", "ورشة"]];
pairmem({id:"pmcarpenter",title:"Memory Match: Carpenter Arabic",icon:"🃏",grad:["#d6a76b", "#451a03"],pairs:PM.carpenter,desc:"Match English carpenter words with their Arabic words in a memory card game.",how:"Tap two cards. If an English carpenter word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.painter=[["painter", "نقاش"], ["brush", "فرشاة"], ["paint", "دهان"], ["wall", "حيطة"], ["ladder", "سلم"], ["color", "لون"], ["roller", "رولة"], ["bucket", "جردل"], ["canvas", "لوحة"], ["red", "أحمر"], ["blue", "أزرق"], ["green", "أخضر"], ["yellow", "أصفر"], ["white", "أبيض"], ["black", "أسود"], ["mix", "يخلط"]];
pairmem({id:"pmpainter",title:"Memory Match: Painter Arabic",icon:"🃏",grad:["#f9a8d4", "#831843"],pairs:PM.painter,desc:"Match English painter words with their Arabic words in a memory card game.",how:"Tap two cards. If an English painter word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.electrician=[["electrician", "كهربائي"], ["wire", "سلك"], ["plug", "فيشة"], ["switch", "مفتاح النور"], ["bulb", "لمبة"], ["socket", "بريزة"], ["fuse", "فيوز"], ["current", "تيار"], ["cable", "كابل"], ["meter", "عداد"], ["power", "كهرباء"], ["battery", "بطارية"], ["shock", "صعقة"], ["light", "نور"], ["tape", "شريط عازل"], ["fan", "مروحة"]];
pairmem({id:"pmelectrician",title:"Memory Match: Electrician Arabic",icon:"🃏",grad:["#fde047", "#422006"],pairs:PM.electrician,desc:"Match English electrician words with their Arabic words in a memory card game.",how:"Tap two cards. If an English electrician word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 51 ---------- */
var QZ_fisherman=[["fisherman", "صياد"], ["fish", "سمكة"], ["net", "شبكة"], ["hook", "سنارة"], ["boat", "مركب"], ["bait", "طُعم"], ["sea", "بحر"], ["catch", "صيدة"], ["rod", "قصبة"], ["sail", "شراع"], ["bucket", "جردل"], ["anchor", "مرساة"], ["port", "ميناء"], ["waves", "أمواج"], ["shrimp", "جمبري"], ["tuna", "تونة"]];
pk("arabfisherman","Fisherman Words in Arabic Quiz","🎣",["#38bdf8", "#0c4a6e"],"بالعربي","Read the fisherman word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_fisherman,function(a){return a+" بالعربي؟"});
var QZ_blacksmith=[["blacksmith", "حداد"], ["iron", "حديد"], ["fire", "نار"], ["hammer", "مطرقة"], ["anvil", "سندان"], ["steel", "صلب"], ["sword", "سيف"], ["horseshoe", "حدوة"], ["forge", "كور"], ["spark", "شرارة"], ["metal", "معدن"], ["gate", "بوابة"], ["heat", "حرارة"], ["tongs", "ملقط"], ["bend", "يلوي"], ["strong", "قوي"]];
pk("arabblacksmith","Blacksmith Words in Arabic Quiz","⚒️",["#f97316", "#431407"],"بالعربي","Read the blacksmith word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_blacksmith,function(a){return a+" بالعربي؟"});
var QZ_teacher=[["teacher", "مدرس"], ["school", "مدرسة"], ["class", "فصل"], ["board", "سبورة"], ["chalk", "طباشير"], ["book", "كتاب"], ["lesson", "درس"], ["exam", "امتحان"], ["pen", "قلم"], ["notebook", "كراسة"], ["homework", "واجب"], ["desk", "مكتب"], ["question", "سؤال"], ["answer", "إجابة"], ["student", "طالب"], ["grade", "درجة"]];
pk("arabteacher","Teacher Words in Arabic Quiz","👩‍🏫",["#a3e635", "#365314"],"بالعربي","Read the teacher word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_teacher,function(a){return a+" بالعربي؟"});
/* ---------- Number Pyramid engine: every block is the sum of the two blocks under it ---------- */
function pyramid(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🔺",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,level=1,state,sol,given,cur,sel=-1,cells=[],rows=[];
var sz=Math.min(60,Math.floor(320/N));
var box=el("div");box.style.cssText="display:flex;flex-direction:column;align-items:center;gap:4px;margin:8px auto 0";w.appendChild(box);
var pd=el("div");pd.style.cssText="display:grid;gap:5px;max-width:340px;margin:12px auto 0;grid-template-columns:repeat(5,1fr)";w.appendChild(pd);
function id(r,i){return r*N+i}
function newBoard(){var r,i;sol=[];cur=[];given=[];
for(r=0;r<N;r++)for(i=0;i<N;i++){sol.push(0);cur.push(0);given.push(0)}
for(i=0;i<N;i++)sol[id(N-1,i)]=1+((Math.random()*9)|0);
for(r=N-2;r>=0;r--)for(i=0;i<=r;i++)sol[id(r,i)]=sol[id(r+1,i)]+sol[id(r+1,i+1)];
var all=[];for(r=0;r<N;r++)for(i=0;i<=r;i++)all.push(id(r,i));
for(i=all.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,x=all[i];all[i]=all[j];all[j]=x}
var keep=N+1,cnt=0;given[id(0,0)]=1;cnt=1;
for(i=0;i<all.length&&cnt<keep;i++){if(!given[all[i]]){given[all[i]]=1;cnt++}}
for(i=0;i<N*N;i++)if(given[i])cur[i]=sol[i];
sel=-1;for(r=N-1;r>=0&&sel<0;r--)for(i=0;i<=r;i++)if(!given[id(r,i)]){sel=id(r,i);break}
state="play"}
function check(){var r,i;for(r=0;r<N;r++)for(i=0;i<=r;i++)if(!cur[id(r,i)])return false;
for(r=0;r<N-1;r++)for(i=0;i<=r;i++)if(cur[id(r,i)]!==cur[id(r+1,i)]+cur[id(r+1,i+1)])return false;return true}
function render(){var r,i,f=0;
for(r=0;r<N;r++)for(i=0;i<=r;i++){var k=id(r,i),b=cells[k],v=cur[k];if(v)f++;
var bad=false;if(r<N-1&&v&&cur[id(r+1,i)]&&cur[id(r+1,i+1)]&&v!==cur[id(r+1,i)]+cur[id(r+1,i+1)])bad=true;
b.firstChild.textContent=v?String(v):"";
b.style.background=given[k]?"#334155":(k===sel?"#facc15":"rgba(255,255,255,.12)");
b.style.color=given[k]?"#e2e8f0":(k===sel?"#1f2937":(bad?"#fca5a5":"#fff"))}
info.textContent=(S.lv||"Level: ")+level;
w.dataset.state=state;w.dataset.level=level;w.dataset.sol=sol.join(",");w.dataset.given=given.map(function(g,i){return g?i:""}).filter(function(x){return x!==""}).join(",");
return check()}
function win(){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}
function key(d){if(state!=="play"||sel<0||given[sel])return;var v=cur[sel];
if(d==="x")v=(v/10)|0;else{v=v*10+d;if(v>999)v=d}
cur[sel]=v;sfx("click");if(render())win()}
for(var r=0;r<N;r++){var row=el("div");row.style.cssText="display:flex;gap:4px;justify-content:center";box.appendChild(row);
for(var i=0;i<=r;i++){(function(k){var b=el("button","pr-c","");b.type="button";
b.style.cssText="width:"+sz+"px;height:"+Math.round(sz*.82)+"px;cursor:pointer;font-weight:800;font-size:"+(sz>46?19:16)+"px;padding:0;margin:0;border:0;border-radius:8px";
var dg=el("span","","");b.appendChild(dg);b.onclick=function(){if(state==="play"&&!given[k]){sel=k;render()}};row.appendChild(b);cells[k]=b})(id(r,i))}}
var keys=[1,2,3,4,5,6,7,8,9,0,"x"];
for(var q=0;q<keys.length;q++){(function(d){var b=el("button","pr-p","");b.type="button";b.textContent=d==="x"?"⌫":String(d);
b.style.cssText="min-height:44px;border-radius:8px;border:0;background:rgba(255,255,255,.14);color:#fff;font-weight:800;font-size:17px;cursor:pointer;padding:0";
b.onclick=function(){key(d)};pd.appendChild(b)})(keys[q])}
newBoard();render();
api.msg(S.hint||"Tap an empty block, then type its number. Every block must equal the sum of the two blocks right under it. Start where a block has two known blocks next to it or below it.");
return function(){state="over"}}})}
pyramid({id:"numberpyramid",title:"Number Pyramid",n:5,grad:["#fb923c","#7c2d12"],desc:"Fill the pyramid so every block is the sum of the two blocks under it.",how:"Tap an empty block, then type its number. Every block must equal the sum of the two blocks right under it. Start where a block has two known blocks next to it or below it."});
pyramid({id:"pyramidtiny",title:"Number Pyramid: Tiny",n:4,grad:["#4ade80","#14532d"],desc:"Number Pyramid with four rows, a gentle start.",how:"Tap an empty block, then type its number. Each block is the sum of the two blocks under it."});
pyramid({id:"pyramidbig",title:"Number Pyramid: Big",n:6,grad:["#c084fc","#4c1d95"],desc:"Number Pyramid with six rows for a bigger challenge.",how:"Tap an empty block, then type its number. Each block is the sum of the two blocks under it."});
pyramid({id:"pyramidar",title:"Number Pyramid in Arabic",n:5,lv:"مستوى: ",win:"خلصتها! ",nx:"الهرم الجديد بيحمل",hint:"اضغط على مربع فاضي وبعدين اكتب رقمه. كل مربع لازم يساوي مجموع المربعين اللي تحته. ابدأ من مربع معروف اللي حواليه.",grad:["#2dd4bf","#065f46"],desc:"املا الهرم بحيث كل مربع يساوي مجموع المربعين اللي تحته.",how:"اضغط على مربع فاضي وبعدين اكتب رقمه. كل مربع لازم يساوي مجموع المربعين اللي تحته. ابدأ من مربع معروف اللي حواليه."});
PM.fisherman=[["fisherman", "صياد"], ["fish", "سمكة"], ["net", "شبكة"], ["hook", "سنارة"], ["boat", "مركب"], ["bait", "طُعم"], ["sea", "بحر"], ["catch", "صيدة"], ["rod", "قصبة"], ["sail", "شراع"], ["bucket", "جردل"], ["anchor", "مرساة"], ["port", "ميناء"], ["waves", "أمواج"], ["shrimp", "جمبري"], ["tuna", "تونة"]];
pairmem({id:"pmfisherman",title:"Memory Match: Fisherman Arabic",icon:"🃏",grad:["#38bdf8", "#0c4a6e"],pairs:PM.fisherman,desc:"Match English fisherman words with their Arabic words in a memory card game.",how:"Tap two cards. If an English fisherman word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.blacksmith=[["blacksmith", "حداد"], ["iron", "حديد"], ["fire", "نار"], ["hammer", "مطرقة"], ["anvil", "سندان"], ["steel", "صلب"], ["sword", "سيف"], ["horseshoe", "حدوة"], ["forge", "كور"], ["spark", "شرارة"], ["metal", "معدن"], ["gate", "بوابة"], ["heat", "حرارة"], ["tongs", "ملقط"], ["bend", "يلوي"], ["strong", "قوي"]];
pairmem({id:"pmblacksmith",title:"Memory Match: Blacksmith Arabic",icon:"🃏",grad:["#f97316", "#431407"],pairs:PM.blacksmith,desc:"Match English blacksmith words with their Arabic words in a memory card game.",how:"Tap two cards. If an English blacksmith word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.teacher=[["teacher", "مدرس"], ["school", "مدرسة"], ["class", "فصل"], ["board", "سبورة"], ["chalk", "طباشير"], ["book", "كتاب"], ["lesson", "درس"], ["exam", "امتحان"], ["pen", "قلم"], ["notebook", "كراسة"], ["homework", "واجب"], ["desk", "مكتب"], ["question", "سؤال"], ["answer", "إجابة"], ["student", "طالب"], ["grade", "درجة"]];
pairmem({id:"pmteacher",title:"Memory Match: Teacher Arabic",icon:"🃏",grad:["#a3e635", "#365314"],pairs:PM.teacher,desc:"Match English teacher words with their Arabic words in a memory card game.",how:"Tap two cards. If an English teacher word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 52 ---------- */
var QZ_baker=[["baker", "خباز"], ["bread", "عيش"], ["flour", "دقيق"], ["oven", "فرن"], ["dough", "عجينة"], ["yeast", "خميرة"], ["cake", "كيك"], ["sugar", "سكر"], ["butter", "زبدة"], ["eggs", "بيض"], ["basket", "سلة"], ["tray", "صينية"], ["pastry", "فطير"], ["cookie", "بسكوت"], ["sesame", "سمسم"], ["warm", "سخن"]];
pk("arabbaker","Baker Words in Arabic Quiz","🥖",["#fbbf24", "#7c2d12"],"بالعربي","Read the baker word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_baker,function(a){return a+" بالعربي؟"});
var QZ_farmer=[["farmer", "فلاح"], ["field", "حقل"], ["seed", "بذرة"], ["plant", "يزرع"], ["tractor", "جرار"], ["harvest", "حصاد"], ["water", "مية"], ["soil", "تربة"], ["wheat", "قمح"], ["corn", "درة"], ["crop", "محصول"], ["cow", "بقرة"], ["sheep", "خروف"], ["barn", "حظيرة"], ["rain", "مطر"], ["irrigation", "ري"]];
pk("arabfarmer","Farmer Words in Arabic Quiz","🌾",["#86efac", "#166534"],"بالعربي","Read the farmer word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_farmer,function(a){return a+" بالعربي؟"});
var QZ_driver=[["driver", "سواق"], ["car", "عربية"], ["road", "طريق"], ["license", "رخصة"], ["steering wheel", "دركسيون"], ["seat belt", "حزام أمان"], ["traffic", "زحمة"], ["signal", "إشارة"], ["fuel", "بنزين"], ["parking", "ركنة"], ["turn", "لفة"], ["speed", "سرعة"], ["mirror", "مراية"], ["stop", "وقوف"], ["bus", "أتوبيس"], ["taxi", "تاكسي"]];
pk("arabdriver","Driver Words in Arabic Quiz","🚕",["#94a3b8", "#0f172a"],"بالعربي","Read the driver word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_driver,function(a){return a+" بالعربي؟"});
/* ---------- Hashi engine: connect islands with bridges so each island has the right number of bridges ---------- */
function hashi(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🌉",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,level=1,state,isl,num,links,sol,cur,owner,cells=[],islEls=[];
var tbl=el("div");tbl.style.cssText="display:grid;gap:0;max-width:380px;margin:8px auto 0";tbl.style.gridTemplateColumns="repeat("+N+",1fr)";w.appendChild(tbl);
var DR=[[-1,0],[1,0],[0,-1],[0,1]];
function inb(r,c){return r>=0&&r<N&&c>=0&&c<N}
function newBoard(){var i,k,g=0;
for(g=0;g<60;g++){if(gen())break}
cur=[];for(i=0;i<links.length;i++)cur.push(0);state="play"}
var islAt;
function gen(){var r,c,i,k,a,b;islAt={};isl=[];links=[];sol=[];owner={};
var start=[(Math.random()*N)|0,(Math.random()*N)|0];isl.push(start);islAt[start[0]*N+start[1]]=0;
var target=Math.max(4,Math.round(N*N*0.22)),tries=0;
function pathFree(p,d,len){for(var s=1;s<=len;s++){var rr=p[0]+d[0]*s,cc=p[1]+d[1]*s;if(!inb(rr,cc))return false;
if(s<len){if(islAt[rr*N+cc]!==undefined||owner[rr*N+cc]!==undefined)return false}}return true}
function nextIsl(p,d){for(var s=1;;s++){var rr=p[0]+d[0]*s,cc=p[1]+d[1]*s;if(!inb(rr,cc))return null;
if(islAt[rr*N+cc]!==undefined)return{id:islAt[rr*N+cc],len:s};if(owner[rr*N+cc]!==undefined)return null}}
function addLink(a,b,wt){var A=isl[a],B=isl[b],d=[Math.sign(B[0]-A[0]),Math.sign(B[1]-A[1])],len=Math.abs(B[0]-A[0])+Math.abs(B[1]-A[1]),cl=[];
var li=links.length;for(var s=1;s<len;s++){var key=(A[0]+d[0]*s)*N+(A[1]+d[1]*s);owner[key]=li;cl.push(key)}
links.push({a:a,b:b,cells:cl,h:d[0]===0});sol.push(wt)}
while(isl.length<target&&tries<400){tries++;
var si=(Math.random()*isl.length)|0,p=isl[si],d=DR[(Math.random()*4)|0],len=2+((Math.random()*3)|0);
var er=p[0]+d[0]*len,ec=p[1]+d[1]*len;if(!inb(er,ec))continue;if(islAt[er*N+ec]!==undefined||owner[er*N+ec]!==undefined)continue;
if(!pathFree(p,d,len))continue;
var adj=false;for(k=0;k<4;k++){var ar=er+DR[k][0],ac=ec+DR[k][1];if(inb(ar,ac)&&islAt[ar*N+ac]!==undefined&&!(ar===p[0]&&ac===p[1]))adj=true}
if(adj)continue;
var nid=isl.length;isl.push([er,ec]);islAt[er*N+ec]=nid;addLink(si,nid,Math.random()<.6?1:2)}
if(isl.length<Math.max(4,target-2))return false;
/* extra real links */
for(i=0;i<isl.length;i++)for(k=0;k<4;k++){var nx=nextIsl(isl[i],DR[k]);if(!nx||nx.len<2)continue;
var exists=false;for(var q=0;q<links.length;q++)if((links[q].a===i&&links[q].b===nx.id)||(links[q].a===nx.id&&links[q].b===i))exists=true;
if(exists)continue;if(Math.random()<.35)addLink(i,nx.id,Math.random()<.6?1:2)}
/* candidate links that do not cross */
for(i=0;i<isl.length;i++)for(k=0;k<4;k++){if(k%2)continue;}
for(i=0;i<isl.length;i++)for(k=0;k<4;k++){var n2=nextIsl(isl[i],DR[k]);if(!n2||n2.len<2)continue;
var ex2=false;for(q=0;q<links.length;q++)if((links[q].a===i&&links[q].b===n2.id)||(links[q].a===n2.id&&links[q].b===i))ex2=true;
if(ex2)continue;addLink(i,n2.id,0)}
/* nextIsl stops at owned cells, so only non-crossing candidates were added */
num=[];for(i=0;i<isl.length;i++)num.push(0);
for(i=0;i<links.length;i++){num[links[i].a]+=sol[i];num[links[i].b]+=sol[i]}
for(i=0;i<isl.length;i++)if(num[i]===0)return false;
return true}
function connected(){var adj={},i,n=isl.length;for(i=0;i<n;i++)adj[i]=[];
for(i=0;i<links.length;i++)if(cur[i]){adj[links[i].a].push(links[i].b);adj[links[i].b].push(links[i].a)}
var seen={0:1},q=[0],c=0;while(q.length){var x=q.pop();c++;for(var j=0;j<adj[x].length;j++)if(!seen[adj[x][j]]){seen[adj[x][j]]=1;q.push(adj[x][j])}}return c===n}
function render(){var i,k,ok=true,tot=[],f=0;for(i=0;i<isl.length;i++)tot.push(0);
for(i=0;i<links.length;i++){tot[links[i].a]+=cur[i];tot[links[i].b]+=cur[i];f+=cur[i]}
for(i=0;i<links.length;i++){var L=links[i],v=cur[i];
for(k=0;k<L.cells.length;k++){var b=cells[L.cells[k]];var bar="#fde047",g;
if(L.h){g=v===0?"none":(v===1?"linear-gradient(to bottom,transparent calc(50% - 2px),"+bar+" calc(50% - 2px),"+bar+" calc(50% + 2px),transparent calc(50% + 2px))":"linear-gradient(to bottom,transparent calc(50% - 6px),"+bar+" calc(50% - 6px),"+bar+" calc(50% - 3px),transparent calc(50% - 3px),transparent calc(50% + 3px),"+bar+" calc(50% + 3px),"+bar+" calc(50% + 6px),transparent calc(50% + 6px))")}
else{g=v===0?"none":(v===1?"linear-gradient(to right,transparent calc(50% - 2px),"+bar+" calc(50% - 2px),"+bar+" calc(50% + 2px),transparent calc(50% + 2px))":"linear-gradient(to right,transparent calc(50% - 6px),"+bar+" calc(50% - 6px),"+bar+" calc(50% - 3px),transparent calc(50% - 3px),transparent calc(50% + 3px),"+bar+" calc(50% + 3px),"+bar+" calc(50% + 6px),transparent calc(50% + 6px))")}
b.style.backgroundImage=g}}
for(i=0;i<isl.length;i++){var e=islEls[i],good=tot[i]===num[i];
e.textContent=String(num[i]);e.style.background=good?"#166534":(tot[i]>num[i]?"#991b1b":"#334155");if(!good)ok=false}
if(ok&&!connected())ok=false;
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Bridges: ")+f;
w.dataset.state=state;w.dataset.level=level;w.dataset.sol=sol.join(",");
return ok}
function tap(l){if(state!=="play")return;cur[l]=(cur[l]+1)%3;sfx("click");
if(render()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();layout();render()},1800)}}
function layout(){var i;for(i=0;i<N*N;i++){var b=cells[i];b.dataset.l="";b.style.backgroundImage="none";b.textContent="";b.style.cursor="default";b.className="hs-e";b.onclick=null;b.style.background="rgba(255,255,255,.04)"}
islEls=[];
for(i=0;i<isl.length;i++){var b2=cells[isl[i][0]*N+isl[i][1]];b2.className="hs-i";b2.style.background="transparent";var ci=el("div","","");
ci.style.cssText="width:82%;aspect-ratio:1;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;color:#fff;border:2px solid #cbd5e1;margin:auto";b2.appendChild(ci);islEls.push(ci)}
for(i=0;i<links.length;i++)(function(l){for(var k=0;k<links[l].cells.length;k++){var b3=cells[links[l].cells[k]];b3.className="hs-c";b3.dataset.l=String(l);b3.style.cursor="pointer";b3.style.background="rgba(255,255,255,.17)";b3.onclick=function(){tap(l)}}})(i)}
for(var i=0;i<N*N;i++){var b=el("button","hs-e","");b.type="button";b.style.cssText="aspect-ratio:1;min-width:0;padding:0;margin:0;border:0;display:flex;background-repeat:no-repeat";tbl.appendChild(b);cells.push(b)}
newBoard();layout();render();
api.msg(S.hint||"Tap the gap between two islands to draw a bridge. Tap again for a double bridge, and once more to remove it. Each island must have exactly as many bridges as its number. Bridges never cross, and all islands end up connected.");
return function(){state="over"}}})}
hashi({id:"hashi",title:"Hashi Bridges",n:7,grad:["#38bdf8","#0c4a6e"],desc:"Connect the islands with bridges so each island has exactly the number of bridges it shows.",how:"Tap the gap between two islands to draw a bridge. Tap again for a double bridge, and once more to remove it. Each island must have exactly as many bridges as its number. Bridges never cross, and all islands end up connected."});
hashi({id:"hashitiny",title:"Hashi Bridges: Tiny",n:5,grad:["#4ade80","#14532d"],desc:"Hashi Bridges on a 5x5 board, a gentle start.",how:"Tap the gap between two islands to draw a bridge. Tap again for a double bridge. Match every island number and connect all the islands."});
hashi({id:"hashibig",title:"Hashi Bridges: Big",n:9,grad:["#c084fc","#4c1d95"],desc:"Hashi Bridges on a 9x9 board for a bigger challenge.",how:"Tap the gap between two islands to draw a bridge. Tap again for a double bridge. Match every island number and connect all the islands."});
hashi({id:"hashiar",title:"Hashi Bridges in Arabic",n:7,lv:"مستوى: ",fl:"  ·  كباري: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على المسافة بين جزيرتين عشان ترسم كوبري. اضغط تاني لكوبري مزدوج، وتاني لإزالته. كل جزيرة لازم يكون عندها عدد كباري بالظبط زي رقمها. الكباري مينفعش تتقاطع وكل الجزر لازم تتوصل ببعض.",grad:["#2dd4bf","#065f46"],desc:"وصّل الجزر بكباري بحيث كل جزيرة يكون عندها عدد الكباري المكتوب عليها.",how:"اضغط على المسافة بين جزيرتين عشان ترسم كوبري. اضغط تاني لكوبري مزدوج، وتاني لإزالته. كل جزيرة لازم يكون عندها عدد كباري بالظبط زي رقمها. الكباري مينفعش تتقاطع وكل الجزر لازم تتوصل ببعض."});
PM.baker=[["baker", "خباز"], ["bread", "عيش"], ["flour", "دقيق"], ["oven", "فرن"], ["dough", "عجينة"], ["yeast", "خميرة"], ["cake", "كيك"], ["sugar", "سكر"], ["butter", "زبدة"], ["eggs", "بيض"], ["basket", "سلة"], ["tray", "صينية"], ["pastry", "فطير"], ["cookie", "بسكوت"], ["sesame", "سمسم"], ["warm", "سخن"]];
pairmem({id:"pmbaker",title:"Memory Match: Baker Arabic",icon:"🃏",grad:["#fbbf24", "#7c2d12"],pairs:PM.baker,desc:"Match English baker words with their Arabic words in a memory card game.",how:"Tap two cards. If an English baker word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.farmer=[["farmer", "فلاح"], ["field", "حقل"], ["seed", "بذرة"], ["plant", "يزرع"], ["tractor", "جرار"], ["harvest", "حصاد"], ["water", "مية"], ["soil", "تربة"], ["wheat", "قمح"], ["corn", "درة"], ["crop", "محصول"], ["cow", "بقرة"], ["sheep", "خروف"], ["barn", "حظيرة"], ["rain", "مطر"], ["irrigation", "ري"]];
pairmem({id:"pmfarmer",title:"Memory Match: Farmer Arabic",icon:"🃏",grad:["#86efac", "#166534"],pairs:PM.farmer,desc:"Match English farmer words with their Arabic words in a memory card game.",how:"Tap two cards. If an English farmer word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.driver=[["driver", "سواق"], ["car", "عربية"], ["road", "طريق"], ["license", "رخصة"], ["steering wheel", "دركسيون"], ["seat belt", "حزام أمان"], ["traffic", "زحمة"], ["signal", "إشارة"], ["fuel", "بنزين"], ["parking", "ركنة"], ["turn", "لفة"], ["speed", "سرعة"], ["mirror", "مراية"], ["stop", "وقوف"], ["bus", "أتوبيس"], ["taxi", "تاكسي"]];
pairmem({id:"pmdriver",title:"Memory Match: Driver Arabic",icon:"🃏",grad:["#94a3b8", "#0f172a"],pairs:PM.driver,desc:"Match English driver words with their Arabic words in a memory card game.",how:"Tap two cards. If an English driver word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 53 ---------- */
var QZ_sailor=[["sailor", "بحار"], ["ship", "سفينة"], ["sea", "بحر"], ["wave", "موجة"], ["anchor", "مرساة"], ["sail", "شراع"], ["port", "ميناء"], ["rope", "حبل"], ["captain", "قبطان"], ["harbor", "مرفأ"], ["fish", "سمك"], ["compass", "بوصلة"], ["boat", "مركب"], ["net", "شبكة"], ["island", "جزيرة"], ["storm", "عاصفة"]];
pk("arabsailor","Sailor Words in Arabic Quiz","⚓",["#38bdf8", "#0c4a6e"],"بالعربي","Read the sailor word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_sailor,function(a){return a+" بالعربي؟"});
var QZ_jeweler=[["jeweler", "صايغ"], ["gold", "دهب"], ["silver", "فضة"], ["ring", "خاتم"], ["necklace", "عقد"], ["diamond", "ألماس"], ["bracelet", "أسورة"], ["earring", "حلق"], ["pearl", "لؤلؤ"], ["gem", "جوهرة"], ["chain", "سلسلة"], ["shop", "محل"], ["scale", "ميزان"], ["shine", "لمعان"], ["ruby", "ياقوت"], ["price", "سعر"]];
pk("arabjeweler","Jeweler Words in Arabic Quiz","💍",["#fcd34d", "#78350f"],"بالعربي","Read the jeweler word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_jeweler,function(a){return a+" بالعربي؟"});
var QZ_potter=[["potter", "فخراني"], ["clay", "طين"], ["pot", "قلة"], ["wheel", "عجلة"], ["kiln", "فرن"], ["jar", "زير"], ["plate", "طبق"], ["cup", "كوباية"], ["vase", "مزهرية"], ["paint", "دهان"], ["hands", "إيدين"], ["water", "مية"], ["shape", "شكل"], ["bowl", "سلطانية"], ["fire", "نار"], ["dry", "ناشف"]];
pk("arabpotter","Potter Words in Arabic Quiz","🏺",["#fb923c", "#7c2d12"],"بالعربي","Read the potter word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_potter,function(a){return a+" بالعربي؟"});
/* ---------- Nurikabe engine: shade the sea so each island has its number of cells ---------- */
function nuri(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🏝️",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,level=1,state,isl,land,wall,sw,cells=[];
var tbl=el("div");tbl.style.cssText="display:grid;gap:2px;max-width:360px;margin:8px auto 0";tbl.style.gridTemplateColumns="repeat("+N+",1fr)";w.appendChild(tbl);
var DR=[[-1,0],[1,0],[0,-1],[0,1]];
function inb(r,c){return r>=0&&r<N&&c>=0&&c<N}
function wallConn(W){var tot=0,i,s=-1;for(i=0;i<N*N;i++)if(W[i]){tot++;if(s<0)s=i}
if(tot===0)return true;var seen={},q=[s],c=0;seen[s]=1;
while(q.length){var x=q.pop();c++;var r=(x/N)|0,cc=x%N;for(var k=0;k<4;k++){var rr=r+DR[k][0],c2=cc+DR[k][1];if(!inb(rr,c2))continue;var y=rr*N+c2;if(W[y]&&!seen[y]){seen[y]=1;q.push(y)}}}
return c===tot}
function block(W){for(var r=0;r<N-1;r++)for(var c=0;c<N-1;c++){var a=r*N+c;if(W[a]&&W[a+1]&&W[a+N]&&W[a+N+1])return a}return -1}
function gen(){var W=[],own=[],i,sizes=[],guard=0;for(i=0;i<N*N;i++){W.push(true);own.push(-1)}
while(guard++<4000){var b=block(W);if(b<0)break;
var cs=[b,b+1,b+N,b+N+1],c=cs[(Math.random()*4)|0],r,cc,nb=[],k;
if(Math.random()<.85){var ex=[];for(var z=0;z<4;z++){var zr=(cs[z]/N)|0,zc=cs[z]%N;for(k=0;k<4;k++){var ar=zr+DR[k][0],ac=zc+DR[k][1];if(inb(ar,ac)&&own[ar*N+ac]>=0&&sizes[own[ar*N+ac]]<6){ex.push(cs[z]);break}}}
if(ex.length)c=ex[(Math.random()*ex.length)|0]}
r=(c/N)|0;cc=c%N;
for(k=0;k<4;k++){var rr=r+DR[k][0],c2=cc+DR[k][1];if(inb(rr,c2)&&own[rr*N+c2]>=0&&nb.indexOf(own[rr*N+c2])<0)nb.push(own[rr*N+c2])}
var id;if(nb.length>1)continue;
if(nb.length===1){id=nb[0];if(sizes[id]>=6)continue}else{id=sizes.length}
W[c]=false;if(!wallConn(W)){W[c]=true;continue}
own[c]=id;if(nb.length===0)sizes.push(1);else sizes[id]++}
if(block(W)>=0)return null;
if(sizes.length<3)return null;var ones=0;for(i=0;i<sizes.length;i++)if(sizes[i]===1)ones++;if(ones>sizes.length*.4)return null;
var seeds=[];for(i=0;i<sizes.length;i++){var cl=[];for(var j=0;j<N*N;j++)if(own[j]===i)cl.push(j);seeds.push({cell:cl[(Math.random()*cl.length)|0],n:sizes[i]})}
seeds.W=W.slice();return seeds}
function newBoard(){var g,s=null;for(g=0;g<200&&!s;g++)s=gen();
if(!s){s=[{cell:0,n:1}]}
isl=s;sw=s.W||[];land={};for(var i=0;i<isl.length;i++)land[isl[i].cell]=isl[i].n;
wall=[];for(i=0;i<N*N;i++)wall.push(false);state="play"}
function check(){var i,k,ok=true,seen={};
for(i=0;i<N*N;i++)if(land[i]!==undefined&&wall[i])return false;
if(block(wall)>=0)return false;if(!wallConn(wall))return false;
var nl=0;for(i=0;i<N*N;i++)if(!wall[i])nl++;var need=0;for(i in land)need+=land[i];if(nl!==need)return false;
for(i=0;i<N*N;i++){if(wall[i]||seen[i])continue;var q=[i],cnt=0,num=0,nn=0;seen[i]=1;
while(q.length){var x=q.pop();cnt++;if(land[x]!==undefined){nn++;num=land[x]}var r=(x/N)|0,cc=x%N;
for(k=0;k<4;k++){var rr=r+DR[k][0],c2=cc+DR[k][1];if(!inb(rr,c2))continue;var y=rr*N+c2;if(!wall[y]&&!seen[y]){seen[y]=1;q.push(y)}}}
if(nn!==1||cnt!==num)return false}
return true}
function render(){var i,ws=0;for(i=0;i<N*N;i++){var b=cells[i];if(wall[i])ws++;
b.style.background=wall[i]?"#0c4a6e":(land[i]!==undefined?"#fef3c7":"#fde68a");b.style.color="#78350f";
b.textContent=land[i]!==undefined?String(land[i]):""}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Sea cells: ")+ws;w.dataset.state=state;w.dataset.level=level;
var sol=[];for(i=0;i<isl.length;i++)sol.push(isl[i].n);w.dataset.sol=sol.join(",");var sx=[];for(i=0;i<N*N;i++)if(sw[i])sx.push(i);w.dataset.wall=sx.join(",")}
function tap(i){if(state!=="play"||land[i]!==undefined)return;wall[i]=!wall[i];sfx("click");render();
if(check()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
for(var i=0;i<N*N;i++)(function(i){var b=el("button","","");b.type="button";
b.style.cssText="aspect-ratio:1;min-width:0;padding:0;margin:0;border:0;border-radius:6px;font-weight:800;font-size:18px;cursor:pointer";
b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i);
newBoard();render();api.msg(S.hint||S.how);
return function(){state="over"}}})}

nuri({id:"nurikabe",title:"Nurikabe",n:7,grad:["#38bdf8","#0c4a6e"],desc:"Shade the sea so every island has exactly the number of cells it shows.",how:"Tap a cell to turn it into sea. Each number is an island with that many cells. Islands never touch each other, the sea is one connected piece, and the sea never fills a 2x2 square."});
nuri({id:"nurikabetiny",title:"Nurikabe: Tiny",n:5,grad:["#4ade80","#14532d"],desc:"Nurikabe on a 5x5 board, a gentle start.",how:"Tap a cell to turn it into sea. Each number is an island with that many cells. Islands never touch, the sea is connected, and no 2x2 square is all sea."});
nuri({id:"nurikabebig",title:"Nurikabe: Big",n:9,grad:["#c084fc","#4c1d95"],desc:"Nurikabe on a 9x9 board for a bigger challenge.",how:"Tap a cell to turn it into sea. Each number is an island with that many cells. Islands never touch, the sea is connected, and no 2x2 square is all sea."});
nuri({id:"nurikabear",title:"Nurikabe in Arabic",n:7,lv:"مستوى: ",fl:"  ·  بحر: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على مربع عشان تحوله لبحر. كل رقم جزيرة بعدد مربعاته. الجزر مينفعش تلمس بعض، والبحر لازم يكون قطعة واحدة، ومينفعش يبقى فيه مربع 2×2 كله بحر.",grad:["#2dd4bf","#065f46"],desc:"لوّن البحر بحيث كل جزيرة يكون فيها عدد المربعات المكتوب عليها.",how:"اضغط على مربع عشان تحوله لبحر. كل رقم جزيرة بعدد مربعاته. الجزر مينفعش تلمس بعض، والبحر لازم يكون قطعة واحدة، ومينفعش يبقى فيه مربع 2×2 كله بحر."});
PM.sailor=[["sailor", "بحار"], ["ship", "سفينة"], ["sea", "بحر"], ["wave", "موجة"], ["anchor", "مرساة"], ["sail", "شراع"], ["port", "ميناء"], ["rope", "حبل"], ["captain", "قبطان"], ["harbor", "مرفأ"], ["fish", "سمك"], ["compass", "بوصلة"], ["boat", "مركب"], ["net", "شبكة"], ["island", "جزيرة"], ["storm", "عاصفة"]];
pairmem({id:"pmsailor",title:"Memory Match: Sailor Arabic",icon:"🃏",grad:["#38bdf8", "#0c4a6e"],pairs:PM.sailor,desc:"Match English sailor words with their Arabic words in a memory card game.",how:"Tap two cards. If an English sailor word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.jeweler=[["jeweler", "صايغ"], ["gold", "دهب"], ["silver", "فضة"], ["ring", "خاتم"], ["necklace", "عقد"], ["diamond", "ألماس"], ["bracelet", "أسورة"], ["earring", "حلق"], ["pearl", "لؤلؤ"], ["gem", "جوهرة"], ["chain", "سلسلة"], ["shop", "محل"], ["scale", "ميزان"], ["shine", "لمعان"], ["ruby", "ياقوت"], ["price", "سعر"]];
pairmem({id:"pmjeweler",title:"Memory Match: Jeweler Arabic",icon:"🃏",grad:["#fcd34d", "#78350f"],pairs:PM.jeweler,desc:"Match English jeweler words with their Arabic words in a memory card game.",how:"Tap two cards. If an English jeweler word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.potter=[["potter", "فخراني"], ["clay", "طين"], ["pot", "قلة"], ["wheel", "عجلة"], ["kiln", "فرن"], ["jar", "زير"], ["plate", "طبق"], ["cup", "كوباية"], ["vase", "مزهرية"], ["paint", "دهان"], ["hands", "إيدين"], ["water", "مية"], ["shape", "شكل"], ["bowl", "سلطانية"], ["fire", "نار"], ["dry", "ناشف"]];
pairmem({id:"pmpotter",title:"Memory Match: Potter Arabic",icon:"🃏",grad:["#fb923c", "#7c2d12"],pairs:PM.potter,desc:"Match English potter words with their Arabic words in a memory card game.",how:"Tap two cards. If an English potter word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 54 ---------- */
var QZ_fireman=[["fireman", "إطفائي"], ["fire", "نار"], ["hose", "خرطوم"], ["ladder", "سلم"], ["smoke", "دخان"], ["helmet", "خوذة"], ["truck", "عربية"], ["alarm", "إنذار"], ["water", "مية"], ["rescue", "إنقاذ"], ["siren", "سارينة"], ["flame", "لهب"], ["station", "محطة"], ["brave", "شجاع"], ["hydrant", "حنفية"], ["burn", "يحترق"]];
pk("arabfireman","Fireman Words in Arabic Quiz","🚒",["#f87171", "#7f1d1d"],"بالعربي","Read the fireman word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_fireman,function(a){return a+" بالعربي؟"});
var QZ_shepherd=[["shepherd", "راعي"], ["sheep", "غنم"], ["goat", "معزة"], ["flock", "قطيع"], ["stick", "عصاية"], ["grass", "حشيش"], ["hill", "تلة"], ["wool", "صوف"], ["milk", "لبن"], ["dog", "كلب"], ["lamb", "خروف صغير"], ["field", "حقل"], ["walk", "يمشي"], ["tent", "خيمة"], ["cheese", "جبنة"], ["whistle", "صفارة"]];
pk("arabshepherd","Shepherd Words in Arabic Quiz","🐑",["#a3e635", "#365314"],"بالعربي","Read the shepherd word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_shepherd,function(a){return a+" بالعربي؟"});
var QZ_butcher=[["butcher", "جزار"], ["meat", "لحمة"], ["knife", "سكينة"], ["beef", "بقري"], ["chicken", "فراخ"], ["liver", "كبدة"], ["fresh", "طازة"], ["weigh", "يوزن"], ["kilo", "كيلو"], ["shop", "محل"], ["chop", "يقطع"], ["bone", "عضمة"], ["sausage", "سجق"], ["lamb", "ضاني"], ["fridge", "تلاجة"], ["apron", "مريلة"]];
pk("arabbutcher","Butcher Words in Arabic Quiz","🥩",["#fb7185", "#881337"],"بالعربي","Read the butcher word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_butcher,function(a){return a+" بالعربي؟"});
/* ---------- Masyu engine: draw one loop through all the pearls ---------- */
function masyu(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"⚪",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,M=N-1,level=1,state,pearl,solE,H,V,btns={};
var tbl=el("div");tbl.style.cssText="display:grid;justify-content:center;margin:8px auto 0;touch-action:manipulation";w.appendChild(tbl);
var avail=Math.min(340,Math.max(240,(window.screen&&screen.width?screen.width:390)-56)),VS=N>6?24:26,ES=Math.min(56,Math.floor((avail-N*VS)/(N-1)));if(ES<22)ES=22;
var cs=[],i,k;for(i=0;i<2*N-1;i++)cs.push(i%2?ES+"px":VS+"px");tbl.style.gridTemplateColumns=cs.join(" ");tbl.style.gridTemplateRows=cs.join(" ");
function genRegion(){var R=[],r,c;for(r=0;r<M;r++){R.push([]);for(c=0;c<M;c++)R[r].push(false)}
function g(r,c){return r>=0&&r<M&&c>=0&&c<M&&R[r][c]}
function ok(){var a,b;for(a=-1;a<M;a++)for(b=-1;b<M;b++){var p=g(a,b),q=g(a,b+1),s=g(a+1,b),t=g(a+1,b+1);if((p&&t&&!q&&!s)||(q&&s&&!p&&!t))return false}
var seen={},st2=[[-1,-1]];seen["-1,-1"]=1;var cnt=0,free=0;
for(a=0;a<M;a++)for(b=0;b<M;b++)if(!R[a][b])free++;
while(st2.length){var x=st2.pop(),dd=[[1,0],[-1,0],[0,1],[0,-1]];for(var z=0;z<4;z++){var rr=x[0]+dd[z][0],cc=x[1]+dd[z][1];if(rr<-1||cc<-1||rr>M||cc>M)continue;if(g(rr,cc))continue;var key=rr+","+cc;if(seen[key])continue;seen[key]=1;if(rr>=0&&rr<M&&cc>=0&&cc<M)cnt++;st2.push([rr,cc])}}
return cnt===free}
var r0=(Math.random()*M)|0,c0=(Math.random()*M)|0;R[r0][c0]=true;var n=1,target=Math.round(M*M*.62),tries=0;
while(n<target&&tries<600){tries++;var cand=[];for(r=0;r<M;r++)for(c=0;c<M;c++)if(!R[r][c]&&(g(r-1,c)||g(r+1,c)||g(r,c-1)||g(r,c+1)))cand.push([r,c]);
if(!cand.length)break;var p=cand[(Math.random()*cand.length)|0];R[p[0]][p[1]]=true;if(ok())n++;else R[p[0]][p[1]]=false}
return n>=Math.max(3,Math.round(M*M*.45))?R:null}
function mk(){var a,b;H=[];V=[];for(a=0;a<N;a++){H.push([]);V.push([]);for(b=0;b<N;b++){H[a].push(0);V[a].push(0)}}}
function newBoard(){var g,R=null,adj,tries=0;
for(g=0;g<300;g++){R=genRegion();if(!R)continue;
var SH=[],SV=[],a,b;for(a=0;a<N;a++){SH.push([]);SV.push([]);for(b=0;b<N;b++){SH[a].push(0);SV[a].push(0)}}
function g2(r,c){return r>=0&&r<M&&c>=0&&c<M&&R[r][c]}
for(a=0;a<M;a++)for(b=0;b<M;b++)if(R[a][b]){if(!g2(a-1,b))SH[a][b]=1;if(!g2(a+1,b))SH[a+1][b]=1;if(!g2(a,b-1))SV[a][b]=1;if(!g2(a,b+1))SV[a][b+1]=1}
var nb={};function add(x,y){var k1=x[0]+","+x[1];(nb[k1]=nb[k1]||[]).push(y)}
for(a=0;a<N;a++)for(b=0;b<N;b++){if(b<N-1&&SH[a][b]){add([a,b],[a,b+1]);add([a,b+1],[a,b])}if(a<N-1&&SV[a][b]){add([a,b],[a+1,b]);add([a+1,b],[a,b])}}
function straight(v){var l=nb[v[0]+","+v[1]];return l[0][0]+l[1][0]===2*v[0]||l[0][1]+l[1][1]===2*v[1]}
function turn(v){return !straight(v)}
var P=[],cnt=0;for(var key in nb){var l=nb[key];if(l.length!==2)continue;var v=key.split(",").map(Number);cnt++;
var okb=turn(v)&&straight(l[0])&&straight(l[1])&&nb[l[0][0]+","+l[0][1]].length===2&&nb[l[1][0]+","+l[1][1]].length===2;
var okw=straight(v)&&(turn(l[0])||turn(l[1]));
var tp=okb?2:(okw?1:0);if(tp&&Math.random()<.65)P.push([v[0],v[1],tp])}
if(P.length<3||cnt<8)continue;
pearl={};for(a=0;a<P.length;a++)pearl[P[a][0]*N+P[a][1]]=P[a][2];
solE=[];for(a=0;a<N;a++)for(b=0;b<N;b++){if(SH[a][b])solE.push("h-"+a+"-"+b);if(SV[a][b])solE.push("v-"+a+"-"+b)}
mk();state="play";return}
pearl={0:1};solE=["h-0-0"];mk();state="play"}
function nbrs(r,c){var l=[];if(c<N-1&&H[r][c])l.push([r,c+1]);if(c>0&&H[r][c-1])l.push([r,c-1]);if(r<N-1&&V[r][c])l.push([r+1,c]);if(r>0&&V[r-1][c])l.push([r-1,c]);return l}
function check(){var r,c,tot=0,start=null,k;
for(r=0;r<N;r++)for(c=0;c<N;c++){var l=nbrs(r,c);if(l.length===1||l.length>2)return false;if(l.length===2){tot++;if(!start)start=[r,c]}}
if(!start)return false;
var seen={},q=[start],n=0;seen[start[0]+","+start[1]]=1;while(q.length){var x=q.pop();n++;var ll=nbrs(x[0],x[1]);for(k=0;k<ll.length;k++){var kk=ll[k][0]+","+ll[k][1];if(!seen[kk]){seen[kk]=1;q.push(ll[k])}}}
if(n!==tot)return false;
function str(a,b){var l=nbrs(a,b);return l.length===2&&(l[0][0]+l[1][0]===2*a||l[0][1]+l[1][1]===2*b)}
for(var key in pearl){var p=+key,pr=(p/N)|0,pc=p%N,ln=nbrs(pr,pc);if(ln.length!==2)return false;
var s=str(pr,pc);if(pearl[key]===1){if(!s)return false;if(str(ln[0][0],ln[0][1])&&str(ln[1][0],ln[1][1]))return false}
else{if(s)return false;if(!str(ln[0][0],ln[0][1])||!str(ln[1][0],ln[1][1]))return false}}
return true}
function render(){var r,c,n=0;
for(r=0;r<N;r++)for(c=0;c<N;c++){if(c<N-1){var b=btns["h-"+r+"-"+c];n+=H[r][c];b.style.backgroundImage=H[r][c]?"linear-gradient(#fde047,#fde047)":"none";b.style.backgroundSize="100% 5px";b.style.backgroundPosition="center";b.style.backgroundRepeat="no-repeat"}
if(r<N-1){var b2=btns["v-"+r+"-"+c];n+=V[r][c];b2.style.backgroundImage=V[r][c]?"linear-gradient(#fde047,#fde047)":"none";b2.style.backgroundSize="5px 100%";b2.style.backgroundPosition="center";b2.style.backgroundRepeat="no-repeat"}}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Loop pieces: ")+n;w.dataset.state=state;w.dataset.level=level;w.dataset.sol=solE.join(",")}
function tap(t,r,c){if(state!=="play")return;if(t==="h")H[r][c]=H[r][c]?0:1;else V[r][c]=V[r][c]?0:1;sfx("click");render();
if(check()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();layout();render()},1800)}}
function layout(){for(var r=0;r<N;r++)for(var c=0;c<N;c++){var v=cells[r*N+c];v.innerHTML="";var pr=pearl[r*N+c];
var d=el("div","","");d.style.cssText=pr?"width:22px;height:22px;border-radius:50%;margin:2px;box-sizing:border-box;border:2px solid #e2e8f0;background:"+(pr===2?"#0f172a":"#f8fafc"):"width:6px;height:6px;border-radius:50%;margin:10px;background:rgba(255,255,255,.35)";v.appendChild(d)}}
var cells=[];
for(var r=0;r<2*N-1;r++)for(var c=0;c<2*N-1;c++){
if(r%2===0&&c%2===0){var v=el("div","","");v.style.cssText="display:flex;align-items:center;justify-content:center;position:relative;z-index:1";tbl.appendChild(v);cells.push(v)}
else if(r%2===0){(function(rr,cc){var b=el("button","","");b.type="button";b.style.cssText="padding:0;margin:0;border:0;background-color:transparent;min-width:0;cursor:pointer";b.dataset.e="h-"+rr+"-"+cc;b.onclick=function(){tap("h",rr,cc)};btns["h-"+rr+"-"+cc]=b;tbl.appendChild(b)})(r/2,(c-1)/2)}
else if(c%2===0){(function(rr,cc){var b=el("button","","");b.type="button";b.style.cssText="padding:0;margin:0;border:0;background-color:transparent;min-width:0;cursor:pointer";b.dataset.e="v-"+rr+"-"+cc;b.onclick=function(){tap("v",rr,cc)};btns["v-"+rr+"-"+cc]=b;tbl.appendChild(b)})((r-1)/2,c/2)}
else{tbl.appendChild(el("div","",""))}}
newBoard();layout();render();api.msg(S.hint||S.how);
return function(){state="over"}}})}
masyu({id:"masyu",title:"Masyu",n:6,grad:["#e2e8f0","#475569"],desc:"Draw one loop that passes through every pearl. Turn on black pearls and go straight through white ones.",how:"Tap the gap between two dots to draw or remove a line. Make one single closed loop that never crosses itself. It must pass through every pearl. On a white pearl the loop goes straight, and turns just before or after it. On a black pearl the loop turns, and goes straight for at least one step on both sides."});
masyu({id:"masyutiny",title:"Masyu: Tiny",n:5,grad:["#4ade80","#14532d"],desc:"Masyu on a 5x5 grid of dots, a gentle start.",how:"Tap the gap between two dots to draw a line. Make one closed loop through every pearl. Go straight through white pearls and turn on black ones."});
masyu({id:"masyubig",title:"Masyu: Big",n:7,grad:["#c084fc","#4c1d95"],desc:"Masyu on a 7x7 grid of dots for a bigger challenge.",how:"Tap the gap between two dots to draw a line. Make one closed loop through every pearl. Go straight through white pearls and turn on black ones."});
masyu({id:"masyuar",title:"Masyu in Arabic",n:6,lv:"مستوى: ",fl:"  ·  قطع: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على المسافة بين نقطتين عشان ترسم خط. ارسم لفة واحدة مقفولة بتعدي على كل اللآلئ. في اللؤلؤة البيضا امشي مستقيم، وفي السودا لف.",grad:["#2dd4bf","#065f46"],desc:"ارسم لفة واحدة مقفولة تعدي على كل اللآلئ.",how:"اضغط على المسافة بين نقطتين عشان ترسم خط أو تمسحه. ارسم لفة واحدة مقفولة مبتتقاطعش مع نفسها وبتعدي على كل اللآلئ. في اللؤلؤة البيضا الخط بيكمل مستقيم، وفي السودا بيلف."});
PM.fireman=[["fireman", "إطفائي"], ["fire", "نار"], ["hose", "خرطوم"], ["ladder", "سلم"], ["smoke", "دخان"], ["helmet", "خوذة"], ["truck", "عربية"], ["alarm", "إنذار"], ["water", "مية"], ["rescue", "إنقاذ"], ["siren", "سارينة"], ["flame", "لهب"], ["station", "محطة"], ["brave", "شجاع"], ["hydrant", "حنفية"], ["burn", "يحترق"]];
pairmem({id:"pmfireman",title:"Memory Match: Fireman Arabic",icon:"🃏",grad:["#f87171", "#7f1d1d"],pairs:PM.fireman,desc:"Match English fireman words with their Arabic words in a memory card game.",how:"Tap two cards. If an English fireman word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.shepherd=[["shepherd", "راعي"], ["sheep", "غنم"], ["goat", "معزة"], ["flock", "قطيع"], ["stick", "عصاية"], ["grass", "حشيش"], ["hill", "تلة"], ["wool", "صوف"], ["milk", "لبن"], ["dog", "كلب"], ["lamb", "خروف صغير"], ["field", "حقل"], ["walk", "يمشي"], ["tent", "خيمة"], ["cheese", "جبنة"], ["whistle", "صفارة"]];
pairmem({id:"pmshepherd",title:"Memory Match: Shepherd Arabic",icon:"🃏",grad:["#a3e635", "#365314"],pairs:PM.shepherd,desc:"Match English shepherd words with their Arabic words in a memory card game.",how:"Tap two cards. If an English shepherd word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.butcher=[["butcher", "جزار"], ["meat", "لحمة"], ["knife", "سكينة"], ["beef", "بقري"], ["chicken", "فراخ"], ["liver", "كبدة"], ["fresh", "طازة"], ["weigh", "يوزن"], ["kilo", "كيلو"], ["shop", "محل"], ["chop", "يقطع"], ["bone", "عضمة"], ["sausage", "سجق"], ["lamb", "ضاني"], ["fridge", "تلاجة"], ["apron", "مريلة"]];
pairmem({id:"pmbutcher",title:"Memory Match: Butcher Arabic",icon:"🃏",grad:["#fb7185", "#881337"],pairs:PM.butcher,desc:"Match English butcher words with their Arabic words in a memory card game.",how:"Tap two cards. If an English butcher word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 55 ---------- */
var QZ_soldier=[["soldier", "جندي"], ["army", "جيش"], ["uniform", "يونيفورم"], ["camp", "معسكر"], ["flag", "علم"], ["march", "مسيرة"], ["hero", "بطل"], ["duty", "واجب"], ["rank", "رتبة"], ["brave", "شجاع"], ["boots", "بوت"], ["salute", "تحية"], ["guard", "حراسة"], ["border", "حدود"], ["peace", "سلام"], ["tent", "خيمة"]];
pk("arabsoldier","Soldier Words in Arabic Quiz","🎖️",["#84cc16", "#365314"],"بالعربي","Read the soldier word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_soldier,function(a){return a+" بالعربي؟"});
var QZ_magician=[["magician", "ساحر"], ["magic", "سحر"], ["hat", "طاقية"], ["rabbit", "أرنب"], ["wand", "عصاية"], ["trick", "خدعة"], ["card", "كارت"], ["show", "عرض"], ["stage", "مسرح"], ["secret", "سر"], ["coin", "عملة"], ["scarf", "إيشارب"], ["cape", "عباية"], ["smoke", "دخان"], ["audience", "جمهور"], ["clap", "تصفيق"]];
pk("arabmagician","Magician Words in Arabic Quiz","🎩",["#a78bfa", "#4c1d95"],"بالعربي","Read the magician word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_magician,function(a){return a+" بالعربي؟"});
var QZ_hunter=[["hunter", "صياد"], ["forest", "غابة"], ["bird", "عصفور"], ["net", "شبكة"], ["rifle", "بندقية"], ["track", "أثر"], ["deer", "غزال"], ["rope", "حبل"], ["trap", "فخ"], ["patient", "صبور"], ["hide", "يستخبى"], ["silent", "هادي"], ["fox", "ثعلب"], ["trail", "مسار"], ["camp", "معسكر"], ["quiet", "ساكت"]];
pk("arabhunter","Hunter Words in Arabic Quiz","🏹",["#d97706", "#451a03"],"بالعربي","Read the hunter word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_hunter,function(a){return a+" بالعربي؟"});
/* ---------- Aquarium engine: fill the tanks with water so every row and column matches its number ---------- */
function aqua(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"💧",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,level=1,state,reg2,K,lev,solLev,rowC,colC,cells=[],rc=[],cc=[];
var tbl=el("div");tbl.style.cssText="display:grid;gap:0;max-width:360px;margin:8px auto 0;touch-action:manipulation";tbl.style.gridTemplateColumns="26px repeat("+N+",1fr)";w.appendChild(tbl);
var DR=[[-1,0],[1,0],[0,-1],[0,1]];
var PAL=["#334155","#3f3a5e","#31504a","#5a3d3d","#4a4a2e"];
function inb(r,c){return r>=0&&r<N&&c>=0&&c<N}
function newBoard(){var r,c,i,k;reg2=[];for(i=0;i<N*N;i++)reg2.push(-1);
K=Math.max(4,Math.round(N*N/5.5));var seeds=[];
for(i=0;i<K;i++){var p;do{p=(Math.random()*N*N)|0}while(reg2[p]>=0);reg2[p]=i}
var left=N*N-K,guard=0;
while(left>0&&guard++<20000){var q=(Math.random()*N*N)|0;if(reg2[q]>=0)continue;var r0=(q/N)|0,c0=q%N,opts=[];
for(k=0;k<4;k++){var rr=r0+DR[k][0],c2=c0+DR[k][1];if(inb(rr,c2)&&reg2[rr*N+c2]>=0)opts.push(reg2[rr*N+c2])}
if(opts.length){reg2[q]=opts[(Math.random()*opts.length)|0];left--}}
solLev=[];for(i=0;i<K;i++){var minr=N,maxr=0;for(var j=0;j<N*N;j++)if(reg2[j]===i){var rj=(j/N)|0;if(rj<minr)minr=rj;if(rj>maxr)maxr=rj}
solLev.push(Math.random()<.2?-1:minr+((Math.random()*(maxr-minr+1))|0))}
rowC=[];colC=[];for(i=0;i<N;i++){rowC.push(0);colC.push(0)}
for(i=0;i<N*N;i++){var rg=reg2[i];if(solLev[rg]>=0&&((i/N)|0)>=solLev[rg]){rowC[(i/N)|0]++;colC[i%N]++}}
lev=[];for(i=0;i<K;i++)lev.push(-1);state="play"}
function filled(i){var g=reg2[i];return lev[g]>=0&&((i/N)|0)>=lev[g]}
function counts(){var R=[],C=[],i;for(i=0;i<N;i++){R.push(0);C.push(0)}for(i=0;i<N*N;i++)if(filled(i)){R[(i/N)|0]++;C[i%N]++}return[R,C]}
function render(){var i,ct=counts(),ok=true,n=0;
for(i=0;i<N*N;i++){var b=cells[i],r=(i/N)|0,c=i%N,f=filled(i);if(f)n++;
b.style.background=f?"#0ea5e9":PAL[reg2[i]%5];
var bd="1px solid rgba(255,255,255,.12)",th="3px solid #e2e8f0";
b.style.borderTop=(r===0||reg2[i-N]!==reg2[i])?th:bd;b.style.borderLeft=(c===0||reg2[i-1]!==reg2[i])?th:bd;
b.style.borderBottom=(r===N-1)?th:((reg2[i+N]!==reg2[i])?th:bd);b.style.borderRight=(c===N-1)?th:((reg2[i+1]!==reg2[i])?th:bd)}
for(i=0;i<N;i++){rc[i].textContent=String(rowC[i]);rc[i].style.color=ct[0][i]===rowC[i]?"#4ade80":(ct[0][i]>rowC[i]?"#f87171":"#e2e8f0");
cc[i].textContent=String(colC[i]);cc[i].style.color=ct[1][i]===colC[i]?"#4ade80":(ct[1][i]>colC[i]?"#f87171":"#e2e8f0");
if(ct[0][i]!==rowC[i]||ct[1][i]!==colC[i])ok=false}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Water cells: ")+n;
var sol=[];for(i=0;i<K;i++){if(solLev[i]<0)continue;for(var j=0;j<N*N;j++)if(reg2[j]===i&&((j/N)|0)===solLev[i]){sol.push(j);break}}
w.dataset.state=state;w.dataset.level=level;w.dataset.sol=sol.join(",");return ok}
function tap(i){if(state!=="play")return;var g=reg2[i],r=(i/N)|0;lev[g]=(lev[g]===r)?-1:r;sfx("click");
if(render()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
tbl.appendChild(el("div","",""));
for(var i=0;i<N;i++){var h=el("div","","");h.style.cssText="text-align:center;font-weight:800;font-size:16px;padding:4px 0";tbl.appendChild(h);cc.push(h)}
for(var r=0;r<N;r++){var l=el("div","","");l.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px";tbl.appendChild(l);rc.push(l);
for(var c=0;c<N;c++)(function(i){var b=el("button","","");b.type="button";b.style.cssText="aspect-ratio:1;min-width:0;padding:0;margin:0;cursor:pointer;border-radius:0";b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(r*N+c)}
newBoard();render();api.msg(S.hint||S.how);
return function(){state="over"}}})}
aqua({id:"aquarium",title:"Aquarium",n:6,grad:["#38bdf8","#0c4a6e"],desc:"Fill the tanks with water so every row and column has the number of water cells shown.",how:"The grid is split into tanks. Tap a cell to fill its tank with water down from that row. Water fills every cell of the tank on that row and below it. Tap the same cell again to empty the tank. The numbers show how many water cells each row and column needs."});
aqua({id:"aquariumtiny",title:"Aquarium: Tiny",n:5,grad:["#4ade80","#14532d"],desc:"Aquarium on a 5x5 board, a gentle start.",how:"Tap a cell to fill its tank with water from that row down. Tap again to empty it. Match the numbers beside every row and column."});
aqua({id:"aquariumbig",title:"Aquarium: Big",n:8,grad:["#c084fc","#4c1d95"],desc:"Aquarium on an 8x8 board for a bigger challenge.",how:"Tap a cell to fill its tank with water from that row down. Tap again to empty it. Match the numbers beside every row and column."});
aqua({id:"aquariumar",title:"Aquarium in Arabic",n:6,lv:"مستوى: ",fl:"  ·  مية: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اللوحة متقسمة لخزانات. اضغط على مربع عشان تملا الخزان بالمية من الصف ده لتحت. اضغط تاني عشان تفضيه. الأرقام بتقولك كل صف وكل عمود محتاج كام مربع مية.",grad:["#2dd4bf","#065f46"],desc:"املا الخزانات بالمية بحيث كل صف وكل عمود يكون فيه عدد مربعات المية المكتوب.",how:"اللوحة متقسمة لخزانات. اضغط على مربع عشان تملا الخزان بالمية من الصف ده لتحت. اضغط تاني عشان تفضيه. الأرقام بتقولك كل صف وكل عمود محتاج كام مربع مية."});
PM.soldier=[["soldier", "جندي"], ["army", "جيش"], ["uniform", "يونيفورم"], ["camp", "معسكر"], ["flag", "علم"], ["march", "مسيرة"], ["hero", "بطل"], ["duty", "واجب"], ["rank", "رتبة"], ["brave", "شجاع"], ["boots", "بوت"], ["salute", "تحية"], ["guard", "حراسة"], ["border", "حدود"], ["peace", "سلام"], ["tent", "خيمة"]];
pairmem({id:"pmsoldier",title:"Memory Match: Soldier Arabic",icon:"🃏",grad:["#84cc16", "#365314"],pairs:PM.soldier,desc:"Match English soldier words with their Arabic words in a memory card game.",how:"Tap two cards. If an English soldier word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.magician=[["magician", "ساحر"], ["magic", "سحر"], ["hat", "طاقية"], ["rabbit", "أرنب"], ["wand", "عصاية"], ["trick", "خدعة"], ["card", "كارت"], ["show", "عرض"], ["stage", "مسرح"], ["secret", "سر"], ["coin", "عملة"], ["scarf", "إيشارب"], ["cape", "عباية"], ["smoke", "دخان"], ["audience", "جمهور"], ["clap", "تصفيق"]];
pairmem({id:"pmmagician",title:"Memory Match: Magician Arabic",icon:"🃏",grad:["#a78bfa", "#4c1d95"],pairs:PM.magician,desc:"Match English magician words with their Arabic words in a memory card game.",how:"Tap two cards. If an English magician word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.hunter=[["hunter", "صياد"], ["forest", "غابة"], ["bird", "عصفور"], ["net", "شبكة"], ["rifle", "بندقية"], ["track", "أثر"], ["deer", "غزال"], ["rope", "حبل"], ["trap", "فخ"], ["patient", "صبور"], ["hide", "يستخبى"], ["silent", "هادي"], ["fox", "ثعلب"], ["trail", "مسار"], ["camp", "معسكر"], ["quiet", "ساكت"]];
pairmem({id:"pmhunter",title:"Memory Match: Hunter Arabic",icon:"🃏",grad:["#d97706", "#451a03"],pairs:PM.hunter,desc:"Match English hunter words with their Arabic words in a memory card game.",how:"Tap two cards. If an English hunter word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 56 ---------- */
var QZ_astronomer=[["astronomer", "فلكي"], ["star", "نجمة"], ["moon", "قمر"], ["planet", "كوكب"], ["telescope", "تلسكوب"], ["sky", "سما"], ["night", "ليل"], ["comet", "مذنب"], ["orbit", "مدار"], ["galaxy", "مجرة"], ["sun", "شمس"], ["eclipse", "كسوف"], ["rocket", "صاروخ"], ["map", "خريطة"], ["light", "ضوء"], ["dark", "ضلمة"]];
pk("arabastronomer","Astronomer Words in Arabic Quiz","🔭",["#6366f1", "#1e1b4b"],"بالعربي","Read the astronomer word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_astronomer,function(a){return a+" بالعربي؟"});
var QZ_sculptor=[["sculptor", "نحات"], ["stone", "حجر"], ["statue", "تمثال"], ["hammer", "شاكوش"], ["marble", "رخام"], ["chisel", "إزميل"], ["clay", "طين"], ["art", "فن"], ["shape", "شكل"], ["face", "وش"], ["head", "راس"], ["model", "نموذج"], ["museum", "متحف"], ["dust", "تراب"], ["carve", "ينحت"], ["smooth", "ناعم"]];
pk("arabsculptor","Sculptor Words in Arabic Quiz","🗿",["#a8a29e", "#292524"],"بالعربي","Read the sculptor word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_sculptor,function(a){return a+" بالعربي؟"});
var QZ_architect=[["architect", "مهندس معماري"], ["plan", "مخطط"], ["building", "مبنى"], ["tower", "برج"], ["bridge", "كوبري"], ["design", "تصميم"], ["floor", "دور"], ["roof", "سقف"], ["wall", "حيطة"], ["window", "شباك"], ["door", "باب"], ["stairs", "سلم"], ["model", "ماكيت"], ["ruler", "مسطرة"], ["pencil", "قلم رصاص"], ["site", "موقع"]];
pk("arabarchitect","Architect Words in Arabic Quiz","📐",["#38bdf8", "#1e3a8a"],"بالعربي","Read the architect word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_architect,function(a){return a+" بالعربي؟"});
/* ---------- Fillomino engine: fill numbers so each connected group of the same number has that many cells ---------- */
function fillo(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🔢",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,MX=5,level=1,state,sol,given,val,cells=[];
var tbl=el("div");tbl.style.cssText="display:grid;gap:2px;max-width:360px;margin:8px auto 0;touch-action:manipulation";tbl.style.gridTemplateColumns="repeat("+N+",1fr)";w.appendChild(tbl);
var DR=[[-1,0],[1,0],[0,-1],[0,1]];
var COL=["#1e293b","#7f1d1d","#78350f","#365314","#134e4a","#4c1d95"];
function inb(r,c){return r>=0&&r<N&&c>=0&&c<N}
function part(){var own=[],i,k,sz=[],order=[];for(i=0;i<N*N;i++){own.push(-1);order.push(i)}
order.sort(function(){return Math.random()-.5});
for(var oi=0;oi<order.length;oi++){var s=order[oi];if(own[s]>=0)continue;var id=sz.length,t=1+((Math.random()*MX)|0),cl=[s];own[s]=id;
while(cl.length<t){var opts=[];for(var a=0;a<cl.length;a++){var r=(cl[a]/N)|0,c=cl[a]%N;for(k=0;k<4;k++){var rr=r+DR[k][0],c2=c+DR[k][1];if(inb(rr,c2)&&own[rr*N+c2]<0)opts.push(rr*N+c2)}}
if(!opts.length)break;var p=opts[(Math.random()*opts.length)|0];own[p]=id;cl.push(p)}
function cf(){var n=cl.length;for(var a=0;a<n;a++){var r=(cl[a]/N)|0,c=cl[a]%N;for(var k2=0;k2<4;k2++){var rr=r+DR[k2][0],c2=c+DR[k2][1];if(inb(rr,c2)){var o=own[rr*N+c2];if(o>=0&&o!==id&&sz[o]===n)return true}}}return false}
while(cf()&&cl.length<MX){var op2=[];for(var a2=0;a2<cl.length;a2++){var r5=(cl[a2]/N)|0,c5=cl[a2]%N;for(k=0;k<4;k++){var r6=r5+DR[k][0],c6=c5+DR[k][1];if(inb(r6,c6)&&own[r6*N+c6]<0)op2.push(r6*N+c6)}}
if(!op2.length)break;var p2=op2[(Math.random()*op2.length)|0];own[p2]=id;cl.push(p2)}
while(cf()&&cl.length>1){own[cl.pop()]=-1}
sz.push(cl.length)}
var again=true;while(again){again=false;for(i=0;i<N*N&&!again;i++){var r2=(i/N)|0,c3=i%N;for(k=0;k<4;k++){var r4=r2+DR[k][0],c4=c3+DR[k][1];if(!inb(r4,c4))continue;var j=r4*N+c4;if(own[j]!==own[i]&&sz[own[j]]===sz[own[i]]){if(sz[own[i]]*2>MX)return null;var oj=own[j],oi2=own[i];for(var z=0;z<N*N;z++)if(own[z]===oj)own[z]=oi2;sz[oi2]*=2;sz[oj]=0;again=true;break}}}}
var v=[];for(i=0;i<N*N;i++)v.push(sz[own[i]]);return v}
function newBoard(){var g,v=null;for(g=0;g<3000&&!v;g++)v=part();if(!v){v=[];for(var q=0;q<N*N;q++)v.push(1+(((q/N)|0)+q%N)%2)}
sol=v;given=[];val=[];for(var i=0;i<N*N;i++){var gv=Math.random()<.4;given.push(gv);val.push(gv?sol[i]:0)}state="play"}
function check(){var i,k,seen={};for(i=0;i<N*N;i++)if(!val[i])return false;
for(i=0;i<N*N;i++){if(seen[i])continue;var q=[i],cnt=0;seen[i]=1;while(q.length){var x=q.pop();cnt++;var r=(x/N)|0,c=x%N;for(k=0;k<4;k++){var rr=r+DR[k][0],c2=c+DR[k][1];if(!inb(rr,c2))continue;var y=rr*N+c2;if(!seen[y]&&val[y]===val[i]){seen[y]=1;q.push(y)}}}
if(cnt!==val[i])return false}return true}
function render(){var i,f=0;for(i=0;i<N*N;i++){var b=cells[i];b.textContent=val[i]?String(val[i]):"";if(val[i])f++;
b.style.background=COL[val[i]];b.style.border=given[i]?"2px solid #e2e8f0":"2px solid transparent";b.style.fontWeight=given[i]?"900":"600";b.style.color=given[i]?"#fff":"#fde68a"}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Filled: ")+f+"/"+(N*N);
var s=[];for(i=0;i<N*N;i++)if(!given[i])s.push(i+":"+sol[i]);w.dataset.state=state;w.dataset.level=level;w.dataset.sol=s.join(",")}
function tap(i){if(state!=="play"||given[i])return;val[i]=(val[i]+1)%(MX+1);sfx("click");render();
if(check()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
for(var i=0;i<N*N;i++)(function(i){var b=el("button","","");b.type="button";b.style.cssText="aspect-ratio:1;min-width:0;padding:0;margin:0;border-radius:6px;font-size:20px;cursor:pointer";b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i);
newBoard();render();api.msg(S.hint||S.how);
return function(){state="over"}}})}
fillo({id:"fillomino",title:"Fillomino",n:6,grad:["#f59e0b","#78350f"],desc:"Fill in the numbers so every connected group of the same number has exactly that many cells.",how:"Tap an empty cell to cycle its number from 1 to 5. Every connected group of cells with the same number must contain exactly that many cells. A group of 3s has three cells, a lone 1 stands by itself. Fill the whole grid to win."});
fillo({id:"fillominotiny",title:"Fillomino: Tiny",n:5,grad:["#4ade80","#14532d"],desc:"Fillomino on a 5x5 board, a gentle start.",how:"Tap an empty cell to cycle its number from 1 to 5. Each connected group of the same number must have exactly that many cells."});
fillo({id:"fillominobig",title:"Fillomino: Big",n:8,grad:["#c084fc","#4c1d95"],desc:"Fillomino on an 8x8 board for a bigger challenge.",how:"Tap an empty cell to cycle its number from 1 to 5. Each connected group of the same number must have exactly that many cells."});
fillo({id:"fillominoar",title:"Fillomino in Arabic",n:6,lv:"مستوى: ",fl:"  ·  متملي: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على مربع فاضي عشان يتغير رقمه من 1 لـ 5. كل مجموعة مربعات متصلة ليها نفس الرقم لازم يكون عدد مربعاتها بالظبط زي الرقم.",grad:["#2dd4bf","#065f46"],desc:"املا الأرقام بحيث كل مجموعة مربعات متصلة بنفس الرقم يكون عدد مربعاتها زي الرقم.",how:"اضغط على مربع فاضي عشان يتغير رقمه من 1 لـ 5. كل مجموعة مربعات متصلة ليها نفس الرقم لازم يكون عدد مربعاتها بالظبط زي الرقم."});
PM.astronomer=[["astronomer", "فلكي"], ["star", "نجمة"], ["moon", "قمر"], ["planet", "كوكب"], ["telescope", "تلسكوب"], ["sky", "سما"], ["night", "ليل"], ["comet", "مذنب"], ["orbit", "مدار"], ["galaxy", "مجرة"], ["sun", "شمس"], ["eclipse", "كسوف"], ["rocket", "صاروخ"], ["map", "خريطة"], ["light", "ضوء"], ["dark", "ضلمة"]];
pairmem({id:"pmastronomer",title:"Memory Match: Astronomer Arabic",icon:"🃏",grad:["#6366f1", "#1e1b4b"],pairs:PM.astronomer,desc:"Match English astronomer words with their Arabic words in a memory card game.",how:"Tap two cards. If an English astronomer word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.sculptor=[["sculptor", "نحات"], ["stone", "حجر"], ["statue", "تمثال"], ["hammer", "شاكوش"], ["marble", "رخام"], ["chisel", "إزميل"], ["clay", "طين"], ["art", "فن"], ["shape", "شكل"], ["face", "وش"], ["head", "راس"], ["model", "نموذج"], ["museum", "متحف"], ["dust", "تراب"], ["carve", "ينحت"], ["smooth", "ناعم"]];
pairmem({id:"pmsculptor",title:"Memory Match: Sculptor Arabic",icon:"🃏",grad:["#a8a29e", "#292524"],pairs:PM.sculptor,desc:"Match English sculptor words with their Arabic words in a memory card game.",how:"Tap two cards. If an English sculptor word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.architect=[["architect", "مهندس معماري"], ["plan", "مخطط"], ["building", "مبنى"], ["tower", "برج"], ["bridge", "كوبري"], ["design", "تصميم"], ["floor", "دور"], ["roof", "سقف"], ["wall", "حيطة"], ["window", "شباك"], ["door", "باب"], ["stairs", "سلم"], ["model", "ماكيت"], ["ruler", "مسطرة"], ["pencil", "قلم رصاص"], ["site", "موقع"]];
pairmem({id:"pmarchitect",title:"Memory Match: Architect Arabic",icon:"🃏",grad:["#38bdf8", "#1e3a8a"],pairs:PM.architect,desc:"Match English architect words with their Arabic words in a memory card game.",how:"Tap two cards. If an English architect word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 57 ---------- */
var QZ_diplomat=[["diplomat", "دبلوماسي"], ["embassy", "سفارة"], ["ambassador", "سفير"], ["passport", "جواز سفر"], ["visa", "تأشيرة"], ["flag", "علم"], ["treaty", "معاهدة"], ["peace", "سلام"], ["meeting", "اجتماع"], ["country", "دولة"], ["language", "لغة"], ["gift", "هدية"], ["speech", "خطاب"], ["guest", "ضيف"], ["polite", "مؤدب"], ["agree", "يوافق"]];
pk("arabdiplomat","Diplomat Words in Arabic Quiz","🤝",["#60a5fa", "#1e3a8a"],"بالعربي","Read the diplomat word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_diplomat,function(a){return a+" بالعربي؟"});
var QZ_judge=[["judge", "قاضي"], ["court", "محكمة"], ["law", "قانون"], ["case", "قضية"], ["justice", "عدل"], ["witness", "شاهد"], ["trial", "محاكمة"], ["hammer", "مطرقة"], ["verdict", "حكم"], ["lawyer", "محامي"], ["truth", "حقيقة"], ["fair", "عادل"], ["rule", "قاعدة"], ["jury", "محلفين"], ["proof", "دليل"], ["listen", "يسمع"]];
pk("arabjudge","Judge Words in Arabic Quiz","⚖️",["#a8a29e", "#44403c"],"بالعربي","Read the judge word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_judge,function(a){return a+" بالعربي؟"});
var QZ_mason=[["mason", "بنّا"], ["brick", "طوبة"], ["cement", "أسمنت"], ["sand", "رمل"], ["wall", "حيطة"], ["trowel", "مسطرين"], ["ladder", "سلم"], ["house", "بيت"], ["level", "ميزان"], ["bucket", "جردل"], ["stone", "حجر"], ["build", "يبني"], ["worker", "عامل"], ["floor", "أرضية"], ["roof", "سقف"], ["plaster", "محارة"]];
pk("arabmason","Mason Words in Arabic Quiz","🧱",["#f59e0b", "#78350f"],"بالعربي","Read the mason word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_mason,function(a){return a+" بالعربي؟"});
/* ---------- Traffic Jam engine: slide the cars to free the red car ---------- */
function jam(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🚗",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=6,level=1,state,cars,sel=-1,moves=0,solPath,cellB=[],carB=[];
var U=Math.min(56,Math.floor(((window.screen&&screen.width?screen.width:390)-70)/6));
var board=el("div");board.style.cssText="position:relative;margin:10px auto 0;width:"+(U*6)+"px;height:"+(U*6)+"px;background:#0f172a;border:3px solid #94a3b8;border-radius:8px;touch-action:manipulation";w.appendChild(board);
var ex=el("div","","➜");ex.style.cssText="position:absolute;right:-26px;top:"+(U*2+U/2-12)+"px;font-size:22px;color:#4ade80;font-weight:800";board.appendChild(ex);
var COL=["#38bdf8","#a78bfa","#34d399","#fbbf24","#f472b6","#fb923c","#22d3ee","#a3e635","#c084fc","#94a3b8"];
function key(cs){var s="";for(var i=0;i<cs.length;i++)s+=(cs[i].h?cs[i].c:cs[i].r)+",";return s}
function occ(cs){var o=[],i,k;for(i=0;i<36;i++)o.push(-1);for(i=0;i<cs.length;i++){var c=cs[i];for(k=0;k<c.len;k++)o[(c.h?c.r:c.r+k)*6+(c.h?c.c+k:c.c)]=i}return o}
function layout(){var cs=[{r:2,c:4,len:2,h:true}],tries=0,n=(S.depth>=12?9:6)+((Math.random()*3)|0);
while(cs.length<n&&tries++<300){var h=Math.random()<.5,len=Math.random()<.7?2:3,r=(Math.random()*6)|0,c=(Math.random()*6)|0;
if(h&&c+len>6)continue;if(!h&&r+len>6)continue;
if(h&&r===2)continue;
var o=occ(cs),ok=true;for(var k=0;k<len;k++){if(o[(h?r:r+k)*6+(h?c+k:c)]>=0)ok=false}
if(ok&&!h&&c>=0){/* vertical cars may cross row 2 */}
if(ok)cs.push({r:r,c:c,len:len,h:h})}
return cs}
function moves2(cs,i){var out=[],c=cs[i],o=occ(cs),d,p;
if(c.h){for(d=1;c.c-d>=0&&o[c.r*6+c.c-d]<0;d++)out.push({i:i,r:c.r,c:c.c-d});for(d=1;c.c+c.len-1+d<6&&o[c.r*6+c.c+c.len-1+d]<0;d++)out.push({i:i,r:c.r,c:c.c+d})}
else{for(d=1;c.r-d>=0&&o[(c.r-d)*6+c.c]<0;d++)out.push({i:i,r:c.r-d,c:c.c});for(d=1;c.r+c.len-1+d<6&&o[(c.r+c.len-1+d)*6+c.c]<0;d++)out.push({i:i,r:c.r+d,c:c.c})}
return out}
function cp(cs){return cs.map(function(x){return{r:x.r,c:x.c,len:x.len,h:x.h}})}
function bfs(seeds,lim){var seen={},q=[],head=0,i,m;for(i=0;i<seeds.length;i++){seen[key(seeds[i])]=1;q.push({cs:seeds[i],d:0,par:null,mv:null})}
while(head<q.length&&q.length<lim){var cur=q[head++];for(i=0;i<cur.cs.length;i++){var ms=moves2(cur.cs,i);for(m=0;m<ms.length;m++){var nc=cp(cur.cs);nc[i].r=ms[m].r;nc[i].c=ms[m].c;var kk=key(nc);if(seen[kk])continue;seen[kk]=1;q.push({cs:nc,d:cur.d+1,par:cur,mv:{i:i,r:cur.cs[i].r,c:cur.cs[i].c}})}}}return q}
function build(){var g,best=null;
for(g=0;g<6;g++){var cs=layout();if(cs.length<6)continue;
var all=bfs([cs],6000),goals=[],z;for(z=0;z<all.length;z++)if(all[z].cs[0].c===4)goals.push(all[z].cs);
var q2=bfs(goals,6000),want=S.depth,pick=null,diff=999;
for(z=0;z<q2.length;z++){if(q2[z].cs[0].c===4)continue;var df=Math.abs(q2[z].d-want);if(df<diff){diff=df;pick=q2[z]}}
if(pick&&pick.d>=Math.max(3,want-3)){best=pick;break}if(pick&&(!best||pick.d>best.d))best=pick}
if(!best){var cs0=layout();best={cs:cs0,par:null}}
cars=cp(best.cs);solPath=[];var cur2=best;while(cur2.par){solPath.push(cur2.mv);cur2=cur2.par}
state="play";sel=-1;moves=0}
function draw(){var i;for(i=0;i<carB.length;i++){board.removeChild(carB[i])}carB=[];
for(i=0;i<cars.length;i++)(function(i){var c=cars[i],b=el("button","","");b.type="button";b.dataset.car=String(i);
var bg=i===0?"#ef4444":COL[i%COL.length];
b.style.cssText="position:absolute;padding:0;margin:0;border:2px solid "+(sel===i?"#fff":"rgba(0,0,0,.35)")+";border-radius:10px;background:"+bg+";z-index:2;left:"+(c.c*U+2)+"px;top:"+(c.r*U+2)+"px;width:"+((c.h?c.len:1)*U-4)+"px;height:"+((c.h?1:c.len)*U-4)+"px;cursor:pointer;transition:left .12s,top .12s;box-sizing:border-box";
if(i===0)b.textContent="🚗";b.onclick=function(){if(state!=="play")return;sel=(sel===i)?-1:i;draw()};board.appendChild(b);carB.push(b)})(i);
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Moves: ")+moves;
w.dataset.state=state;w.dataset.level=level;var s=[];for(i=0;i<solPath.length;i++){var m=solPath[i];var cc=cars[m.i];s.push(m.i+":"+m.r+":"+m.c)}w.dataset.sol=s.join(",");var nx="";if(solPath.length){var m0=solPath[0],c0=cars[m0.i];var tr=c0.h?c0.r:(m0.r<c0.r?m0.r:m0.r+c0.len-1),tc=c0.h?(m0.c<c0.c?m0.c:m0.c+c0.len-1):c0.c;nx=m0.i+":"+tr+":"+tc}w.dataset.next=nx}
function tapCell(r,c){if(state!=="play"||sel<0)return;var cr=cars[sel],nr=cr.r,nc=cr.c,o=occ(cars);
if(cr.h){if(r!==cr.r)return;if(c<cr.c)nc=c;else if(c>cr.c+cr.len-1)nc=c-cr.len+1;else return;
var a=Math.min(nc,cr.c),b=Math.max(nc,cr.c)+cr.len-1;for(var x=a;x<=b;x++){var oo=o[r*6+x];if(oo>=0&&oo!==sel)return}}
else{if(c!==cr.c)return;if(r<cr.r)nr=r;else if(r>cr.r+cr.len-1)nr=r-cr.len+1;else return;
var a2=Math.min(nr,cr.r),b2=Math.max(nr,cr.r)+cr.len-1;for(var y=a2;y<=b2;y++){var o2=o[y*6+c];if(o2>=0&&o2!==sel)return}}
/* record reverse for hint list: recompute solution lazily */
cr.r=nr;cr.c=nc;moves++;sfx("click");
if(cars[0].c===4){draw();state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;build();draw()},1800);return}
solve();draw()}
function solve(){/* recompute path from current state by BFS (small) */
var cs=cars.map(function(x){return{r:x.r,c:x.c,len:x.len,h:x.h}}),seen={},q=[{cs:cs,par:null,mv:null}],head=0,goal=null;seen[key(cs)]=1;
while(head<q.length&&q.length<25000&&!goal){var cur=q[head++];if(cur.cs[0].c===4){goal=cur;break}
for(var i=0;i<cur.cs.length&&!goal;i++){var ms=moves2(cur.cs,i);for(var m=0;m<ms.length;m++){var nc=cur.cs.map(function(x){return{r:x.r,c:x.c,len:x.len,h:x.h}});nc[i].r=ms[m].r;nc[i].c=ms[m].c;var kk=key(nc);if(seen[kk])continue;seen[kk]=1;var nn={cs:nc,par:cur,mv:{i:i,r:ms[m].r,c:ms[m].c}};q.push(nn);if(nc[0].c===4){goal=nn;break}}}}
solPath=[];if(goal){var arr=[],g2=goal;while(g2.par){arr.push(g2.mv);g2=g2.par}arr.reverse();solPath=arr}}
for(var r=0;r<6;r++)for(var c=0;c<6;c++)(function(r,c){var b=el("button","","");b.type="button";b.dataset.cell=r+"-"+c;b.style.cssText="position:absolute;padding:0;margin:0;border:1px solid rgba(255,255,255,.07);background:transparent;z-index:1;left:"+(c*U)+"px;top:"+(r*U)+"px;width:"+U+"px;height:"+U+"px;cursor:pointer;box-sizing:border-box";b.onclick=function(){tapCell(r,c)};board.appendChild(b);cellB.push(b)})(r,c);
build();solve();draw();api.msg(S.hint||S.how);
return function(){state="over"}}})}
jam({id:"trafficjam",title:"Traffic Jam",depth:12,grad:["#ef4444","#7f1d1d"],desc:"Slide the cars out of the way and drive the red car to the exit on the right.",how:"Tap a car to select it, then tap an empty square in its row or column to slide it there. Cars only move forward and back along their length, and they cannot jump over other cars. Free the red car and drive it to the exit on the right edge."});
jam({id:"trafficjameasy",title:"Traffic Jam: Easy",depth:6,grad:["#4ade80","#14532d"],desc:"Traffic Jam with shorter puzzles, a gentle start.",how:"Tap a car, then tap an empty square along its line to slide it. Clear a path so the red car can reach the exit on the right."});
jam({id:"trafficjamhard",title:"Traffic Jam: Hard",depth:22,grad:["#c084fc","#4c1d95"],desc:"Traffic Jam with long puzzles for a real challenge.",how:"Tap a car, then tap an empty square along its line to slide it. Clear a path so the red car can reach the exit on the right."});
jam({id:"trafficjamar",title:"Traffic Jam in Arabic",depth:12,lv:"مستوى: ",fl:"  ·  حركات: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على عربية عشان تختارها، وبعدين اضغط على مربع فاضي في نفس صفها أو عمودها عشان تتحرك. العربيات بتتحرك لقدام ولورا بس ومبتعديش فوق بعض. فضّي الطريق للعربية الحمرا لحد المخرج على اليمين.",grad:["#2dd4bf","#065f46"],desc:"حرّك العربيات وفضّي الطريق للعربية الحمرا عشان تطلع من المخرج.",how:"اضغط على عربية عشان تختارها، وبعدين اضغط على مربع فاضي في نفس صفها أو عمودها عشان تتحرك. العربيات بتتحرك لقدام ولورا بس ومبتعديش فوق بعض. فضّي الطريق للعربية الحمرا لحد المخرج على اليمين."});
PM.diplomat=[["diplomat", "دبلوماسي"], ["embassy", "سفارة"], ["ambassador", "سفير"], ["passport", "جواز سفر"], ["visa", "تأشيرة"], ["flag", "علم"], ["treaty", "معاهدة"], ["peace", "سلام"], ["meeting", "اجتماع"], ["country", "دولة"], ["language", "لغة"], ["gift", "هدية"], ["speech", "خطاب"], ["guest", "ضيف"], ["polite", "مؤدب"], ["agree", "يوافق"]];
pairmem({id:"pmdiplomat",title:"Memory Match: Diplomat Arabic",icon:"🃏",grad:["#60a5fa", "#1e3a8a"],pairs:PM.diplomat,desc:"Match English diplomat words with their Arabic words in a memory card game.",how:"Tap two cards. If an English diplomat word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.judge=[["judge", "قاضي"], ["court", "محكمة"], ["law", "قانون"], ["case", "قضية"], ["justice", "عدل"], ["witness", "شاهد"], ["trial", "محاكمة"], ["hammer", "مطرقة"], ["verdict", "حكم"], ["lawyer", "محامي"], ["truth", "حقيقة"], ["fair", "عادل"], ["rule", "قاعدة"], ["jury", "محلفين"], ["proof", "دليل"], ["listen", "يسمع"]];
pairmem({id:"pmjudge",title:"Memory Match: Judge Arabic",icon:"🃏",grad:["#a8a29e", "#44403c"],pairs:PM.judge,desc:"Match English judge words with their Arabic words in a memory card game.",how:"Tap two cards. If an English judge word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.mason=[["mason", "بنّا"], ["brick", "طوبة"], ["cement", "أسمنت"], ["sand", "رمل"], ["wall", "حيطة"], ["trowel", "مسطرين"], ["ladder", "سلم"], ["house", "بيت"], ["level", "ميزان"], ["bucket", "جردل"], ["stone", "حجر"], ["build", "يبني"], ["worker", "عامل"], ["floor", "أرضية"], ["roof", "سقف"], ["plaster", "محارة"]];
pairmem({id:"pmmason",title:"Memory Match: Mason Arabic",icon:"🃏",grad:["#f59e0b", "#78350f"],pairs:PM.mason,desc:"Match English mason words with their Arabic words in a memory card game.",how:"Tap two cards. If an English mason word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 58 ---------- */
var QZ_cleaner=[["cleaner", "عامل نظافة"], ["broom", "مقشة"], ["mop", "ممسحة"], ["soap", "صابون"], ["dust", "تراب"], ["bucket", "جردل"], ["sponge", "ليفة"], ["clean", "نضيف"], ["dirty", "وسخ"], ["trash", "زبالة"], ["wash", "يغسل"], ["floor", "أرضية"], ["window", "شباك"], ["gloves", "جوانتي"], ["towel", "فوطة"], ["smell", "ريحة"]];
pk("arabcleaner","Cleaner Words in Arabic Quiz","🧹",["#2dd4bf", "#134e4a"],"بالعربي","Read the cleaner word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_cleaner,function(a){return a+" بالعربي؟"});
var QZ_locksmith=[["locksmith", "حداد مفاتيح"], ["key", "مفتاح"], ["lock", "قفل"], ["door", "باب"], ["safe", "خزنة"], ["copy", "نسخة"], ["open", "يفتح"], ["close", "يقفل"], ["metal", "معدن"], ["code", "كود"], ["chain", "جنزير"], ["alarm", "إنذار"], ["secret", "سر"], ["lost", "ضايع"], ["tool", "عدة"], ["turn", "يلف"]];
pk("arablocksmith","Locksmith Words in Arabic Quiz","🔑",["#facc15", "#713f12"],"بالعربي","Read the locksmith word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_locksmith,function(a){return a+" بالعربي؟"});
var QZ_translator=[["translator", "مترجم"], ["word", "كلمة"], ["language", "لغة"], ["book", "كتاب"], ["meaning", "معنى"], ["sentence", "جملة"], ["dictionary", "قاموس"], ["speak", "يتكلم"], ["write", "يكتب"], ["read", "يقرأ"], ["letter", "حرف"], ["accent", "لهجة"], ["text", "نص"], ["listen", "يسمع"], ["learn", "يتعلم"], ["correct", "صح"]];
pk("arabtranslator","Translator Words in Arabic Quiz","🌐",["#818cf8", "#312e81"],"بالعربي","Read the translator word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_translator,function(a){return a+" بالعربي؟"});
/* ---------- Yin-Yang engine: colour every cell black or white, each colour one connected group, no 2x2 block of one colour ---------- */
function yy(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"☯️",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,level=1,state,sol,given,val,cells=[];
var tbl=el("div");tbl.style.cssText="display:grid;gap:3px;max-width:360px;margin:8px auto 0;touch-action:manipulation";tbl.style.gridTemplateColumns="repeat("+N+",1fr)";w.appendChild(tbl);
var DR=[[-1,0],[1,0],[0,-1],[0,1]];
function inb(r,c){return r>=0&&r<N&&c>=0&&c<N}
function conn(v,col){var tot=0,s=-1,i,k;for(i=0;i<N*N;i++)if(v[i]===col){tot++;if(s<0)s=i}if(tot===0)return false;
var seen={},q=[s],n=0;seen[s]=1;while(q.length){var x=q.pop();n++;var r=(x/N)|0,c=x%N;for(k=0;k<4;k++){var rr=r+DR[k][0],c2=c+DR[k][1];if(!inb(rr,c2))continue;var y=rr*N+c2;if(v[y]===col&&!seen[y]){seen[y]=1;q.push(y)}}}return n===tot}
function mono(v){var r,c,out=[];for(r=0;r<N-1;r++)for(c=0;c<N-1;c++){var a=r*N+c;if(v[a]&&v[a]===v[a+1]&&v[a]===v[a+N]&&v[a]===v[a+N+1])out.push(a)}return out}
function gen(){var v=[],i,r,c;var order=[];for(r=0;r<N;r++)for(c=0;c<N;c++)order.push(r%2?r*N+(N-1-c):r*N+c);
var k=Math.round(N*N*(.35+Math.random()*.3));for(i=0;i<N*N;i++)v.push(0);for(i=0;i<N*N;i++)v[order[i]]=i<k?1:2;
var guard=0,m;while((m=mono(v)).length&&guard++<3000){var a=m[(Math.random()*m.length)|0],cs=[a,a+1,a+N,a+N+1],x=cs[(Math.random()*4)|0];
v[x]=3-v[x];if(!conn(v,1)||!conn(v,2))v[x]=3-v[x]}
if(mono(v).length||!conn(v,1)||!conn(v,2))return null;return v}
function newBoard(){var g,v=null;for(g=0;g<200&&!v;g++)v=gen();
if(!v){v=[];for(var q=0;q<N*N;q++)v.push(q%N<N/2?1:2)}
sol=v;given=[];val=[];for(var i=0;i<N*N;i++){var gv=Math.random()<.32;given.push(gv);val.push(gv?sol[i]:0)}state="play"}
function check(){var i;for(i=0;i<N*N;i++)if(!val[i])return false;return conn(val,1)&&conn(val,2)&&mono(val).length===0}
function render(){var i,f=0;for(i=0;i<N*N;i++){var b=cells[i];if(val[i])f++;
b.innerHTML="";b.style.background="#1e293b";b.style.border=given[i]?"2px solid #fbbf24":"2px solid transparent";
if(val[i]){var d=el("div","","");d.style.cssText="width:78%;aspect-ratio:1;border-radius:50%;margin:auto;background:"+(val[i]===1?"#020617":"#f8fafc")+";border:2px solid "+(val[i]===1?"#64748b":"#94a3b8");b.appendChild(d)}}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Filled: ")+f+"/"+(N*N);
var s=[];for(i=0;i<N*N;i++)if(!given[i])s.push(i+":"+sol[i]);w.dataset.state=state;w.dataset.level=level;w.dataset.sol=s.join(",")}
function tap(i){if(state!=="play"||given[i])return;val[i]=(val[i]+1)%3;sfx("click");render();
if(check()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
for(var i=0;i<N*N;i++)(function(i){var b=el("button","","");b.type="button";b.style.cssText="aspect-ratio:1;min-width:0;padding:0;margin:0;border-radius:8px;cursor:pointer;display:flex";b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i);
newBoard();render();api.msg(S.hint||S.how);
return function(){state="over"}}})}
yy({id:"yinyang",title:"Yin-Yang",n:6,grad:["#64748b","#0f172a"],desc:"Colour every cell black or white so each colour forms one connected group with no 2x2 block of the same colour.",how:"Tap a cell to turn it black, tap again for white, and again to clear it. All black cells must connect into one group and so must all white cells. No 2x2 square may be all one colour. Cells with a gold border are fixed."});
yy({id:"yinyangtiny",title:"Yin-Yang: Tiny",n:5,grad:["#4ade80","#14532d"],desc:"Yin-Yang on a 5x5 board, a gentle start.",how:"Tap a cell to turn it black, tap again for white. Each colour must be one connected group, with no 2x2 block of one colour."});
yy({id:"yinyangbig",title:"Yin-Yang: Big",n:8,grad:["#c084fc","#4c1d95"],desc:"Yin-Yang on an 8x8 board for a bigger challenge.",how:"Tap a cell to turn it black, tap again for white. Each colour must be one connected group, with no 2x2 block of one colour."});
yy({id:"yinyangar",title:"Yin-Yang in Arabic",n:6,lv:"مستوى: ",fl:"  ·  متملي: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على مربع عشان يبقى أسود، واضغط تاني يبقى أبيض، وتاني يتمسح. كل المربعات السودا لازم تتوصل ببعض وكذلك البيضا. ومينفعش يبقى فيه مربع 2×2 كله بلون واحد. المربعات اللي حدودها دهبي ثابتة.",grad:["#2dd4bf","#065f46"],desc:"لوّن كل مربع أسود أو أبيض بحيث كل لون يبقى قطعة واحدة متصلة ومفيش مربع 2×2 بلون واحد.",how:"اضغط على مربع عشان يبقى أسود، واضغط تاني يبقى أبيض، وتاني يتمسح. كل المربعات السودا لازم تتوصل ببعض وكذلك البيضا. ومينفعش يبقى فيه مربع 2×2 كله بلون واحد. المربعات اللي حدودها دهبي ثابتة."});
PM.cleaner=[["cleaner", "عامل نظافة"], ["broom", "مقشة"], ["mop", "ممسحة"], ["soap", "صابون"], ["dust", "تراب"], ["bucket", "جردل"], ["sponge", "ليفة"], ["clean", "نضيف"], ["dirty", "وسخ"], ["trash", "زبالة"], ["wash", "يغسل"], ["floor", "أرضية"], ["window", "شباك"], ["gloves", "جوانتي"], ["towel", "فوطة"], ["smell", "ريحة"]];
pairmem({id:"pmcleaner",title:"Memory Match: Cleaner Arabic",icon:"🃏",grad:["#2dd4bf", "#134e4a"],pairs:PM.cleaner,desc:"Match English cleaner words with their Arabic words in a memory card game.",how:"Tap two cards. If an English cleaner word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.locksmith=[["locksmith", "حداد مفاتيح"], ["key", "مفتاح"], ["lock", "قفل"], ["door", "باب"], ["safe", "خزنة"], ["copy", "نسخة"], ["open", "يفتح"], ["close", "يقفل"], ["metal", "معدن"], ["code", "كود"], ["chain", "جنزير"], ["alarm", "إنذار"], ["secret", "سر"], ["lost", "ضايع"], ["tool", "عدة"], ["turn", "يلف"]];
pairmem({id:"pmlocksmith",title:"Memory Match: Locksmith Arabic",icon:"🃏",grad:["#facc15", "#713f12"],pairs:PM.locksmith,desc:"Match English locksmith words with their Arabic words in a memory card game.",how:"Tap two cards. If an English locksmith word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.translator=[["translator", "مترجم"], ["word", "كلمة"], ["language", "لغة"], ["book", "كتاب"], ["meaning", "معنى"], ["sentence", "جملة"], ["dictionary", "قاموس"], ["speak", "يتكلم"], ["write", "يكتب"], ["read", "يقرأ"], ["letter", "حرف"], ["accent", "لهجة"], ["text", "نص"], ["listen", "يسمع"], ["learn", "يتعلم"], ["correct", "صح"]];
pairmem({id:"pmtranslator",title:"Memory Match: Translator Arabic",icon:"🃏",grad:["#818cf8", "#312e81"],pairs:PM.translator,desc:"Match English translator words with their Arabic words in a memory card game.",how:"Tap two cards. If an English translator word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 59 ---------- */
var QZ_photographer=[["photographer", "مصور"], ["camera", "كاميرا"], ["photo", "صورة"], ["lens", "عدسة"], ["flash", "فلاش"], ["light", "ضوء"], ["frame", "إطار"], ["album", "ألبوم"], ["smile", "ابتسامة"], ["zoom", "تقريب"], ["tripod", "حامل"], ["studio", "استوديو"], ["picture", "لقطة"], ["angle", "زاوية"], ["shadow", "ضل"], ["print", "طباعة"]];
pk("arabphotographer","Photographer Words in Arabic Quiz","📷",["#f472b6", "#831843"],"بالعربي","Read the photographer word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_photographer,function(a){return a+" بالعربي؟"});
var QZ_vet=[["vet", "دكتور بيطري"], ["animal", "حيوان"], ["dog", "كلب"], ["cat", "قطة"], ["cow", "بقرة"], ["horse", "حصان"], ["medicine", "دوا"], ["injection", "حقنة"], ["clinic", "عيادة"], ["sick", "عيان"], ["healthy", "سليم"], ["care", "رعاية"], ["feed", "يأكل"], ["paw", "كف"], ["tail", "ديل"], ["cage", "قفص"]];
pk("arabvet","Vet Words in Arabic Quiz","🐕",["#34d399", "#064e3b"],"بالعربي","Read the vet word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_vet,function(a){return a+" بالعربي؟"});
var QZ_engineer=[["engineer", "مهندس"], ["machine", "ماكينة"], ["plan", "خطة"], ["bridge", "كوبري"], ["tool", "أداة"], ["design", "تصميم"], ["build", "يبني"], ["measure", "يقيس"], ["project", "مشروع"], ["computer", "كمبيوتر"], ["energy", "طاقة"], ["circuit", "دايرة"], ["power", "قوة"], ["engine", "موتور"], ["steel", "صلب"], ["solve", "يحل"]];
pk("arabengineer","Engineer Words in Arabic Quiz","⚙️",["#60a5fa", "#1e3a8a"],"بالعربي","Read the engineer word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_engineer,function(a){return a+" بالعربي؟"});
/* ---------- Word Search engine: find the hidden words in the letter grid ---------- */
var WSB={en:{animals:"LION TIGER ZEBRA HORSE SHEEP MOUSE CAMEL EAGLE SNAKE WHALE PANDA MONKEY DONKEY RABBIT GOAT DUCK".split(" "),
fruits:"APPLE MANGO LEMON GRAPE PEACH GUAVA BANANA ORANGE MELON CHERRY PLUM DATES FIG PEAR".split(" "),
colors:"RED BLUE GREEN BLACK WHITE YELLOW ORANGE PURPLE PINK BROWN GREY GOLD SILVER".split(" "),
school:"BOOK PEN PENCIL DESK CLASS TEACHER LESSON BOARD CHALK BAG RULER EXAM STUDENT".split(" "),
body:"HEAD HAND FOOT EYE NOSE MOUTH EAR ARM LEG KNEE FINGER SHOULDER BACK NECK".split(" "),
food:"BREAD RICE CHEESE EGG MILK FISH SOUP SALAD HONEY BEANS FALAFEL TEA SUGAR".split(" "),
nature:"RIVER MOUNTAIN SEA DESERT FOREST SUN MOON STAR CLOUD RAIN WIND LAKE OCEAN".split(" "),
jobs:"DOCTOR TEACHER FARMER DRIVER BAKER NURSE PILOT TAILOR JUDGE ARTIST COOK GUARD".split(" ")},
ar:{animals:"اسد نمر حصان جمل قطة كلب فيل ثعلب ارنب غزال بقرة حمار".split(" "),
fruits:"تفاح موز مانجو برتقال عنب فراولة بطيخ خوخ رمان تمر جوافة ليمون".split(" "),
colors:"احمر ازرق اخضر اصفر ابيض اسود بنفسجي وردي برتقالي بني رمادي ذهبي".split(" "),
family:"ابي امي اخي اختي جدي جدتي عمي خالي ابن بنت عائلة بيت".split(" "),
nature:"نهر جبل بحر صحراء شجرة شمس قمر نجمة سحاب مطر رياح بحيرة".split(" "),
school:"كتاب قلم مدرس فصل سبورة مسطرة حقيبة امتحان درس مكتب طالب مدرسة".split(" ")}};
var WSN={animals:"Animals",fruits:"Fruits",colors:"Colors",school:"School",body:"Body",food:"Food",nature:"Nature",jobs:"Jobs",family:"Family"};
var WSA={animals:"حيوانات",fruits:"فاكهة",colors:"ألوان",school:"مدرسة",body:"جسم",food:"أكل",nature:"طبيعة",jobs:"مهن",family:"عيلة"};
function wsearch(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🔎",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,level=1,state,grid,words,found,pos,first=-1,cells=[],list;if(S.ar)info.dir="rtl";
var US=Math.min(40,Math.floor((Math.min(330,(window.screen&&screen.width?screen.width:390)-62)-2*(N-1))/N));
var tbl=el("div");tbl.dir="ltr";tbl.style.cssText="display:grid;gap:2px;margin:8px auto 0;touch-action:manipulation;width:"+(US*N+2*(N-1))+"px";tbl.style.gridTemplateColumns="repeat("+N+","+US+"px)";w.appendChild(tbl);
var wl=el("div","");wl.style.cssText="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:10px auto 0;max-width:360px";wl.dir=S.ar?"rtl":"ltr";w.appendChild(wl);
var FILL=S.ar?"ا ب ت ر س م ن ل ه و ي ك ع د ق ح".split(" "):"ABCDEFGHIJKLMNOPRSTUW".split("");
var DIRS=S.dirs;
function pickTheme(){var bank=S.ar?WSB.ar:WSB.en,keys=Object.keys(bank),k=keys[(Math.random()*keys.length)|0];return{k:k,list:bank[k]}}
function gen(){var th=pickTheme(),pool=th.list.filter(function(x){return x.length<=N&&x.length>=3}).sort(function(){return Math.random()-.5}),i,r,c;
var g=[],used=[];for(i=0;i<N*N;i++){g.push("");}
var chosen=[],P=[];
for(var wi=0;wi<pool.length&&chosen.length<S.count;wi++){var wd=pool[wi],chars=Array.from(wd),L=chars.length,placed=false;
for(var t=0;t<200&&!placed;t++){var d=DIRS[(Math.random()*DIRS.length)|0],r0=(Math.random()*N)|0,c0=(Math.random()*N)|0,er=r0+d[0]*(L-1),ec=c0+d[1]*(L-1);
if(er<0||er>=N||ec<0||ec>=N)continue;var ok=true;for(i=0;i<L;i++){var cur=g[(r0+d[0]*i)*N+c0+d[1]*i];if(cur!==""&&cur!==chars[i]){ok=false;break}}
if(!ok)continue;for(i=0;i<L;i++)g[(r0+d[0]*i)*N+c0+d[1]*i]=chars[i];placed=true;chosen.push(wd);P.push([r0,c0,er,ec])}}
for(i=0;i<N*N;i++)if(g[i]==="")g[i]=FILL[(Math.random()*FILL.length)|0];
return{g:g,words:chosen,pos:P,theme:th.k}}
var theme;
function newBoard(){var b=null,t;for(t=0;t<30&&(!b||b.words.length<Math.min(S.count,4));t++)b=gen();grid=b.g;words=b.words;pos=b.pos;theme=b.theme;found=[];for(var i=0;i<words.length;i++)found.push(false);first=-1;state="play"}
var mark={};
function paint(){var i;for(i=0;i<N*N;i++){var b=cells[i];b.textContent=grid[i];b.style.background=mark[i]?"#16a34a":"#1e293b";b.style.color="#f8fafc";b.style.outline=(first===i)?"3px solid #fbbf24":"none"}
wl.innerHTML="";for(i=0;i<words.length;i++){var s=el("span","",words[i]);s.style.cssText="padding:3px 8px;border-radius:12px;font-size:14px;font-weight:700;background:"+(found[i]?"#166534":"#334155")+";color:#fff;"+(found[i]?"text-decoration:line-through;opacity:.7":"");wl.appendChild(s)}
var n=0;for(i=0;i<found.length;i++)if(found[i])n++;
var tn=S.ar?WSA[theme]:WSN[theme];
info.textContent=(S.lv||"Level: ")+level+"  ·  "+tn+"  ·  "+(S.fl||"Found: ")+n+"/"+words.length;
w.dataset.state=state;w.dataset.level=level;var sx=[];for(i=0;i<words.length;i++)if(!found[i])sx.push(pos[i][0]+"-"+pos[i][1]+"-"+pos[i][2]+"-"+pos[i][3]);w.dataset.sol=sx.join(",")}
function tap(i){if(state!=="play")return;sfx("click");
if(first<0){first=i;paint();return}
if(first===i){first=-1;paint();return}
var r1=(first/N)|0,c1=first%N,r2=(i/N)|0,c2=i%N,dr=r2-r1,dc=c2-c1,L=Math.max(Math.abs(dr),Math.abs(dc))+1;
if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))){first=i;paint();return}
var sr=Math.sign(dr),sc=Math.sign(dc),s="",idx=[];for(var k=0;k<L;k++){var ix=(r1+sr*k)*N+c1+sc*k;idx.push(ix);s+=grid[ix]}
var rev=Array.from(s).reverse().join(""),hit=-1;
for(var wi=0;wi<words.length;wi++)if(!found[wi]&&(words[wi]===s||words[wi]===rev))hit=wi;
if(hit>=0){found[hit]=true;for(k=0;k<idx.length;k++)mark[idx[k]]=1;first=-1;sfx("coin");paint();
var all=true;for(k=0;k<found.length;k++)if(!found[k])all=false;
if(all){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;mark={};newBoard();paint()},1800)}}
else{first=i;paint()}}
for(var i=0;i<N*N;i++)(function(i){var b=el("button","","");b.type="button";b.dataset.cell=((i/N)|0)+"-"+(i%N);b.style.cssText="width:"+US+"px;height:"+US+"px;min-width:0;padding:0;margin:0;border:0;border-radius:5px;font-size:"+Math.max(13,Math.floor(US*.5))+"px;font-weight:700;cursor:pointer";b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i);
newBoard();paint();api.msg(S.hint||S.how);
return function(){state="over"}}})}
var WD8=[[0,1],[1,0],[1,1],[0,-1],[-1,0],[1,-1],[-1,1],[-1,-1]];
wsearch({id:"wordsearch",title:"Word Search",n:10,count:8,dirs:WD8.slice(0,5),grad:["#38bdf8","#0c4a6e"],desc:"Find the hidden words in the grid of letters. Words run across, down and diagonally.",how:"Tap the first letter of a word, then tap its last letter. If the letters in between spell one of the listed words, it turns green. Words can run across, down, diagonally, and backwards. Find every word on the list to win."});
wsearch({id:"wordsearchtiny",title:"Word Search: Tiny",n:8,count:5,dirs:WD8.slice(0,2),grad:["#4ade80","#14532d"],desc:"A small 8x8 word search with five words, across and down only.",how:"Tap the first letter of a word, then tap its last letter. Words run across or down. Find all five words."});
wsearch({id:"wordsearchbig",title:"Word Search: Big",n:11,count:10,dirs:WD8,grad:["#c084fc","#4c1d95"],desc:"A big 11x11 word search with ten words in all eight directions.",how:"Tap the first letter of a word, then tap its last letter. Words can run in any of eight directions, backwards too. Find all ten words."});
wsearch({id:"wordsearchar",title:"Word Search in Arabic",n:10,count:8,ar:true,dirs:[[0,-1],[1,0],[1,-1],[0,1],[-1,0]],lv:"مستوى: ",fl:"لقيت: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على أول حرف في الكلمة وبعدين على آخر حرف. لو الحروف اللي بينهم بتكوّن كلمة من القايمة تتلوّن بالأخضر. الكلمات ممكن تكون أفقي أو رأسي أو مائل، ومن اليمين لليسار.",grad:["#2dd4bf","#065f46"],desc:"دوّر على الكلمات العربي المستخبية في شبكة الحروف.",how:"اضغط على أول حرف في الكلمة وبعدين على آخر حرف. لو الحروف اللي بينهم بتكوّن كلمة من القايمة تتلوّن بالأخضر. الكلمات ممكن تكون أفقي أو رأسي أو مائل، ومن اليمين لليسار."});
PM.photographer=[["photographer", "مصور"], ["camera", "كاميرا"], ["photo", "صورة"], ["lens", "عدسة"], ["flash", "فلاش"], ["light", "ضوء"], ["frame", "إطار"], ["album", "ألبوم"], ["smile", "ابتسامة"], ["zoom", "تقريب"], ["tripod", "حامل"], ["studio", "استوديو"], ["picture", "لقطة"], ["angle", "زاوية"], ["shadow", "ضل"], ["print", "طباعة"]];
pairmem({id:"pmphotographer",title:"Memory Match: Photographer Arabic",icon:"🃏",grad:["#f472b6", "#831843"],pairs:PM.photographer,desc:"Match English photographer words with their Arabic words in a memory card game.",how:"Tap two cards. If an English photographer word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.vet=[["vet", "دكتور بيطري"], ["animal", "حيوان"], ["dog", "كلب"], ["cat", "قطة"], ["cow", "بقرة"], ["horse", "حصان"], ["medicine", "دوا"], ["injection", "حقنة"], ["clinic", "عيادة"], ["sick", "عيان"], ["healthy", "سليم"], ["care", "رعاية"], ["feed", "يأكل"], ["paw", "كف"], ["tail", "ديل"], ["cage", "قفص"]];
pairmem({id:"pmvet",title:"Memory Match: Vet Arabic",icon:"🃏",grad:["#34d399", "#064e3b"],pairs:PM.vet,desc:"Match English vet words with their Arabic words in a memory card game.",how:"Tap two cards. If an English vet word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.engineer=[["engineer", "مهندس"], ["machine", "ماكينة"], ["plan", "خطة"], ["bridge", "كوبري"], ["tool", "أداة"], ["design", "تصميم"], ["build", "يبني"], ["measure", "يقيس"], ["project", "مشروع"], ["computer", "كمبيوتر"], ["energy", "طاقة"], ["circuit", "دايرة"], ["power", "قوة"], ["engine", "موتور"], ["steel", "صلب"], ["solve", "يحل"]];
pairmem({id:"pmengineer",title:"Memory Match: Engineer Arabic",icon:"🃏",grad:["#60a5fa", "#1e3a8a"],pairs:PM.engineer,desc:"Match English engineer words with their Arabic words in a memory card game.",how:"Tap two cards. If an English engineer word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 60 ---------- */
var QZ_gardener=[["gardener", "جنايني"], ["garden", "جنينة"], ["flower", "وردة"], ["tree", "شجرة"], ["seed", "بذرة"], ["grass", "حشيش"], ["water", "مية"], ["hose", "خرطوم"], ["shovel", "جاروف"], ["pot", "أصيص"], ["rose", "ورد"], ["leaf", "ورقة"], ["soil", "تربة"], ["grow", "يكبر"], ["bee", "نحلة"], ["sun", "شمس"]];
pk("arabgardener","Gardener Words in Arabic Quiz","🌷",["#4ade80", "#14532d"],"بالعربي","Read the gardener word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_gardener,function(a){return a+" بالعربي؟"});
var QZ_lifeguard=[["lifeguard", "منقذ"], ["beach", "شاطئ"], ["sea", "بحر"], ["wave", "موجة"], ["swim", "يعوم"], ["whistle", "صفارة"], ["rescue", "إنقاذ"], ["sand", "رمل"], ["umbrella", "شمسية"], ["flag", "علم"], ["boat", "مركب"], ["tower", "برج"], ["safe", "آمن"], ["danger", "خطر"], ["float", "يطفو"], ["towel", "فوطة"]];
pk("arablifeguard","Lifeguard Words in Arabic Quiz","🛟",["#f87171", "#7f1d1d"],"بالعربي","Read the lifeguard word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_lifeguard,function(a){return a+" بالعربي؟"});
var QZ_chef=[["chef", "شيف"], ["kitchen", "مطبخ"], ["recipe", "وصفة"], ["knife", "سكينة"], ["pan", "طاسة"], ["pot", "حلة"], ["salt", "ملح"], ["spice", "بهارات"], ["taste", "طعم"], ["fire", "نار"], ["soup", "شوربة"], ["meal", "وجبة"], ["fresh", "طازة"], ["boil", "يغلي"], ["cut", "يقطع"], ["serve", "يقدم"]];
pk("arabchef","Chef Words in Arabic Quiz","👨‍🍳",["#fbbf24", "#78350f"],"بالعربي","Read the chef word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_chef,function(a){return a+" بالعربي؟"});
/* ---------- Tile Connect engine: match identical tiles joined by a path with at most two turns ---------- */
function tconn(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🀄",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
if(S.ar)info.dir="rtl";
var C=S.c,R=S.r,level=1,state,tile,sel=-1,pairs=0,total=0,cells=[],msgT;
var US=Math.min(54,Math.floor((Math.min(340,(window.screen&&screen.width?screen.width:390)-56)-3*(C-1))/C));
var tbl=el("div");tbl.dir="ltr";tbl.style.cssText="display:grid;gap:3px;margin:8px auto 0;touch-action:manipulation;width:"+(US*C+3*(C-1))+"px";tbl.style.gridTemplateColumns="repeat("+C+","+US+"px)";w.appendChild(tbl);
var EM=["🍎","🍊","🍋","🍇","🍉","🍓","🍒","🍌","🍍","🍑","🐶","🐱","🐼","🐷","🐸","🐵","🐰","🐮","🚗","⚽","🌟","🎈","🔔","🍀"];
var AL="ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ع غ ف ق ك ل م ن ه و ي".split(" ");
var SYM=S.ar?AL:EM;
var K=Math.min(SYM.length,Math.max(8,Math.round(R*C/4)));
function P(r,c){return (r+1)*(C+2)+(c+1)}
function empty(r,c,tg){if(r<-1||r>R||c<-1||c>C)return false;if(r<0||r>=R||c<0||c>=C)return true;var i=r*C+c;return tile[i]<0||i===tg}
function conn(a,b){var ar=(a/C)|0,ac=a%C,br=(b/C)|0,bc=b%C,DR=[[-1,0],[1,0],[0,-1],[0,1]],best={},q=[],d,k;
for(d=0;d<4;d++)q.push([ar,ac,d,0]);
var h=0;while(h<q.length){var s=q[h++],r=s[0],c=s[1],dd=s[2],t=s[3],nr=r+DR[dd][0],nc=c+DR[dd][1];
if(nr===br&&nc===bc)return true;
if(!empty(nr,nc,-1))continue;
var key=nr+","+nc+","+dd;if(best[key]!==undefined&&best[key]<=t)continue;best[key]=t;
q.push([nr,nc,dd,t]);if(t<2)for(k=0;k<4;k++)if(k!==dd&&!((k^1)===dd))q.push([nr,nc,k,t+1])}
return false}
function findMove(){var by={},i,j;for(i=0;i<R*C;i++)if(tile[i]>=0)(by[tile[i]]=by[tile[i]]||[]).push(i);
for(var k in by){var l=by[k];for(i=0;i<l.length;i++)for(j=i+1;j<l.length;j++)if(conn(l[i],l[j]))return[l[i],l[j]]}return null}
function newBoard(){var i,list=[];for(i=0;i<R*C/2;i++){var t=i%K;list.push(t,t)}
if(list.length<R*C){list.push(0,0)}
list.sort(function(){return Math.random()-.5});tile=list.slice(0,R*C);sel=-1;pairs=0;total=R*C/2;state="play";
var g=0;while(!findMove()&&g++<50){tile.sort(function(){return Math.random()-.5})}}
function paint(){var i,left=0;for(i=0;i<R*C;i++){var b=cells[i];if(tile[i]<0){b.style.visibility="hidden";continue}left++;b.style.visibility="visible";b.textContent=SYM[tile[i]];
b.style.background=sel===i?"#fbbf24":"#f1f5f9";b.style.color="#0f172a";b.style.outline=sel===i?"3px solid #f59e0b":"none"}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Pairs left: ")+(total-pairs);
var mv=findMove();w.dataset.next=mv?mv[0]+":"+mv[1]:"";w.dataset.state=state;w.dataset.level=level}
function tap(i){if(state!=="play"||tile[i]<0)return;sfx("click");
if(sel<0||sel===i){sel=(sel===i)?-1:i;paint();return}
if(tile[sel]===tile[i]&&conn(sel,i)){tile[sel]=-1;tile[i]=-1;sel=-1;pairs++;sfx("coin");
if(pairs>=total){paint();state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";api.msg((S.win||"Cleared! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();paint()},1800);return}
var g=0;if(!findMove()){var rem=[],j;for(j=0;j<R*C;j++)if(tile[j]>=0)rem.push(tile[j]);
while(g++<80){rem.sort(function(){return Math.random()-.5});var x=0;for(j=0;j<R*C;j++)if(tile[j]>=0)tile[j]=rem[x++];if(findMove())break}
api.msg(S.shuf||"No moves left, so the tiles were shuffled.")}
paint();return}
sel=i;paint()}
for(var i=0;i<R*C;i++)(function(i){var b=el("button","","");b.type="button";b.style.cssText="width:"+US+"px;height:"+US+"px;min-width:0;padding:0;margin:0;border:0;border-radius:8px;font-size:"+Math.floor(US*.6)+"px;line-height:1;cursor:pointer;box-shadow:0 2px 0 #94a3b8";b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i);
newBoard();paint();api.msg(S.hint||S.how);
return function(){state="over"}}})}
tconn({id:"tileconnect",title:"Tile Connect",c:6,r:8,grad:["#f59e0b","#7c2d12"],desc:"Match two identical tiles that can be joined by a line with at most two turns, and clear the board.",how:"Tap a tile, then tap an identical tile. If you can draw a line between them with no more than two turns, without crossing other tiles, both disappear. The line may go around the outside of the board. Clear every tile to win. If no moves are left, the tiles shuffle."});
tconn({id:"tileconnecttiny",title:"Tile Connect: Tiny",c:6,r:6,grad:["#4ade80","#14532d"],desc:"A small 6x6 Tile Connect board, a gentle start.",how:"Tap a tile, then an identical tile that can be joined with at most two turns. Clear all tiles to win."});
tconn({id:"tileconnectbig",title:"Tile Connect: Big",c:8,r:10,grad:["#c084fc","#4c1d95"],desc:"A big 8x10 Tile Connect board with 40 pairs.",how:"Tap a tile, then an identical tile that can be joined with at most two turns. Clear all tiles to win."});
tconn({id:"tileconnectar",title:"Tile Connect in Arabic",c:6,r:8,ar:true,lv:"مستوى: ",fl:"  ·  أزواج متبقية: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",shuf:"مفيش حركات متاحة، فاتخلطت المربعات.",hint:"اضغط على مربع وبعدين مربع تاني زيه. لو تقدر توصل بينهم بخط فيه لفتين بالكتير من غير ما يعدي على مربعات تانية، الاتنين بيختفوا. اللفة ممكن تعدي من برة اللوحة. شيل كل المربعات عشان تكسب.",grad:["#2dd4bf","#065f46"],desc:"طابق الحروف العربي المتشابهة اللي ينفع توصل بينها بخط بلفتين بالكتير.",how:"اضغط على مربع وبعدين مربع تاني زيه. لو تقدر توصل بينهم بخط فيه لفتين بالكتير من غير ما يعدي على مربعات تانية، الاتنين بيختفوا. اللفة ممكن تعدي من برة اللوحة. شيل كل المربعات عشان تكسب."});
PM.gardener=[["gardener", "جنايني"], ["garden", "جنينة"], ["flower", "وردة"], ["tree", "شجرة"], ["seed", "بذرة"], ["grass", "حشيش"], ["water", "مية"], ["hose", "خرطوم"], ["shovel", "جاروف"], ["pot", "أصيص"], ["rose", "ورد"], ["leaf", "ورقة"], ["soil", "تربة"], ["grow", "يكبر"], ["bee", "نحلة"], ["sun", "شمس"]];
pairmem({id:"pmgardener",title:"Memory Match: Gardener Arabic",icon:"🃏",grad:["#4ade80", "#14532d"],pairs:PM.gardener,desc:"Match English gardener words with their Arabic words in a memory card game.",how:"Tap two cards. If an English gardener word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.lifeguard=[["lifeguard", "منقذ"], ["beach", "شاطئ"], ["sea", "بحر"], ["wave", "موجة"], ["swim", "يعوم"], ["whistle", "صفارة"], ["rescue", "إنقاذ"], ["sand", "رمل"], ["umbrella", "شمسية"], ["flag", "علم"], ["boat", "مركب"], ["tower", "برج"], ["safe", "آمن"], ["danger", "خطر"], ["float", "يطفو"], ["towel", "فوطة"]];
pairmem({id:"pmlifeguard",title:"Memory Match: Lifeguard Arabic",icon:"🃏",grad:["#f87171", "#7f1d1d"],pairs:PM.lifeguard,desc:"Match English lifeguard words with their Arabic words in a memory card game.",how:"Tap two cards. If an English lifeguard word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.chef=[["chef", "شيف"], ["kitchen", "مطبخ"], ["recipe", "وصفة"], ["knife", "سكينة"], ["pan", "طاسة"], ["pot", "حلة"], ["salt", "ملح"], ["spice", "بهارات"], ["taste", "طعم"], ["fire", "نار"], ["soup", "شوربة"], ["meal", "وجبة"], ["fresh", "طازة"], ["boil", "يغلي"], ["cut", "يقطع"], ["serve", "يقدم"]];
pairmem({id:"pmchef",title:"Memory Match: Chef Arabic",icon:"🃏",grad:["#fbbf24", "#78350f"],pairs:PM.chef,desc:"Match English chef words with their Arabic words in a memory card game.",how:"Tap two cards. If an English chef word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 61 ---------- */
var QZ_secretary=[["secretary", "سكرتيرة"], ["office", "مكتب"], ["desk", "مكتب"], ["phone", "تليفون"], ["file", "ملف"], ["paper", "ورقة"], ["meeting", "اجتماع"], ["appointment", "ميعاد"], ["email", "إيميل"], ["printer", "طابعة"], ["pen", "قلم"], ["note", "ملاحظة"], ["boss", "مدير"], ["call", "مكالمة"], ["schedule", "جدول"], ["folder", "مجلد"]];
pk("arabsecretary","Secretary Words in Arabic Quiz","🗂️",["#f472b6", "#831843"],"بالعربي","Read the secretary word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_secretary,function(a){return a+" بالعربي؟"});
var QZ_accountant=[["accountant", "محاسب"], ["money", "فلوس"], ["bill", "فاتورة"], ["tax", "ضريبة"], ["report", "تقرير"], ["number", "رقم"], ["total", "إجمالي"], ["profit", "ربح"], ["loss", "خسارة"], ["budget", "ميزانية"], ["calculator", "آلة حاسبة"], ["balance", "رصيد"], ["account", "حساب"], ["salary", "مرتب"], ["cash", "كاش"], ["check", "شيك"]];
pk("arabaccountant","Accountant Words in Arabic Quiz","🧮",["#34d399", "#064e3b"],"بالعربي","Read the accountant word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_accountant,function(a){return a+" بالعربي؟"});
var QZ_journalist=[["journalist", "صحفي"], ["news", "أخبار"], ["newspaper", "جرنال"], ["article", "مقال"], ["interview", "مقابلة"], ["story", "قصة"], ["camera", "كاميرا"], ["question", "سؤال"], ["headline", "عنوان"], ["report", "تقرير"], ["microphone", "ميكروفون"], ["truth", "حقيقة"], ["press", "صحافة"], ["editor", "رئيس تحرير"], ["channel", "قناة"], ["live", "مباشر"]];
pk("arabjournalist","Journalist Words in Arabic Quiz","📰",["#94a3b8", "#1e293b"],"بالعربي","Read the journalist word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_journalist,function(a){return a+" بالعربي؟"});
/* ---------- Bubble Shooter engine: aim, shoot, match three or more ---------- */
function bshoot(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🫧",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
if(S.ar)info.dir="rtl";
var level=1,state,grid,cur,nextC,busy=false,shots=0,score=0;
var AV=Math.min(340,(window.screen&&screen.width?screen.width:390)-50);
var CB=8,BS=Math.floor(AV/(CB+.5)),R=BS/2,RH=BS*.866,W=BS*CB+BS/2,ROWS=10,H=ROWS*RH+R+BS*1.7;
var SX=W/2,SY=H-BS*.8;
var COL=["#ef4444","#3b82f6","#22c55e","#facc15","#a855f7","#f97316"],SYM=["●","■","▲","★","◆","✚"];
var area=el("div");area.dataset.area="1";area.style.cssText="position:relative;margin:8px auto 0;width:"+W+"px;height:"+H+"px;background:#0b1220;border:2px solid #334155;border-radius:10px;overflow:hidden;touch-action:manipulation;cursor:crosshair";w.appendChild(area);
var dl=el("div");dl.style.cssText="position:absolute;left:0;right:0;top:"+((ROWS-1)*RH+R)+"px;border-top:2px dashed rgba(248,113,113,.5)";area.appendChild(dl);
var layer=el("div");layer.style.cssText="position:absolute;left:0;top:0;width:100%;height:100%";area.appendChild(layer);
function cols(r){return r%2?CB-1:CB}
function cx(r,c){return r%2?c*BS+BS:c*BS+R}
function cy(r){return r*RH+R}
function nb(r,c){var o=[[r,c-1],[r,c+1]],k;if(r%2===0)o.push([r-1,c-1],[r-1,c],[r+1,c-1],[r+1,c]);else o.push([r-1,c],[r-1,c+1],[r+1,c],[r+1,c+1]);
return o.filter(function(p){return p[0]>=0&&p[0]<ROWS&&p[1]>=0&&p[1]<cols(p[0])})}
function count(){var n=0;for(var r=0;r<ROWS;r++)for(var c=0;c<cols(r);c++)if(grid[r][c]>=0)n++;return n}
function present(){var s={},r,c,l=[];for(r=0;r<ROWS;r++)for(c=0;c<cols(r);c++)if(grid[r][c]>=0)s[grid[r][c]]=1;for(var k in s)l.push(+k);return l}
function newBoard(){grid=[];var r,c;for(r=0;r<ROWS;r++){grid.push([]);for(c=0;c<cols(r);c++)grid[r].push(r<S.rows?((Math.random()*S.k)|0):-1)}
shots=0;state="play";busy=false;pickNext()}
function pickNext(){var p=present();if(!p.length){nextC=0;return}nextC=p[(Math.random()*p.length)|0];if(Math.random()<.6){for(var r=ROWS-1;r>=0;r--){var cs=[];for(var c=0;c<cols(r);c++)if(grid[r][c]>=0)cs.push(grid[r][c]);if(cs.length){nextC=cs[(Math.random()*cs.length)|0];break}}}}
function bub(x,y,col,id){var b=el("div","",S.shape?SYM[col]:"");b.style.cssText="position:absolute;left:"+(x-R+1)+"px;top:"+(y-R+1)+"px;width:"+(BS-2)+"px;height:"+(BS-2)+"px;border-radius:50%;background:"+COL[col]+";box-shadow:inset 0 -3px 0 rgba(0,0,0,.25),inset 0 3px 0 rgba(255,255,255,.35);color:rgba(255,255,255,.8);font-size:"+Math.floor(BS*.45)+"px;display:flex;align-items:center;justify-content:center;font-weight:800";return b}
function paint(){layer.innerHTML="";var r,c;for(r=0;r<ROWS;r++)for(c=0;c<cols(r);c++)if(grid[r][c]>=0)layer.appendChild(bub(cx(r,c),cy(r),grid[r][c]));
layer.appendChild(bub(SX,SY,nextC));
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Bubbles left: ")+count();
var h=hint();w.dataset.next=h?Math.round(h.tx)+":"+Math.round(h.ty):"";w.dataset.state=state;w.dataset.level=level}
function sim(ang){var vx=Math.cos(ang)*5,vy=-Math.sin(ang)*5,x=SX,y=SY,pts=[[x,y]],i,r,c;
for(i=0;i<500;i++){x+=vx;y+=vy;if(x<R){x=2*R-x;vx=-vx}if(x>W-R){x=2*(W-R)-x;vx=-vx}
var stop=y<=R;if(!stop){for(r=0;r<ROWS&&!stop;r++){if(Math.abs(cy(r)-y)>BS)continue;for(c=0;c<cols(r);c++){if(grid[r][c]>=0){var dx=cx(r,c)-x,dy=cy(r)-y;if(dx*dx+dy*dy<BS*BS*.78){stop=true;break}}}}}
pts.push([x,y]);if(stop)break}
var best=null,bd=1e9;for(r=0;r<ROWS;r++)for(c=0;c<cols(r);c++){if(grid[r][c]>=0)continue;var ok=r===0;if(!ok){var ns=nb(r,c);for(var k=0;k<ns.length;k++)if(grid[ns[k][0]][ns[k][1]]>=0)ok=true}
if(!ok)continue;var ddx=cx(r,c)-x,ddy=cy(r)-y,d=ddx*ddx+ddy*ddy;if(d<bd){bd=d;best=[r,c]}}
return{r:best?best[0]:0,c:best?best[1]:0,pts:pts}}
function group(r,c,col){var seen={},q=[[r,c]],out=[];seen[r+","+c]=1;while(q.length){var p=q.pop();out.push(p);var ns=nb(p[0],p[1]);for(var k=0;k<ns.length;k++){var a=ns[k][0],b=ns[k][1],key=a+","+b;if(!seen[key]&&grid[a][b]===col){seen[key]=1;q.push([a,b])}}}return out}
function hint(){var best=null,a;for(a=20;a<=160;a+=4){var ang=a*Math.PI/180,s=sim(ang);if(grid[s.r][s.c]>=0)continue;grid[s.r][s.c]=nextC;var g=group(s.r,s.c,nextC).length;grid[s.r][s.c]=-1;
if(g>=3&&(!best||g>best.g)){best={g:g,tx:SX+Math.cos(ang)*100,ty:SY-Math.sin(ang)*100}}}
if(!best){var s2=Math.PI/2;best={g:0,tx:SX,ty:SY-100}}return best}
function floating(){var seen={},q=[],r,c;for(c=0;c<cols(0);c++)if(grid[0][c]>=0){seen["0,"+c]=1;q.push([0,c])}
while(q.length){var p=q.pop(),ns=nb(p[0],p[1]);for(var k=0;k<ns.length;k++){var a=ns[k][0],b=ns[k][1],key=a+","+b;if(!seen[key]&&grid[a][b]>=0){seen[key]=1;q.push([a,b])}}}
var out=[];for(r=0;r<ROWS;r++)for(c=0;c<cols(r);c++)if(grid[r][c]>=0&&!seen[r+","+c])out.push([r,c]);return out}
function shoot(ang){if(state!=="play"||busy)return;busy=true;sfx("click");var s=sim(ang),fl=el("div");var col=nextC;
var b=bub(SX,SY,col);b.style.zIndex=3;area.appendChild(b);var i=0;
function step(){i+=2;if(i>=s.pts.length){area.removeChild(b);land();return}var p=s.pts[i];b.style.left=(p[0]-R+1)+"px";b.style.top=(p[1]-R+1)+"px";requestAnimationFrame(step)}
function land(){var r=s.r,c=s.c;if(grid[r][c]>=0){busy=false;paint();return}grid[r][c]=col;shots++;
var g=group(r,c,col);if(g.length>=3||(g.length>=2&&count()<=6)){for(var k=0;k<g.length;k++)grid[g[k][0]][g[k][1]]=-1;var f=floating();for(k=0;k<f.length;k++)grid[f[k][0]][f[k][1]]=-1;score+=g.length+f.length;api.score(score);sfx("coin")}
if(r>=ROWS-1&&grid[r][c]>=0){state="lost";sfx("lose");api.msg(S.lose||"Too low! New board.");paint();setTimeout(function(){newBoard();paint()},1200);return}
if(count()===0){state="won";api.best(level);sfx("win");api.msg((S.win||"Cleared! ")+(S.nx||"Next board loading"));paint();w.dataset.state="won";setTimeout(function(){level++;newBoard();paint()},1800);return}
pickNext();busy=false;paint()}
step()}
area.addEventListener("click",function(e){if(state!=="play"||busy)return;var rc=area.getBoundingClientRect(),x=e.clientX-rc.left,y=e.clientY-rc.top;
var ang=Math.atan2(SY-y,x-SX);var lo=12*Math.PI/180;if(ang<lo)ang=lo;if(ang>Math.PI-lo)ang=Math.PI-lo;shoot(ang)});
newBoard();paint();api.msg(S.hint||S.how);
return function(){state="over"}}})}
bshoot({id:"bubbleshooter",title:"Bubble Shooter",k:5,rows:5,grad:["#3b82f6","#1e3a8a"],desc:"Aim and shoot bubbles. Match three or more of the same colour to pop them and clear the board.",how:"Tap anywhere above the shooter to aim and fire a bubble. Bubbles bounce off the side walls. Three or more bubbles of the same colour touching each other pop, and bubbles left hanging fall too. Clear every bubble to win. Do not let bubbles reach the red line."});
bshoot({id:"bubbleshootereasy",title:"Bubble Shooter: Easy",k:4,rows:4,grad:["#4ade80","#14532d"],desc:"Bubble Shooter with four colours and fewer rows, a gentle start.",how:"Tap above the shooter to aim and fire. Match three or more bubbles of the same colour to pop them. Clear the board to win."});
bshoot({id:"bubbleshooterhard",title:"Bubble Shooter: Hard",k:6,rows:6,shape:true,grad:["#c084fc","#4c1d95"],desc:"Bubble Shooter with six colours and more rows. Each colour has its own shape too.",how:"Tap above the shooter to aim and fire. Match three or more bubbles of the same colour to pop them. Each colour also has its own shape. Clear the board to win."});
bshoot({id:"bubbleshooterar",title:"Bubble Shooter in Arabic",k:5,rows:5,lv:"مستوى: ",fl:"  ·  فقاقيع متبقية: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",lose:"وصلت لتحت! لوحة جديدة.",hint:"اضغط فوق المدفع عشان تصوب وتطلق فقاعة. الفقاقيع بترتد من الحيطان. تلات فقاقيع أو أكتر من نفس اللون وهم لازقين في بعض بيفرقعوا، واللي يفضل متعلق بيقع. فضّي كل الفقاقيع عشان تكسب. متخليش الفقاقيع توصل للخط الأحمر.",grad:["#2dd4bf","#065f46"],desc:"صوّب وطلّق فقاقيع، وفرقع التلاتة أو أكتر من نفس اللون.",how:"اضغط فوق المدفع عشان تصوب وتطلق فقاعة. الفقاقيع بترتد من الحيطان. تلات فقاقيع أو أكتر من نفس اللون وهم لازقين في بعض بيفرقعوا، واللي يفضل متعلق بيقع. فضّي كل الفقاقيع عشان تكسب. متخليش الفقاقيع توصل للخط الأحمر."});
PM.secretary=[["secretary", "سكرتيرة"], ["office", "مكتب"], ["desk", "مكتب"], ["phone", "تليفون"], ["file", "ملف"], ["paper", "ورقة"], ["meeting", "اجتماع"], ["appointment", "ميعاد"], ["email", "إيميل"], ["printer", "طابعة"], ["pen", "قلم"], ["note", "ملاحظة"], ["boss", "مدير"], ["call", "مكالمة"], ["schedule", "جدول"], ["folder", "مجلد"]];
pairmem({id:"pmsecretary",title:"Memory Match: Secretary Arabic",icon:"🃏",grad:["#f472b6", "#831843"],pairs:PM.secretary,desc:"Match English secretary words with their Arabic words in a memory card game.",how:"Tap two cards. If an English secretary word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.accountant=[["accountant", "محاسب"], ["money", "فلوس"], ["bill", "فاتورة"], ["tax", "ضريبة"], ["report", "تقرير"], ["number", "رقم"], ["total", "إجمالي"], ["profit", "ربح"], ["loss", "خسارة"], ["budget", "ميزانية"], ["calculator", "آلة حاسبة"], ["balance", "رصيد"], ["account", "حساب"], ["salary", "مرتب"], ["cash", "كاش"], ["check", "شيك"]];
pairmem({id:"pmaccountant",title:"Memory Match: Accountant Arabic",icon:"🃏",grad:["#34d399", "#064e3b"],pairs:PM.accountant,desc:"Match English accountant words with their Arabic words in a memory card game.",how:"Tap two cards. If an English accountant word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.journalist=[["journalist", "صحفي"], ["news", "أخبار"], ["newspaper", "جرنال"], ["article", "مقال"], ["interview", "مقابلة"], ["story", "قصة"], ["camera", "كاميرا"], ["question", "سؤال"], ["headline", "عنوان"], ["report", "تقرير"], ["microphone", "ميكروفون"], ["truth", "حقيقة"], ["press", "صحافة"], ["editor", "رئيس تحرير"], ["channel", "قناة"], ["live", "مباشر"]];
pairmem({id:"pmjournalist",title:"Memory Match: Journalist Arabic",icon:"🃏",grad:["#94a3b8", "#1e293b"],pairs:PM.journalist,desc:"Match English journalist words with their Arabic words in a memory card game.",how:"Tap two cards. If an English journalist word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 62 ---------- */
var QZ_nurse=[["nurse", "ممرضة"], ["hospital", "مستشفى"], ["patient", "مريض"], ["medicine", "دوا"], ["injection", "حقنة"], ["bandage", "شاش"], ["fever", "حرارة"], ["bed", "سرير"], ["pain", "وجع"], ["care", "رعاية"], ["pill", "حباية"], ["health", "صحة"], ["clinic", "عيادة"]];
pk("arabnurse","Nurse Words in Arabic Quiz","💉",["#f87171", "#7f1d1d"],"بالعربي","Read the nurse word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_nurse,function(a){return a+" بالعربي؟"});
var QZ_pilot=[["pilot", "طيار"], ["plane", "طيارة"], ["airport", "مطار"], ["runway", "مدرج"], ["wing", "جناح"], ["cloud", "سحابة"], ["sky", "سما"], ["flight", "رحلة"], ["landing", "هبوط"], ["passenger", "راكب"], ["ticket", "تذكرة"], ["engine", "موتور"], ["captain", "كابتن"]];
pk("arabpilot","Pilot Words in Arabic Quiz","✈️",["#60a5fa", "#1e3a8a"],"بالعربي","Read the pilot word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_pilot,function(a){return a+" بالعربي؟"});
var QZ_waiter=[["waiter", "جرسون"], ["menu", "قائمة الطعام"], ["table", "ترابيزة"], ["plate", "طبق"], ["fork", "شوكة"], ["knife", "سكينة"], ["spoon", "معلقة"], ["glass", "كوباية"], ["order", "طلب"], ["tip", "بقشيش"], ["bill", "الحساب"], ["soup", "شوربة"], ["dessert", "حلو"]];
pk("arabwaiter","Waiter Words in Arabic Quiz","🍴",["#fbbf24", "#78350f"],"بالعربي","Read the waiter word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_waiter,function(a){return a+" بالعربي؟"});
/* ---------- Kakuro engine: fill runs with digits 1-9, no repeats in a run, matching the clue sums ---------- */
function kakuro(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"➕",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
if(S.ar)info.dir="rtl";
var N=S.n,level=1,state,W,sol,val,sel=-1,runs,hr,vr,cells=[],clue=[];
var US=Math.min(52,Math.floor((Math.min(340,(window.screen&&screen.width?screen.width:390)-56)-2*(N-1))/N));
var tbl=el("div");tbl.dir="ltr";tbl.style.cssText="display:grid;gap:2px;margin:6px auto 0;touch-action:manipulation;width:"+(US*N+2*(N-1))+"px";tbl.style.gridTemplateColumns="repeat("+N+","+US+"px)";w.appendChild(tbl);
var pad=el("div");pad.dir="ltr";pad.style.cssText="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:6px auto 0;max-width:300px";w.appendChild(pad);
function build(){var r,c,i,tries=0;
while(tries++<400){W=[];for(r=0;r<N;r++){W.push([]);for(c=0;c<N;c++)W[r].push(r>0&&c>0&&Math.random()<.74)}
var ch=true;while(ch){ch=false;for(r=1;r<N;r++)for(c=1;c<N;c++)if(W[r][c]){var hl=1,k=c-1;while(k>=1&&W[r][k]){hl++;k--}k=c+1;while(k<N&&W[r][k]){hl++;k++}var vl=1;k=r-1;while(k>=1&&W[k][c]){vl++;k--}k=r+1;while(k<N&&W[k][c]){vl++;k++}if(hl<2||vl<2){W[r][c]=false;ch=true}}}
var n=0;for(r=0;r<N;r++)for(c=0;c<N;c++)if(W[r][c])n++;if(n<N*N*.4)continue;
hr=[];vr=[];runs=[];
for(r=0;r<N;r++){hr.push([]);vr.push([])}
for(r=1;r<N;r++)for(c=1;c<N;c++)if(W[r][c]){if(!W[r][c-1]){var a=[],k2=c;while(k2<N&&W[r][k2]){a.push(r*N+k2);hr[r][k2]=runs.length;k2++}runs.push({cells:a,h:1,at:r*N+c-1})}
if(!W[r-1][c]){var b=[],k3=r;while(k3<N&&W[k3][c]){b.push(k3*N+c);vr[k3][c]=runs.length;k3++}runs.push({cells:b,h:0,at:(r-1)*N+c})}}
var v=[];for(i=0;i<N*N;i++)v.push(0);var steps=0;
var order=[];for(r=0;r<N;r++)for(c=0;c<N;c++)if(W[r][c])order.push(r*N+c);
function ok(p,d){var r0=(p/N)|0,c0=p%N,rs=[runs[hr[r0][c0]],runs[vr[r0][c0]]];for(var q=0;q<2;q++)for(var j=0;j<rs[q].cells.length;j++)if(v[rs[q].cells[j]]===d)return false;return true}
function go(k){if(k===order.length)return true;if(steps++>6000)return false;var p=order[k],ds=[1,2,3,4,5,6,7,8,9].sort(function(){return Math.random()-.5});for(var j=0;j<9;j++){if(ok(p,ds[j])){v[p]=ds[j];if(go(k+1))return true;v[p]=0}}return false}
if(!go(0))continue;
sol=v.slice();clue=[];for(i=0;i<runs.length;i++){var s=0;for(var m=0;m<runs[i].cells.length;m++)s+=sol[runs[i].cells[m]];runs[i].sum=s;clue[runs[i].at]=clue[runs[i].at]||{};clue[runs[i].at][runs[i].h?"h":"d"]=s}
return true}
return false}
function newBoard(){var g=0;while(!build()&&g++<20){}val=[];for(var i=0;i<N*N;i++)val.push(0);sel=-1;state="play"}
function nextEmpty(){for(var i=0;i<N*N;i++)if(W[(i/N)|0][i%N]&&!val[i])return i;return -1}
function bad(i){var r=(i/N)|0,c=i%N;if(!W[r][c]||!val[i])return false;var rs=[runs[hr[r][c]],runs[vr[r][c]]];for(var q=0;q<2;q++){var sum=0,full=true;for(var j=0;j<rs[q].cells.length;j++){var p=rs[q].cells[j];if(p!==i&&val[p]===val[i])return true;if(!val[p])full=false;sum+=val[p]}
if(sum>rs[q].sum||(full&&sum!==rs[q].sum))return true}return false}
function solved(){var i,j;for(i=0;i<N*N;i++)if(W[(i/N)|0][i%N]&&(!val[i]||bad(i)))return false;return true}
function paint(){var i,left=0;for(i=0;i<N*N;i++){var r=(i/N)|0,c=i%N,b=cells[i];if(!W[r][c]){b.style.background="#1e293b";var cl=clue[i]||{};b.innerHTML="";if(cl.h!==undefined||cl.d!==undefined){var t=el("span","",cl.h!==undefined?String(cl.h):"");t.style.cssText="position:absolute;top:2px;right:4px;font-size:"+Math.floor(US*.28)+"px;color:#fde68a;font-weight:700";var u=el("span","",cl.d!==undefined?String(cl.d):"");u.style.cssText="position:absolute;bottom:2px;left:4px;font-size:"+Math.floor(US*.28)+"px;color:#7dd3fc;font-weight:700";b.appendChild(t);b.appendChild(u);b.style.background="linear-gradient(135deg,#1e293b 49%,#475569 50%,#1e293b 51%)"}continue}
if(!val[i])left++;b.textContent=val[i]?String(val[i]):"";b.style.background=sel===i?"#fde68a":"#f1f5f9";b.style.color=bad(i)?"#dc2626":"#0f172a";b.style.outline=sel===i?"3px solid #f59e0b":"none"}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Empty cells: ")+left;
var ne=nextEmpty();w.dataset.next=ne>=0?ne+":"+sol[ne]:"";w.dataset.state=state;w.dataset.level=level}
function put(d){if(state!=="play"||sel<0)return;sfx("click");val[sel]=d;paint();
if(solved()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";api.msg((S.win||"Solved! ")+(S.nx||"Next puzzle loading"));setTimeout(function(){level++;newBoard();paint()},1800)}}
function tap(i){if(state!=="play"||!W[(i/N)|0][i%N])return;sel=(sel===i)?-1:i;sfx("click");paint()}
for(var i=0;i<N*N;i++)(function(i){var b=el("button","","");b.type="button";b.style.cssText="position:relative;width:"+US+"px;height:"+US+"px;min-width:0;padding:0;margin:0;border:0;border-radius:4px;font-size:"+Math.floor(US*.55)+"px;font-weight:700;line-height:1;cursor:pointer";b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i);
for(var d=1;d<=10;d++)(function(d){var b=el("button","",d<10?String(d):"✕");b.type="button";b.dataset.k=d;b.style.cssText="height:36px;min-width:0;padding:0;border:0;border-radius:8px;font-size:20px;font-weight:700;background:"+(d<10?"#334155":"#7f1d1d")+";color:#fff;cursor:pointer";b.onclick=function(){put(d<10?d:0)};pad.appendChild(b)})(d);
newBoard();paint();api.msg(S.hint||S.how);
return function(){state="over"}}})}
kakuro({id:"kakuro",title:"Kakuro",n:6,grad:["#f59e0b","#78350f"],desc:"A cross-sum puzzle. Fill the white cells with digits 1 to 9 so every run adds up to its clue and has no repeats.",how:"Tap a white cell, then tap a digit. The yellow number in a dark cell is the sum of the run to its right, and the blue number is the sum of the run below it. Digits in a run must be different. Fill every white cell correctly to win. Wrong cells turn red."});
kakuro({id:"kakuroeasy",title:"Kakuro: Easy",n:5,grad:["#4ade80","#14532d"],desc:"A small 5x5 Kakuro, a gentle start.",how:"Tap a white cell, then a digit. Each run must add up to its clue with no repeats. Fill all white cells to win."});
kakuro({id:"kakurobig",title:"Kakuro: Big",n:7,grad:["#c084fc","#4c1d95"],desc:"A big 7x7 Kakuro with longer runs.",how:"Tap a white cell, then a digit. Each run must add up to its clue with no repeats. Fill all white cells to win."});
kakuro({id:"kakuroar",title:"Kakuro in Arabic",n:6,ar:true,lv:"مستوى: ",fl:"  ·  خانات فاضية: ",win:"حليتها! ",nx:"اللغز الجديد بيحمل",hint:"اضغط على خانة بيضا وبعدين اضغط رقم. الرقم الأصفر في الخانة الغامقة هو مجموع الصف على يمينها، والأزرق مجموع العمود تحتها. الأرقام في نفس الصف لازم تكون مختلفة. املا كل الخانات البيضا صح عشان تكسب. الخانة الغلط بتتلون أحمر.",grad:["#2dd4bf","#065f46"],desc:"املا الخانات بأرقام من 1 لـ 9 بحيث كل صف يجمع على الرقم المطلوب.",how:"اضغط على خانة بيضا وبعدين اضغط رقم. الرقم الأصفر في الخانة الغامقة هو مجموع الصف على يمينها، والأزرق مجموع العمود تحتها. الأرقام في نفس الصف لازم تكون مختلفة. املا كل الخانات البيضا صح عشان تكسب."});
PM.nurse=[["nurse", "ممرضة"], ["hospital", "مستشفى"], ["patient", "مريض"], ["medicine", "دوا"], ["injection", "حقنة"], ["bandage", "شاش"], ["fever", "حرارة"], ["bed", "سرير"], ["pain", "وجع"], ["care", "رعاية"], ["pill", "حباية"], ["health", "صحة"], ["clinic", "عيادة"]];
pairmem({id:"pmnurse",title:"Memory Match: Nurse Arabic",icon:"🃏",grad:["#f87171", "#7f1d1d"],pairs:PM.nurse,desc:"Match English nurse words with their Arabic words in a memory card game.",how:"Tap two cards. If an English nurse word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.pilot=[["pilot", "طيار"], ["plane", "طيارة"], ["airport", "مطار"], ["runway", "مدرج"], ["wing", "جناح"], ["cloud", "سحابة"], ["sky", "سما"], ["flight", "رحلة"], ["landing", "هبوط"], ["passenger", "راكب"], ["ticket", "تذكرة"], ["engine", "موتور"], ["captain", "كابتن"]];
pairmem({id:"pmpilot",title:"Memory Match: Pilot Arabic",icon:"🃏",grad:["#60a5fa", "#1e3a8a"],pairs:PM.pilot,desc:"Match English pilot words with their Arabic words in a memory card game.",how:"Tap two cards. If an English pilot word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.waiter=[["waiter", "جرسون"], ["menu", "قائمة الطعام"], ["table", "ترابيزة"], ["plate", "طبق"], ["fork", "شوكة"], ["knife", "سكينة"], ["spoon", "معلقة"], ["glass", "كوباية"], ["order", "طلب"], ["tip", "بقشيش"], ["bill", "الحساب"], ["soup", "شوربة"], ["dessert", "حلو"]];
pairmem({id:"pmwaiter",title:"Memory Match: Waiter Arabic",icon:"🃏",grad:["#fbbf24", "#78350f"],pairs:PM.waiter,desc:"Match English waiter words with their Arabic words in a memory card game.",how:"Tap two cards. If an English waiter word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 63 ---------- */
var QZ_cashier=[["cashier", "أمين صندوق"], ["shop", "محل"], ["receipt", "إيصال"], ["price", "سعر"], ["coin", "عملة"], ["change", "فكة"], ["basket", "سلة"], ["barcode", "باركود"], ["discount", "خصم"], ["customer", "زبون"], ["queue", "طابور"], ["bag", "شنطة"], ["pay", "يدفع"]];
pk("arabcashier","Cashier Words in Arabic Quiz","💰",["#a3e635", "#365314"],"بالعربي","Read the cashier word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_cashier,function(a){return a+" بالعربي؟"});
var QZ_miner=[["miner", "عامل منجم"], ["mine", "منجم"], ["gold", "دهب"], ["coal", "فحم"], ["stone", "حجر"], ["helmet", "خوذة"], ["tunnel", "نفق"], ["pickaxe", "فأس"], ["cave", "كهف"], ["iron", "حديد"], ["dust", "تراب"], ["lamp", "لمبة"], ["deep", "عميق"]];
pk("arabminer","Miner Words in Arabic Quiz","⛏️",["#a8a29e", "#292524"],"بالعربي","Read the miner word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_miner,function(a){return a+" بالعربي؟"});
var QZ_singer=[["singer", "مطرب"], ["song", "أغنية"], ["voice", "صوت"], ["stage", "مسرح"], ["concert", "حفلة"], ["microphone", "ميكروفون"], ["music", "موسيقى"], ["band", "فرقة"], ["fan", "معجب"], ["lyrics", "كلمات الأغنية"], ["album", "ألبوم"], ["sing", "يغني"], ["loud", "عالي"]];
pk("arabsinger","Singer Words in Arabic Quiz","🎤",["#e879f9", "#701a75"],"بالعربي","Read the singer word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_singer,function(a){return a+" بالعربي؟"});
/* ---------- Blackjack engine: beat the dealer to 21, grow the bankroll to the goal ---------- */
function bjack(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🃏",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);if(S.ar)info.dir="rtl";
var level=1,chips=100,bet=0,deck=[],ph="bet",P=[],D=[],hide=true,dbl=false,msgT,score=0;
var L=S.L||{hit:"Hit",stand:"Stand",dbl:"Double",dealer:"Dealer",you:"You",bust:"Bust! ",win:"You win! ",lose:"Dealer wins. ",push:"Push. ",bj:"Blackjack! ",broke:"Out of chips. New bankroll of 100.",lvl:"Goal reached! Next level.",pick:"Pick your bet",lv:"Level ",ch:"  ·  Chips: ",gl:"  ·  Goal: "};
var table=el("div");table.style.cssText="background:#14532d;border-radius:14px;padding:10px;margin-top:8px;text-align:center;color:#fff";w.appendChild(table);
var dl=el("div","","");dl.style.cssText="font-size:13px;opacity:.9";var dr=el("div");dr.dir="ltr";dr.style.cssText="display:flex;gap:6px;justify-content:center;min-height:70px;margin:4px 0 8px";
var yl=el("div","","");yl.style.cssText="font-size:13px;opacity:.9";var yr=el("div");yr.dir="ltr";yr.style.cssText="display:flex;gap:6px;justify-content:center;min-height:70px;margin:4px 0";
var ms=el("div","","");ms.style.cssText="min-height:22px;font-weight:700;color:#fde68a;margin-top:4px";
table.appendChild(dl);table.appendChild(dr);table.appendChild(yl);table.appendChild(yr);table.appendChild(ms);
var bar=el("div");bar.dir="ltr";bar.style.cssText="display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap";w.appendChild(bar);
function shuf(){deck=[];for(var r=1;r<=13;r++)for(var s=0;s<4;s++)deck.push([r,s]);deck.sort(function(){return Math.random()-.5})}
function draw(){if(deck.length<12)shuf();return deck.pop()}
function val(h){var t=0,a=0;for(var i=0;i<h.length;i++){var r=h[i][0];if(r===1){a++;t+=11}else t+=r>10?10:r}while(t>21&&a>0){t-=10;a--}return t}
function card(c,down){var d=el("div","",down?"":(["A","2","3","4","5","6","7","8","9","10","J","Q","K"][c[0]-1]+["♠","♥","♦","♣"][c[1]]));var red=!down&&(c[1]===1||c[1]===2);d.style.cssText="width:46px;height:66px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px;box-shadow:0 2px 0 rgba(0,0,0,.3);background:"+(down?"repeating-linear-gradient(45deg,#1d4ed8,#1d4ed8 5px,#1e3a8a 5px,#1e3a8a 10px)":"#fff")+";color:"+(red?"#dc2626":"#0f172a");return d}
function say(t){ms.textContent=t}
function btn(txt,act,fn){var b=el("button","",txt);b.type="button";b.dataset.act=act;b.style.cssText="min-width:74px;height:44px;padding:0 14px;border:0;border-radius:10px;font-size:16px;font-weight:700;background:#334155;color:#fff;cursor:pointer";b.onclick=fn;bar.appendChild(b);return b}
function paint(){dr.innerHTML="";yr.innerHTML="";var i;for(i=0;i<D.length;i++)dr.appendChild(card(D[i],hide&&i===1));for(i=0;i<P.length;i++)yr.appendChild(card(P[i]));
dl.textContent=L.dealer+(D.length?(hide?": "+(D[0][0]===1?11:Math.min(10,D[0][0])):": "+val(D)):"");yl.textContent=L.you+(P.length?": "+val(P):"")+(bet?"  ("+bet+")":"");
info.textContent=L.lv+level+L.ch+chips+L.gl+S.goal;bar.innerHTML="";
if(ph==="bet"){var o=[10,25,50];for(i=0;i<o.length;i++)(function(a){if(a<=chips)btn(String(a),"bet"+a,function(){deal(a)})})(o[i]);if(chips<10)btn(String(chips),"bet"+chips,function(){deal(chips)})}
if(ph==="play"){btn(L.hit,"hit",hit);btn(L.stand,"stand",stand);if(P.length===2&&chips>=bet)btn(L.dbl,"dbl",double)}
var nx="";if(ph==="bet")nx="bet"+Math.min(50,chips);else if(ph==="play")nx=val(P)>=17?"stand":"hit";
w.dataset.next=nx;w.dataset.state=ph;w.dataset.level=level}
function deal(a){if(ph!=="bet")return;sfx("click");bet=a;chips-=a;P=[draw(),draw()];D=[draw(),draw()];hide=true;dbl=false;ph="play";say("");
if(val(P)===21){hide=false;paint();settle()}else paint()}
function hit(){if(ph!=="play")return;sfx("click");P.push(draw());if(val(P)>21){hide=false;paint();settle()}else if(val(P)===21){stand()}else paint()}
function double(){if(ph!=="play")return;chips-=bet;bet*=2;dbl=true;P.push(draw());if(val(P)>21){hide=false;paint();settle()}else stand()}
function stand(){if(ph!=="play")return;hide=false;ph="dealer";paint();(function go(){if(val(D)<17){D.push(draw());paint();setTimeout(go,S.fast?40:350)}else settle()})()}
function settle(){ph="settle";var p=val(P),d=val(D),pb=P.length===2&&p===21,db=D.length===2&&d===21,t,res;
if(p>21){t=L.bust+L.lose;res=0}else if(pb&&!db){t=L.bj+L.win;res=2.5}else if(d>21||p>d){t=L.win;res=2}else if(p===d){t=L.push;res=1}else{t=L.lose;res=0}
if(res>0){chips+=Math.round(bet*res);sfx(res>1?"coin":"click")}else sfx("lose");
bet=0;paint();say(t);w.dataset.state="settle";
setTimeout(function(){if(chips>=S.goal){level++;chips=100;score+=1;api.best(level);api.score(level);sfx("win");say(L.lvl)}else if(chips<=0){chips=100;say(L.broke)}
P=[];D=[];ph="bet";paint()},S.fast?60:1400)}
shuf();paint();say(L.pick);api.msg(S.hint||S.how);
return function(){ph="over"}}})}
bjack({id:"blackjack",title:"Blackjack",goal:200,grad:["#16a34a","#14532d"],desc:"Beat the dealer without going over 21. Grow your chips from 100 to 200 to move up a level.",how:"Pick a bet, then Hit to take a card or Stand to keep your hand. Double takes one more card and doubles your bet. Get closer to 21 than the dealer without going over. The dealer must draw to 17. Blackjack pays 3 to 2. Reach 200 chips to clear the level."});
bjack({id:"blackjackeasy",title:"Blackjack: Easy",goal:150,grad:["#4ade80","#14532d"],desc:"A shorter Blackjack game: reach 150 chips.",how:"Pick a bet, then Hit or Stand. Get closer to 21 than the dealer without going over. Reach 150 chips to clear the level."});
bjack({id:"blackjackhard",title:"Blackjack: Hard",goal:400,grad:["#f87171","#7f1d1d"],desc:"A long Blackjack game: reach 400 chips from 100.",how:"Pick a bet, then Hit, Stand or Double. Get closer to 21 than the dealer without going over. Reach 400 chips to clear the level."});
bjack({id:"blackjackar",title:"Blackjack in Arabic",goal:200,ar:true,L:{hit:"اسحب",stand:"كفاية",dbl:"ضاعف",dealer:"الموزع",you:"إنت",bust:"عدّيت 21! ",win:"كسبت! ",lose:"الموزع كسب. ",push:"تعادل. ",bj:"بلاك جاك! ",broke:"خلصت الفيشات. بدأت بـ 100 جديدة.",lvl:"وصلت للهدف! المستوى الجاي.",pick:"اختار الرهان",lv:"مستوى ",ch:"  ·  الفيشات: ",gl:"  ·  الهدف: "},hint:"اختار رهان، وبعدين اسحب ورقة أو قول كفاية. اقرب من الموزع لـ 21 من غير ما تعدّيها. الموزع بيسحب لحد 17. وصّل فيشاتك لـ 200 عشان تعدّي المستوى.",grad:["#2dd4bf","#065f46"],desc:"اقرب من الموزع لـ 21 من غير ما تعدّيها، ووصّل فيشاتك لـ 200.",how:"اختار رهان، وبعدين اسحب ورقة أو قول كفاية. ضاعف بيسحب ورقة واحدة بس وبيضاعف الرهان. اقرب من الموزع لـ 21 من غير ما تعدّيها. الموزع بيسحب لحد 17. وصّل فيشاتك لـ 200 عشان تعدّي المستوى."});
PM.cashier=[["cashier", "أمين صندوق"], ["shop", "محل"], ["receipt", "إيصال"], ["price", "سعر"], ["coin", "عملة"], ["change", "فكة"], ["basket", "سلة"], ["barcode", "باركود"], ["discount", "خصم"], ["customer", "زبون"], ["queue", "طابور"], ["bag", "شنطة"], ["pay", "يدفع"]];
pairmem({id:"pmcashier",title:"Memory Match: Cashier Arabic",icon:"🃏",grad:["#a3e635", "#365314"],pairs:PM.cashier,desc:"Match English cashier words with their Arabic words in a memory card game.",how:"Tap two cards. If an English cashier word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.miner=[["miner", "عامل منجم"], ["mine", "منجم"], ["gold", "دهب"], ["coal", "فحم"], ["stone", "حجر"], ["helmet", "خوذة"], ["tunnel", "نفق"], ["pickaxe", "فأس"], ["cave", "كهف"], ["iron", "حديد"], ["dust", "تراب"], ["lamp", "لمبة"], ["deep", "عميق"]];
pairmem({id:"pmminer",title:"Memory Match: Miner Arabic",icon:"🃏",grad:["#a8a29e", "#292524"],pairs:PM.miner,desc:"Match English miner words with their Arabic words in a memory card game.",how:"Tap two cards. If an English miner word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.singer=[["singer", "مطرب"], ["song", "أغنية"], ["voice", "صوت"], ["stage", "مسرح"], ["concert", "حفلة"], ["microphone", "ميكروفون"], ["music", "موسيقى"], ["band", "فرقة"], ["fan", "معجب"], ["lyrics", "كلمات الأغنية"], ["album", "ألبوم"], ["sing", "يغني"], ["loud", "عالي"]];
pairmem({id:"pmsinger",title:"Memory Match: Singer Arabic",icon:"🃏",grad:["#e879f9", "#701a75"],pairs:PM.singer,desc:"Match English singer words with their Arabic words in a memory card game.",how:"Tap two cards. If an English singer word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 64 ---------- */
var QZ_florist=[["florist", "بائع ورد"], ["flower", "وردة"], ["rose", "ورد"], ["bouquet", "بوكيه"], ["petal", "بتلة"], ["garden", "جنينة"], ["vase", "فازة"], ["smell", "ريحة"], ["gift", "هدية"], ["seed", "بذرة"], ["leaf", "ورقة شجر"], ["stem", "ساق"], ["water", "ميه"]];
pk("arabflorist","Florist Words in Arabic Quiz","🌹",["#fb7185", "#881337"],"بالعربي","Read the florist word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_florist,function(a){return a+" بالعربي؟"});
var QZ_coach=[["coach", "مدرب"], ["team", "فريق"], ["game", "مباراة"], ["training", "تمرين"], ["whistle", "صفارة"], ["goal", "هدف"], ["player", "لاعب"], ["win", "فوز"], ["run", "جري"], ["field", "ملعب"], ["score", "نتيجة"], ["fast", "سريع"], ["strong", "قوي"]];
pk("arabcoach","Coach Words in Arabic Quiz","📣",["#38bdf8", "#0c4a6e"],"بالعربي","Read the coach word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_coach,function(a){return a+" بالعربي؟"});
var QZ_scientist=[["scientist", "عالم"], ["lab", "معمل"], ["test", "تجربة"], ["atom", "ذرة"], ["microscope", "ميكروسكوب"], ["chemical", "مادة كيميائية"], ["energy", "طاقة"], ["research", "بحث"], ["idea", "فكرة"], ["discovery", "اكتشاف"], ["data", "بيانات"], ["planet", "كوكب"], ["light", "ضوء"]];
pk("arabscientist","Scientist Words in Arabic Quiz","🔬",["#4ade80", "#14532d"],"بالعربي","Read the scientist word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_scientist,function(a){return a+" بالعربي؟"});
/* ---------- Higher or Lower engine: guess if the next card is higher or lower, build a streak ---------- */
function hilo(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🃏",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);if(S.ar)info.dir="rtl";
var L=S.L||{hi:"Higher",lo:"Lower",lv:"Level ",sk:"  ·  Streak: ",gl:"  ·  Goal: ",right:"Right! ",wrong:"Wrong. Streak reset.",tie:"Same rank. No change.",done:"Goal reached! Next level.",pick:"Will the next card be higher or lower?",nxt:"Next card"};
var level=1,streak=0,cur,prev=null,ph="play",best=0;
var table=el("div");table.style.cssText="background:#14532d;border-radius:14px;padding:12px;margin-top:8px;text-align:center;color:#fff";w.appendChild(table);
var row=el("div");row.dir="ltr";row.style.cssText="display:flex;gap:14px;justify-content:center;align-items:center;min-height:100px";
var ms=el("div","","");ms.style.cssText="min-height:22px;font-weight:700;color:#fde68a;margin-top:6px";
table.appendChild(row);table.appendChild(ms);
var bar=el("div");bar.dir="ltr";bar.style.cssText="display:flex;gap:10px;justify-content:center;margin-top:10px";w.appendChild(bar);
var RN=["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
function rnd(){return {r:1+((Math.random()*13)|0),s:(Math.random()*4)|0}}
function card(c,small){var d=el("div","",RN[c.r-1]+["♠","♥","♦","♣"][c.s]);var red=c.s===1||c.s===2;d.style.cssText="width:"+(small?46:72)+"px;height:"+(small?66:104)+"px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:"+(small?17:28)+"px;box-shadow:0 2px 0 rgba(0,0,0,.3);background:#fff;opacity:"+(small?.7:1)+";color:"+(red?"#dc2626":"#0f172a");return d}
function say(t){ms.textContent=t}
function btn(txt,act,fn){var b=el("button","",txt);b.type="button";b.dataset.act=act;b.style.cssText="min-width:120px;height:46px;padding:0 14px;border:0;border-radius:10px;font-size:17px;font-weight:700;background:#334155;color:#fff;cursor:pointer";b.onclick=fn;bar.appendChild(b)}
function paint(){row.innerHTML="";if(prev)row.appendChild(card(prev,true));row.appendChild(card(cur,false));
info.textContent=L.lv+level+L.sk+streak+L.gl+S.goal;bar.innerHTML="";
if(ph==="play"){btn("▲ "+L.hi,"hi",function(){guess(1)});btn("▼ "+L.lo,"lo",function(){guess(-1)})}
w.dataset.next=ph==="play"?(cur.r<=7?"hi":"lo"):"";w.dataset.state=ph;w.dataset.level=level}
function guess(d){if(ph!=="play")return;sfx("click");var n=rnd();prev=cur;cur=n;
if(n.r===prev.r){say(L.tie)}else if((n.r>prev.r)===(d>0)){streak++;sfx("coin");say(L.right);if(streak>=S.goal){ph="won";paint();say(L.done);sfx("win");api.best(level);api.score(level);setTimeout(function(){level++;streak=0;prev=null;cur=rnd();ph="play";say(L.pick);paint()},1500);return}}
else{streak=0;sfx("lose");say(L.wrong)}
paint()}
cur=rnd();paint();say(L.pick);api.msg(S.hint||S.how);
return function(){ph="over"}}})}
hilo({id:"higherlower",title:"Higher or Lower",goal:8,grad:["#16a34a","#14532d"],desc:"Guess if the next card is higher or lower. Win 8 in a row to clear the level.",how:"Look at the card, then tap Higher or Lower to guess the next card. Ace is the lowest and King is the highest. A right guess adds one to your streak, a wrong guess resets it to zero, and the same rank changes nothing. Reach the goal streak to clear the level."});
hilo({id:"higherlowereasy",title:"Higher or Lower: Easy",goal:5,grad:["#4ade80","#14532d"],desc:"A short Higher or Lower game: win 5 in a row.",how:"Tap Higher or Lower to guess the next card. A wrong guess resets your streak. Reach a streak of 5 to clear the level."});
hilo({id:"higherlowerhard",title:"Higher or Lower: Hard",goal:12,grad:["#f87171","#7f1d1d"],desc:"A tough Higher or Lower game: win 12 in a row.",how:"Tap Higher or Lower to guess the next card. A wrong guess resets your streak. Reach a streak of 12 to clear the level."});
hilo({id:"higherlowerar",title:"Higher or Lower in Arabic",goal:8,ar:true,L:{hi:"أعلى",lo:"أقل",lv:"مستوى ",sk:"  ·  السلسلة: ",gl:"  ·  الهدف: ",right:"صح! ",wrong:"غلط. السلسلة رجعت صفر.",tie:"نفس الرقم. مفيش تغيير.",done:"وصلت للهدف! المستوى الجاي.",pick:"الورقة الجاية أعلى ولا أقل؟"},hint:"بص على الورقة، وبعدين اضغط أعلى أو أقل عشان تخمّن الورقة الجاية. الآص هو الأصغر والملك هو الأكبر. التخمين الصح بيزوّد السلسلة، والغلط بيرجّعها صفر، ولو الرقم نفسه مفيش تغيير. وصّل للهدف عشان تعدّي المستوى.",grad:["#2dd4bf","#065f46"],desc:"خمّن الورقة الجاية أعلى ولا أقل، وكسب 8 مرات ورا بعض.",how:"بص على الورقة، وبعدين اضغط أعلى أو أقل عشان تخمّن الورقة الجاية. الآص هو الأصغر والملك هو الأكبر. التخمين الصح بيزوّد السلسلة، والغلط بيرجّعها صفر، ولو الرقم نفسه مفيش تغيير. وصّل للهدف عشان تعدّي المستوى."});
PM.florist=[["florist", "بائع ورد"], ["flower", "وردة"], ["rose", "ورد"], ["bouquet", "بوكيه"], ["petal", "بتلة"], ["garden", "جنينة"], ["vase", "فازة"], ["smell", "ريحة"], ["gift", "هدية"], ["seed", "بذرة"], ["leaf", "ورقة شجر"], ["stem", "ساق"], ["water", "ميه"]];
pairmem({id:"pmflorist",title:"Memory Match: Florist Arabic",icon:"🃏",grad:["#fb7185", "#881337"],pairs:PM.florist,desc:"Match English florist words with their Arabic words in a memory card game.",how:"Tap two cards. If an English florist word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.coach=[["coach", "مدرب"], ["team", "فريق"], ["game", "مباراة"], ["training", "تمرين"], ["whistle", "صفارة"], ["goal", "هدف"], ["player", "لاعب"], ["win", "فوز"], ["run", "جري"], ["field", "ملعب"], ["score", "نتيجة"], ["fast", "سريع"], ["strong", "قوي"]];
pairmem({id:"pmcoach",title:"Memory Match: Coach Arabic",icon:"🃏",grad:["#38bdf8", "#0c4a6e"],pairs:PM.coach,desc:"Match English coach words with their Arabic words in a memory card game.",how:"Tap two cards. If an English coach word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.scientist=[["scientist", "عالم"], ["lab", "معمل"], ["test", "تجربة"], ["atom", "ذرة"], ["microscope", "ميكروسكوب"], ["chemical", "مادة كيميائية"], ["energy", "طاقة"], ["research", "بحث"], ["idea", "فكرة"], ["discovery", "اكتشاف"], ["data", "بيانات"], ["planet", "كوكب"], ["light", "ضوء"]];
pairmem({id:"pmscientist",title:"Memory Match: Scientist Arabic",icon:"🃏",grad:["#4ade80", "#14532d"],pairs:PM.scientist,desc:"Match English scientist words with their Arabic words in a memory card game.",how:"Tap two cards. If an English scientist word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 65 ---------- */
var QZ_artist=[["artist", "فنان"], ["painting", "لوحة"], ["brush", "فرشاة"], ["color", "لون"], ["canvas", "قماش الرسم"], ["paint", "دهان"], ["pencil", "قلم رصاص"], ["draw", "يرسم"], ["gallery", "معرض"], ["picture", "صورة"], ["sketch", "رسمة"], ["frame", "برواز"], ["style", "أسلوب"]];
pk("arabartist","Artist Words in Arabic Quiz","🎨",["#f472b6", "#831843"],"بالعربي","Read the artist word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_artist,function(a){return a+" بالعربي؟"});
var QZ_lawyer=[["lawyer", "محامي"], ["court", "محكمة"], ["law", "قانون"], ["case", "قضية"], ["contract", "عقد"], ["client", "موكل"], ["rights", "حقوق"], ["proof", "دليل"], ["witness", "شاهد"], ["trial", "محاكمة"], ["sign", "يوقّع"], ["fine", "غرامة"], ["defend", "يدافع"]];
pk("arablawyer","Lawyer Words in Arabic Quiz","⚖️",["#94a3b8", "#1e293b"],"بالعربي","Read the lawyer word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_lawyer,function(a){return a+" بالعربي؟"});
var QZ_pharmacist=[["pharmacist", "صيدلي"], ["pharmacy", "صيدلية"], ["medicine", "دوا"], ["tablet", "قرص"], ["syrup", "شراب"], ["cream", "كريم"], ["vitamin", "فيتامين"], ["cough", "كحة"], ["headache", "صداع"], ["dose", "جرعة"], ["prescription", "روشتة"], ["bottle", "إزازة"], ["advice", "نصيحة"]];
pk("arabpharmacist","Pharmacist Words in Arabic Quiz","💊",["#2dd4bf", "#134e4a"],"بالعربي","Read the pharmacist word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_pharmacist,function(a){return a+" بالعربي؟"});
/* ---------- Dominosa engine: split the grid into dominoes so every number pair appears exactly once ---------- */
function domino(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🎲",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);if(S.ar)info.dir="rtl";
var n=S.n,R=n+1,C=n+2,N=R*C,level=1,state,num,sol,partner,col,sel=-1,cells=[];
var US=Math.min(56,Math.floor((Math.min(340,(window.screen&&screen.width?screen.width:390)-56)-3*(C-1))/C));
var tbl=el("div");tbl.dir="ltr";tbl.style.cssText="display:grid;gap:3px;margin:8px auto 0;touch-action:manipulation;width:"+(US*C+3*(C-1))+"px";tbl.style.gridTemplateColumns="repeat("+C+","+US+"px)";w.appendChild(tbl);
var PAL=["#fca5a5","#fdba74","#fde047","#86efac","#67e8f9","#a5b4fc","#f0abfc","#d6d3d1"];
function key(a,b){var x=num[a],y=num[b];return x<y?x+"-"+y:y+"-"+x}
function build(){var g=0,i;
while(true){var cov=[],doms=[];for(i=0;i<N;i++)cov.push(-1);var ok=true;
for(i=0;i<N&&ok;i++){if(cov[i]>=0)continue;var r=(i/C)|0,c=i%C,opts=[];if(c+1<C&&cov[i+1]<0)opts.push(i+1);if(r+1<R&&cov[i+C]<0)opts.push(i+C);if(!opts.length){ok=false;break}var j=opts[(Math.random()*opts.length)|0];cov[i]=j;cov[j]=i;doms.push([i,j])}
if(ok){var pairs=[];for(var a=0;a<=n;a++)for(var b=a;b<=n;b++)pairs.push([a,b]);if(pairs.length!==doms.length)continue;
pairs.sort(function(){return Math.random()-.5});num=[];for(i=0;i<doms.length;i++){var p=pairs[i],sw=Math.random()<.5;num[doms[i][0]]=sw?p[1]:p[0];num[doms[i][1]]=sw?p[0]:p[1]}
sol=doms;return}if(g++>500)throw new Error("tiling")}}
function newBoard(){build();partner=[];col=[];for(var i=0;i<N;i++){partner.push(-1);col.push(-1)}sel=-1;state="play"}
function place(a,b){partner[a]=b;partner[b]=a;var used={},k,nb=[a-1,a+1,a-C,a+C,b-1,b+1,b-C,b+C];for(k=0;k<nb.length;k++){var x=nb[k];if(x>=0&&x<N&&col[x]>=0&&x!==a&&x!==b)used[col[x]]=1}var c=0;while(used[c]&&c<7)c++;col[a]=c;col[b]=c}
function remove(a){var b=partner[a];if(b<0)return;partner[a]=-1;partner[b]=-1;col[a]=-1;col[b]=-1}
function dupSet(){var seen={},d={},i;for(i=0;i<N;i++){var b=partner[i];if(b>i){var k=key(i,b);seen[k]=(seen[k]||[]).concat([i,b])}}for(var k2 in seen)if(seen[k2].length>2)for(i=0;i<seen[k2].length;i++)d[seen[k2][i]]=1;return d}
function solved(){var i,s={},c=0;for(i=0;i<N;i++){if(partner[i]<0)return false;if(partner[i]>i){var k=key(i,partner[i]);if(s[k])return false;s[k]=1;c++}}return c===N/2}
function nextHint(){for(var i=0;i<sol.length;i++){var a=sol[i][0],b=sol[i][1];if(partner[a]!==b){return a+":"+b}}return ""}
function fixWrong(){for(var i=0;i<sol.length;i++){var a=sol[i][0],b=sol[i][1];if(partner[a]!==b){if(partner[a]>=0)remove(a);if(partner[b]>=0)remove(b);return}}}
function paint(){var i,d=dupSet(),left=0;for(i=0;i<N;i++){var b=cells[i];if(partner[i]<0)left++;b.textContent=String(num[i]);b.style.background=partner[i]>=0?PAL[col[i]]:(sel===i?"#fde68a":"#f1f5f9");b.style.outline=d[i]?"3px solid #dc2626":(sel===i?"3px solid #f59e0b":"none");b.style.color="#0f172a"}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Cells left: ")+left;
var h=nextHint();w.dataset.next=h;w.dataset.state=state;w.dataset.level=level}
function tap(i){if(state!=="play")return;sfx("click");
if(partner[i]>=0){remove(i);sel=-1;paint();return}
if(sel<0||sel===i){sel=(sel===i)?-1:i;paint();return}
var dr=Math.abs(((sel/C)|0)-((i/C)|0)),dc=Math.abs(sel%C-i%C);
if(dr+dc===1){place(sel,i);sel=-1;paint();
if(solved()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";api.msg((S.win||"Solved! ")+(S.nx||"Next puzzle loading"));setTimeout(function(){level++;newBoard();paint()},1800)}}
else{sel=i;paint()}}
for(var i=0;i<N;i++)(function(i){var b=el("button","","");b.type="button";b.style.cssText="width:"+US+"px;height:"+US+"px;min-width:0;padding:0;margin:0;border:0;border-radius:8px;font-size:"+Math.floor(US*.55)+"px;font-weight:800;line-height:1;cursor:pointer;box-shadow:0 2px 0 #94a3b8";b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i);
var rb=el("button","",S.clr||"Clear all");rb.type="button";rb.style.cssText="display:block;margin:10px auto 0;height:40px;padding:0 18px;border:0;border-radius:10px;font-size:15px;font-weight:700;background:#334155;color:#fff;cursor:pointer";rb.onclick=function(){if(state!=="play")return;for(var i=0;i<N;i++){partner[i]=-1;col[i]=-1}sel=-1;paint()};w.appendChild(rb);
newBoard();paint();api.msg(S.hint||S.how);
return function(){state="over"}}})}
domino({id:"dominosa",title:"Dominosa",n:3,grad:["#e11d48","#4c0519"],desc:"Split the grid into dominoes so that every pair of numbers from 0 to 3 appears exactly once.",how:"Tap two neighbouring squares to make a domino. The squares hold numbers, and every pair of numbers (like 0-0, 0-1, 2-3) must appear exactly once in the whole grid. Cover every square. Tap a placed domino to remove it. A pair that appears twice gets a red outline."});
domino({id:"dominosaeasy",title:"Dominosa: Easy",n:2,grad:["#4ade80","#14532d"],desc:"A small 3x4 Dominosa with numbers 0 to 2.",how:"Tap two neighbouring squares to make a domino. Every pair of numbers must appear exactly once. Cover every square to win."});
domino({id:"dominosabig",title:"Dominosa: Big",n:4,grad:["#c084fc","#4c1d95"],desc:"A bigger 5x6 Dominosa with numbers 0 to 4.",how:"Tap two neighbouring squares to make a domino. Every pair of numbers must appear exactly once. Cover every square to win."});
domino({id:"dominosaar",title:"Dominosa in Arabic",n:3,ar:true,clr:"مسح الكل",lv:"مستوى: ",fl:"  ·  خانات فاضية: ",win:"حليتها! ",nx:"اللغز الجديد بيحمل",hint:"اضغط على خانتين جنب بعض عشان تعمل دومينو. في أرقام جوه الخانات، وكل زوج أرقام (زي 0-0 و0-1 و2-3) لازم يظهر مرة واحدة بس في اللوحة كلها. غطي كل الخانات. اضغط على دومينو موجود عشان تشيله. الزوج اللي بيتكرر بيطلع له إطار أحمر.",grad:["#2dd4bf","#065f46"],desc:"قسّم اللوحة لدومينو بحيث كل زوج أرقام يظهر مرة واحدة.",how:"اضغط على خانتين جنب بعض عشان تعمل دومينو. في أرقام جوه الخانات، وكل زوج أرقام (زي 0-0 و0-1 و2-3) لازم يظهر مرة واحدة بس في اللوحة كلها. غطي كل الخانات. اضغط على دومينو موجود عشان تشيله. الزوج اللي بيتكرر بيطلع له إطار أحمر."});
PM.artist=[["artist", "فنان"], ["painting", "لوحة"], ["brush", "فرشاة"], ["color", "لون"], ["canvas", "قماش الرسم"], ["paint", "دهان"], ["pencil", "قلم رصاص"], ["draw", "يرسم"], ["gallery", "معرض"], ["picture", "صورة"], ["sketch", "رسمة"], ["frame", "برواز"], ["style", "أسلوب"]];
pairmem({id:"pmartist",title:"Memory Match: Artist Arabic",icon:"🃏",grad:["#f472b6", "#831843"],pairs:PM.artist,desc:"Match English artist words with their Arabic words in a memory card game.",how:"Tap two cards. If an English artist word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.lawyer=[["lawyer", "محامي"], ["court", "محكمة"], ["law", "قانون"], ["case", "قضية"], ["contract", "عقد"], ["client", "موكل"], ["rights", "حقوق"], ["proof", "دليل"], ["witness", "شاهد"], ["trial", "محاكمة"], ["sign", "يوقّع"], ["fine", "غرامة"], ["defend", "يدافع"]];
pairmem({id:"pmlawyer",title:"Memory Match: Lawyer Arabic",icon:"🃏",grad:["#94a3b8", "#1e293b"],pairs:PM.lawyer,desc:"Match English lawyer words with their Arabic words in a memory card game.",how:"Tap two cards. If an English lawyer word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.pharmacist=[["pharmacist", "صيدلي"], ["pharmacy", "صيدلية"], ["medicine", "دوا"], ["tablet", "قرص"], ["syrup", "شراب"], ["cream", "كريم"], ["vitamin", "فيتامين"], ["cough", "كحة"], ["headache", "صداع"], ["dose", "جرعة"], ["prescription", "روشتة"], ["bottle", "إزازة"], ["advice", "نصيحة"]];
pairmem({id:"pmpharmacist",title:"Memory Match: Pharmacist Arabic",icon:"🃏",grad:["#2dd4bf", "#134e4a"],pairs:PM.pharmacist,desc:"Match English pharmacist words with their Arabic words in a memory card game.",how:"Tap two cards. If an English pharmacist word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 66 ---------- */
var QZ_tourist=[["tourist", "سايح"], ["travel", "سفر"], ["map", "خريطة"], ["passport", "جواز سفر"], ["suitcase", "شنطة سفر"], ["hotel", "فندق"], ["camera", "كاميرا"], ["beach", "شاطئ"], ["guide", "مرشد"], ["trip", "رحلة"], ["visit", "زيارة"], ["souvenir", "تذكار"], ["city", "مدينة"]];
pk("arabtourist","Tourist Words in Arabic Quiz","🧳",["#38bdf8", "#0c4a6e"],"بالعربي","Read the tourist word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_tourist,function(a){return a+" بالعربي؟"});
var QZ_clown=[["clown", "مهرج"], ["circus", "سيرك"], ["nose", "مناخير"], ["joke", "نكتة"], ["laugh", "ضحك"], ["balloon", "بالون"], ["hat", "طاقية"], ["funny", "مضحك"], ["show", "عرض"], ["trick", "خدعة"], ["smile", "ابتسامة"], ["shoes", "جزمة"], ["party", "حفلة"]];
pk("arabclown","Clown Words in Arabic Quiz","🎪",["#f87171", "#7f1d1d"],"بالعربي","Read the clown word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_clown,function(a){return a+" بالعربي؟"});
var QZ_dancer=[["dancer", "راقص"], ["dance", "رقص"], ["music", "موسيقى"], ["step", "خطوة"], ["rhythm", "إيقاع"], ["stage", "مسرح"], ["turn", "لفة"], ["jump", "نطة"], ["dress", "فستان"], ["partner", "شريك"], ["class", "حصة"], ["move", "حركة"], ["slow", "بطيء"]];
pk("arabdancer","Dancer Words in Arabic Quiz","💃",["#e879f9", "#701a75"],"بالعربي","Read the dancer word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_dancer,function(a){return a+" بالعربي؟"});
/* ---------- Color Lines engine: move balls along open paths to make lines of five ---------- */
function clines(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🔴",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);if(S.ar)info.dir="rtl";
var N=S.n,K=S.k,LEN=S.len,level=1,state,g,sel=-1,cleared=0,upcoming=[],cells=[],score=0,busy=false;
var US=Math.min(46,Math.floor((Math.min(340,(window.screen&&screen.width?screen.width:390)-56)-2*(N-1))/N));
var prevEl=el("div","","");prevEl.dir="ltr";prevEl.style.cssText="display:flex;gap:6px;justify-content:center;align-items:center;margin-top:6px;font-size:13px";w.appendChild(prevEl);
var tbl=el("div");tbl.dir="ltr";tbl.style.cssText="display:grid;gap:2px;margin:6px auto 0;touch-action:manipulation;width:"+(US*N+2*(N-1))+"px";tbl.style.gridTemplateColumns="repeat("+N+","+US+"px)";w.appendChild(tbl);
var COL=["#ef4444","#3b82f6","#22c55e","#eab308","#a855f7","#f97316","#06b6d4"];
var SH=["●","■","▲","◆","★","✚","♥"];
function empties(){var l=[];for(var i=0;i<N*N;i++)if(g[i]<0)l.push(i);return l}
function spawn(){var i,c;for(i=0;i<upcoming.length;i++){var e=empties();if(!e.length)return false;g[e[(Math.random()*e.length)|0]]=upcoming[i]}
upcoming=[];for(i=0;i<3;i++)upcoming.push((Math.random()*K)|0);return true}
function lineSet(p,col){var r=(p/N)|0,c=p%N,D=[[0,1],[1,0],[1,1],[1,-1]],out={},k;for(k=0;k<4;k++){var line=[p],dr=D[k][0],dc=D[k][1],x=r+dr,y=c+dc;while(x>=0&&x<N&&y>=0&&y<N&&g[x*N+y]===col){line.push(x*N+y);x+=dr;y+=dc}x=r-dr;y=c-dc;while(x>=0&&x<N&&y>=0&&y<N&&g[x*N+y]===col){line.push(x*N+y);x-=dr;y-=dc}if(line.length>=LEN)for(var j=0;j<line.length;j++)out[line[j]]=1}return out}
function clearAround(p){var col=g[p];if(col<0)return 0;var s=lineSet(p,col),n=0;for(var k in s){g[k]=-1;n++}return n}
function reach(from){var seen={},q=[from],h=0;seen[from]=1;while(h<q.length){var p=q[h++],r=(p/N)|0,c=p%N,nb=[];if(r>0)nb.push(p-N);if(r<N-1)nb.push(p+N);if(c>0)nb.push(p-1);if(c<N-1)nb.push(p+1);for(var i=0;i<nb.length;i++){var x=nb[i];if(!seen[x]&&g[x]<0){seen[x]=1;q.push(x)}}}delete seen[from];return seen}
function runLen(p,col){var r=(p/N)|0,c=p%N,D=[[0,1],[1,0],[1,1],[1,-1]],m=1;for(var k=0;k<4;k++){var n=1,x=r+D[k][0],y=c+D[k][1];while(x>=0&&x<N&&y>=0&&y<N&&g[x*N+y]===col){n++;x+=D[k][0];y+=D[k][1]}x=r-D[k][0];y=c-D[k][1];while(x>=0&&x<N&&y>=0&&y<N&&g[x*N+y]===col){n++;x-=D[k][0];y-=D[k][1]}if(n>m)m=n}return m}
function hint(){var best=null,i;for(i=0;i<N*N;i++)if(g[i]>=0){var rc=reach(i),col=g[i];for(var t in rc){t=+t;g[i]=-1;g[t]=col;var sc=runLen(t,col),s2=lineSet(t,col),n=0;for(var k in s2)n++;g[t]=-1;g[i]=col;var before=runLen(i,col);var v=n?100+n:sc*2-(before>1?before:0)+Math.random();if(!best||v>best.v)best={v:v,m:i+":"+t}}}
return best?best.m:""}
function newBoard(){g=[];for(var i=0;i<N*N;i++)g.push(-1);upcoming=[];for(i=0;i<3;i++)upcoming.push((Math.random()*K)|0);spawn();spawn();cleared=0;sel=-1;state="play";busy=false}
function paint(){var i;for(i=0;i<N*N;i++){var b=cells[i];b.style.background=sel===i?"#fde68a":"#1e293b";if(g[i]>=0){b.textContent=SH[g[i]];b.style.color=COL[g[i]];b.style.fontSize=Math.floor(US*.78)+"px"}else b.textContent=""}
prevEl.innerHTML="";var t=el("span","",S.nx2||"Next: ");prevEl.appendChild(t);for(i=0;i<upcoming.length;i++){var s=el("span","",SH[upcoming[i]]);s.style.cssText="color:"+COL[upcoming[i]]+";font-size:20px";prevEl.appendChild(s)}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Cleared: ")+cleared+"/"+S.goal;
w.dataset.next=state==="play"?hint():"";w.dataset.state=state;w.dataset.level=level}
function tap(i){if(state!=="play")return;sfx("click");
if(g[i]>=0){sel=(sel===i)?-1:i;paint();return}
if(sel<0)return;var rc=reach(sel);if(!rc[i]){api.msg(S.blocked||"No open path there.");return}
var col=g[sel];g[sel]=-1;g[i]=col;sel=-1;var n=clearAround(i);
if(n>0){cleared+=n;score+=n;api.score(score);sfx("coin");
if(cleared>=S.goal){state="won";paint();api.best(level);sfx("win");w.dataset.state="won";api.msg((S.win||"Goal reached! ")+(S.nx||"Next board loading"));setTimeout(function(){level++;newBoard();paint()},1800);return}
paint();return}
var ok=spawn();
for(var k=0;k<N*N;k++)if(g[k]>=0){var m=clearAround(k);if(m){cleared+=m;score+=m;api.score(score)}}
if(!ok||empties().length===0){state="over";paint();sfx("lose");api.msg(S.full||"Board full. New board.");setTimeout(function(){newBoard();paint()},1500);return}
paint()}
for(var i=0;i<N*N;i++)(function(i){var b=el("button","","");b.type="button";b.style.cssText="width:"+US+"px;height:"+US+"px;min-width:0;padding:0;margin:0;border:0;border-radius:6px;line-height:1;cursor:pointer";b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i);
newBoard();paint();api.msg(S.hint||S.how);
return function(){state="stop"}}})}
clines({id:"colorlines",title:"Color Lines",n:9,k:5,len:5,goal:25,grad:["#3b82f6","#1e1b4b"],desc:"Move balls on a 9x9 board to line up five of the same colour and clear them.",how:"Tap a ball, then tap an empty square it can reach by a path through empty squares. Make a row, column or diagonal of five or more of the same shape and colour to clear it. If you do not clear anything, three new balls appear. The next three are shown above the board. Clear the goal number of balls to win. If the board fills up, it restarts."});
clines({id:"colorlineseasy",title:"Color Lines: Easy",n:7,k:4,len:4,goal:12,grad:["#4ade80","#14532d"],desc:"A small 7x7 Color Lines with four colours and lines of four.",how:"Tap a ball, then an empty square it can reach. Line up four of the same colour to clear them. Clear the goal number of balls to win."});
clines({id:"colorlineshard",title:"Color Lines: Hard",n:9,k:7,len:5,goal:40,grad:["#f87171","#7f1d1d"],desc:"Color Lines with seven colours and shapes. Lines of five.",how:"Tap a ball, then an empty square it can reach. Line up five of the same colour to clear them. Each colour has its own shape. Clear the goal number of balls to win."});
clines({id:"colorlinesar",title:"Color Lines in Arabic",n:9,k:5,len:5,goal:25,ar:true,nx2:"الجاي: ",lv:"مستوى: ",fl:"  ·  اتشال: ",win:"وصلت للهدف! ",nx:"اللوحة الجديدة بتحمل",blocked:"مفيش طريق مفتوح هناك.",full:"اللوحة اتملت. لوحة جديدة.",hint:"اضغط على كورة، وبعدين اضغط على خانة فاضية تقدر توصلها من طريق فاضي. رتّب خمس كور من نفس اللون في صف أو عمود أو قطر عشان يتشالوا. لو ما شلتش حاجة بيظهر تلات كور جداد، وهتشوف الجداد فوق اللوحة. شيل العدد المطلوب عشان تكسب.",grad:["#2dd4bf","#065f46"],desc:"حرّك الكور ورتّب خمسة من نفس اللون عشان يتشالوا.",how:"اضغط على كورة، وبعدين اضغط على خانة فاضية تقدر توصلها من طريق فاضي. رتّب خمس كور من نفس اللون في صف أو عمود أو قطر عشان يتشالوا. لو ما شلتش حاجة بيظهر تلات كور جداد، وهتشوف الجداد فوق اللوحة. شيل العدد المطلوب عشان تكسب."});
PM.tourist=[["tourist", "سايح"], ["travel", "سفر"], ["map", "خريطة"], ["passport", "جواز سفر"], ["suitcase", "شنطة سفر"], ["hotel", "فندق"], ["camera", "كاميرا"], ["beach", "شاطئ"], ["guide", "مرشد"], ["trip", "رحلة"], ["visit", "زيارة"], ["souvenir", "تذكار"], ["city", "مدينة"]];
pairmem({id:"pmtourist",title:"Memory Match: Tourist Arabic",icon:"🃏",grad:["#38bdf8", "#0c4a6e"],pairs:PM.tourist,desc:"Match English tourist words with their Arabic words in a memory card game.",how:"Tap two cards. If an English tourist word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.clown=[["clown", "مهرج"], ["circus", "سيرك"], ["nose", "مناخير"], ["joke", "نكتة"], ["laugh", "ضحك"], ["balloon", "بالون"], ["hat", "طاقية"], ["funny", "مضحك"], ["show", "عرض"], ["trick", "خدعة"], ["smile", "ابتسامة"], ["shoes", "جزمة"], ["party", "حفلة"]];
pairmem({id:"pmclown",title:"Memory Match: Clown Arabic",icon:"🃏",grad:["#f87171", "#7f1d1d"],pairs:PM.clown,desc:"Match English clown words with their Arabic words in a memory card game.",how:"Tap two cards. If an English clown word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.dancer=[["dancer", "راقص"], ["dance", "رقص"], ["music", "موسيقى"], ["step", "خطوة"], ["rhythm", "إيقاع"], ["stage", "مسرح"], ["turn", "لفة"], ["jump", "نطة"], ["dress", "فستان"], ["partner", "شريك"], ["class", "حصة"], ["move", "حركة"], ["slow", "بطيء"]];
pairmem({id:"pmdancer",title:"Memory Match: Dancer Arabic",icon:"🃏",grad:["#e879f9", "#701a75"],pairs:PM.dancer,desc:"Match English dancer words with their Arabic words in a memory card game.",how:"Tap two cards. If an English dancer word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 67 ---------- */
var QZ_poet=[["poet", "شاعر"], ["poem", "قصيدة"], ["verse", "بيت شعر"], ["rhyme", "قافية"], ["pen", "قلم"], ["ink", "حبر"], ["love", "حب"], ["heart", "قلب"], ["moon", "قمر"], ["dream", "حلم"], ["word", "كلمة"], ["book", "كتاب"], ["read", "يقرأ"]];
pk("arabpoet","Poet Words in Arabic Quiz","📜",["#a78bfa", "#4c1d95"],"بالعربي","Read the poet word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_poet,function(a){return a+" بالعربي؟"});
var QZ_nanny=[["nanny", "جليسة أطفال"], ["baby", "بيبي"], ["toy", "لعبة"], ["milk", "لبن"], ["sleep", "نوم"], ["story", "حكاية"], ["bath", "حمام"], ["diaper", "حفاضة"], ["cry", "يعيط"], ["play", "يلعب"], ["lullaby", "تهويدة"], ["bottle", "رضاعة"], ["kind", "طيب"]];
pk("arabnanny","Nanny Words in Arabic Quiz","🍼",["#fbcfe8", "#9d174d"],"بالعربي","Read the nanny word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_nanny,function(a){return a+" بالعربي؟"});
var QZ_actor=[["actor", "ممثل"], ["film", "فيلم"], ["role", "دور"], ["script", "سيناريو"], ["scene", "مشهد"], ["camera", "كاميرا"], ["director", "مخرج"], ["costume", "ملابس التمثيل"], ["stage", "مسرح"], ["star", "نجم"], ["audience", "جمهور"], ["drama", "دراما"], ["mask", "قناع"]];
pk("arabactor","Actor Words in Arabic Quiz","🎭",["#fbbf24", "#78350f"],"بالعربي","Read the actor word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_actor,function(a){return a+" بالعربي؟"});
/* ---------- Twist engine: tap a 2x2 block to rotate it clockwise and sort the numbers ---------- */
function twist(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🔄",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);if(S.ar)info.dir="rtl";
var N=S.n,level=1,state,g,moves=0,plan,cells=[],hover=-1;
var US=Math.min(62,Math.floor((Math.min(340,(window.screen&&screen.width?screen.width:390)-56)-3*(N-1))/N));
var tbl=el("div");tbl.dir="ltr";tbl.style.cssText="display:grid;gap:3px;margin:8px auto 0;touch-action:manipulation;width:"+(US*N+3*(N-1))+"px";tbl.style.gridTemplateColumns="repeat("+N+","+US+"px)";w.appendChild(tbl);
function rot(r,c){var a=r*N+c,b=a+1,d=a+N,e=d+1,t=g[d];g[d]=g[e];g[e]=g[b];g[b]=g[a];g[a]=t}
function blk(i){var r=(i/N)|0,c=i%N;if(r>N-2)r=N-2;if(c>N-2)c=N-2;return r*N+c}
function newBoard(){g=[];for(var i=0;i<N*N;i++)g.push(i+1);var seq=[],k,steps=S.mix,last=-1;
for(k=0;k<steps;k++){var r,c,b;do{r=(Math.random()*(N-1))|0;c=(Math.random()*(N-1))|0;b=r*N+c}while(b===last);last=b;var t=1+((Math.random()*3)|0);for(var j=0;j<t;j++)rot(r,c);seq.push([b,t])}
plan=[];for(k=seq.length-1;k>=0;k--)for(var q=0;q<4-seq[k][1];q++)plan.push(seq[k][0]);
var done=true;for(k=0;k<N*N;k++)if(g[k]!==k+1)done=false;if(done)return newBoard();
moves=0;state="play"}
function sorted(){for(var i=0;i<N*N;i++)if(g[i]!==i+1)return false;return true}
function paint(){var i;for(i=0;i<N*N;i++){var b=cells[i],v=g[i];b.textContent=String(v);b.style.background="hsl("+Math.round((v-1)*360/(N*N))+",70%,"+(v===i+1?"72%":"86%")+")";b.style.outline=v===i+1?"3px solid #16a34a":"none";b.style.color="#0f172a"}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Moves: ")+moves;
w.dataset.next=(plan&&plan.length&&state==="play")?String(plan[0]):"";w.dataset.state=state;w.dataset.level=level}
function tap(i){if(state!=="play")return;sfx("click");var b=blk(i);rot((b/N)|0,b%N);moves++;
if(plan&&plan.length&&plan[0]===b)plan.shift();else plan=null;
paint();
if(sorted()){state="won";api.best(level);api.score(Math.max(1,S.mix*3-moves));sfx("win");w.dataset.state="won";api.msg((S.win||"Sorted! ")+(S.nx||"Next puzzle loading"));setTimeout(function(){level++;newBoard();paint()},1800)}}
for(var i=0;i<N*N;i++)(function(i){var b=el("button","","");b.type="button";b.style.cssText="width:"+US+"px;height:"+US+"px;min-width:0;padding:0;margin:0;border:0;border-radius:8px;font-size:"+Math.floor(US*.5)+"px;font-weight:800;line-height:1;cursor:pointer;box-shadow:0 2px 0 rgba(0,0,0,.25)";b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(i);
newBoard();paint();api.msg(S.hint||S.how);
return function(){state="stop"}}})}
twist({id:"twist4",title:"Twist 4x4",n:4,mix:16,grad:["#f59e0b","#7c2d12"],desc:"Rotate 2x2 blocks to put the numbers 1 to 16 in order.",how:"Tap any square to rotate the 2x2 block that contains it by a quarter turn clockwise. Put the numbers in order from 1 at the top left to the last number at the bottom right. Squares in the right place get a green outline."});
twist({id:"twist3",title:"Twist 3x3",n:3,mix:8,grad:["#4ade80","#14532d"],desc:"A small 3x3 Twist: rotate 2x2 blocks to sort 1 to 9.",how:"Tap a square to rotate its 2x2 block clockwise. Put the numbers in order from 1 at the top left. Squares in the right place get a green outline."});
twist({id:"twist5",title:"Twist 5x5",n:5,mix:26,grad:["#c084fc","#4c1d95"],desc:"A big 5x5 Twist with 25 numbers to sort.",how:"Tap a square to rotate its 2x2 block clockwise. Put the numbers in order from 1 at the top left. Squares in the right place get a green outline."});
twist({id:"twistar",title:"Twist in Arabic",n:4,mix:16,ar:true,lv:"مستوى: ",fl:"  ·  حركات: ",win:"رتبتها! ",nx:"اللغز الجديد بيحمل",hint:"اضغط على أي مربع عشان تلف المربعات الأربعة اللي حواليه ربع لفة في اتجاه عقارب الساعة. رتّب الأرقام من 1 فوق الشمال لحد آخر رقم تحت اليمين. المربع في مكانه الصح بيتحط له إطار أخضر.",grad:["#2dd4bf","#065f46"],desc:"لف مجموعات من أربع مربعات عشان ترتب الأرقام من 1 لـ 16.",how:"اضغط على أي مربع عشان تلف المربعات الأربعة اللي حواليه ربع لفة في اتجاه عقارب الساعة. رتّب الأرقام من 1 فوق الشمال لحد آخر رقم تحت اليمين. المربع في مكانه الصح بيتحط له إطار أخضر."});
PM.poet=[["poet", "شاعر"], ["poem", "قصيدة"], ["verse", "بيت شعر"], ["rhyme", "قافية"], ["pen", "قلم"], ["ink", "حبر"], ["love", "حب"], ["heart", "قلب"], ["moon", "قمر"], ["dream", "حلم"], ["word", "كلمة"], ["book", "كتاب"], ["read", "يقرأ"]];
pairmem({id:"pmpoet",title:"Memory Match: Poet Arabic",icon:"🃏",grad:["#a78bfa", "#4c1d95"],pairs:PM.poet,desc:"Match English poet words with their Arabic words in a memory card game.",how:"Tap two cards. If an English poet word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.nanny=[["nanny", "جليسة أطفال"], ["baby", "بيبي"], ["toy", "لعبة"], ["milk", "لبن"], ["sleep", "نوم"], ["story", "حكاية"], ["bath", "حمام"], ["diaper", "حفاضة"], ["cry", "يعيط"], ["play", "يلعب"], ["lullaby", "تهويدة"], ["bottle", "رضاعة"], ["kind", "طيب"]];
pairmem({id:"pmnanny",title:"Memory Match: Nanny Arabic",icon:"🃏",grad:["#fbcfe8", "#9d174d"],pairs:PM.nanny,desc:"Match English nanny words with their Arabic words in a memory card game.",how:"Tap two cards. If an English nanny word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.actor=[["actor", "ممثل"], ["film", "فيلم"], ["role", "دور"], ["script", "سيناريو"], ["scene", "مشهد"], ["camera", "كاميرا"], ["director", "مخرج"], ["costume", "ملابس التمثيل"], ["stage", "مسرح"], ["star", "نجم"], ["audience", "جمهور"], ["drama", "دراما"], ["mask", "قناع"]];
pairmem({id:"pmactor",title:"Memory Match: Actor Arabic",icon:"🃏",grad:["#fbbf24", "#78350f"],pairs:PM.actor,desc:"Match English actor words with their Arabic words in a memory card game.",how:"Tap two cards. If an English actor word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 68 ---------- */
var QZ_hairdresser=[["hairdresser", "كوافير"], ["hair", "شعر"], ["comb", "مشط"], ["scissors", "مقص"], ["mirror", "مراية"], ["shampoo", "شامبو"], ["dryer", "سشوار"], ["cut", "قص"], ["style", "تسريحة"], ["brush", "فرشاة"], ["towel", "فوطة"], ["curly", "كيرلي"], ["short", "قصير"]];
pk("arabhairdresser","Hairdresser Words in Arabic Quiz","💇",["#f9a8d4", "#831843"],"بالعربي","Read the hairdresser word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_hairdresser,function(a){return a+" بالعربي؟"});
var QZ_cook=[["cook", "طباخ"], ["pot", "حلة"], ["pan", "طاسة"], ["oven", "فرن"], ["salt", "ملح"], ["spice", "بهارات"], ["recipe", "وصفة"], ["fire", "نار"], ["boil", "يغلي"], ["fry", "يقلي"], ["taste", "طعم"], ["hot", "سخن"], ["fresh", "طازة"]];
pk("arabcook","Cook Words in Arabic Quiz","🍳",["#fb923c", "#7c2d12"],"بالعربي","Read the cook word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_cook,function(a){return a+" بالعربي؟"});
var QZ_athlete=[["athlete", "رياضي"], ["race", "سباق"], ["medal", "ميدالية"], ["track", "مضمار"], ["jump", "نطة"], ["throw", "رمي"], ["swim", "سباحة"], ["gold", "دهب"], ["silver", "فضة"], ["record", "رقم قياسي"], ["train", "يتدرب"], ["winner", "فايز"], ["champion", "بطل"]];
pk("arabathlete","Athlete Words in Arabic Quiz","🏅",["#facc15", "#713f12"],"بالعربي","Read the athlete word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_athlete,function(a){return a+" بالعربي؟"});
/* ---------- Hex engine: connect your two sides before the computer connects its two ---------- */
function hexg(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"⬡",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);if(S.ar)info.dir="rtl";
var N=S.n,level=1,state,g,cells=[],busy=false,wins=0;
var avail=Math.min(340,(window.screen&&screen.width?screen.width:390)-56);
var US=Math.min(44,Math.floor(avail/(N+(N-1)/2+.5)));
var W0=Math.round(US*(N+(N-1)/2)),H0=Math.round(US*.88*N);
var box=el("div");box.dir="ltr";box.style.cssText="position:relative;margin:10px auto 0;width:"+W0+"px;height:"+H0+"px;touch-action:manipulation";w.appendChild(box);
var eL=el("div"),eR=el("div"),eT=el("div"),eB=el("div");
eL.style.cssText="position:absolute;left:-6px;top:0;width:4px;height:100%;background:#3b82f6;border-radius:2px";eR.style.cssText="position:absolute;right:-6px;top:0;width:4px;height:100%;background:#3b82f6;border-radius:2px";
eT.style.cssText="position:absolute;top:-6px;left:0;height:4px;width:100%;background:#ef4444;border-radius:2px";eB.style.cssText="position:absolute;bottom:-6px;left:0;height:4px;width:100%;background:#ef4444;border-radius:2px";
box.appendChild(eL);box.appendChild(eR);box.appendChild(eT);box.appendChild(eB);
function nbs(p){var r=(p/N)|0,c=p%N,l=[];if(c>0)l.push(p-1);if(c<N-1)l.push(p+1);if(r>0){l.push(p-N);if(c<N-1)l.push(p-N+1)}if(r<N-1){l.push(p+N);if(c>0)l.push(p+N-1)}return l}
function dist(who){var INF=99,d=[],i,q=[];for(i=0;i<N*N;i++)d.push(INF);
for(i=0;i<N;i++){var p=who===1?i*N:i;if(g[p]===0||g[p]===who){var cst=g[p]===who?0:1;if(cst<d[p])d[p]=cst}}
var done={};while(true){var b=-1,bv=INF;for(i=0;i<N*N;i++)if(!done[i]&&d[i]<bv){bv=d[i];b=i}if(b<0)break;done[b]=1;
var r=(b/N)|0,c=b%N;if(who===1&&c===N-1)return bv;if(who===2&&r===N-1)return bv;
var ns=nbs(b);for(i=0;i<ns.length;i++){var x=ns[i];if(g[x]!==0&&g[x]!==who)continue;var nd=bv+(g[x]===who?0:1);if(nd<d[x])d[x]=nd}}return INF}
function best(who,noise){var e=[],i,bs=-1e9,bp=-1;for(i=0;i<N*N;i++)if(g[i]===0)e.push(i);if(!e.length)return -1;
if(noise&&Math.random()<noise)return e[(Math.random()*e.length)|0];
var o=3-who;for(i=0;i<e.length;i++){var p=e[i];g[p]=who;var a=dist(who),b=dist(o);g[p]=0;var r=(p/N)|0,c=p%N,cen=-(Math.abs(r-(N-1)/2)+Math.abs(c-(N-1)/2))*.05;var sc=b-a*1.3+cen+Math.random()*.01;if(sc>bs){bs=sc;bp=p}}return bp}
function newBoard(){g=[];for(var i=0;i<N*N;i++)g.push(0);state="play";busy=false;if(S.first){g[((N/2)|0)*N+((N/2)|0)]=2}}
function paint(){for(var i=0;i<N*N;i++){var b=cells[i];b.style.background=g[i]===1?"#3b82f6":(g[i]===2?"#ef4444":"#cbd5e1");b.style.boxShadow=g[i]?"inset 0 -3px 0 rgba(0,0,0,.25)":"inset 0 -2px 0 #94a3b8"}
info.textContent=(S.lv||"Level: ")+level+"  ·  "+(state==="play"?(S.you||"Your move (blue: left to right)"):"");
w.dataset.next=state==="play"&&!busy?String(best(1,0)):"";w.dataset.state=state;w.dataset.level=level}
function end(win){state=win?"won":"lost";paint();w.dataset.state=state;if(win){api.best(level);api.score(level);sfx("win");api.msg(S.win||"You connected! Next board loading");setTimeout(function(){level++;newBoard();paint()},1600)}else{sfx("lose");api.msg(S.lose||"The computer connected first. New board.");setTimeout(function(){newBoard();paint()},1600)}}
function tap(i){if(state!=="play"||busy||g[i]!==0)return;sfx("click");g[i]=1;paint();if(dist(1)===0){end(true);return}
busy=true;setTimeout(function(){if(state!=="play")return;var p=best(2,S.noise||0);if(p>=0){g[p]=2}busy=false;if(dist(2)===0){end(false);return}paint()},S.fast?10:260)}
for(var i=0;i<N*N;i++)(function(i){var r=(i/N)|0,c=i%N,b=el("button","","");b.type="button";b.style.cssText="position:absolute;left:"+Math.round(c*US+r*US/2)+"px;top:"+Math.round(r*US*.88)+"px;width:"+(US-3)+"px;height:"+(US-3)+"px;min-width:0;padding:0;margin:0;border:0;border-radius:50%;cursor:pointer";b.onclick=function(){tap(i)};box.appendChild(b);cells.push(b)})(i);
var sp=el("div");sp.style.height="8px";w.appendChild(sp);
newBoard();paint();api.msg(S.hint||S.how);
return function(){state="stop"}}})}
hexg({id:"hexconnect",title:"Hex Connect",n:7,noise:0,grad:["#3b82f6","#1e1b4b"],desc:"Connect the left and right sides with blue stones before the computer connects top to bottom.",how:"Tap an empty cell to place a blue stone. You win by building an unbroken chain of blue stones from the left edge to the right edge. The computer plays red and tries to connect the top edge to the bottom edge. Cells touch their six neighbours. Someone always wins, there are no draws."});
hexg({id:"hexconnecteasy",title:"Hex Connect: Easy",n:5,noise:.45,grad:["#4ade80","#14532d"],desc:"A small 5x5 Hex board against an easy computer player.",how:"Tap an empty cell to place a blue stone. Connect the left edge to the right edge before the computer connects top to bottom. Cells touch six neighbours."});
hexg({id:"hexconnecthard",title:"Hex Connect: Hard",n:8,noise:0,first:true,grad:["#f87171","#7f1d1d"],desc:"A big 8x8 Hex board where the computer takes the centre first.",how:"Tap an empty cell to place a blue stone. Connect the left edge to the right edge before the computer connects top to bottom. Cells touch six neighbours."});
hexg({id:"hexconnectar",title:"Hex Connect in Arabic",n:7,noise:.15,ar:true,lv:"مستوى: ",you:"دورك (الأزرق: من الشمال لليمين)",win:"وصلتهم! اللوحة الجديدة بتحمل",lose:"الكمبيوتر وصل الأول. لوحة جديدة.",hint:"اضغط على خانة فاضية عشان تحط حجر أزرق. بتكسب لما تعمل سلسلة أحجار زرقا من الحافة الشمال للحافة اليمين. الكمبيوتر بيلعب بالأحمر وبيحاول يوصل من فوق لتحت. كل خانة بتلمس ست خانات حواليها. مفيش تعادل.",grad:["#2dd4bf","#065f46"],desc:"وصّل الحافة الشمال بالحافة اليمين بأحجار زرقا قبل الكمبيوتر.",how:"اضغط على خانة فاضية عشان تحط حجر أزرق. بتكسب لما تعمل سلسلة أحجار زرقا من الحافة الشمال للحافة اليمين. الكمبيوتر بيلعب بالأحمر وبيحاول يوصل من فوق لتحت. كل خانة بتلمس ست خانات حواليها. مفيش تعادل."});
PM.hairdresser=[["hairdresser", "كوافير"], ["hair", "شعر"], ["comb", "مشط"], ["scissors", "مقص"], ["mirror", "مراية"], ["shampoo", "شامبو"], ["dryer", "سشوار"], ["cut", "قص"], ["style", "تسريحة"], ["brush", "فرشاة"], ["towel", "فوطة"], ["curly", "كيرلي"], ["short", "قصير"]];
pairmem({id:"pmhairdresser",title:"Memory Match: Hairdresser Arabic",icon:"🃏",grad:["#f9a8d4", "#831843"],pairs:PM.hairdresser,desc:"Match English hairdresser words with their Arabic words in a memory card game.",how:"Tap two cards. If an English hairdresser word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.cook=[["cook", "طباخ"], ["pot", "حلة"], ["pan", "طاسة"], ["oven", "فرن"], ["salt", "ملح"], ["spice", "بهارات"], ["recipe", "وصفة"], ["fire", "نار"], ["boil", "يغلي"], ["fry", "يقلي"], ["taste", "طعم"], ["hot", "سخن"], ["fresh", "طازة"]];
pairmem({id:"pmcook",title:"Memory Match: Cook Arabic",icon:"🃏",grad:["#fb923c", "#7c2d12"],pairs:PM.cook,desc:"Match English cook words with their Arabic words in a memory card game.",how:"Tap two cards. If an English cook word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.athlete=[["athlete", "رياضي"], ["race", "سباق"], ["medal", "ميدالية"], ["track", "مضمار"], ["jump", "نطة"], ["throw", "رمي"], ["swim", "سباحة"], ["gold", "دهب"], ["silver", "فضة"], ["record", "رقم قياسي"], ["train", "يتدرب"], ["winner", "فايز"], ["champion", "بطل"]];
pairmem({id:"pmathlete",title:"Memory Match: Athlete Arabic",icon:"🃏",grad:["#facc15", "#713f12"],pairs:PM.athlete,desc:"Match English athlete words with their Arabic words in a memory card game.",how:"Tap two cards. If an English athlete word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 69 ---------- */
var QZ_guard=[["guard", "حارس"], ["gate", "بوابة"], ["key", "مفتاح"], ["night", "ليل"], ["watch", "يراقب"], ["door", "باب"], ["lock", "قفل"], ["safe", "آمن"], ["camera", "كاميرا"], ["alarm", "إنذار"], ["uniform", "يونيفورم"], ["tower", "برج"], ["stop", "قف"]];
pk("arabguard","Guard Words in Arabic Quiz","💂",["#64748b", "#0f172a"],"بالعربي","Read the guard word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_guard,function(a){return a+" بالعربي؟"});
var QZ_manager=[["manager", "مدير"], ["office", "مكتب"], ["meeting", "اجتماع"], ["plan", "خطة"], ["team", "فريق"], ["report", "تقرير"], ["goal", "هدف"], ["salary", "مرتب"], ["project", "مشروع"], ["boss", "رئيس"], ["deadline", "ميعاد التسليم"], ["decision", "قرار"], ["lead", "يقود"]];
pk("arabmanager","Manager Words in Arabic Quiz","💼",["#38bdf8", "#1e3a8a"],"بالعربي","Read the manager word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_manager,function(a){return a+" بالعربي؟"});
var QZ_trainer=[["trainer", "مدرب لياقة"], ["gym", "جيم"], ["weight", "وزن"], ["muscle", "عضلة"], ["exercise", "تمرين"], ["diet", "دايت"], ["strong", "قوي"], ["rest", "راحة"], ["stretch", "يمدد"], ["heart", "قلب"], ["push", "يدفع"], ["pull", "يشد"], ["energy", "طاقة"]];
pk("arabtrainer","Trainer Words in Arabic Quiz","🏋️",["#f87171", "#7f1d1d"],"بالعربي","Read the trainer word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_trainer,function(a){return a+" بالعربي؟"});
/* ---------- Pig engine: push-your-luck dice race against the computer ---------- */
function pig(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🎲",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);if(S.ar)info.dir="rtl";
var L=S.L||{you:"You",cpu:"Computer",pot:"This turn",roll:"Roll",hold:"Hold",bust:"Rolled a 1! Turn lost.",cbust:"Computer rolled a 1.",win:"You win! Next level loading",lose:"The computer reached the goal. New game.",chold:"Computer holds.",lv:"Level ",gl:"  ·  Goal: ",cturn:"Computer is rolling...",yturn:"Your turn"};
var level=1,P=0,C=0,pot=0,last=0,ph="you",busy=false;
var table=el("div");table.style.cssText="background:#7c2d12;border-radius:14px;padding:12px;margin-top:8px;color:#fff;text-align:center";w.appendChild(table);
var sc=el("div");sc.style.cssText="display:flex;justify-content:space-around;font-weight:700;font-size:16px";var sp=el("div"),sc2=el("div");sc.appendChild(sp);sc.appendChild(sc2);
var die=el("div","","");die.style.cssText="width:74px;height:74px;margin:12px auto 6px;border-radius:14px;background:#fff;color:#0f172a;display:flex;align-items:center;justify-content:center;font-size:42px;font-weight:800;box-shadow:0 3px 0 rgba(0,0,0,.35)";
var pt=el("div","","");pt.style.cssText="font-size:15px;opacity:.95";var ms=el("div","","");ms.style.cssText="min-height:22px;margin-top:6px;font-weight:700;color:#fde68a";
table.appendChild(sc);table.appendChild(die);table.appendChild(pt);table.appendChild(ms);
var bar=el("div");bar.dir="ltr";bar.style.cssText="display:flex;gap:10px;justify-content:center;margin-top:10px";w.appendChild(bar);
function btn(t,a,f){var b=el("button","",t);b.type="button";b.dataset.act=a;b.style.cssText="min-width:120px;height:46px;border:0;border-radius:10px;font-size:17px;font-weight:700;background:#334155;color:#fff;cursor:pointer";b.onclick=f;bar.appendChild(b)}
function say(t){ms.textContent=t}
function paint(){sp.textContent=L.you+": "+P;sc2.textContent=L.cpu+": "+C;die.textContent=last?String(last):"?";pt.textContent=L.pot+": "+pot;
info.textContent=L.lv+level+L.gl+S.goal;bar.innerHTML="";
if(ph==="you"&&!busy){btn("🎲 "+L.roll,"roll",roll);btn(L.hold,"hold",hold)}
var nx="";if(ph==="you"&&!busy)nx=(pot<S.hold&&P+pot<S.goal)?"roll":(pot>0?"hold":"roll");
w.dataset.next=nx;w.dataset.state=ph;w.dataset.level=level}
function d6(){return 1+((Math.random()*6)|0)}
function roll(){if(ph!=="you"||busy)return;sfx("click");last=d6();if(last===1){pot=0;sfx("lose");say(L.bust);ph="cpu";paint();setTimeout(cpu,S.fast?30:700)}else{pot+=last;say("");paint();if(P+pot>=S.goal)hold()}}
function hold(){if(ph!=="you"||busy||pot===0&&false)return;P+=pot;pot=0;if(P>=S.goal){fin(true);return}sfx("coin");ph="cpu";say(L.yturn?"":"");paint();setTimeout(cpu,S.fast?30:600)}
function cpu(){if(ph!=="cpu")return;say(L.cturn);paint();(function step(){if(ph!=="cpu")return;var d=d6();last=d;if(d===1){pot=0;say(L.cbust);ph="you";last=1;paint();return}
pot+=d;paint();if(C+pot>=S.goal||pot>=S.ai){C+=pot;pot=0;if(C>=S.goal){fin(false);return}say(L.chold);ph="you";paint();return}
setTimeout(step,S.fast?20:450)})()}
function fin(win){ph=win?"won":"lost";paint();w.dataset.state=ph;if(win){api.best(level);api.score(level);sfx("win");say(L.win);setTimeout(function(){level++;reset()},1600)}else{sfx("lose");say(L.lose);setTimeout(reset,1600)}}
function reset(){P=0;C=0;pot=0;last=0;ph="you";say(L.yturn);paint()}
reset();api.msg(S.hint||S.how);
return function(){ph="stop"}}})}
pig({id:"pigdice",title:"Pig Dice",goal:50,ai:16,hold:15,grad:["#f97316","#7c2d12"],desc:"A push-your-luck dice race to 50. Roll to add to your pile, but a 1 loses it all.",how:"On your turn tap Roll as many times as you dare. Each roll adds to this turn's pile, but if you roll a 1 you lose the pile and your turn ends. Tap Hold to bank the pile into your score. First to reach the goal wins. The computer plays after you."});
pig({id:"pigdiceeasy",title:"Pig Dice: Easy",goal:30,ai:9,hold:12,grad:["#4ade80","#14532d"],desc:"A short Pig Dice race to 30 against a careful computer.",how:"Tap Roll to add to this turn's pile, but a 1 loses it. Tap Hold to bank the pile. First to 30 wins."});
pig({id:"pigdicehard",title:"Pig Dice: Hard",goal:100,ai:24,hold:20,grad:["#f87171","#7f1d1d"],desc:"A long Pig Dice race to 100 against a bold computer.",how:"Tap Roll to add to this turn's pile, but a 1 loses it. Tap Hold to bank the pile. First to 100 wins."});
pig({id:"pigdicear",title:"Pig Dice in Arabic",goal:50,ai:16,hold:15,ar:true,L:{you:"إنت",cpu:"الكمبيوتر",pot:"رصيد الدور",roll:"ارمي",hold:"احتفظ",bust:"نزل 1! ضاع رصيد الدور.",cbust:"الكمبيوتر نزله 1.",win:"كسبت! المستوى الجاي بيحمل",lose:"الكمبيوتر وصل للهدف. لعبة جديدة.",chold:"الكمبيوتر احتفظ برصيده.",lv:"مستوى ",gl:"  ·  الهدف: ",cturn:"الكمبيوتر بيرمي...",yturn:"دورك"},hint:"في دورك اضغط ارمي براحتك. كل رمية بتزود رصيد الدور، بس لو نزل 1 بتخسر الرصيد ويخلص دورك. اضغط احتفظ عشان تضيف الرصيد لنتيجتك. أول واحد يوصل للهدف يكسب.",grad:["#2dd4bf","#065f46"],desc:"سباق نرد: ارمي وزوّد رصيدك، بس لو نزل 1 بتخسر كل حاجة.",how:"في دورك اضغط ارمي براحتك. كل رمية بتزود رصيد الدور، بس لو نزل 1 بتخسر الرصيد ويخلص دورك. اضغط احتفظ عشان تضيف الرصيد لنتيجتك. أول واحد يوصل للهدف يكسب. الكمبيوتر بيلعب بعدك."});
PM.guard=[["guard", "حارس"], ["gate", "بوابة"], ["key", "مفتاح"], ["night", "ليل"], ["watch", "يراقب"], ["door", "باب"], ["lock", "قفل"], ["safe", "آمن"], ["camera", "كاميرا"], ["alarm", "إنذار"], ["uniform", "يونيفورم"], ["tower", "برج"], ["stop", "قف"]];
pairmem({id:"pmguard",title:"Memory Match: Guard Arabic",icon:"🃏",grad:["#64748b", "#0f172a"],pairs:PM.guard,desc:"Match English guard words with their Arabic words in a memory card game.",how:"Tap two cards. If an English guard word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.manager=[["manager", "مدير"], ["office", "مكتب"], ["meeting", "اجتماع"], ["plan", "خطة"], ["team", "فريق"], ["report", "تقرير"], ["goal", "هدف"], ["salary", "مرتب"], ["project", "مشروع"], ["boss", "رئيس"], ["deadline", "ميعاد التسليم"], ["decision", "قرار"], ["lead", "يقود"]];
pairmem({id:"pmmanager",title:"Memory Match: Manager Arabic",icon:"🃏",grad:["#38bdf8", "#1e3a8a"],pairs:PM.manager,desc:"Match English manager words with their Arabic words in a memory card game.",how:"Tap two cards. If an English manager word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.trainer=[["trainer", "مدرب لياقة"], ["gym", "جيم"], ["weight", "وزن"], ["muscle", "عضلة"], ["exercise", "تمرين"], ["diet", "دايت"], ["strong", "قوي"], ["rest", "راحة"], ["stretch", "يمدد"], ["heart", "قلب"], ["push", "يدفع"], ["pull", "يشد"], ["energy", "طاقة"]];
pairmem({id:"pmtrainer",title:"Memory Match: Trainer Arabic",icon:"🃏",grad:["#f87171", "#7f1d1d"],pairs:PM.trainer,desc:"Match English trainer words with their Arabic words in a memory card game.",how:"Tap two cards. If an English trainer word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- Quiz packs 70 ---------- */
var QZ_clerk=[["clerk", "موظف"], ["counter", "كاونتر"], ["form", "استمارة"], ["stamp", "ختم"], ["desk", "مكتب"], ["paper", "ورقة"], ["window", "شباك"], ["number", "رقم"], ["wait", "ينتظر"], ["fee", "رسوم"], ["copy", "صورة"], ["card", "كارت"], ["sign", "يمضي"]];
pk("arabclerk","Clerk Words in Arabic Quiz","🗃️",["#94a3b8", "#334155"],"بالعربي","Read the clerk word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_clerk,function(a){return a+" بالعربي؟"});
var QZ_scout=[["scout", "كشاف"], ["camp", "معسكر"], ["tent", "خيمة"], ["rope", "حبل"], ["knot", "عقدة"], ["fire", "نار"], ["trail", "طريق"], ["compass", "بوصلة"], ["badge", "شارة"], ["forest", "غابة"], ["hike", "رحلة مشي"], ["flag", "علم"], ["lead", "يقود"]];
pk("arabscout","Scout Words in Arabic Quiz","⛺",["#4ade80", "#14532d"],"بالعربي","Read the scout word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_scout,function(a){return a+" بالعربي؟"});
var QZ_waitress=[["waitress", "جرسونة"], ["tray", "صينية"], ["coffee", "قهوة"], ["tea", "شاي"], ["juice", "عصير"], ["cake", "كيك"], ["smile", "ابتسامة"], ["serve", "يقدم"], ["cup", "فنجان"], ["sugar", "سكر"], ["napkin", "منديل"], ["check", "الحساب"], ["fresh", "طازة"]];
pk("arabwaitress","Waitress Words in Arabic Quiz","☕",["#fb7185", "#881337"],"بالعربي","Read the waitress word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_waitress,function(a){return a+" بالعربي؟"});
/* ---------- Word Ladder engine: change one letter at a time to turn the start word into the end word ---------- */
function wladder(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🪜",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);if(S.ar)info.dir="rtl";
var WORDS="bake base bath bait ball band bank bark barn bean bear beat bell belt bend best bike bill bind bird bite blow blue boat bold bolt bone book boot born boss bowl bulb bump burn bush cake call calm came camp card care cart case cash cast cave cell chat chip city clap clay clip club coal coat code coin cold come cook cool cope copy cord core corn cost crew crop cube cure dark dart data date dawn deal dear deck deep dime dine dirt dish dock dole dome done door dose down draw drew drop drum dual duck dull dune dust duty each earn ease east easy edge face fact fade fail fair fall fame fare farm fast fate fear feed feel fell felt file fill film find fine fire firm fish fist five flag flat flew flip flow foam fold folk food foot fork form fort four free from fuel full fund gain game gate gave gear gift girl give glad glow glue goal goat gold golf gone good gray grew grid grip grow gulf hair half hall hand hang hard harm hate have head heal hear heat held hell help here hide high hill hint hold hole home hope horn host hour huge hunt hurt idea inch iron item jade jazz join joke jump june jury just keen keep kept kick kill kind king kiss knee knew know lace lack lady laid lake lamp land lane last late lawn lazy lead leaf lean leap left lend less lick life lift like line link lion list live load loan lock loft long look loop lord lose loss lost love luck made mail main make male mall mane many mark mask mass mate meal mean meat meet melt mild mile milk mill mind mine miss mode mood moon more most move much must nail name navy near neat neck need nest news next nice nine none noon nose note noun oath once only open oral over pace pack page paid pain pair pale palm park part pass past path peak pear peas peel pick pile pine pink pipe plan play plot plug plus poem pole poll pond pony pool poor port pose post pour pray pull pump pure push race rack rage raid rail rain rank rare rate read real rear rely rent rest rice rich ride ring rise risk road rock role roll roof room root rope rose rude rule rush sack safe said sail sake sale salt same sand sang save seal seat seed seek seem seen self sell send sent ship shoe shop shot show shut sick side sign silk sing sink site size skin slim slip slow snow soap sock soft soil sold sole some song soon sort soul soup spin spot star stay stem step stop such suit sure swim tail take tale talk tall tank tape task team tear tell tend tent term test text than that them then they thin this thus tide tidy tile till time tiny tire told toll tone took tool tops tore torn tour town toys trap tray tree trim trip true tube tune turn twin type unit upon used user vary vast very view vote wade wage wait wake walk wall want warm warn wash wave weak wear week well went were west what when whom wide wife wild will wind wine wing wire wise wish with wolf wood wool word wore work worm worn wrap yard yarn year yell your zero zone".split(" ");
var FULL="aahs aals aani aaru abac abas abay abba abbe abbr abby abed abel abet abey abib abie abir abit able ably abos abow abox abri absi abut abye abys acad acca acce acct aced acer aces ache achy acid acis acle aclu acme acne acop acor acpt acre acta actg acts actu acus acyl adad adai adam adar adat adaw aday adda addn addr adds addu addy aden adet adib adin adit adjt admi adod adon ador ados adry advt adze aeon aero aery aesc afar afer affa afft affy afro agad agag agal agao agar agas agau agaz agba agcy aged agee agen ager ages aget agha agib agin agio agit agla agly agma agog agon agos agra agre agst agua ague ahab ahem ahet ahey ahir ahom ahoy ahum aias aide aids aiel aile ails aims aine ains aint ainu aion aira aire airn airs airt airy aith aits aivr ajar ajax ajee ajog akal akan aked akee aker akey akha akia akim akin akka akov akra akre alae alai alan alap alar alas alay alba albe albi albs alca alce alco aldm alea alec alee alef alem alen ales alew alex alfa alga algy alia alif alii alin alit alix alky alle allo alls ally alma alme alms alod aloe alop alow alps also alto alts alum alur alya amah amal amar amas amay amba ambe ambo amdt amel amen amex amia amic amid amie amil amin amir amis amit amla amli amma ammi ammo ammu amok amor amos amoy amps amra amus amyl anal anam anan anas anat anax anay anba anda ande andi ands andy anes anet anew anga ango anil anim anis ankh anna anne anni anno anoa anon anre ansa ansi ansu anta ante anti ants antu anus aoli aoul apar apay aped aper apes apex apii apio apis apod appd appl appt apse apts apus aqua aquo arab arad arak arar arba arbs arca arch arco arcs ardu area ared areg aren ares aret arew argh argo aria arid aril arks arle arms army arna arne arni arow arri arry arse arte arts arty arui arum arvo arya aryl asak asap asci asea asem asgd asha ashy asia askr asks asok asop asor asps aspy asse assi assn asst asta astr atap atar ated atef aten ates atik atip atis atka atle atli atma atmo atom atop atry atta atte attn atty atua atwo aube auca auge augh auks aula auld aulu aune aunt aura ausu aute auth auto aval avar avdp aver aves avid avie avis avos avow avoy avys awag awan awat away awed awee awes awfu awin awls awns awny awol awry axal axed axel axer axes axil axin axis axle axon ayah ayen ayes ayin ayme ayne ayre azan azha azon azox baal baar baas baba babe babi babs babu baby bach back bact bade bads bael baff baft baga bagh bago bags baho baht bail bain bais bait baja baka bake baku bala bald bale bali balk ball balm balr bals balt balu bams bana banc band bane bang bani bank bans bant bapt bara barb bard bare barf bari bark barm barn barr bars bart baru base bash bask bass bast bate bath bats batt batz baud bauk baul baun bawd bawl bawn baya bays bayz baze bdle bead beak beal beam bean bear beat beau beck bede beds beef beek been beep beer bees beet bego begs behn beid bein beja bela beld belk bell bels belt bely bema beme bena bend bene beng beni benj benn beno bens bent benu bere berg beri berk berm bern bert besa bess best beta bete beth bets bevy beys bhar bhat bhil bhoy bhut bias bibb bibi bibl bibs bice bick bide bidi bids bien bier biff biga bigg bija bike bikh bile bilk bill bilo bima bind bine bing binh bini bink bino bins bint biod biog biol bion bios bird biri birk birl birn birr birt bise bish bisk bist bite biti bito bits bitt biwa bixa bize bizz bkcy blab blad blae blah blam blan blas blat blaw blay blea bleb bled blee bleo blet bleu blew blin blip blit blob bloc blok blot blow blub blue blup blur boar boas boat boba bobo bobs boca boce bock bode bodo bods body boer boff boga bogo bogs bogy boho boid boii boil bois bojo boke boko bola bold bole bolk boll bolo bolt boma bomb bomi bona bond bone bong boni bonk bono bons bony boob bood boof book bool boom boon boor boos boot bops bora bord bore borg borh bori born boro bors bort bosc bose bosh bosk bosn boss bota bote both boti bots bott boud bouk boul boun bour bout bouw bove bowe bowk bowl bown bows boxy boyd boyg boyo boys boza bozo brab brad brae brag bram bran bras brat braw bray bred bree brei bren bret brev brew brey brid brie brig brim brin brio brit brob brod brog broo bros brot brow brum brut btry bual buat buba bube bubo bubs buck buda bude budh buds buff bufo bugi bugs buhl buhr bukh bulb bulk bull bult bumf bump bums buna bund bung bunk bunn buns bunt buoy bura burd bure burg burh buri burk burl burn buro burp burr burs burt bury bush busk buss bust busy bute buts butt buys buzz byee byes bygo byon byre byrl byss byte byth caam caba cabs caca cace caci cack cade cadi cads cady cafe caff cafh cage cagn cagy caic caid cain cair cake caky calc calf calk call calm calp cals calx camb came camp cams cana canc cand cane cank cann cans cant cany caon capa cape caph capo caps cara card care carf cark carl carn caro carp carr cars cart cary casa case cash cask cass cast cate cath cats cauf cauk caul caum caup caus cava cave cavu cavy cawk cawl caws cays caza ccid ceca cede cedi cees ceil ceja cele cell celt cene cent cepa cepe ceps cera cere cern cero cert cess cest cete ceti ceyx chaa chab chac chad chai chal cham chan chao chap char chat chaw chay chee chef chem chen cher chet chew chez chia chic chid chih chil chin chip chis chit chiv chob chok chol chon chop chou chow choy chry chub chud chug chum chun chut ciao cill cima cine cion cipo circ cire cirl cise cist cite city cive civy cixo cize clad clag clam clan clap clar clat claw clay cled clee clef cleg clem clep clew clin clio clip clit cliv clod clof clog clon clop clos clot clou clow cloy club clue clum coak coal coan coat coax cobb cobs coca coch cock coco coct coda code codo cods coed coef coes coff coft cogs coho coif coil coin coir coit coix coke coky cola cold cole coli colk coll colp cols colt coly coma comb comd come coml comm comp comr coms conc cond cone conf cong coni conj conk conn cons cont conv cony coof cook cool coom coon coop coos coot copa cope copr cops copt copy cora cord core corf cork corm corn corp corr cort corv cory cose cosh coss cost cosy cote coth coto cots cott coud coue coul coup cove cowk cowl cows cowy coxa coxy coyn coyo coys coze cozy cpus crab crag cram cran crap craw crax cray crea cree cres crew crex crib cric crig crim crin crip cris crit croc croh crom crop crow croy crpe crub crud crum crup crus crut crux ctge cuba cube cubi cubs cuca cuck cuda cuds cued cues cuff cuif cuir cuit cuke cull culm culp cult cump cuna cund cunt cuon cups cura curb curd cure curf curl curn curr curs curt cury cush cusk cusp cuss cust cute cuts cuve cuvy cuya cyan cycl cyke cyma cyme cyst cyul czar dabb dabs dace dada dade dado dads dadu daer daff daft dago dags dahs dail dain dais daks dale dalf dali dalk dalt dama dame damn damp dams dana dand dane dang dani dank daps darb dard dare darg dari dark darn darr dart dase dash dasi data date dato daub daud dauk daun daur daut dauw dave davy dawe dawk dawn daws dawt days daza daze dazy dcor dead deaf deal dean dear deas debe debi debs debt decd deck decl deco deda dedd dedo deed deek deem deep deer dees defi defs deft defy degu deia deil deis deja deke dele delf deli dell dels dely deme demi demo demy dene dens dent deny depa depe depr dept dere derf derk derm dern dero derv desc desi desk dess detd deti detn deul deus deux deva deve devi devs dews dewy deys dgag dhai dhak dhal dhan dhaw dhow diag dial diam dian dias diau dibs dice dich dick dict didn dido didy dieb died diel diem dier dies diet diff digs dika dike dill dilo dime dims dine ding dink dino dins dint dioc diol dion dipl dips dipt dird dire dirk dirl dirt disa disc dish disk disp diss dist dita dite dits ditt diva dive divi dixy dizz djin dlvy dmod doab doat dobe dobl doby dock docs dodd dode dodo dods doeg doek doer does doff doge dogs dogy doit dojo doke doko dola dole dolf doli doll dols dolt dome domn doms domy dona done dong doni donk donn dons dont doob dook dool doom doon door dopa dope dopy dora dori dorm dorn dorp dorr dors dort dory dosa dose doss dost dote doth doto dots doty doub douc doug doum doup dour dout doux dove dowd dowf dowl down dowp dows dowy doxa doxy doze dozy drab drad drag dram drat draw dray dree dreg drek drew drey drib drie drip drof droh drop drou drow drub drug drum drys dsri duad dual duan dubb dubs duce duci duck duco ducs duct dude duds duel duer dues duet duff dugs duhr duim duit duka duke dulc dull dult duly duma dumb dump dune dung dunk duns dunt duny duos dupe dups dura dure durn duro durr dush dusk dust duty dyad dyak dyas dyce dyed dyer dyes dyke dyne each eadi earl earn ears ease east easy eath eats eaux eave ebbs ebcd eben eboe ebon ecad ecca ecce ecch eccl eche echo echt ecod ecol econ ecru ecus edam edda eddo eddy edea eden edge edgy edhs edit edna educ eels eely eery effs efik efph efts egad egal egba egbo eger eggs eggy egis egma egol egos egre eheu eide eigh eila eild eire eiry ejam ejoo eked eker ekes ekka ekoi elan elds elec elem elev elhi elia elix elks ella elle ells elms elmy elne elod elon elsa else elul elve emda emer emes emeu emic emil emim emir emit emma emmy empt emus emyd emys enam encl ency ende ends ened enew engl engr engs enid enif enki enol enos enow ense entr envy eoan eole eons epee epha epic epil epit epop epos eppy eqpt eral eras erat erer ergo ergs eria eric erie erik erin eris erke erma erme erne erns eros errs erse ersh erst erth eruc eryx esau esca eses esne esox espy esse esth etas etch eten eths etna eton etta etua etui etym euda euge eure euro eval evan evap evea even ever eves evil evoe ewer ewes ewry ewte exam exch excl exec exes exit exla exon exor expo expt expy exrx exta extg exul eyah eyas eyed eyen eyer eyes eyey eyne eyot eyra eyre eyry ezan ezba ezod ezra faba face fack fact facy fade fado fads fady faff fage fags fail fain fair fait fake faki faky fala falk fall falx fama fame famp fana fand fane fang fano fans fant fany faon fard fare farl farm faro fart fasc fash fass fast fate fath fats faun faut faux favi favn fawe fawn fays faze fdub feak feal fear feat feck fedn feds feeb feed feel feer fees feet feff fegs feif feil feis fele fell fels felt feme fend fens fent feod ferd fere ferk fern ferr fers feru ferv fess fest feta fete fets feud feus fiar fiat fibs fica fice fico fict fide fido fids fied fief fiel fife fifo figo figs fiji fike fikh fila file fili fill film filo fils filt find fine fini fink finn fino fins fiot fiqh fire firk firm firn firs firy fisc fise fish fisk fist fits fitz five fixe fixt fizz flab flag flak flam flan flap flat flav flaw flax flay flea fled flee flem flet flew flex fley flic flip flit flix flob floc floe flog flon flop flor flot flow flub flue flus flux foal foam fobs foci foes foge fogo fogs fogy fohn foil foin fold fole folk foll fond fone fono fons font food fool foot fops fora forb ford fore fork form fort forz fosh foss foud foul foun four fowk fowl foxy foys fozy frab frae frag fram frap frat frau fray fred free fren freq fret frey frib frig frim fris frit friz froe frog from frot frow frug fruz frwy fubs fuci fuck fuds fuel fuff fugs fugu fuji fula fulk full fume fumy fund funk funs funt furl furs fury fusc fuse fusk fuss fust fute fuye fuze fuzz fyce fyke fyrd gabe gabi gabs gaby gade gadi gads gaea gaed gael gaen gaes gaet gaff gaga gage gags gaia gail gain gair gait gala gale gali gall galp gals galt galv gamb game gamp gams gamy gane gang gant gaol gaon gapa gape gapo gaps gapy gara garb gard gare garg garn garo gars gary gash gasp gast gata gate gats gaub gaud gauk gaul gaum gaun gaup gaur gaus gaut gave gawk gawm gawn gawp gays gaze gazi gazy geal gean gear geat geck gedd geds geed geek geer gees geet geez gegg geic gein geir geld gell gels gelt gems gena gene genl gens gent genu geod geog geol geom geon gerb gere germ gers gery gess gest geta gets geum ghan ghat ghee gheg ghis ghuz gibe gibs gids gied gien gies gift giga gigi gigs gila gild gile gill gilo gils gilt gimp ging gink ginn gins gips gird gire girl girn giro girr girt gise gish gist gite gith give gizz glad glam glar gled glee gleg glen glew gley glia glib glim glis glob glod glom glop glor glos glow gloy glub glue glug glum glut glyc glyn gnar gnat gnaw gneu gnow gnus goad goaf goal goan goar goas goat gobi gobo gobs goby gode gods goel goen goer goes goff gogo gois gola gold golf goli goll golo golp goma gome gona gond gone gong gonk gony good goof goog gook gool goon goop goos gora gorb gore gory gosh goss gote goth goto goup gour gout gove govt gowd gowf gowk gowl gown goys gpad grab grad graf gram gras grat grav gray gree greg gres gret grew grex grey grid grig grim grin grip gris grit grog gros grot grow grub grue gruf grum grun grus guam guan guao guar guck gude gufa guff gugu guha guhr guib guid gula guld gule gulf gull gulo gulp guls gult guly gumi gump gums guna gung gunj gunk gunl guns gunz gurk gurl gurr gurt guru gush guss gust guti guts gutt guys guze gwag gwen gyal gybe gyle gyms gyne gype gyps gyre gyri gyro gyse gyte gyve haab haaf haak haar habe habu hack hade hadj haec haed haem haen haes haet haff haft hagi hags haha hahs haik hail hain hair hait haje haji hajj hake hako haku hala hale half hall halm halo halp hals halt hame hami hams hand hang hank hano hans hant hapi haps hapu harb hard hare hark harl harm harn harp harr hart harv hash hask hasn hasp hast hate hath hati hats hatt haul haum haut have hawk hawm haws haya haye hays hayz haze hazy hdwe head heaf heal heap hear heat hebe hech heck hede heed heel heep heer heft hehe heii heil hein heir held hele hell helm help heme heml hemp hems hend heng hens hent hera herb herd here herl herm hern hero herp herr hers hert hery hest hete heth heuk hevi hewe hewn hews hewt hexa hexs hgwy hick hide hied hies high hike hila hile hili hill hilt hima himp hind hine hing hins hint hipe hips hire hiro hish hisn hiss hist hits hive hizz hler hoar hoax hobo hobs hoch hock hods hoed hoer hoes hoey hoga hogg hogo hogs hohe hohn hoho hoin hoit hoju hoke hola hold hole holi holk holl holm holp hols holt holw holy home homo homy hond hone hong honk hont hood hoof hook hool hoom hoon hoop hoot hope hopi hops hora hore horn hors hort hory hose hosp hoss host hote hoti hots hour hout hova hove howe howf howk howl hows hoya hoys htel hubb hubs huck hued huer hues huey huff huge hugh hugo hugs hugy huia huic huke hula hulk hull hulu huly huma hume hump hums hund hung hunh hunk huns hunt hupa hura hure hurf hurl hurr hurt huse hush husk huso huss hust huts huzz hwan hwyl hyde hyke hyla hyle hyli hymn hynd hyne hype hypo hyps hypt hyte iago iamb iare ibad iban ibex ibid ibis icbm iced ices icho ichs ichu icky icod icon idea idee idem ideo ides idic idle idly idol idyl ieee iffy igad iglu iiwi ijma ikan ikat ikey ikon ikra ilea ilex ilia ilka ilks ills illy ilot ilth ilya imam iman imbe imbu imer imid imit immi immy impf impi imps impv impy inbd inbe inby inca inch incl incr inde indn indy inez infl info inga inia init inks inky inly inne inns inro insp inst inta intl into intr invt iocs iode iodo ione ioni ions iota iowa iowt ipid ipil ipse ipso iran iraq ired ires irid iris irks irma irok iron irpe isba isdn ised isis isle isls isms ismy isnt isth itai ital itch itea itel item iten iter itll itmo itsy itys itza iuds iuus ivan ivin iwis ixia ixil iyar izar izba izle izzy jaap jabs jack jacu jade jady jaga jagg jags jail jain jake jako jama jamb jami jams jane jank jann jant jaob jape jara jarg jark jarl jarp jars jasp jass jasy jasz jati jato jauk jaun jaup java jawn jawp jaws jawy jays jazy jazz jean jear jeed jeel jeep jeer jees jeez jefe jeff jehu jell jeon jere jerk jerl jerm jert jess jest jesu jete jets jeux jews jewy jger jhow jiao jibb jibe jibi jibs jiff jigs jill jilt jimp jina jing jink jinn jins jinx jiri jism jiti jiva jive joan jobe jobo jobs joch jock jocu jodo joel joes joey jogs john joie join joke joky jole joll jolt jong joni jook joom joon jose josh joss jota jots joug jouk joul jour jova jove jovy jowl jows joys jozy juan juba jube juck jude judo judy juga jugs juha juju juke jule july jump junc june junk juno junt jupe jura jure juri jury just jute juts juza jynx kaas kabs kadi kadu kaes kafa kago kagu kaha kahu kaid kaif kaik kail kain kaka kaki kala kale kali kalo kama kame kami kana kand kane kang kans kant kaon kapa kaph kapp kari karl karn karo kart kasa kasm kate kath kats katy kava kavi kayo kays kazi kbar kcal keap keas keat keck keef keek keel keen keep kees keet kefs kegs keid keir keld kele kelk kell kelp kelt kemb kemp kend kenn keno kens kent kepi keps kept kerb kerf kerl kern kero kers keta keto ketu keup kexy keys khan khar khat khet khir khis khot khud kibe kiby kick kids kief kiel kier kiev kifs kiho kike kiki kiku kill kiln kilo kilp kilt kina kind kine king kink kino kins kipe kips kiri kirk kirn kish kiss kist kite kith kits kiva kivu kiwi kiyi klam klan klip klom klop klva kmel kmet knab knag knap knar knaw knee knet knew knez knit knob knop knot know knox knub knur knut koae koan koas kobi kobu koch koda koel koff koft kohl koil koko koku kola koli kolo kome komi kona kong kook koph kopi kops kora kore kori kors kory koso koss kota koto kozo krag kral kran kras kris krna kroo ksar kuan kuar kuba kudo kudu kueh kuei kues kuge kuki kuku kula kuli kulm kung kunk kurd kuri kurn kurt kuru kusa kvah kvar kvas kwan kyah kyak kyar kyat kyke kyle kylo kyte labs lace lack lacs lacy lade lads lady laen laet laft lags laic laid laik lain lair lait lake lakh laky lall lalo lama lamb lame lamm lamp lams lana land lane lang lank lant lanx laos lapb lapp laps lard lare lari lark larn lars lasa lase lash lasi lask lass last lata late lath lati lats laud laun laur laus lava lave lavy lawk lawn laws lays laze lazy lead leaf leah leak leal leam lean leap lear leas leat lech leck lect leda lede leds leed leef leek leep leer lees leet left lege legs lehi lehr leif leis leks leme lena lend lene leng leno lens lent leon leos lepa lere lerp lese less lest lete leto lets lett leud leuk leva leve levi levo levy lewd leys liar lias libr libs lice lich lick lida lide lido lids lied lief lien lier lies lieu life lifo lift lige liin lija like lila lile lill lilt lily lima limb lime limn limo limp limu limy lina lind line ling link linn lino lins lint liny lion lipa lips lira lire lisa lise lish lisk lisp liss list lite lith liti lits litu litz live liza ller lleu llew llyn load loaf loam loan lobe lobi lobo lobs loca loch loci lock locn loco lode loed loft loge logo logs logy loin loir lois loka loke loki lola loli loll lolo loma lond lone long lonk loob lood loof look loom loon loop loos loot lope lops lora lord lore lori lorn loro lors lory lose losh loss lost lota lote loth loto lots loud louk loun loup lour lout love lowa lowe lown lows lowy loyd loyn luau luba lube luce luck lucy ludo lues luff luge lugs luis luke lula lull lulu lump lums luna lune lung lunk lunn lunt luny lupe lura lure lurg luri lurk lush lusk lust lute luxe lvov lwop lyam lyas lych lyes lynn lynx lyon lyra lyre lyse maad maam maar maat maba mabi mace mach mack maco macs made madi mado mads maed maes maga mage magh magi mags maha mahi mahu maia maid mail maim main mair maja majo make maki mako maku mala male mali mall malm malo malt mama mamo mana mand mane mang mani mank mann mano mans mant manx many mapo maps mara marc mare marg mari mark marl marm maro mars mart maru marx mary masa masc mash mask mass mast masu mate math mats matt maty maud maul maun maut maux mawk mawn mawp maws maxi maya mayo mays maza maze mazy mdse mead meak meal mean mear meas meat meaw mech meck mede meed meek meer meet mein meio mela meld mele mell mels melt memo mems mend mene meng meno mens ment menu meny meow merc merd mere merk merl mero merv mesa mese mesh meso mess mest meta mete meth mets meum mewl mews mezo mgal mhos miae mian miao mias mibs mica mice mick mico mide midi midn mids miek mien miff migg migs mijl mike miki mila mild mile milk mill milo mils milt mima mime mimi mimp mina mind mine ming mini mink mino mins mint minx miny mips mira mird mire miri mirk miro mirs mirv miry misc mise miso miss mist misy mite mitt mitu mity mixe mixt mixy mize mnem moan moas moat mobs moca mock moco mode modi modo mods mody moed moet moff mogo mogs moha moho mohr moid moil moio moir moit mojo moke moki moko moky mola mold mole moll mols molt moly mome momi momo moms mona mone mong monk mono mons mont mony mood mool moon moop moor moos moot mope moph mops mopy mora mord more morg morn moro mors mort morw mose mosk moss most mota mote moth mots mott moud moue moul moun moup mout move mowe mown mows mowt moxa moxo moya moyl moyo moze mozo mrem msec mtge much muck mudd muds muff muga mugg mugs muid muir mule mulk mull mulm mult mume mumm mump mums mund mung munj muns munt muon mura mure murk murr musa muse mush musk muso muss must muta mute muth muts mutt muzo muzz myal myel myna myra myrt myst myth myxa myxo mzee naam nabk nabs nabu nace nach nada nael naga nags naib naid naif naig naik nail naim nain naio nair nais naja nake nako nale nama name nana nane nant naoi naos napa nape naps napu narc nard nare nark narr narw nary nasa nash nasi naso nast nate natl nato natr natt natu naur naut nave navi navy nawt nays naze nazi neaf neal neap near neat nebs neck need neem neep neer neet neif neil nein nejd nell nema nemo nene neon nepa nerd nere neri nese nesh ness nest nete neth neti nets nett neuk neum neut neve nevi nevo news newt next ngai nhan nias nibs nice nici nick nide nidi nies nife niff nigh nike nile nill nils nimb nims nina nine ning niog nipa nips nisi nist nito nits niue nixe nixy nizy noah noam nobs nock node nodi nods noel noes noex nogg nogs noil noir noix nold noll nolo nolt noma nome noms nona none nong nook noon noop nope nora nore nori nork norm norn nose nosh nosu nosy nota note nots noun noup nous nova novo nows nowt nowy noxa nozi nsec nuba nubs nuda nudd nude nuke null numa numb nump nunc nuns nupe nurl nuts nyas nyet oafs oaks oaky oars oary oast oath oats oaty oban obdt obes obex obey obia obis obit obli oboe obol obus ocas ocht odal odax odds odea odel odes odic odin odor odso odum odyl oeci ofay ofer offs ogam ogee ogle ogor ogpu ogre ogum ohed ohia ohio ohms ohoy oiks oils oily oime oink oint okas okay okee okeh oker okes oket okey okia okie okra okro okta olaf olam olax olds oldy olea oleg oleo oles olga olid olio olla olof olor olpe oman omao omar omen omer omit omni onan onca once ondy oner ones only onto onus onym onyx onza oofy oohs ooid oons oont oooo oops oord oory oose oots ooze oozy opah opai opal opec oped open opes opsy opts opus orad orae oral oras orbs orby orca orch orcs ordn ordo ordu ored ores orfe orgy orig orle orlo orly orna orra orth orts oryx osar oses oslo ossa osse otic otis otto otus otxi ouch ouds ough ouph ourn ours oust outr outs ouze ouzo oval oven over ovey ovid ovis ovum owed owen ower owes owls owly owns owse oxan oxea oxen oxer oxes oxid oxim oxyl oyer oyes oyez ozan paal paar paas paba paca pace pack paco pacs pact pacu pads paga page paha pahi paho paid paik pail pain paip pair pais pala pale pali pall palm palp pals palt paly pams pand pane pang pani pank pans pant paon papa pape paps para parc pard pare pari park parl parr pars part pase pash pasi pask paso pass past pata patd pate path pato pats patt patu paty paua paul paup paut pave pavo pavy pawk pawl pawn paws pays payt peag peai peak peal pean pear peas peat peba pech peck peda peds peed peek peel peen peep peer pees pega pegh pegs peho pein peke pele pelf pell pelt pelu pend peng penk pens pent peon pepo peps pere perf perh peri perk perm pern perp pers pert peru perv pesa peso pess pest pete peto petr pets peul pews pewy pfui phar phat phew phil phis phit phiz phoh phon phoo phos phot phut phys pial pian pias pica pice pich pici pick pico pics pict pied pien pier pies piet piff pigg pigs pika pike piki piky pile pili pill pilm pily pima pimp pina pind pine ping pink pino pins pint pinx piny pion pipa pipe pipi pips pipy piqu pirl pirn piro pirr pisa pise pish pisk piso piss pist pita pith pits pity pius pixy pize pizz pkwy plak plan plap plat play plea pleb pled plew plex plie plim plod plop plot plow ploy plud plug plum plup plur plus pnce pnyx pobs pock poco pods poem poet pogo pogy poha poil pois poke poky pole polk poll polo pols polt poly pome pomo pomp pond pone pong pons pont pony pooa pood poof pooh pook pool poon poop poor poot pope pops porc pore pork porn porr port pory pose posh poss post posy pote poti pots pott pouf pour pout pows poxy prad pram prao prat prau pray prec pred pree pref prem prep pres pret prev prex prey pria prie prig prim prin prio priv prix proa prob proc prod prof prog prom pron proo prop pros prov prow prox prue pruh prut prys psec psha psia psid psig psis puan publ pubs puca puce puck puds pudu puff pugh pugs puir puja puka puke puku puky pule puli pulk pull pulp puls pulu pulv puly puma pume pump puna pung punk puno puns punt puny pupa pups pure puri purl purr purs puru push puss puts putt putz puxy puya pwca pyal pyas pyes pyic pyin pyke pyla pyre pyro qadi qaid qats qere qeri qoph qtam quab quad quae quag quai qual quam quan quar quat quaw quay quei quem ques quet quey quia quib quid quim quin quip quis quit quiz qung quod quop quor quos quot raad rabi race rach rack racy rada rads rafe raff raft raga rage ragi rags raia raid raif rail rain rais raja rake rakh raki raku rale ralf rall rals rama rame rami ramp rams rana rand rane rang rani rank rann rant raob rape raps rapt rara rare rasa rase rash rasp rata rate rath rato rats rauk raul raun rave ravi raws raya rays raze razz read reak real ream reap rear rebs recd reck recs rect redd rede redo reds reed reef reek reel reem reen rees reet refl refr refs reft regd rego regr regt reid reif reim rein reis reit reki rely remi rems rend renk renn reno rent renu repl repp repr reps rept reqd resh resp rest retd rete rets reub reve revs rgen rhea rheo rhet rhos rhus rial ribe ribs rice rich rick ride rids riel riem rier ries rife riff rifi rift riga rigs rikk rile rill rima rime rims rimu rimy rind rine ring rink rins riot ripa ripe rips rise risk risp riss rist rita rite ritz riva rive rivo rixy road roak roam roan roar robe robs rock rocs rodd rode rods roed roer roes roey roid roil roin roit roka roke roky role rolf roll rome romp roms rond rone rong rood roof rook rool room roon roop root rope ropp ropy rori rort rory rosa rose ross rosy rota rote roti rotl roto rots roub roud roue roun roup rous rout roux rove rows rowt rowy roxy royt rsum rube rubs ruby ruck rudd rude rudy rued ruen ruer rues ruff ruga rugs ruin rukh rule rull ruly rumb rume rump rums rune rung runs runt rupa ruru rusa ruse rush rusk russ rust ruta ruth ruts ryal ryas ryen ryes ryke ryme rynd rynt ryot rype saad saan saba sabe sabs sack saco sacs sade sadh sadi sado sadr safe safi saft saga sage sago sags sagy sahh saho saic said sail saim sain saip sair saka sake saki sala sale sall salm salp sals salt same samh samp sand sane sang sank sans sant sapa sapo saps sara sard sare sari sark sart sasa sash sass sata satd sate sati sauf saul saum saur saut save sawn saws sawt saxe saya says scab scad scag scam scan scap scar scat scaw scho scil scob scog scop scot scow scry scud scug scum scun scup scur scut scuz scye scyt seah seak seal seam sean sear seas seat seax seba sech seck secs sect secy seed seek seel seem seen seep seer sees sego seid seif seis seit seld sele self sell sels selt seme semi sena send sent seor sepd sepg sepn seps sept seqq sera serb sere serf serg seri sero sers sert serv sess seta seth sets sett seve sewn sews sext sexy sgad shab shad shag shah shai sham shan shap shat shaw shay shea shed shee shel shem shen sher shes shew shia shih shik shim shin ship shit shiv shlu shmo shoa shod shoe shog shoo shop shoq shor shot shou show shri shug shul shun shut shwa siak sial siam sibb sibs sicc sice sich sick sics sida side sidi sidy sier sife sift sigh sign sika sike sikh sild sile silk sill silo silt sima sime simp sims sina sind sine sing sinh sink sins siol sion sipe sips sire sirs sise sish sisi siss sist sita site sith siti sits situ sitz sium siva size sizy sizz skag skal skat skaw sked skee skef skeg skel sken skeo skep sker sket skew skey skid skil skim skin skip skis skit skiv skol skoo skua skun skye skys slab slad slae slag slam slap slat slav slaw slay sleb sled slee slew sley slid slik slim slip slit slob slod sloe slog slon sloo slop slot slow slub slud slue slug slum slup slur slut smee smew smit smog smug smur smut snab snag snap snaw sneb sned snee snew snib snig snip snit snob snod snog snop snot snow snub snug snum snup snur snye soak soam soap soar sobs soce sock soco soda sods sody sofa soft soga soho soil soir soja soka soke soko sola sold sole soli soln solo sols solv soma some sond sone song sonk sons sook sool soom soon soot sope soph sops sora sorb sord sore sori sorn sort sory sosh soso soss soth sots soud souk soul soum soup sour sous sowf sowl sown sows sowt soya soys spad spae spag spak spam span spar spas spat spay spec sped spet spew spex spic spif spig spik spin spit spiv spor spot spry spud spue spug spun spur sput srac sris ssed stab stad stag stam stan stap star stat staw stay steg stem sten step ster stet stew stey stge stib stid stim stir stoa stob stod stof stog stop stor stot stow stra stre stub stud stue stug stum stun stut stye styx suba subg subj subs such suci suck sudd sude suds sued suer sues suet suey suez suff sufi sugg sugh sugi suid suit suji suku sula suld sulk sull sulu sumi sumo sump sums sune sung sunk sunn suns sunt supa supe supp supr sups supt sura surd sure surf surg surv susi suss susu suto sutu suum suwe suzy svan svce swab swad swag swam swan swap swat sway swep swig swim swiz swob swom swop swot swow swum sybo syce syed syke syll sync synd syne syph syre syrt syst syud syun taal taar tabi tabs tabu tace tach tack taco tact tade tads tael taen taft tags taha tahr taig tail tain tait taka take takt taku taky tala talc tald tale tali talk tall tama tame tamp tams tana tane tang tanh tank tano tans taos tapa tape taps tapu tara tare tari tarn taro tarp tarr tars tart tash task tass tasu tate tath tats tatu taum taun taur taus taut tave tavs tavy tawa tawn taws taxa taxi taxy tche tchi tchu tead teak teal team tean teap tear teas teat tebu teca tech teck teco teda teds teed teel teem teen teer tees teet teff tega tegg tegs teil teju tela tele teli tell telt tema temp tend teng tens tent tepa tepe tera teri term tern terp terr tess test tete teth teuk tewa tews text thad thae thai thak than thar that thaw thea theb thed thee them then theo thew they thig thin thio thir this thob thof thon thoo thor thos thou thow thro thru thud thug thus tiam tiao tiar tice tick tics tide tidi tidy tied tien tier ties tiff tift tige tike tiki tile till tils tilt time timo tina tinc tind tine ting tink tino tins tint tiny tiou tipe tipi tips tire tirl tiro tirr tite titi tits tivy tiza toad toag toat toba tobe toby toch tock toco toda todd tode tods tody toea toed toes toey toff toft tofu toga togo togs togt toho toil toit toke toko tola told tole toll tolt tolu toma tomb tome toms tone tong tonk tonn tons tony took tool toom toon toop toot tope toph topi topo tops tora torc tore tori torn toro torr tors tort toru tory tosh tosk toss tost tosy tote toto tots toty toug toup tour tout towd town tows towy toxa toyo toys toze tpke trac trad trag trah tram tran trap trav tray tree tref trek tres tret trey trib trid trig trim trin trio trip trit trix trod trog tron trop trot trow troy trub true trug trun tryp tryt tsar tshi tsia tsun tuan tuba tube tubs tuck tufa tuff tuft tugs tuik tuis tuke tula tule tulu tume tump tuna tund tune tung tunk tuno tuns tunu tuny tupi tups turb turd turf turi turk turm turn turp turr tush tusk tute tuth tuts tutu tuum tuwi tuza twae twal twas twat tway twee twie twig twin twit twos tyee tyes tyke tymp tynd tyne type typo typp typw typy tyre tyro tyrr tyto tyum tzar uang ubii ucal udal udic udom udos ufer ufos ughs ugli ugly uily ukes ulan ulex ulla ulmo ulna ulta ulto ulua ulus ulva umbo umph umps umpy unai unal unau unbe unca unci unco uncs unct unde undo undy ungt unie unio unit univ unix unta unto untz unum unze upas upby updo upgo upla upon upsy ural uran urao urbs urde urds urdu urdy urea urge uria uric urim urna urns urol uroo ursa urus urva usar used usee user uses ussr usun utah utai utas utch util utum uval uvea uvic uvid uvre uzan vaad vade vady vage vagi vail vain vair vale vali vall vamp vane vang vans vara vare vari vary vasa vase vast vasu vats vaus vavs vaws vayu veal veau veda veen veep veer vees vega veil vein vela veld vell velo vena vend vent veny veps vera verb verd veri vern vers vert very vese vesp vest veta veto vets vext vial vias vibe vica vice vick vide vied vier vies view viga viii vila vild vile vili vill vims vina vine vino vins vint viny viol vips vira vire virl visa vise viss vita vite viti viva vive vivo vlei vlsi voar voce voes voet vogt void vole vols volt vota vote vows vril vrow vugg vugh vugs vulg vuln waac waag waar wabe wabi wabs wace wack waco wacs wade wadi wads wady waeg waer waes wafd waff waft wage wagh wags waif waik wail wain wair wait waka wake wakf waky wale wali walk wall walt waly wame wamp wand wane wang wank wans want wany wapp waps warb ward ware warf wark warl warm warn warp wars wart wary wase wash wasn wasp wast wath wats watt wauf wauk waul waup waur wave wavy wawa wawl waws waxy ways weak weal weam wean wear webs wede weds weed week weel weem ween weep weer wees weet weft wega weir weka weki weld welf weli welk well wels welt wend wene wens went wept were werf weri wert wese west weta wets weve weys wezn wham whan whap whar what whau whee when whet whew whey whid whig whim whin whip whir whit whiz whoa whod whom whoo whop whse whud whun whup whuz whyo whys wice wich wick wide widu wied wife wigs wild wile wilk will wilt wily wime wind wine wing wink wino wins wint winy wipe wips wird wire wirl wirr wiry wise wish wisp wiss wist wite with wits wive wiwi wkly woad woak woan wode woes woft woke woks wold wolf womb womp wone wong wonk wons wont wood woof wool woom woon woos wops word wore work worm worn wort wost wote wots wouf wove wows wowt wraf wran wrap wraw wray wren wrig writ wrox wudu wuff wugg wulk wull wush wusp wuss wust wuzu wych wyde wyes wyke wyle wynd wyne wynn wype wyss wyte wyve xdiv xema xeme xiii xina xint xipe xmas xosa xray xref xvii xxii xxiv xyla xylo xyst yaba yabu yack yade yaff yagi yair yaje yaka yaks yalb yald yale yali yamp yams yana yang yank yapa yapp yaps yarb yard yare yark yarl yarm yarn yarr yaru yate yati yaud yaup yava yawl yawn yawp yaws yawy yaya ycie yday yeah yean year yeas yeat yech yede yeel yees yegg yeld yelk yell yelm yelp yelt yeni yens yeom yerb yerd yere yerk yern yese yeso yest yeta yeth yeti yett yeuk yews yhwh yids yigh yike yill yilt yins yipe yips yird yirk yirm yirn yirr yite ylem ymca yobi yobs yock yode yodh yods yoga yogh yogi yoho yoke yoks yoky yolk yond yoni yont yook yoop yore york yote youd youl youp your yous yowe yowl yows yowt yoyo yrbk yuan yuca yuch yuck yuft yuga yuit yuke yuki yuks yule yuma yurt yutu ywca ywis zach zack zags zain zant zany zaps zarf zarp zati zeal zebu zeds zeed zees zein zeke zeks zeme zemi zend zenu zero zest zeta zeus ziff zigs zila zill zimb zinc zing zink zion zipa zips zira ziti zits zizz zobo zoea zogo zoic zoid zoll zona zone zool zoom zoon zoos zori zubr zulu zuni zuza zyga zyme".split(" ");var fset={};FULL.forEach(function(x){fset[x]=1});var set={};WORDS.forEach(function(x){set[x]=1});
var adj={},adjF={};function nbr(a,F){var A=F?adjF:adj,T=F?fset:set;if(A[a])return A[a];var l=[];for(var i=0;i<4;i++)for(var c=97;c<123;c++){var ch=String.fromCharCode(c);if(ch!==a[i]){var b=a.slice(0,i)+ch+a.slice(i+1);if(T[b])l.push(b)}}A[a]=l;return l}
function path(a,b,F){var prev={},q=[a],h=0;prev[a]=null;while(h<q.length){var x=q[h++];if(x===b)break;var n=nbr(x,F);for(var i=0;i<n.length;i++)if(!(n[i] in prev)){prev[n[i]]=x;q.push(n[i])}}if(!(b in prev))return null;var p=[],y=b;while(y!==null){p.unshift(y);y=prev[y]}return p}
var level=1,cur,goal,sol,steps,ph,sel=0,hist=[];
var box=el("div");box.style.cssText="background:#0f172a;border-radius:14px;padding:12px;margin-top:8px;text-align:center;color:#fff";w.appendChild(box);
var tl=el("div","","");tl.style.cssText="font-size:13px;opacity:.85";
var hs=el("div","","");hs.style.cssText="min-height:24px;font-size:14px;opacity:.7;letter-spacing:2px;text-transform:uppercase";
var row=el("div");row.dir="ltr";row.style.cssText="display:flex;gap:8px;justify-content:center;margin:8px 0";
var ms=el("div","","");ms.style.cssText="min-height:22px;font-weight:700;color:#fde68a";
box.appendChild(tl);box.appendChild(hs);box.appendChild(row);box.appendChild(ms);
var kb=el("div");kb.dir="ltr";kb.style.cssText="display:grid;grid-template-columns:repeat(9,1fr);gap:4px;margin:8px auto 0;max-width:340px";w.appendChild(kb);
var LET="abcdefghijklmnopqrstuvwxyz".split("");
var lb=[];LET.forEach(function(ch){var b=el("button","",ch.toUpperCase());b.type="button";b.dataset.k=ch;b.style.cssText="height:38px;min-width:0;padding:0;border:0;border-radius:7px;font-size:16px;font-weight:700;background:#334155;color:#fff;cursor:pointer";b.onclick=function(){type(ch)};kb.appendChild(b)});
function pick(){var tries=0,a,b,p;var lo=S.min,hi=S.max;while(tries++<400){a=WORDS[(Math.random()*WORDS.length)|0];b=WORDS[(Math.random()*WORDS.length)|0];if(a===b)continue;p=path(a,b);if(p&&p.length-1>=lo&&p.length-1<=hi)return p}return path("cold","warm")||["cold","cord","card","ward","warm"]}
function newPuzzle(){sol=pick();cur=sol[0];goal=sol[sol.length-1];steps=0;hist=[cur];ph="play";sel=0;say(S.pick||"Change one letter at a time. Every step must be a real word.")}
function say(t){ms.textContent=t}
function paint(){row.innerHTML="";for(var i=0;i<4;i++)(function(i){var d=el("button","",cur[i].toUpperCase());d.type="button";d.style.cssText="width:54px;height:62px;border:0;border-radius:10px;font-size:30px;font-weight:800;line-height:1;cursor:pointer;background:"+(cur[i]===goal[i]?"#16a34a":"#f1f5f9")+";color:"+(cur[i]===goal[i]?"#fff":"#0f172a")+";outline:"+(i===sel?"3px solid #f59e0b":"none");d.onclick=function(){sel=i;paint()};row.appendChild(d)})(i);
tl.textContent=(S.goalLbl||"Target")+": "+goal.toUpperCase()+"  ·  "+(S.stepsLbl||"Steps")+": "+steps+" ("+(S.bestLbl||"shortest")+" "+(sol.length-1)+")";
hs.textContent=hist.slice(0,-1).join(" › ");info.textContent=(S.lv||"Level: ")+level;
var nxt="";if(ph==="play"){var p=path(cur,goal,1);if(p&&p.length>1){var a=p[0],b=p[1];for(var i=0;i<4;i++)if(a[i]!==b[i])nxt=i+":"+b[i]}}
w.dataset.next=nxt;w.dataset.state=ph;w.dataset.level=level}
function type(ch){if(ph!=="play")return;sfx("click");if(cur[sel]===ch)return;var nw=cur.slice(0,sel)+ch+cur.slice(sel+1);
if(!fset[nw]){say(S.notw||"That is not in the word list.");return}
cur=nw;steps++;hist.push(cur);say("");
if(cur===goal){ph="won";paint();api.best(level);api.score(Math.max(1,10-(steps-(sol.length-1))));sfx("win");w.dataset.state="won";say((S.win||"Solved! ")+(S.nx||"Next puzzle loading"));setTimeout(function(){level++;newPuzzle();paint()},1700);return}
paint()}
var rs=el("button","",S.undo||"Undo");rs.type="button";rs.style.cssText="display:block;margin:10px auto 0;height:40px;padding:0 18px;border:0;border-radius:10px;font-size:15px;font-weight:700;background:#334155;color:#fff;cursor:pointer";rs.onclick=function(){if(ph!=="play"||hist.length<2)return;hist.pop();cur=hist[hist.length-1];steps++;paint()};w.appendChild(rs);
newPuzzle();paint();api.msg(S.hint||S.how);
return function(){ph="stop"}}})}
wladder({id:"wordladder",title:"Word Ladder",min:3,max:5,grad:["#6366f1","#312e81"],desc:"Turn one four-letter word into another by changing a single letter each step.",how:"Tap a letter box, then tap a new letter on the keyboard. Every step must make a real four-letter word. Change one letter at a time to get from the start word to the target word. Try to match the shortest path."});
wladder({id:"wordladdereasy",title:"Word Ladder: Easy",min:2,max:3,grad:["#4ade80","#14532d"],desc:"Short Word Ladder puzzles with two or three steps.",how:"Tap a letter box, then a new letter. Every step must be a real four-letter word. Reach the target word."});
wladder({id:"wordladderhard",title:"Word Ladder: Hard",min:6,max:8,grad:["#f87171","#7f1d1d"],desc:"Long Word Ladder puzzles that need six to eight steps.",how:"Tap a letter box, then a new letter. Every step must be a real four-letter word. Reach the target word."});
wladder({id:"wordladderar",title:"Word Ladder in Arabic",min:3,max:5,ar:true,goalLbl:"الهدف",stepsLbl:"الخطوات",bestLbl:"أقصر طريق",lv:"مستوى: ",undo:"تراجع",notw:"الكلمة دي مش في القائمة.",pick:"غيّر حرف واحد في كل خطوة. كل خطوة لازم تطلع كلمة إنجليزي حقيقية.",win:"حليتها! ",nx:"اللغز الجديد بيحمل",hint:"اضغط على مربع حرف، وبعدين اضغط حرف جديد من الكيبورد. كل خطوة لازم تكوّن كلمة إنجليزي حقيقية من أربع حروف. غيّر حرف واحد كل مرة عشان توصل من كلمة البداية للكلمة المطلوبة. حاول تمشي في أقصر طريق.",grad:["#2dd4bf","#065f46"],desc:"حوّل كلمة إنجليزي من أربع حروف لكلمة تانية بتغيير حرف واحد في كل خطوة. تمرين حلو للإنجليزي.",how:"اضغط على مربع حرف، وبعدين اضغط حرف جديد من الكيبورد. كل خطوة لازم تكوّن كلمة إنجليزي حقيقية من أربع حروف. غيّر حرف واحد كل مرة عشان توصل من كلمة البداية للكلمة المطلوبة. حاول تمشي في أقصر طريق."});
/* ---------- Klondike solitaire: tap a card, then tap where it goes ---------- */
function solitaire(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🃏",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){
var A=!!S.ar;
var T=A?{ng:"لعبة جديدة",un:"تراجع",win:"مبروك! خلّصت الطاولة",msg:"دوس على الكومة عشان تسحب كارت، وبعدين دوس على المكان اللي عايز تحط فيه الكارت.",pick:"اختار مكان تاني"}:{ng:"New game",un:"Undo",win:"You win! Whole deck cleared.",msg:"Tap the deck to draw a card, then tap where you want the card to go.",pick:"Pick another spot"};
var w=el("div","solw"),bar=el("div","solbar"),info=el("div","pzi",""),top=el("div","soltop"),tb=el("div","soltab");
var bNew=el("button","solb",T.ng),bUn=el("button","solb",T.un);bNew.type="button";bUn.type="button";
bar.appendChild(bNew);bar.appendChild(bUn);
w.appendChild(bar);w.appendChild(info);w.appendChild(top);w.appendChild(tb);st.appendChild(w);
if(A){info.dir="rtl";bar.dir="rtl"}
var R=["","A","2","3","4","5","6","7","8","9","10","J","Q","K"],SU=["♠","♣","♥","♦"];
var stock=[],waste=[],fd=[[],[],[],[]],tab=[[],[],[],[],[],[],[]],hist=[],sel=null,wins=0,over=false,cw=40,ch=60;
function red(c){return c.s>=2}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=ri(0,i),t=a[i];a[i]=a[j];a[j]=t}return a}
function snap(){hist.push(JSON.stringify({s:stock,w:waste,f:fd,t:tab}));if(hist.length>250)hist.shift()}
function undo(){if(!hist.length)return;var o=JSON.parse(hist.pop());stock=o.s;waste=o.w;fd=o.f;tab=o.t;sel=null;over=false;draw()}
function canTab(c,i){var p=tab[i];if(!p.length)return c.r===13;var t=p[p.length-1];return t.up&&t.r===c.r+1&&red(t)!==red(c)}
function canFound(c,f){var p=fd[f];if(!p.length)return c.r===1;var t=p[p.length-1];return t.s===c.s&&t.r===c.r+1}
function newGame(){var d=[],i,k;for(var s=0;s<4;s++)for(var r=1;r<=13;r++)d.push({r:r,s:s,up:false});shuffle(d);
 stock=[];waste=[];fd=[[],[],[],[]];tab=[[],[],[],[],[],[],[]];hist=[];sel=null;over=false;
 for(i=0;i<7;i++)for(k=0;k<=i;k++){var c=d.pop();c.up=(k===i);tab[i].push(c)}
 stock=d;api.msg(T.msg);api.score(0);draw()}
function win(){var n=0;for(var f=0;f<4;f++)n+=fd[f].length;if(n!==52)return;over=true;wins++;api.score(wins);api.best(wins);sfx("win");api.msg(T.win);setTimeout(newGame,2400)}
function drawStock(){if(over)return;if(!stock.length){if(!waste.length)return;snap();while(waste.length){var c=waste.pop();c.up=false;stock.push(c)}sel=null;draw();return}
 snap();var n=S.draw3?3:1;for(var i=0;i<n&&stock.length;i++){var c=stock.pop();c.up=true;waste.push(c)}sel=null;sfx("click");draw()}
function moveTo(i){if(!sel)return false;var cards=sel.t==="tab"?tab[sel.i].slice(sel.k):sel.t==="f"?[fd[sel.f][fd[sel.f].length-1]]:[waste[waste.length-1]];
 if(!cards.length||!canTab(cards[0],i))return false;snap();
 if(sel.t==="tab"){tab[sel.i].length=sel.k;var p=tab[sel.i];if(p.length&&!p[p.length-1].up)p[p.length-1].up=true}
 else if(sel.t==="f")fd[sel.f].pop();
 else waste.pop();
 for(var j=0;j<cards.length;j++)tab[i].push(cards[j]);
 sel=null;sfx("click");draw();return true}
function moveFound(f){if(!sel)return false;var c=sel.t==="tab"?tab[sel.i][sel.k]:waste[waste.length-1];
 if(!c)return false;if(sel.t==="tab"&&sel.k!==tab[sel.i].length-1)return false;if(!canFound(c,f))return false;
 snap();if(sel.t==="tab"){tab[sel.i].pop();var p=tab[sel.i];if(p.length&&!p[p.length-1].up)p[p.length-1].up=true}
 else waste.pop();
 fd[f].push(c);sel=null;sfx("click");draw();win();return true}
function autoFound(){if(!sel)return;for(var f=0;f<4;f++)if(moveFound(f))return;sel=null;draw()}
function tapTab(i,k,c){if(over)return;
 if(sel){if(sel.t==="tab"&&sel.i===i&&sel.k===k){autoFound();return}
  if(moveTo(i))return;if(!c.up){sel=null;draw();return}sel={t:"tab",i:i,k:k};draw();return}
 if(!c.up){if(k===tab[i].length-1){snap();c.up=true;sfx("click");draw()}return}
 sel={t:"tab",i:i,k:k};sfx("click");draw()}
function tapWaste(){if(over)return;if(sel&&sel.t==="waste"){autoFound();return}
 if(!waste.length)return;sel={t:"waste"};sfx("click");draw()}
function tapFound(f){if(over)return;if(sel&&sel.t!=="f"&&!moveFound(f)){sel=null;draw()}}
function tapFoundTop(f){if(over)return;if(sel){if(sel.t==="f"&&sel.f===f){sel=null;draw();return}tapFound(f);return}
 if(fd[f].length){sel={t:"f",f:f};sfx("click");draw()}}
function tapEmpty(i){if(over)return;if(sel&&!moveTo(i)){sel=null;draw()}}
function cardEl(c,cls){var d=el("div","solcard "+(cls||"")+(c.up?"":" dn"));
 if(c.up)d.innerHTML='<span class="solr'+(red(c)?" red":"")+'">'+R[c.r]+'</span><span class="sols'+(red(c)?" red":"")+'">'+SU[c.s]+'</span>';
 d.style.fontSize=Math.round(cw*.46)+"px";d.style.width=cw+"px";d.style.height=ch+"px";return d}
function draw(){var W=w.clientWidth||340;cw=Math.floor((W-24)/7);if(cw<30)cw=30;ch=Math.round(cw*1.5);
 top.innerHTML="";tb.innerHTML="";var fl=0;for(var q0=0;q0<4;q0++)fl+=fd[q0].length;info.textContent=(A?"كروت باقية: ":"Cards left: ")+(52-fl);
 var slots=[{k:"s"},{k:"w"}];for(var f=0;f<4;f++)slots.push({k:"f",f:f});
 for(var si=0;si<slots.length;si++)(function(sl){var d=el("div","solslot");d.style.width=cw+"px";d.style.height=ch+"px";
  if(sl.k==="s"){if(stock.length){var e=cardEl({r:13,s:0,up:false},"");d.appendChild(e);var n=el("span","soln",String(stock.length));d.appendChild(n)}
   else{var r=el("span","soln","↻");d.appendChild(r)}d.onclick=drawStock}
  else if(sl.k==="w"){if(waste.length){var c=waste[waste.length-1],e2=cardEl(c,"");if(sel&&sel.t==="waste")e2.className+=" sel";e2.onclick=function(ev){ev.stopPropagation();tapWaste()};d.appendChild(e2)}
   d.onclick=function(){tapWaste()}}
  else{var ff=sl.f,p=fd[ff];if(p.length){var e3=cardEl(p[p.length-1],"");if(sel&&sel.t==="f"&&sel.f===ff)e3.className+=" sel";e3.onclick=function(ev){ev.stopPropagation();tapFoundTop(ff)};d.appendChild(e3)}
   else{var ph=el("span","soln",SU[ff]);d.appendChild(ph)}d.onclick=function(){tapFound(ff)}}
  top.appendChild(d)})(slots[si]);
 var maxH=Math.max(ch+50,Math.min(window.innerHeight*.48,420));
 for(var i=0;i<7;i++)(function(i){var pile=el("div","solpile");pile.style.width=cw+"px";var p=tab[i],y=0;
  var offD=Math.round(ch*.15),offU=Math.round(ch*.3);
  if(p.length>1){var need=0;for(var q=0;q<p.length-1;q++)need+=p[q].up?offU:offD;
   if(need>maxH-ch){var k=(maxH-ch)/need;offD=Math.max(9,Math.round(offD*k));offU=Math.max(11,Math.round(offU*k))}}
  for(var k2=0;k2<p.length;k2++){var c=p[k2],e=cardEl(c,"");
   if(sel&&sel.t==="tab"&&sel.i===i&&k2>=sel.k)e.className+=" sel";
   e.style.position="absolute";e.style.left="0";e.style.top=y+"px";
   e.onclick=(function(k2){return function(ev){ev.stopPropagation();tapTab(i,k2,tab[i][k2])}})(k2);
   pile.appendChild(e);y+=c.up?offU:offD}
  if(!p.length){pile.style.height=(ch+6)+"px";var em=el("div","solslot");em.style.width=cw+"px";em.style.height=ch+"px";
   em.onclick=function(){tapEmpty(i)};pile.appendChild(em)}
  else pile.style.height=(y-(p[p.length-1].up?offU:offD)+ch+8)+"px";
  tb.appendChild(pile)})(i)}
bNew.onclick=function(){sfx("click");newGame()};bUn.onclick=function(){sfx("click");undo()};
var rz;function onRz(){clearTimeout(rz);rz=setTimeout(draw,180)}
window.addEventListener("resize",onRz);
newGame();
return function(){over=true;window.removeEventListener("resize",onRz)}}})}
solitaire({id:"solitaire",title:"Solitaire",icon:"🃏",grad:["#16a34a","#14532d"],desc:"Klondike solitaire, the classic card game, made for a phone screen. Free, no ads.",how:"Tap the deck to draw a card. Tap a card to pick it up, then tap the pile or the foundation where it should go. Tap the same card twice to send it straight to its home pile. Undo takes back your last move."});
solitaire({id:"solitaire3",title:"Solitaire: Draw Three",icon:"🃏",grad:["#38bdf8","#1e3a8a"],draw3:1,desc:"Klondike solitaire where you draw three cards at a time, the harder classic rule. Free, no ads.",how:"Tap the deck to turn three cards. Only the top one can be played, so plan your passes. Tap a card to pick it up, then tap where it goes. Undo takes back your last move."});
solitaire({id:"solitairear",title:"Solitaire in Arabic",icon:"🃏",grad:["#2dd4bf","#065f46"],ar:1,desc:"الكلونديك سوليتير بواجهة عربية، لعبة الكوتشينة الكلاسيكية على الموبايل. مجانية وبدون إعلانات.",how:"دوس على الكومة عشان تسحب كارت. دوس على الكارت وبعدين دوس على المكان اللي عايز تحطه فيه. لو دوست على نفس الكارت مرتين يروح على طول لبيته. زر التراجع بيرجّع آخر حركة."});
/* ---------- FreeCell: every card face up, free cells plus foundations ---------- */
function freecell(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🃏",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){
var A=!!S.ar,NC=S.cells||4;
var T=A?{ng:"لعبة جديدة",un:"تراجع",win:"مبروك! خلّصت الطاولة",left:"كروت باقية: ",hint:"دوس على كارت عشان تختاره، وبعدين دوس على المكان اللي عايز تنقله له. لو دوست على نفس الكارت مرتين يروح على طول لبيته."}
     :{ng:"New game",un:"Undo",win:"You win! Whole deck cleared.",left:"Cards left: ",hint:"Tap a card to pick it up, then tap where it should go. Tap the same card twice to send it home."};
var w=el("div","solw"),bar=el("div","solbar"),info=el("div","pzi",""),top=el("div","soltop"),tb=el("div","soltab");
var bNew=el("button","solb",T.ng),bUn=el("button","solb",T.un);bNew.type="button";bUn.type="button";
bar.appendChild(bNew);bar.appendChild(bUn);
w.appendChild(bar);w.appendChild(info);w.appendChild(top);w.appendChild(tb);st.appendChild(w);
if(A){info.dir="rtl";bar.dir="rtl"}
var R=["","A","2","3","4","5","6","7","8","9","10","J","Q","K"],SU=["♠","♣","♥","♦"];
var cols=[],free=[],found=[],hist=[],sel=null,over=false,cw=44,ch=66,wins=0;
function red(c){return c.s>=2}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=ri(0,i),t=a[i];a[i]=a[j];a[j]=t}return a}
function snap(){hist.push(JSON.stringify({c:cols,f:free,d:found}));if(hist.length>300)hist.shift()}
function undo(){if(!hist.length)return;var o=JSON.parse(hist.pop());cols=o.c;free=o.f;found=o.d;sel=null;over=false;draw()}
function newGame(){var d=[],i;for(var s=0;s<4;s++)for(var r=1;r<=13;r++)d.push({r:r,s:s});
 shuffle(d);cols=[];free=[];found=[[],[],[],[]];hist=[];sel=null;over=false;
 for(i=0;i<8;i++)cols.push([]);
 for(i=0;i<NC;i++)free.push(null);
 for(i=0;i<52;i++)cols[i%8].push(d[i]);
 api.msg(T.hint);api.score(0);draw()}
function runOk(cs){for(var i=1;i<cs.length;i++){if(cs[i-1].r!==cs[i].r+1)return false;if(red(cs[i-1])===red(cs[i]))return false}return true}
function freeEmpty(){var n=0;for(var i=0;i<NC;i++)if(!free[i])n++;return n}
function colEmpty(){var n=0;for(var i=0;i<8;i++)if(!cols[i].length)n++;return n}
function maxMove(destEmpty){var e=colEmpty()-(destEmpty?1:0);if(e<0)e=0;return (freeEmpty()+1)*Math.pow(2,e)}
function canCol(c,i){var p=cols[i];if(!p.length)return true;var t=p[p.length-1];return t.r===c.r+1&&red(t)!==red(c)}
function selCards(){if(!sel)return [];if(sel.t==="col")return cols[sel.i].slice(sel.k);if(sel.t==="free")return free[sel.i]?[free[sel.i]]:[];return []}
function removeSel(){if(!sel)return;if(sel.t==="col")cols[sel.i].length=sel.k;else if(sel.t==="free")free[sel.i]=null}
function toCol(i){if(!sel)return false;var cs=selCards();
 if(!cs.length||!runOk(cs)||!canCol(cs[0],i)||cs.length>maxMove(cols[i].length===0)){sel=null;draw();return false}
 snap();removeSel();for(var j=0;j<cs.length;j++)cols[i].push(cs[j]);sel=null;sfx("click");draw();return true}
function toFound(){if(!sel)return false;var cs=selCards();if(cs.length!==1)return false;var c=cs[0],p=found[c.s];
 if(!p.length){if(c.r!==1)return false}else{var t=p[p.length-1];if(t.r!==c.r-1)return false}
 snap();removeSel();found[c.s].push(c);sel=null;sfx("click");draw();win();return true}
function toFree(i){if(!sel)return false;var cs=selCards();if(cs.length!==1||free[i])return false;
 snap();removeSel();free[i]=cs[0];sel=null;sfx("click");draw();return true}
function win(){var n=0;for(var f=0;f<4;f++)n+=found[f].length;if(n!==52)return;
 over=true;wins++;api.score(wins);api.best(wins);sfx("win");api.msg(T.win);setTimeout(newGame,2600)}
function tapCol(i,k){if(over)return;
 if(sel){if(sel.t==="col"&&sel.i===i&&sel.k===k){toFound();return}
  if(toCol(i))return;
  sel={t:"col",i:i,k:k};sfx("click");draw();return}
 sel={t:"col",i:i,k:k};sfx("click");draw()}
function tapEmptyCol(i){if(over)return;if(sel)toCol(i)}
function tapFree(i){if(over)return;
 if(sel){if(sel.t==="free"&&sel.i===i){toFound();return}
  if(toFree(i))return;sel=null;draw();return}
 if(free[i]){sel={t:"free",i:i};sfx("click");draw()}}
function tapFound(){if(over)return;if(sel)toFound()}
function cardEl(c,cls){var d=el("div","solcard "+(cls||""));
 d.innerHTML='<span class="solr'+(red(c)?" red":"")+'">'+R[c.r]+'</span><span class="sols'+(red(c)?" red":"")+'">'+SU[c.s]+'</span>';
 d.style.fontSize=Math.round(cw*.44)+"px";d.style.width=cw+"px";d.style.height=ch+"px";return d}
function draw(){var W=w.clientWidth||340;cw=Math.floor((W-28)/8);if(cw<28)cw=28;ch=Math.round(cw*1.5);
 top.innerHTML="";tb.innerHTML="";
 var fl=0;for(var q=0;q<4;q++)fl+=found[q].length;info.textContent=T.left+(52-fl);
 for(var i=0;i<NC;i++)(function(i){var d=el("div","solslot");d.style.width=cw+"px";d.style.height=ch+"px";
  if(free[i]){var e=cardEl(free[i],(sel&&sel.t==="free"&&sel.i===i)?"sel":"");e.onclick=function(ev){ev.stopPropagation();tapFree(i)};d.appendChild(e)}
  else{var ph=el("span","solph","·");d.appendChild(ph)}
  d.onclick=function(){tapFree(i)};top.appendChild(d)})(i);
 for(var f=0;f<4;f++)(function(f){var d=el("div","solslot");d.style.width=cw+"px";d.style.height=ch+"px";var p=found[f];
  if(p.length){var e=cardEl(p[p.length-1],"");e.onclick=function(ev){ev.stopPropagation();tapFound()};d.appendChild(e)}
  else{var ph=el("span","solph",SU[f]);d.appendChild(ph)}
  d.onclick=function(){tapFound()};top.appendChild(d)})(f);
 var maxH=Math.min(window.innerHeight*.46,420);
 for(var i=0;i<8;i++)(function(i){var pile=el("div","solpile");pile.style.width=cw+"px";var p=cols[i],y=0;
  var off=Math.round(ch*.3);
  if(p.length>1){var need=(p.length-1)*off;if(need>maxH-ch){off=Math.max(8,Math.round(off*(maxH-ch)/need))}}
  for(var k=0;k<p.length;k++){var c=p[k],e=cardEl(c,(sel&&sel.t==="col"&&sel.i===i&&k>=sel.k)?"sel":"");
   e.style.left="0";e.style.top=y+"px";
   e.onclick=(function(k){return function(ev){ev.stopPropagation();tapCol(i,k)}})(k);
   pile.appendChild(e);y+=off}
  if(!p.length){pile.style.height=(ch+6)+"px";var em=el("div","solslot");em.style.width=cw+"px";em.style.height=ch+"px";
   em.onclick=function(){tapEmptyCol(i)};pile.appendChild(em)}
  else pile.style.height=(y-off+ch+8)+"px";
  tb.appendChild(pile)})(i)}
bNew.onclick=function(){sfx("click");newGame()};bUn.onclick=function(){sfx("click");undo()};
var rz;function onRz(){clearTimeout(rz);rz=setTimeout(draw,180)}
window.addEventListener("resize",onRz);
newGame();
return function(){over=true;window.removeEventListener("resize",onRz)}}})}
freecell({id:"freecell",title:"FreeCell",icon:"🃏",grad:["#16a34a","#14532d"],desc:"FreeCell solitaire, where every card is face up and four free cells hold your spares. Free, no ads.",how:"Tap a card to pick it up, then tap the column or free cell where it goes. Tap the same card twice to send it straight home. You can move a run of cards if you have enough free cells and empty columns. Undo takes back your last move."});
freecell({id:"freecellhard",title:"FreeCell: Two Cells",icon:"🃏",grad:["#f87171","#7f1d1d"],cells:2,desc:"FreeCell with only two free cells, so every spare card counts. Free, no ads.",how:"Tap a card to pick it up, then tap where it goes. Tap the same card twice to send it home. With only two free cells you can move shorter runs, so plan which cards to park. Undo takes back your last move."});
freecell({id:"freecellar",title:"FreeCell in Arabic",icon:"🃏",grad:["#2dd4bf","#065f46"],ar:1,desc:"فري سيل بواجهة عربية: كل الكروت مكشوفة وأربع خانات فاضية. مجانية وبدون إعلانات.",how:"دوس على الكارت عشان تختاره، وبعدين دوس على العمود أو الخانة اللي عايز تحطه فيها. لو دوست على نفس الكارت مرتين يروح على طول لبيته. زر التراجع بيرجّع آخر حركة."});
/* ---------- KenKen: Latin square plus arithmetic cages ---------- */
function kenken(S){var n=S.n;reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🔢",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){
var A=!!S.ar;
var T=A?{ng:"لغز جديد",cl:"مسح",win:"مبروك! اللغز اتحل",hint:"دوس على خانة وبعدين على رقم. كل صف وعمود فيه الأرقام من غير تكرار.",sol:"حليت: ",wrong:"لسه مش مظبوط. راجع مجموع كل قفص.",clr:"مسح الخانة"}
    :{ng:"New puzzle",cl:"Clear",win:"Solved! Nice one.",hint:"Tap a cell, then tap a number. No repeats in any row or column.",sol:"Solved: ",wrong:"Not right yet. Check each cage total.",clr:"Clear cell"};
var w=el("div","kkw"+(A?" ar":"")),info=el("div","pzi",""),bar=el("div","kkbar"),g=el("div","kkg"),pad=el("div","sdp");
bar.style.cssText="display:flex;gap:8px;justify-content:center;margin:0 0 4px";info.style.margin="0 0 4px";pad.style.marginTop="8px";
g.style.gridTemplateColumns="repeat("+n+",1fr)";pad.style.gridTemplateColumns="repeat("+(n+1)+",1fr)";
var bNew=el("button","sdn",T.ng),bCl=el("button","sdn",T.cl);bNew.type="button";bCl.type="button";bNew.style.flex="1";bCl.style.flex="1";
bar.appendChild(bNew);bar.appendChild(bCl);
w.appendChild(bar);w.appendChild(info);w.appendChild(g);w.appendChild(pad);st.appendChild(w);
if(A){info.dir="rtl";bar.dir="rtl";pad.dir="rtl"}
var sol=[],own=[],cage=[],cur=[],sel=-1,solved=0,done=false,cells=[];
function rng(k){var a=[];for(var i=0;i<k;i++)a.push(i);return a}
function latin(){var ro=shuf(rng(n)),co=shuf(rng(n)),lb=shuf(rng(n)),o=[];
 for(var r=0;r<n;r++)for(var c=0;c<n;c++)o.push(lb[(ro[r]+co[c])%n]+1);return o}
function build(){var ow=[],i;for(i=0;i<n*n;i++)ow.push(-1);
 var list=[],order=shuf(rng(n*n));
 for(var q=0;q<order.length;q++){var c0=order[q];if(ow[c0]>=0)continue;
  var sz=n<=4?(Math.random()<0.12?1:ri(2,3)):ri(2,4);
  var cs=[c0];ow[c0]=list.length;
  while(cs.length<sz){var cand=[];
   for(var z=0;z<cs.length;z++){var r=Math.floor(cs[z]/n),cc=cs[z]%n;
    [[r-1,cc],[r+1,cc],[r,cc-1],[r,cc+1]].forEach(function(p){var y=p[0],x=p[1];
     if(y>=0&&y<n&&x>=0&&x<n){var j=y*n+x;if(ow[j]<0&&cand.indexOf(j)<0)cand.push(j)}})}
   if(!cand.length)break;
   var pk=cand[ri(0,cand.length-1)];ow[pk]=list.length;cs.push(pk)}
  list.push(cs)}
 var out=[];
 list.forEach(function(cs){var v=cs.map(function(j){return sol[j]}),op="",t=0;
  if(cs.length===1){t=v[0]}
  else if(cs.length===2){var a=v[0],b=v[1],mx=Math.max(a,b),mn=Math.min(a,b),o=[["+",a+b],["×",a*b]];
   if(mx!==mn)o.push(["−",mx-mn]);
   if(mn>0&&mx%mn===0&&mx/mn>1)o.push(["÷",mx/mn]);
   var p=o[ri(0,o.length-1)];op=p[0];t=p[1]}
  else{var s=0,pr=1;v.forEach(function(x){s+=x;pr*=x});if(Math.random()<0.5){op="+";t=s}else{op="×";t=pr}}
  out.push({cells:cs,op:op,t:t})});
 return {ow:ow,list:out}}
function okCage(cg){var v=cg.cells.map(function(j){return cur[j]});
 for(var i=0;i<v.length;i++)if(!v[i])return null;
 var mx=Math.max.apply(null,v),mn=Math.min.apply(null,v),s=0,p=1;
 v.forEach(function(x){s+=x;p*=x});
 if(!cg.op)return v[0]===cg.t;
 if(cg.op==="+")return s===cg.t;
 if(cg.op==="×")return p===cg.t;
 if(cg.op==="−")return mx-mn===cg.t;
 if(cg.op==="÷")return mn>0&&mx%mn===0&&mx/mn===cg.t;
 return false}
function clash(i){var v=cur[i];if(!v)return false;var r=Math.floor(i/n),c=i%n;
 for(var j=0;j<n*n;j++){if(j===i||cur[j]!==v)continue;var r2=Math.floor(j/n),c2=j%n;if(r2===r||c2===c)return true}return false}
function draw(){for(var i=0;i<n*n;i++){var b=cells[i];b.className="kkc"+(i===sel?" sl":"")+(clash(i)?" er":"");
 var kv=b.querySelector(".kkv");kv.textContent=cur[i]?String(cur[i]):""}
 info.textContent=T.sol+solved}
function borders(){for(var i=0;i<n*n;i++){var b=cells[i],r=Math.floor(i/n),c=i%n;
 var th="3px solid #ffffffb3",tn="1px solid #ffffff24",to="2px solid #ffffffb3";
 var top=(r===0)?to:(own[i]!==own[i-n]?th:tn);
 var lf=(c===0)?to:(own[i]!==own[i-1]?th:tn);
 b.style.borderTop=top;b.style.borderLeft=lf;
 b.style.borderRight=(c===n-1)?to:tn;b.style.borderBottom=(r===n-1)?to:tn}}
function check(){var full=true;for(var i=0;i<n*n;i++)if(!cur[i]){full=false;break}
 if(!full)return;
 for(var r=0;r<n;r++){var s={};for(var c=0;c<n;c++){var x=cur[r*n+c];if(s[x])return;s[x]=1}}
 for(var c2=0;c2<n;c2++){var s2={};for(var r2=0;r2<n;r2++){var y=cur[r2*n+c2];if(s2[y])return;s2[y]=1}}
 var bad=[];
 for(var k=0;k<cage.length;k++){if(okCage(cage[k])!==true)cage[k].cells.forEach(function(j){if(bad.indexOf(j)<0)bad.push(j)})}
 if(bad.length){bad.forEach(function(j){cells[j].classList.add("er")});api.msg(T.wrong);return}
 done=true;solved++;info.textContent=T.sol+solved;api.score(solved);api.best(solved);sfx("win");api.msg(T.win);
 setTimeout(function(){api.msg(T.hint);make()},1900)}
function put(v){if(done||sel<0)return;cur[sel]=v;sfx("click");draw();check()}
function make(){sol=latin();var bg=build();own=bg.ow;cage=bg.list;
 cur=[];for(var i=0;i<n*n;i++)cur.push(0);sel=-1;done=false;
 g.innerHTML="";cells=[];
 var anchor={};cage.forEach(function(c,k){anchor[Math.min.apply(null,c.cells)]=k});
 for(var i=0;i<n*n;i++)(function(i){var b=el("button","kkc");b.type="button";
  if(anchor[i]!==undefined){var k=anchor[i];b.appendChild(el("span","kklab",cage[k].op?String(cage[k].t)+cage[k].op:String(cage[k].t)))}
  b.appendChild(el("span","kkv",""));
  b.setAttribute("aria-label","row "+(Math.floor(i/n)+1)+", column "+(i%n+1));
  b.onclick=function(){if(done)return;sel=i;sfx("click");draw()};
  g.appendChild(b);cells.push(b)})(i);
 borders();fitGrid();draw()}
function fitGrid(){var rc=g.getBoundingClientRect();var ph=pad.offsetHeight||60;
 var avail=window.innerHeight-rc.top-ph-10;
 if(avail<240)avail=240;var mw=Math.min(w.clientWidth||336,avail,440);
 g.style.maxWidth=Math.round(mw)+"px";g.style.margin="0 auto"}
for(var v=1;v<=n;v++)(function(v){var b=el("button","sdn",String(v));b.type="button";b.onclick=function(){put(v)};pad.appendChild(b)})(v);
var clb=el("button","sdn","⌫");clb.type="button";clb.setAttribute("aria-label",T.clr);clb.onclick=function(){put(0)};pad.appendChild(clb);
bNew.onclick=function(){sfx("click");make()};bCl.onclick=function(){if(!done&&sel>=0){cur[sel]=0;draw()}};
window.addEventListener("resize",fitGrid);
api.score(0);api.msg(T.hint);make();return function(){done=true;window.removeEventListener("resize",fitGrid)}}})}
kenken({id:"kenken4",title:"KenKen 4x4",icon:"🔢",grad:["#38bdf8","#0c4a6e"],n:4,
 desc:"KenKen on a small 4x4 grid: fill 1 to 4 with no repeats, and make every cage total add up. Free, no ads.",
 how:"Fill the grid so every row and every column has 1, 2, 3 and 4 once each. The number in the corner of a cage is what those cells make with the shown sum, difference, product or division. Tap a cell, then tap a number."});
kenken({id:"kenken5",title:"KenKen 5x5",icon:"🔢",grad:["#a78bfa","#4c1d95"],n:5,
 desc:"A bigger KenKen with cages that use plus, minus, times and divide. Logic only, no guessing. Free, no ads.",
 how:"Fill the grid so every row and every column has 1 to 5 once each. Each cage must reach its target with the operator shown: + adds, − subtracts, × multiplies, ÷ divides. Tap a cell, then a number."});
kenken({id:"kenkenar",title:"كين كين بالعربي",icon:"🔢",grad:["#2dd4bf","#065f46"],n:4,ar:true,
 desc:"كين كين بواجهة عربية: املأ الشبكة بالأرقام من غير تكرار وخلي كل قفص يوصل لهدفه. مجاني وبدون إعلانات.",
 how:"املأ كل صف وكل عمود بالأرقام ١ إلى ٤ من غير تكرار. الرقم اللي في ركن القفص هو الناتج المطلوب بالعملية المكتوبة جنبه. دوس على خانة وبعدين على رقم."});
/* ---------- Quiz packs 45 ---------- */
var QZ_river=[["river", "نهر"], ["boat", "مركب"], ["bridge", "كوبري"], ["fish", "سمكة"], ["water", "مية"], ["shore", "شط"], ["wave", "موجة"], ["sand", "رمل"], ["fisherman", "صياد"], ["net", "شبكة"], ["oar", "مجداف"], ["duck", "بطة"], ["mud", "طين"], ["reed", "بوص"], ["current", "تيار"], ["palm", "نخلة"]];
pk("arabriver","River Words in Arabic Quiz","🛶",["#38bdf8", "#0c4a6e"],"بالعربي","Read the river word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_river,function(a){return a+" بالعربي؟"});
var QZ_tailor=[["tailor", "ترزي"], ["needle", "إبرة"], ["thread", "خيط"], ["fabric", "قماش"], ["button", "زرار"], ["scissors", "مقص"], ["sleeve", "كم"], ["collar", "ياقة"], ["pocket", "جيب"], ["zipper", "سوستة"], ["size", "مقاس"], ["shirt", "قميص"], ["dress", "فستان"], ["stitch", "غرزة"], ["pants", "بنطلون"], ["tape", "شريط"]];
pk("arabtailor","Tailor Words in Arabic Quiz","🧵",["#fb7185", "#4c0519"],"بالعربي","Read the tailor word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_tailor,function(a){return a+" بالعربي؟"});
var QZ_island=[["island", "جزيرة"], ["sea", "بحر"], ["coconut", "جوز هند"], ["shell", "صدفة"], ["beach", "شاطئ"], ["sun", "شمس"], ["tide", "مد"], ["crab", "سلطعون"], ["lighthouse", "منارة"], ["treasure", "كنز"], ["map", "خريطة"], ["sail", "شراع"], ["turtle", "سلحفاة"], ["rope", "حبل"], ["storm", "عاصفة"], ["seagull", "نورس"]];
pk("arabisland","Island Words in Arabic Quiz","🏝️",["#fbbf24", "#78350f"],"بالعربي","Read the island word in English and pick its Arabic translation.","Read the English word and tap the Arabic word.",QZ_island,function(a){return a+" بالعربي؟"});
/* ---------- Thermometers engine: fill each thermometer from its bulb to match row and column counts ---------- */
function thermo(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:S.icon||"🌡️",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");st.appendChild(w);
var info=el("div","pzi","");w.appendChild(info);
var N=S.n,M=N+1,level=1,state,sol,cur,th,tid,pos,rc,cc,cells=[],hs=[];
var tbl=el("div");tbl.style.cssText="display:grid;gap:0;max-width:380px;margin:8px auto 0";tbl.style.gridTemplateColumns="repeat("+M+",1fr)";w.appendChild(tbl);
function shuf(a){for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0,t=a[i];a[i]=a[j];a[j]=t}return a}
function seq(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a}
function nbs(i){var r=(i/N)|0,c=i%N,o=[];if(r>0)o.push(i-N);if(r<N-1)o.push(i+N);if(c>0)o.push(i-1);if(c<N-1)o.push(i+1);return o}
function newBoard(){var i,j,k;tid=[];for(i=0;i<N*N;i++)tid.push(-1);th=[];pos=[];
var order=shuf(seq(N*N));
for(var oi=0;oi<order.length;oi++){var s=order[oi];if(tid[s]>=0)continue;
var id=th.length,path=[s];tid[s]=id;var maxL=2+((Math.random()*3)|0);
while(path.length<maxL){var tail=path[path.length-1],o=nbs(tail).filter(function(x){return tid[x]<0});
if(!o.length)break;var p=o[(Math.random()*o.length)|0];tid[p]=id;path.push(p)}
th.push(path)}
for(i=0;i<N*N;i++)pos.push(0);
for(k=0;k<th.length;k++)for(j=0;j<th[k].length;j++)pos[th[k][j]]=j;
sol=[];for(i=0;i<N*N;i++)sol.push(0);
for(k=0;k<th.length;k++){var L=th[k].length,f=(Math.random()*(L+1))|0;for(j=0;j<f;j++)sol[th[k][j]]=1}
rc=[];cc=[];for(i=0;i<N;i++){rc.push(0);cc.push(0)}
for(i=0;i<N*N;i++)if(sol[i]){rc[(i/N)|0]++;cc[i%N]++}
cur=[];for(i=0;i<N*N;i++)cur.push(0);state="play"}
function bad(i){if(!cur[i])return false;var p=th[tid[i]],j;for(j=0;j<pos[i];j++)if(!cur[p[j]])return true;return false}
function render(){var i,r,c,ok=true,rs=[],cs=[],f=0;
for(i=0;i<N;i++){rs.push(0);cs.push(0)}
for(i=0;i<N*N;i++)if(cur[i]){rs[(i/N)|0]++;cs[i%N]++;f++}
for(i=0;i<N*N;i++){var b=cells[i],hue=(tid[i]*47)%360,v=cur[i];r=(i/N)|0;c=i%N;
b.style.background=v?(bad(i)?"#b45309":"#ef4444"):"hsl("+hue+",35%,22%)";
b.firstChild.textContent=pos[i]===0?"●":"";b.firstChild.style.color=v?"#fff":"hsl("+hue+",70%,65%)";
if(bad(i))ok=false;
function e(oc,o){return(oc&&tid[o]===tid[i])?"1px solid transparent":"3px solid rgba(255,255,255,.55)"}
b.style.borderTop=e(r>0,i-N);b.style.borderBottom=e(r<N-1,i+N);b.style.borderLeft=e(c>0,i-1);b.style.borderRight=e(c<N-1,i+1)}
for(i=0;i<N;i++){hs[i].textContent=cc[i];hs[i].style.color=cs[i]===cc[i]?"#4ade80":(cs[i]>cc[i]?"#fca5a5":"#fde68a");if(cs[i]!==cc[i])ok=false;
hs[N+i].textContent=rc[i];hs[N+i].style.color=rs[i]===rc[i]?"#4ade80":(rs[i]>rc[i]?"#fca5a5":"#fde68a");if(rs[i]!==rc[i])ok=false}
info.textContent=(S.lv||"Level: ")+level+(S.fl||"  ·  Filled: ")+f;
w.dataset.state=state;w.dataset.level=level;w.dataset.sol=sol.join("");
return ok}
function tap(i){if(state!=="play")return;cur[i]=cur[i]?0:1;sfx("click");
if(render()){state="won";api.best(level);api.score(level);sfx("win");w.dataset.state="won";
api.msg((S.win||"Solved! ")+(S.nx||"Next board loading"));
setTimeout(function(){level++;newBoard();render()},1800)}}
var ci=0,cr=0;
var corner=el("div","","");corner.style.cssText="aspect-ratio:1";tbl.appendChild(corner);
for(var c=0;c<N;c++){var h=el("div","","");h.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;aspect-ratio:1";tbl.appendChild(h);hs.push(h)}
var rh=[];
for(var r=0;r<N;r++){var h2=el("div","","");h2.style.cssText="display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;aspect-ratio:1";tbl.appendChild(h2);rh.push(h2);
for(var c2=0;c2<N;c2++){(function(i){var b=el("button","th-c","");b.type="button";
b.style.cssText="position:relative;aspect-ratio:1;cursor:pointer;min-width:0;font-weight:800;font-size:20px;color:#fff;padding:0;margin:0";
var dg=el("span","th-d","");b.appendChild(dg);b.onclick=function(){tap(i)};tbl.appendChild(b);cells.push(b)})(r*N+c2)}}
hs=hs.concat(rh);
newBoard();render();
api.msg(S.hint||"Tap a cell to fill or clear it. Each thermometer fills from its round bulb end with no gaps. The numbers on the edges say how many cells must be filled in each row and column. Numbers turn green when they match.");
return function(){state="over"}}})}
thermo({id:"thermo",title:"Thermometers",n:5,grad:["#f87171","#450a0a"],desc:"Fill the thermometers from the bulb so the filled cells match the counts on every row and column.",how:"Tap a cell to fill or clear it. Each thermometer fills from its round bulb end with no gaps. The numbers on the edges say how many cells must be filled in each row and column. Numbers turn green when they match."});
thermo({id:"thermotiny",title:"Thermometers: Tiny",n:4,grad:["#4ade80","#14532d"],desc:"Thermometers on a 4x4 grid, a gentle start.",how:"Tap a cell to fill or clear it. Fill each thermometer from its bulb with no gaps so every row and column matches its number."});
thermo({id:"thermobig",title:"Thermometers: Big",n:7,grad:["#c084fc","#4c1d95"],desc:"Thermometers on a 7x7 grid for a bigger challenge.",how:"Tap a cell to fill or clear it. Fill each thermometer from its bulb with no gaps so every row and column matches its number."});
thermo({id:"thermoar",title:"Thermometers in Arabic",n:5,lv:"مستوى: ",fl:"  ·  معبّى: ",win:"خلصتها! ",nx:"اللوحة الجديدة بتحمل",hint:"اضغط على الخلية عشان تملاها أو تفضيها. كل ترمومتر بيتملي من الفقاعة الدايرة من غير فراغات. الأرقام على الحواف بتقول كام خلية لازم تتملي في كل صف وعمود. الرقم بيبقى أخضر لما يتطابق.",grad:["#2dd4bf","#065f46"],desc:"املا الترمومترات من الفقاعة بحيث يطابق عدد الخلايا المملوءة أرقام الصفوف والأعمدة.",how:"اضغط على الخلية عشان تملاها أو تفضيها. كل ترمومتر بيتملي من الفقاعة الدايرة من غير فراغات. الأرقام على الحواف بتقول كام خلية لازم تتملي في كل صف وعمود. الرقم بيبقى أخضر لما يتطابق."});
PM.river=[["river", "نهر"], ["boat", "مركب"], ["bridge", "كوبري"], ["fish", "سمكة"], ["water", "مية"], ["shore", "شط"], ["wave", "موجة"], ["sand", "رمل"], ["fisherman", "صياد"], ["net", "شبكة"], ["oar", "مجداف"], ["duck", "بطة"], ["mud", "طين"], ["reed", "بوص"], ["current", "تيار"], ["palm", "نخلة"]];
pairmem({id:"pmriver",title:"Memory Match: River Arabic",icon:"🃏",grad:["#38bdf8", "#0c4a6e"],pairs:PM.river,desc:"Match English river words with their Arabic words in a memory card game.",how:"Tap two cards. If an English river word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.tailor=[["tailor", "ترزي"], ["needle", "إبرة"], ["thread", "خيط"], ["fabric", "قماش"], ["button", "زرار"], ["scissors", "مقص"], ["sleeve", "كم"], ["collar", "ياقة"], ["pocket", "جيب"], ["zipper", "سوستة"], ["size", "مقاس"], ["shirt", "قميص"], ["dress", "فستان"], ["stitch", "غرزة"], ["pants", "بنطلون"], ["tape", "شريط"]];
pairmem({id:"pmtailor",title:"Memory Match: Tailor Arabic",icon:"🃏",grad:["#fb7185", "#4c0519"],pairs:PM.tailor,desc:"Match English tailor words with their Arabic words in a memory card game.",how:"Tap two cards. If an English tailor word and its Arabic word match, they stay open. Match all 8 pairs."});
PM.island=[["island", "جزيرة"], ["sea", "بحر"], ["coconut", "جوز هند"], ["shell", "صدفة"], ["beach", "شاطئ"], ["sun", "شمس"], ["tide", "مد"], ["crab", "سلطعون"], ["lighthouse", "منارة"], ["treasure", "كنز"], ["map", "خريطة"], ["sail", "شراع"], ["turtle", "سلحفاة"], ["rope", "حبل"], ["storm", "عاصفة"], ["seagull", "نورس"]];
pairmem({id:"pmisland",title:"Memory Match: Island Arabic",icon:"🃏",grad:["#fbbf24", "#78350f"],pairs:PM.island,desc:"Match English island words with their Arabic words in a memory card game.",how:"Tap two cards. If an English island word and its Arabic word match, they stay open. Match all 8 pairs."});
/* ---------- N-in-a-row vs computer ---------- */
function nrow(S){var N=S.n,K=S.k;reg({id:S.id,title:S.title,cat:"Board",icon:"❌",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","pzw");var info=el("div","pzi","");var g=el("div","pzg nrg");g.style.gridTemplateColumns="repeat("+N+",1fr)";w.appendChild(info);w.appendChild(g);st.appendChild(w);
var a,over,wins=0,losses=0,btns=[],busy=false,tm;var D=[[0,1],[1,0],[1,1],[1,-1]];
function at(r,c){return r>=0&&r<N&&c>=0&&c<N?a[r*N+c]:-1}
function win(p){var cells=null;for(var r=0;r<N;r++)for(var c=0;c<N;c++){if(a[r*N+c]!==p)continue;for(var d=0;d<4;d++){var n=0;while(n<K&&at(r+D[d][0]*n,c+D[d][1]*n)===p)n++;if(n===K){cells=[];for(var i=0;i<K;i++)cells.push((r+D[d][0]*i)*N+c+D[d][1]*i);return cells}}}return null}
function score(r,c,p){var s=0,o=3-p;for(var d=0;d<4;d++){for(var off=-(K-1);off<=0;off++){var mine=0,his=0,ok=true;for(var i=0;i<K;i++){var rr_=r+D[d][0]*(off+i),cc=c+D[d][1]*(off+i);var v=at(rr_,cc);if(v===-1){ok=false;break}if(rr_===r&&cc===c)continue;if(v===p)mine++;else if(v===o)his++}if(!ok||his>0)continue;s+=Math.pow(8,mine)}}return s}
function ai(){var best=-1,pick=[];for(var i=0;i<N*N;i++){if(a[i])continue;var r=Math.floor(i/N),c=i%N;var s=score(r,c,2)*1.1+score(r,c,1)+Math.random()*.5;if(s>best+1e-9){best=s;pick=[i]}else if(Math.abs(s-best)<1e-9)pick.push(i)}return pick[ri(0,pick.length-1)]}
function draw(hl){btns.forEach(function(b,i){b.textContent=a[i]===1?"X":a[i]===2?"O":"";b.className="nrc"+(a[i]===1?" x":a[i]===2?" o":"")+(hl&&hl.indexOf(i)>-1?" w":"")});info.textContent="You (X): "+wins+"  ·  Computer (O): "+losses}
function make(){a=[];for(var i=0;i<N*N;i++)a.push(0);over=false;busy=false;draw();api.msg("Get "+K+" in a row. You are X.")}
function finish(msg,p){over=true;var cells=p?win(p):null;draw(cells);api.msg(msg);tm=setTimeout(make,1800)}
function full(){return a.every(function(v){return v})}
for(var i=0;i<N*N;i++)(function(i){var b=el("button","nrc");b.type="button";b.onclick=function(){if(over||busy||a[i])return;a[i]=1;sfx("click");draw();if(win(1)){wins++;api.score(wins);api.best(wins);sfx("win");finish("You win!",1);return}if(full()){finish("Draw",0);return}busy=true;setTimeout(function(){if(over)return;var m=ai();a[m]=2;draw();busy=false;if(win(2)){losses++;sfx("hurt");finish("Computer wins",2)}else if(full())finish("Draw",0)},350)};g.appendChild(b);btns.push(b)})(i);
api.score(0);make();return function(){over=true;clearTimeout(tm)}}})}
nrow({id:"tictac4",title:"Tic Tac Toe 4x4",n:4,k:4,grad:["#38bdf8","#1e3a8a"],desc:"Tic Tac Toe on a 4x4 board. You need four in a row, so the game lasts longer.",how:"Tap a square to place your X. Get four in a row, across, down or diagonally, before the computer does."});
nrow({id:"tictac5",title:"Tic Tac Toe 5x5",n:5,k:4,grad:["#a78bfa","#4c1d95"],desc:"A bigger Tic Tac Toe: 5x5 board, four in a row to win. Plan two moves ahead.",how:"Tap a square to place your X. Get four in a row before the computer does."});
nrow({id:"tictac6",title:"Tic Tac Toe 6x6",n:6,k:5,grad:["#34d399","#065f46"],desc:"Tic Tac Toe on a 6x6 board where you need five in a row.",how:"Tap a square to place your X. Get five in a row before the computer does."});
nrow({id:"gomoku9",title:"Gomoku 9x9",n:9,k:5,grad:["#f59e0b","#78350f"],desc:"Gomoku on a 9x9 board: place stones and get five in a row against the computer.",how:"Tap an empty square to place your X. Get five in a row, across, down or diagonally, to win."});
nrow({id:"gomoku13",title:"Gomoku 13x13",n:13,k:5,grad:["#ef4444","#7f1d1d"],desc:"Full-size Gomoku on a 13x13 board against the computer. Build threats and block its lines.",how:"Tap an empty square to place your X. Get five in a row to win."});
nrow({id:"tictac7",title:"Tic Tac Toe 7x7",n:7,k:5,grad:["#f472b6","#831843"],desc:"Tic Tac Toe on a 7x7 board where you need five in a row.",how:"Tap a square to place your X. Get five in a row before the computer does."});
nrow({id:"tictac8",title:"Tic Tac Toe 8x8",n:8,k:5,grad:["#fb923c","#7c2d12"],desc:"Tic Tac Toe on an 8x8 board where you need five in a row.",how:"Tap a square to place your X. Get five in a row before the computer does."});
nrow({id:"gomoku11",title:"Gomoku 11x11",n:11,k:5,grad:["#2dd4bf","#134e4a"],desc:"Gomoku on an 11x11 board: place stones and get five in a row against the computer.",how:"Tap an empty square to place your X. Get five in a row to win."});
nrow({id:"gomoku15",title:"Gomoku 15x15",n:15,k:5,grad:["#c084fc","#581c87"],desc:"Full-size Gomoku on a 15x15 board against the computer.",how:"Tap an empty square to place your X. Get five in a row to win."});
/* ---------- Flappy variants ---------- */
function flap(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"🐤",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");var y,vy,pipes,score,state,t,spawn=0,GAP=S.gap,GR=S.grav,SP=S.speed,IV=S.every,FL=S.lift;
function reset(){y=H/2;vy=0;pipes=[];score=0;state="ready";t=0;spawn=0;api.score(0)}
function fl(){if(state==="ready")state="play";if(state==="play")vy=-FL;else if(state==="over"&&t>.5)reset()}
function die(){if(state!=="over"){state="over";t=0;api.best(score)}}
cv.addEventListener("mousedown",fl);cv.addEventListener("touchstart",function(e){e.preventDefault();fl()},{passive:false});reset();
var stars=[];for(var i=0;i<30;i++)stars.push([Math.random()*W,Math.random()*(H-60),Math.random()*1.5+.5]);
var stop=loop(function(dt){t+=dt;if(state==="play"){vy+=GR*dt;y+=vy*dt;spawn-=dt;if(spawn<=0){spawn=IV;pipes.push({x:W+20,g:70+Math.random()*(H-140-GAP-40),p:false})}
pipes.forEach(function(p){p.x-=SP*dt;if(!p.p&&p.x+26<80){p.p=true;score++;api.score(score)}if(80+11>p.x&&80-11<p.x+52&&(y-11<p.g||y+11>p.g+GAP))die()});pipes=pipes.filter(function(p){return p.x>-60});if(y>H-40||y<-20)die()}
if(state==="ready")y=H/2+Math.sin(performance.now()/200)*8;
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.sky[0]);g.addColorStop(1,S.sky[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
if(S.stars){x.fillStyle="#fff";stars.forEach(function(s){x.globalAlpha=.4+.4*Math.sin(performance.now()/500+s[0]);x.fillRect(s[0],s[1],s[2],s[2])});x.globalAlpha=1}
pipes.forEach(function(p){x.fillStyle=S.pipe[0];x.fillRect(p.x,0,52,p.g);x.fillRect(p.x,p.g+GAP,52,H);x.fillStyle=S.pipe[1];x.fillRect(p.x-3,p.g-18,58,18);x.fillRect(p.x-3,p.g+GAP,58,18);x.fillStyle="rgba(255,255,255,.18)";x.fillRect(p.x+6,0,6,p.g);x.fillRect(p.x+6,p.g+GAP+18,6,H)});
x.fillStyle=S.ground[0];x.fillRect(0,H-40,W,40);x.fillStyle=S.ground[1];x.fillRect(0,H-40,W,8);
x.save();x.translate(80,y);x.rotate(Math.max(-.5,Math.min(1,vy/500)));x.fillStyle=S.bird;x.beginPath();x.arc(0,0,13,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(5,-4,4.5,0,7);x.fill();x.fillStyle="#111";x.beginPath();x.arc(6.5,-4,2,0,7);x.fill();x.fillStyle="#f97316";x.beginPath();x.moveTo(11,0);x.lineTo(20,3);x.lineTo(11,6);x.fill();x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.ellipse(-4,4,7,4,.4,0,7);x.fill();x.restore();
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 36px system-ui";x.textAlign="center";x.strokeText(score,W/2,60);x.fillText(score,W/2,60);
if(state==="ready")overlay(x,W,H,S.title,"Tap to start");if(state==="over")overlay(x,W,H,"Game over","Score "+score+" · tap to retry")});
return cleanup([stop,keys({" ":fl,ArrowUp:fl})])}})}
flap({id:"flappyeasy",title:"Flappy Bird Easy",gap:170,grav:800,speed:100,every:1.7,lift:290,sky:["#7dd3fc","#e0f2fe"],pipe:["#22a84a","#17803a"],ground:["#d9b66b","#7bc043"],bird:"#facc15",grad:["#7dd3fc","#0284c7"],desc:"A gentler Flappy Bird with wide gaps and slower pipes. Great for beginners.",how:"Tap the screen, click, or press Space to flap. The gaps are wide and the pipes are slow."});
flap({id:"flappytight",title:"Flappy Bird Tight Gaps",gap:92,grav:900,speed:120,every:1.5,lift:300,sky:["#5ec8ff","#c8efff"],pipe:["#16a34a","#166534"],ground:["#d9b66b","#7bc043"],bird:"#f472b6",grad:["#f472b6","#9d174d"],desc:"Flappy Bird with very narrow gaps between the pipes. Precision is everything.",how:"Tap to flap in small, steady taps. The gaps are very tight."});
flap({id:"flappyfast",title:"Flappy Bird Fast",gap:130,grav:1000,speed:190,every:1.05,lift:320,sky:["#fda4af","#fef3c7"],pipe:["#ea580c","#9a3412"],ground:["#fcd34d","#f59e0b"],bird:"#ef4444",grad:["#fb923c","#9a3412"],desc:"Flappy Bird at high speed. Pipes come fast, so you need quick reactions.",how:"Tap to flap. The pipes arrive quickly, so look ahead."});
flap({id:"flappymoon",title:"Flappy Bird Moon",gap:125,grav:420,speed:105,every:1.7,lift:200,stars:true,sky:["#0f172a","#312e81"],pipe:["#64748b","#334155"],ground:["#94a3b8","#cbd5e1"],bird:"#e2e8f0",grad:["#312e81","#0f172a"],desc:"Flappy Bird on the Moon: low gravity makes the bird float. Short taps work best.",how:"Tap to flap. Gravity is low, so the bird floats. Use gentle taps."});
flap({id:"flappynight",title:"Flappy Bird Night",gap:120,grav:900,speed:125,every:1.45,lift:300,stars:true,sky:["#020617","#1e1b4b"],pipe:["#0e7490","#155e75"],ground:["#1e293b","#475569"],bird:"#38bdf8",grad:["#1e1b4b","#0ea5e9"],desc:"Flappy Bird at night with a dark sky and glowing stars. Same rules, harder to see.",how:"Tap to flap through the pipes in the dark."});
/* ---------- Stack variants ---------- */
function stackv(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"🧱",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");var blocks,cur,dir,score,state,sp,cam,BH=22,W0=S.w0;
function reset(){blocks=[{x:(W-W0)/2,w:W0}];cur={x:0,w:W0};dir=1;score=0;state="ready";sp=S.s0;cam=0;api.score(0)}
function drop(){if(state==="ready")state="play";else if(state==="over"){reset();return}
if(state!=="play")return;var top=blocks[blocks.length-1],l=Math.max(cur.x,top.x),r=Math.min(cur.x+cur.w,top.x+top.w),w=r-l;
if(w<=2){state="over";api.best(score);return}if(Math.abs(cur.x-top.x)<S.perfect){l=top.x;w=top.w}blocks.push({x:l,w:w});score++;api.score(score);cur={x:dir>0?0:W-w,w:w};sp=Math.min(S.smax,S.s0+score*S.inc)}
cv.addEventListener("mousedown",drop);cv.addEventListener("touchstart",function(e){e.preventDefault();drop()},{passive:false});reset();
var stop=loop(function(dt){if(state==="play"){cur.x+=dir*sp*dt;if(cur.x+cur.w>W){cur.x=W-cur.w;dir=-1}if(cur.x<0){cur.x=0;dir=1}}
var target=Math.max(0,(blocks.length-8)*BH);cam+=(target-cam)*Math.min(1,dt*6);
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
function by(i){return H-40-(i+1)*BH+cam}function col(i){return"hsl("+((S.h0+i*S.hs)%360)+","+S.sat+"%,"+S.lig+"%)"}
blocks.forEach(function(b,i){x.fillStyle=col(i);rr(x,b.x,by(i),b.w,BH-2,4);x.fill();x.fillStyle="rgba(255,255,255,.22)";x.fillRect(b.x+3,by(i)+2,b.w-6,3)});
if(state!=="over"){x.fillStyle=col(blocks.length);rr(x,cur.x,by(blocks.length),cur.w,BH-2,4);x.fill()}
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 36px system-ui";x.textAlign="center";x.strokeText(score,W/2,60);x.fillText(score,W/2,60);
if(state==="ready")overlay(x,W,H,S.title,"Tap to drop the block");if(state==="over")overlay(x,W,H,"Game over","Height "+score+" · tap to retry")});
return cleanup([stop,keys({" ":drop})])}})}
stackv({id:"stackeasy",title:"Stack Easy",w0:200,s0:90,inc:3,smax:200,perfect:10,h0:150,hs:14,sat:65,lig:58,bg:["#064e3b","#34d399"],grad:["#34d399","#064e3b"],desc:"A slower Stack tower game with a wide start block. Relax and build high.",how:"Tap, click or press Space to drop the sliding block on the tower. The overhang is cut off."});
stackv({id:"stacknarrow",title:"Stack Narrow",w0:90,s0:140,inc:6,smax:320,perfect:5,h0:20,hs:25,sat:80,lig:58,bg:["#450a0a","#f97316"],grad:["#f97316","#450a0a"],desc:"Stack tower game that starts with a narrow block, so every drop counts.",how:"Tap, click or press Space to drop the block. You start narrow, so aim for a perfect fit."});
stackv({id:"stackfast",title:"Stack Fast",w0:160,s0:220,inc:5,smax:420,perfect:7,h0:300,hs:20,sat:80,lig:60,bg:["#1e1b4b","#a855f7"],grad:["#a855f7","#1e1b4b"],desc:"Stack tower game where the block slides very fast from the first drop.",how:"Tap, click or press Space at the right moment. The block moves fast from the start."});
stackv({id:"stackperfect",title:"Stack Perfect Drop",w0:160,s0:140,inc:6,smax:320,perfect:14,h0:190,hs:30,sat:70,lig:62,bg:["#0c4a6e","#67e8f9"],grad:["#67e8f9","#0c4a6e"],desc:"Stack tower game with a generous snap, so near-perfect drops keep the full width.",how:"Tap, click or press Space. If you land almost exactly on the block below, it snaps to full width."});
stackv({id:"stacksunset",title:"Stack Sunset",w0:160,s0:130,inc:5,smax:300,perfect:6,h0:340,hs:9,sat:85,lig:60,bg:["#7c2d12","#fbbf24"],grad:["#fbbf24","#7c2d12"],desc:"Stack tower game with warm sunset colours that shift as the tower grows.",how:"Tap, click or press Space to drop the block on the tower."});
/* ---------- Pong variants ---------- */
function pongv(S){reg({id:S.id,title:S.title,cat:"Arcade",icon:"🏓",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=480,H=320,cv=canvas(st,W,H),x=cv.getContext("2d");var py,ay,ball,ps,as,state,ku=0,kd=0,pw=8,ph=S.ph,ah=S.ah||S.ph,WIN=S.win,AI=S.ai,V0=S.v0,VM=S.vmax;
function reset(){py=H/2;ay=H/2;ps=0;as=0;state="ready";serve(1);api.score(0)}
function serve(d){ball={x:W/2,y:H/2,vx:V0*d,vy:(Math.random()*2-1)*140}}
function pos(e){var t=e.touches?e.touches[0]:e,rc=cv.getBoundingClientRect();py=(t.clientY-rc.top)/rc.height*H;if(e.cancelable&&e.touches)e.preventDefault()}
function go(){if(state==="ready")state="play";else if(state==="over")reset()}
cv.addEventListener("mousemove",pos);cv.addEventListener("touchmove",pos,{passive:false});cv.addEventListener("touchstart",function(e){pos(e);go()},{passive:false});cv.addEventListener("mousedown",go);reset();
var stop=loop(function(dt){py+=(kd-ku)*320*dt;py=Math.max(ph/2,Math.min(H-ph/2,py));
if(state==="play"){ay+=Math.max(-AI*dt,Math.min(AI*dt,ball.y-ay));ay=Math.max(ah/2,Math.min(H-ah/2,ay));ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;if(ball.y<6||ball.y>H-6){ball.vy*=-1;ball.y=Math.max(6,Math.min(H-6,ball.y))}
if(ball.vx<0&&ball.x<30&&ball.x>12&&Math.abs(ball.y-py)<ph/2+6){ball.vx=Math.min(VM,-ball.vx*1.06);ball.vy+=(ball.y-py)*4;ball.x=31}
if(ball.vx>0&&ball.x>W-30&&ball.x<W-12&&Math.abs(ball.y-ay)<ah/2+6){ball.vx=-Math.min(VM,ball.vx*1.06);ball.vy+=(ball.y-ay)*4;ball.x=W-31}
if(ball.x<-10){as++;serve(1)}if(ball.x>W+10){ps++;api.score(ps);serve(-1)}
if(ps>=WIN||as>=WIN){state="over";api.best(ps)}}
x.fillStyle=S.bg;x.fillRect(0,0,W,H);x.strokeStyle=S.fg+"40";x.setLineDash([8,10]);x.beginPath();x.moveTo(W/2,0);x.lineTo(W/2,H);x.stroke();x.setLineDash([]);
if(S.glow){x.shadowColor=S.fg;x.shadowBlur=12}x.fillStyle=S.fg;x.fillRect(16,py-ph/2,pw,ph);x.fillRect(W-16-pw,ay-ah/2,pw,ah);x.beginPath();x.arc(ball.x,ball.y,6,0,7);x.fillStyle=S.ball;x.fill();x.shadowBlur=0;
x.fillStyle=S.fg+"90";x.font="bold 34px system-ui";x.textAlign="center";x.fillText(ps,W/2-50,44);x.fillText(as,W/2+50,44);
if(state==="ready")overlay(x,W,H,S.title,"Tap or press Space to start");if(state==="over")overlay(x,W,H,ps>=WIN?"You win!":"Computer wins","Tap to play again")});
var k=function(e){if(typing(e))return;if(e.key==="ArrowUp")ku=e.type==="keydown"?1:0;if(e.key==="ArrowDown")kd=e.type==="keydown"?1:0;if(e.key===" "&&e.type==="keydown")go();if(e.key.indexOf("Arrow")===0||e.key===" ")e.preventDefault()};
window.addEventListener("keydown",k);window.addEventListener("keyup",k);
return cleanup([stop,function(){window.removeEventListener("keydown",k);window.removeEventListener("keyup",k)}])}})}
pongv({id:"pongeasy",title:"Pong Easy",ph:90,ai:100,v0:200,vmax:380,win:5,bg:"#0b1020",fg:"#ffffff",ball:"#ffcc29",grad:["#34d399","#065f46"],desc:"Pong against a slow computer with a big paddle. First to 5 points wins.",how:"Move the mouse, drag your finger or use the up and down arrow keys. Your paddle is big and the computer is slow."});
pongv({id:"pongexpert",title:"Pong Expert",ph:44,ai:270,v0:300,vmax:560,win:7,bg:"#0b1020",fg:"#ffffff",ball:"#f87171",grad:["#ef4444","#450a0a"],desc:"Pong against a fast computer with a small paddle and a fast ball. First to 7 wins.",how:"Move the mouse, drag your finger or use the up and down arrow keys. The ball is fast and your paddle is small."});
pongv({id:"pongneon",title:"Pong Neon",ph:60,ai:190,v0:230,vmax:480,win:7,glow:true,bg:"#05010f",fg:"#22d3ee",ball:"#f0abfc",grad:["#22d3ee","#4c1d95"],desc:"Pong with glowing neon paddles on a dark board. Beat the computer to 7 points.",how:"Move the mouse, drag your finger or use the up and down arrow keys."});
pongv({id:"pongrally",title:"Pong Long Rally",ph:60,ai:210,v0:200,vmax:420,win:11,bg:"#14231a",fg:"#d9f99d",ball:"#fde047",grad:["#84cc16","#14532d"],desc:"A longer Pong match played to 11 points. Stay calm through long rallies.",how:"Move the mouse, drag your finger or use the up and down arrow keys. The match goes to 11."});
pongv({id:"pongbig",title:"Pong Giant Paddle",ph:130,ah:60,ai:170,v0:240,vmax:480,win:7,bg:"#1c1917",fg:"#fdba74",ball:"#ffffff",grad:["#fb923c","#7c2d12"],desc:"Pong with a giant paddle for you and a normal one for the computer. Fun for a quick win.",how:"Move the mouse, drag your finger or use the up and down arrow keys. Your paddle is giant."});
/* ---------- Connect-K vs computer ---------- */
function c4v(S){var R=S.r,C=S.c,K=S.k;reg({id:S.id,title:S.title,cat:"Board",icon:"🔴",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var b=el("div","c4");b.style.gridTemplateColumns="repeat("+C+",1fr)";b.style.background=S.board;b.style.maxWidth=Math.min(420,C*54)+"px";st.appendChild(b);var g,end,total=0;
function reset(){g=[];for(var r=0;r<R;r++)g.push(Array(C).fill(""));end=false;api.msg("Your turn. Connect "+K+".");draw()}
function drop(c,p){for(var r=R-1;r>=0;r--)if(!g[r][c]){g[r][c]=p;return r}return-1}
function conn(p){for(var r=0;r<R;r++)for(var c=0;c<C;c++)for(var q=0;q<4;q++){var d=[[0,1],[1,0],[1,1],[1,-1]][q],k=0;for(var i=0;i<K;i++){var y=r+d[0]*i,x=c+d[1]*i;if(y>=0&&y<R&&x>=0&&x<C&&g[y][x]===p)k++}if(k===K)return true}return false}
function full(){return g[0].every(Boolean)}
function cols(){var a=[];for(var c=0;c<C;c++)if(!g[0][c])a.push(c);return a}
function aiMove(){var a=cols(),c,r,w,i;for(i=0;i<a.length;i++){c=a[i];r=drop(c,"y");w=conn("y");g[r][c]="";if(w)return c}
for(i=0;i<a.length;i++){c=a[i];r=drop(c,"r");w=conn("r");g[r][c]="";if(w)return c}
var safe=a.filter(function(c){var r=drop(c,"y");var bad=false;if(r>0){g[r-1][c]="r";bad=conn("r");g[r-1][c]=""}g[r][c]="";return!bad});if(safe.length)a=safe;
var mid=(C-1)/2;a.sort(function(x,y){return Math.abs(x-mid)-Math.abs(y-mid)});for(i=0;i<a.length;i++)if(Math.random()<.7)return a[i];return a[Math.floor(Math.random()*a.length)]}
function draw(){b.innerHTML="";for(var r=0;r<R;r++)for(var c=0;c<C;c++){(function(r,c){var d=el("button",g[r][c]);d.type="button";d.setAttribute("aria-label","Column "+(c+1));d.onclick=function(){play(c)};b.appendChild(d)})(r,c)}}
function play(c){if(end){reset();return}if(g[0][c])return;drop(c,"r");if(conn("r")){end=true;total+=10;api.score(total);api.best(total);api.msg("You win!");draw();return}if(full()){end=true;api.msg("Draw");draw();return}
var m=aiMove();drop(m,"y");if(conn("y")){end=true;api.msg("Computer wins");draw();return}if(full()){end=true;api.msg("Draw")}draw()}
reset();api.onRestart(reset);return function(){}}})}
c4v({id:"connect4mini",title:"Connect Four Mini",r:5,c:5,k:4,board:"#0f766e",grad:["#14b8a6","#134e4a"],desc:"A small 5x5 Connect Four board for quick games against the computer.",how:"You are red. Tap a column to drop your disc. Get four in a row in any direction."});
c4v({id:"connect4big",title:"Connect Four Big",r:8,c:9,k:4,board:"#7c3aed",grad:["#8b5cf6","#4c1d95"],desc:"A big 9x8 Connect Four board with more room for long plans.",how:"You are red. Tap a column to drop your disc. Get four in a row in any direction."});
c4v({id:"connect3",title:"Connect Three",r:5,c:6,k:3,board:"#ea580c",grad:["#fb923c","#7c2d12"],desc:"Connect Three: line up only three discs. Fast and tactical against the computer.",how:"You are red. Tap a column to drop your disc. Get three in a row in any direction."});
c4v({id:"connect5",title:"Connect Five",r:7,c:9,k:5,board:"#be123c",grad:["#f43f5e","#881337"],desc:"Connect Five: a harder version where you need five discs in a row on a 9x7 board.",how:"You are red. Tap a column to drop your disc. Get five in a row in any direction."});
c4v({id:"connect4wide",title:"Connect Four Wide",r:6,c:10,k:4,board:"#1d4ed8",grad:["#3b82f6","#1e3a8a"],desc:"Connect Four on a wide 10x6 board. More columns, more ways to trap the computer.",how:"You are red. Tap a column to drop your disc. Get four in a row in any direction."});
/* ---------- Simon variants ---------- */
function simonv(S){var N=S.n;reg({id:S.id,title:S.title,cat:"Skill",icon:"🎵",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var b=el("div","simon");b.style.gridTemplateColumns="repeat("+S.cols+",1fr)";b.style.maxWidth=S.cols===2?"340px":"360px";if(N===6||N===3){b.style.aspectRatio=N===6?"3/2":"3/1"}st.appendChild(b);
var pal=["#22c55e","#ef4444","#eab308","#3b82f6","#a855f7","#f97316","#14b8a6","#ec4899","#84cc16"],seq,pos,busy,ac,bt=[],to=[];
function tone(i){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();var o=ac.createOscillator(),g=ac.createGain();o.frequency.value=180+i*45;o.type="sine";g.gain.value=.12;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.2)}catch(e){}}
function lit(i,ms){bt[i].classList.add("lit");tone(i);setTimeout(function(){bt[i].classList.remove("lit")},ms||S.gap*.55)}
function exp(){return S.rev?seq[seq.length-1-pos]:seq[pos]}
for(var i=0;i<N;i++)(function(i){var d=el("button");d.type="button";d.style.background=pal[i];d.style.color=pal[i];d.style.borderRadius="14px";d.setAttribute("aria-label","Pad "+(i+1));d.onclick=function(){if(busy||!seq)return;lit(i,150);if(exp()!==i){api.best(seq.length-1);api.msg(seq.length>1?"Wrong! You reached round "+(seq.length-1)+". Press Restart.":"Wrong pad. Press Restart to try again.");seq=null;return}pos++;if(pos===seq.length){api.score(seq.length);api.best(seq.length);setTimeout(next,600)}};b.appendChild(d);bt.push(d)})(i);
function next(){seq.push(Math.floor(Math.random()*N));pos=0;busy=true;api.msg("Round "+seq.length+": watch..."+(S.rev?" (repeat in reverse)":""));seq.forEach(function(s,k){to.push(setTimeout(function(){lit(s)},600+k*S.gap))});to.push(setTimeout(function(){busy=false;api.msg("Your turn!"+(S.rev?" Reverse order.":""))},600+seq.length*S.gap))}
function start(){to.forEach(clearTimeout);to=[];seq=[];api.score(0);next()}
api.onRestart(start);start();return function(){to.forEach(clearTimeout)}}})}
simonv({id:"simon3",title:"Simon Says 3 Pads",n:3,cols:3,gap:600,grad:["#22c55e","#064e3b"],desc:"A gentle Simon Says with only three pads. Perfect for young players.",how:"Watch the three pads light up, then tap them in the same order. Each round adds one step."});
simonv({id:"simon6",title:"Simon Says 6 Pads",n:6,cols:3,gap:500,grad:["#a855f7","#4c1d95"],desc:"Simon Says with six pads, so there are more patterns to remember.",how:"Watch the pads light up, then tap them in the same order."});
simonv({id:"simon9",title:"Simon Says 9 Pads",n:9,cols:3,gap:480,grad:["#f97316","#7c2d12"],desc:"Simon Says on a 3x3 grid of nine pads. A big memory challenge.",how:"Watch the pads light up, then tap them in the same order."});
simonv({id:"simonfast",title:"Simon Says Fast",n:4,cols:2,gap:320,grad:["#ef4444","#450a0a"],desc:"Simon Says at high speed. The pads flash quickly, so focus.",how:"Watch the fast flashes, then tap the pads in the same order."});
simonv({id:"simonreverse",title:"Simon Says Reverse",n:4,cols:2,gap:550,rev:true,grad:["#3b82f6","#1e3a8a"],desc:"Simon Says backwards: repeat the pattern in reverse order, last pad first.",how:"Watch the pads light up, then tap them in reverse order, starting with the last one that lit."});
/* ---------- Stroop colour game ---------- */
function stroop(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"🎨",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","stw");var info=el("div","sti","");var word=el("div","stword","");var row=el("div","stopts");w.appendChild(info);w.appendChild(word);w.appendChild(row);st.appendChild(w);
var C=S.colors,score,streak,t,iv,over,cur,btns=[];
C.forEach(function(c,i){var b=el("button","stb",S.labelBtn?c[1]:"");b.type="button";b.style.background=c[2];b.setAttribute("aria-label",c[1]);b.onclick=function(){pick(i)};row.appendChild(b);btns.push(b)});
function show(){var a=ri(0,C.length-1),b=ri(0,C.length-1);if(Math.random()<.75)while(b===a)b=ri(0,C.length-1);cur={word:a,ink:b};word.textContent=C[a][S.arabic?3:1];word.style.color=C[b][2]}
function pick(i){if(over)return;var ok=S.mode==="ink"?i===cur.ink:i===cur.word;if(ok){streak++;score+=10+Math.min(10,streak);api.score(score);show()}else{streak=0;t=Math.max(0,t-3);word.classList.add("bad");setTimeout(function(){word.classList.remove("bad")},200);show()}draw()}
function draw(){info.textContent="Time: "+Math.ceil(t)+"  ·  Score: "+score+"  ·  Streak: "+streak}
function end(){over=true;clearInterval(iv);api.best(score);api.msg("Time is up! Score "+score+". Press Restart.");word.textContent="";}
function start(){clearInterval(iv);score=0;streak=0;t=S.time;over=false;api.score(0);api.msg(S.mode==="ink"?"Tap the COLOUR the word is written in, not what it says.":"Tap the colour the word SAYS, ignore the ink.");show();draw();iv=setInterval(function(){t-=.25;if(t<=0){t=0;draw();end();return}draw()},250)}
api.onRestart(start);start();return function(){clearInterval(iv)}}})}
var SC4=[["red","Red","#ef4444","أحمر"],["blue","Blue","#3b82f6","أزرق"],["green","Green","#22c55e","أخضر"],["yellow","Yellow","#eab308","أصفر"]];
var SC6=SC4.concat([["purple","Purple","#a855f7","بنفسجي"],["orange","Orange","#f97316","برتقالي"]]);
stroop({id:"stroopink",title:"Colour Clash",mode:"ink",time:45,colors:SC4,grad:["#ef4444","#3b82f6"],desc:"A brain-teasing colour game: tap the colour the word is written in, not the word itself.",how:"A colour word appears in a different ink. Tap the button that matches the INK colour. Wrong answers cost 3 seconds."});
stroop({id:"stroopword",title:"Colour Clash: Read the Word",mode:"word",time:45,colors:SC4,grad:["#22c55e","#a855f7"],desc:"Colour Clash in reverse: tap the colour the word says and ignore the ink.",how:"A colour word appears in a different ink. Tap the button that matches what the word SAYS. Wrong answers cost 3 seconds."});
stroop({id:"stroop6",title:"Colour Clash 6 Colours",mode:"ink",time:60,colors:SC6,grad:["#f97316","#a855f7"],desc:"Colour Clash with six colours for a bigger challenge.",how:"Tap the button that matches the INK colour of the word. Six colours, 60 seconds."});
stroop({id:"stroopfast",title:"Colour Clash Fast",mode:"ink",time:20,colors:SC4,grad:["#eab308","#7c2d12"],desc:"A 20 second sprint of Colour Clash. Fast brain, fast fingers.",how:"Tap the INK colour of each word as fast as you can. Only 20 seconds."});
stroop({id:"stroopar",title:"Colour Clash in Arabic",mode:"ink",arabic:true,time:45,colors:SC4,grad:["#10b981","#1e3a8a"],desc:"Colour Clash with Arabic colour words. Read the Arabic, but tap the ink colour.",how:"An Arabic colour word appears in a different ink. Tap the button that matches the INK colour."});
/* ---------- Spot the different colour ---------- */
function odd(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"👁",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","stw");var info=el("div","sti","");var g=el("div","odg");w.appendChild(info);w.appendChild(g);st.appendChild(w);
var score,t,iv,over,lvl,n,spot;
function mk(){n=Math.min(S.maxn,S.start+Math.floor(lvl/2));var h=ri(0,359),sat=S.sat,l=ri(40,62),d=Math.max(S.mind,S.diff-lvl*S.step);spot=ri(0,n*n-1);g.style.gridTemplateColumns="repeat("+n+",1fr)";g.innerHTML="";
for(var i=0;i<n*n;i++){(function(i){var b=el("button","odc");b.type="button";var L=i===spot?(l+(Math.random()<.5?d:-d)):l;b.style.background=S.mode==="hue"?"hsl("+(i===spot?h+d:h)+","+sat+"%,"+l+"%)":"hsl("+h+","+sat+"%,"+L+"%)";if(S.round)b.style.borderRadius="50%";b.setAttribute("aria-label","Square "+(i+1));b.onclick=function(){pick(i)};g.appendChild(b)})(i)}}
function pick(i){if(over)return;if(i===spot){lvl++;score+=10+Math.min(20,lvl);api.score(score);mk()}else{t=Math.max(0,t-3);g.classList.add("bad");setTimeout(function(){g.classList.remove("bad")},180)}draw()}
function draw(){info.textContent="Time: "+Math.ceil(t)+"  ·  Score: "+score+"  ·  Level: "+(lvl+1)}
function end(){over=true;clearInterval(iv);api.best(score);api.msg("Time is up! Score "+score+". Press Restart.")}
function start(){clearInterval(iv);score=0;lvl=0;t=S.time;over=false;api.score(0);api.msg("Tap the one square that is a slightly different colour.");mk();draw();iv=setInterval(function(){t-=.25;if(t<=0){t=0;draw();end();return}draw()},250)}
api.onRestart(start);start();return function(){clearInterval(iv)}}})}
odd({id:"oddcolor",title:"Spot the Different Colour",time:45,start:2,maxn:7,diff:22,step:1.2,mind:3,sat:70,mode:"light",grad:["#6366f1","#a855f7"],desc:"Find the one square with a slightly different shade. The grid grows and the difference shrinks.",how:"Tap the square that is a slightly different shade. A wrong tap costs 3 seconds. The grid gets bigger as you go."});
odd({id:"oddcoloreasy",title:"Spot the Different Colour Easy",time:60,start:2,maxn:5,diff:30,step:1,mind:8,sat:75,mode:"light",grad:["#34d399","#0e7490"],desc:"A gentler version of the colour spotting game with a bigger difference and a smaller grid.",how:"Tap the square that is a different shade. The difference is easy to see and the grid stays small."});
odd({id:"oddcolorhard",title:"Spot the Different Colour Hard",time:45,start:3,maxn:8,diff:12,step:1,mind:2,sat:60,mode:"light",grad:["#ef4444","#7f1d1d"],desc:"The hard version: tiny colour differences and big grids. Test your eyes.",how:"Tap the square that is a very slightly different shade. Wrong taps cost 3 seconds."});
odd({id:"oddhue",title:"Spot the Different Hue",time:45,start:2,maxn:7,diff:26,step:1.4,mind:4,sat:75,mode:"hue",grad:["#f59e0b","#db2777"],desc:"Find the circle with a slightly different hue, not just a different brightness.",how:"Tap the circle with a slightly different colour. Wrong taps cost 3 seconds.",round:true});
odd({id:"oddcirclesfast",title:"Spot the Different Circle Sprint",time:20,start:3,maxn:6,diff:20,step:1.5,mind:3,sat:70,mode:"light",round:true,grad:["#0ea5e9","#1e1b4b"],desc:"A 20 second sprint of the different-shade game with round tiles.",how:"Tap the circle with a different shade as fast as you can. Only 20 seconds."});
/* ---------- Word unscramble ---------- */
function unscr(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:"🔤",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","stw");var info=el("div","sti","");var hint=el("div","sti","");var slots=el("div","uns");var pool=el("div","uns up");var row=el("div","stopts");w.appendChild(info);w.appendChild(hint);w.appendChild(slots);w.appendChild(pool);w.appendChild(row);st.appendChild(w);
var score,t,iv,over,cur,letters,built,used,order=[],oi=0;
var skip=el("button","btn sec small","Skip (-5s)");skip.type="button";var clr=el("button","btn sec small","Clear");clr.type="button";row.appendChild(clr);row.appendChild(skip);
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=a[i];a[i]=a[j];a[j]=x}return a}
function nextw(){if(oi>=order.length){order=shuffle(S.words.map(function(_,i){return i}));oi=0}cur=S.words[order[oi++]];var ch=Array.from(cur[0]);var s;var tries=0;do{s=shuffle(ch);tries++}while(s.join("")===cur[0]&&tries<20);letters=s;built=[];used=[];hint.textContent=cur[1];render()}
function render(){slots.style.direction=/[\u0600-\u06ff]/.test(cur[0])?"rtl":"ltr";slots.innerHTML="";pool.innerHTML="";var ch=Array.from(cur[0]);for(var i=0;i<ch.length;i++){(function(i){var b=el("button","unt"+(i<built.length?" on":""),i<built.length?letters[built[i]]:"");b.type="button";b.onclick=function(){if(i<built.length){built.splice(i,1);render()}};slots.appendChild(b)})(i)}
letters.forEach(function(l,i){var b=el("button","unt",l);b.type="button";if(built.indexOf(i)>-1)b.style.opacity=.25;b.onclick=function(){if(over||built.indexOf(i)>-1)return;built.push(i);render();if(built.length===ch.length)check()};pool.appendChild(b)})}
function check(){var s=built.map(function(i){return letters[i]}).join("");if(s===cur[0]){score+=10+cur[0].length;api.score(score);t=Math.min(S.time,t+3);nextw();draw()}else{slots.classList.add("bad");setTimeout(function(){slots.classList.remove("bad");built=[];render()},350)}}
clr.onclick=function(){built=[];render()};skip.onclick=function(){if(over)return;t=Math.max(0,t-5);nextw();draw()};
function draw(){info.textContent="Time: "+Math.ceil(t)+"  ·  Score: "+score}
function end(){over=true;clearInterval(iv);api.best(score);api.msg("Time is up! Score "+score+". Press Restart.")}
function start(){clearInterval(iv);score=0;t=S.time;over=false;api.score(0);api.msg("Tap the letters in the right order to spell the word.");nextw();draw();iv=setInterval(function(){t-=.25;if(t<=0){t=0;draw();end();return}draw()},250)}
api.onRestart(start);start();return function(){clearInterval(iv)}}})}
unscr({id:"unscramblean",title:"Word Unscramble: Animals",time:75,grad:["#f59e0b","#78350f"],desc:"Unscramble the letters to spell the name of an animal.",how:"Tap the letters in the right order to spell the animal shown in the hint. Tap a filled box to remove a letter.",words:[["lion","a big cat, the king of the jungle"],["tiger","a big cat with stripes"],["zebra","an animal with black and white stripes"],["camel","lives in the desert, has humps"],["horse","you can ride it"],["sheep","gives wool"],["panda","black and white bear from China"],["eagle","a large bird of prey"],["snake","a reptile with no legs"],["rabbit","has long ears and hops"],["monkey","climbs trees and likes bananas"],["donkey","a grey animal like a small horse"],["whale","the biggest animal in the sea"],["parrot","a colourful bird that can talk"]]});
unscr({id:"unscramblefr",title:"Word Unscramble: Fruit",time:75,grad:["#22c55e","#7f1d1d"],desc:"Unscramble the letters to spell the name of a fruit.",how:"Tap the letters in the right order to spell the fruit shown in the hint.",words:[["apple","red or green, keeps the doctor away"],["mango","a sweet orange tropical fruit"],["lemon","a sour yellow fruit"],["grape","grows in bunches, makes raisins"],["peach","soft fruit with a fuzzy skin"],["melon","big, green outside, sweet inside"],["banana","a long yellow fruit"],["orange","a citrus fruit and a colour"],["cherry","small, red, with a stone"],["guava","a tropical fruit, green outside, pink inside"],["fig","a soft fruit full of tiny seeds"],["pear","a sweet fruit shaped like a bulb"]]});
unscr({id:"unscramblect",title:"Word Unscramble: Countries",time:75,grad:["#3b82f6","#1e1b4b"],desc:"Unscramble the letters to spell the name of a country.",how:"Tap the letters in the right order to spell the country shown in the hint.",words:[["egypt","home of the pyramids"],["china","the Great Wall is here"],["japan","the land of the rising sun"],["spain","Madrid is its capital"],["italy","shaped like a boot"],["india","the Taj Mahal is here"],["brazil","famous for football and carnival"],["canada","maple leaf on its flag"],["france","the Eiffel Tower is here"],["turkey","Istanbul and Ankara are here"],["kenya","safari country in East Africa"],["norway","country of fjords"]]});
unscr({id:"unscrambleaa",title:"Arabic Word Unscramble: Animals",time:75,grad:["#d97706","#451a03"],desc:"Put scrambled Arabic letters in order to spell an animal name. Practice Arabic spelling.",how:"Tap the Arabic letters in the right order to spell the animal shown in the hint.",words:[["قطة","cat"],["كلب","dog"],["حصان","horse"],["بقرة","cow"],["خروف","sheep"],["أسد","lion"],["فيل","elephant"],["جمل","camel"],["حمار","donkey"],["أرنب","rabbit"],["قرد","monkey"],["ثعبان","snake"],["بطة","duck"],["سمكة","fish"]]});
unscr({id:"unscrambleac",title:"Arabic Word Unscramble: Colours",time:75,grad:["#ec4899","#4c1d95"],desc:"Put scrambled Arabic letters in order to spell a colour name.",how:"Tap the Arabic letters in the right order to spell the colour shown in the hint.",words:[["أحمر","red"],["أزرق","blue"],["أخضر","green"],["أصفر","yellow"],["أسود","black"],["أبيض","white"],["برتقالي","orange"],["وردي","pink"],["بني","brown"],["بنفسجي","purple"],["رمادي","grey"]]});
/* ---------- Number memory ---------- */
function nmem(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:"🧠",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var w=el("div","stw");var info=el("div","sti","");var word=el("div","stword","");var bar=el("div","nmbar");var fill=el("i");bar.appendChild(fill);var pad=el("div","nmpad");w.appendChild(info);w.appendChild(word);w.appendChild(bar);w.appendChild(pad);st.appendChild(w);
var AD="٠١٢٣٤٥٦٧٨٩",lvl,lives,num,typed,phase,to=[],score;
function sh(s){return S.arabic?s.split("").map(function(c){return AD.charAt(+c)}).join(""):s}
function later(f,ms){to.push(setTimeout(f,ms))}
for(var d=1;d<=10;d++)(function(d){var dg=d%10;var b=el("button","nmk",sh(String(dg)));b.type="button";b.onclick=function(){key(String(dg))};pad.appendChild(b)})(d);
var del=el("button","nmk sm","⌫");del.type="button";del.onclick=function(){if(phase==="in"){typed=typed.slice(0,-1);showTyped()}};pad.appendChild(del);
function draw(){info.textContent="Level: "+lvl+"  ·  Lives: "+"♥".repeat(lives)}
function round(){phase="show";typed="";var n=S.start+lvl-1,s="";for(var i=0;i<n;i++)s+=ri(i?0:1,9);num=s;word.textContent=sh(num);word.style.letterSpacing="4px";var ms=S.base+n*S.per;fill.style.transition="none";fill.style.width="100%";setTimeout(function(){fill.style.transition="width "+ms+"ms linear";fill.style.width="0"},30);api.msg(S.rev?"Remember the number. You will type it BACKWARDS.":"Remember the number...");pad.classList.add("off");draw();later(function(){phase="in";word.textContent="?";pad.classList.remove("off");api.msg(S.rev?"Type the number backwards.":"Type the number.")},ms)}
function showTyped(){word.textContent=typed?sh(typed):"?"}
function key(c){if(phase!=="in")return;typed+=c;showTyped();var want=S.rev?num.split("").reverse().join(""):num;if(typed.length===want.length){phase="res";pad.classList.add("off");if(typed===want){score=lvl;api.score(score);api.best(score);lvl++;api.msg("Correct!");later(round,700)}else{lives--;word.textContent=sh(want);api.msg("Wrong. The answer was shown.");draw();if(lives<=0){api.best(score);api.msg("Game over at level "+lvl+". Press Restart.");phase="over";return}later(round,1500)}}}
function start(){to.forEach(clearTimeout);to=[];lvl=1;lives=3;score=0;api.score(0);round()}
api.onRestart(start);start();return function(){to.forEach(clearTimeout)}}})}
nmem({id:"nummemory",title:"Number Memory",start:3,base:700,per:450,grad:["#8b5cf6","#312e81"],desc:"A number flashes on screen. Remember it and type it back. Each level adds one digit.",how:"Look at the number, wait until it disappears, then type it with the keypad. You have 3 lives."});
nmem({id:"nummemoryeasy",title:"Number Memory Easy",start:3,base:1500,per:800,grad:["#34d399","#065f46"],desc:"A gentler number memory game that shows each number for longer.",how:"Look at the number, wait until it disappears, then type it with the keypad."});
nmem({id:"nummemoryfast",title:"Number Memory Fast",start:4,base:300,per:250,grad:["#ef4444","#450a0a"],desc:"Numbers flash very fast. A real test of quick memory.",how:"The number disappears quickly. Type it with the keypad. You have 3 lives."});
nmem({id:"nummemoryrev",title:"Number Memory Reverse",start:3,base:900,per:550,rev:true,grad:["#f59e0b","#7c2d12"],desc:"Remember the number, then type it backwards. Last digit first.",how:"Look at the number, then type it in reverse order, last digit first."});
nmem({id:"nummemoryar",title:"Number Memory in Arabic Numerals",start:3,base:900,per:550,arabic:true,grad:["#10b981","#1e3a8a"],desc:"Number memory with Arabic-Indic digits like ٣ and ٧. Great for reading Arabic numbers.",how:"Look at the Arabic-Indic number, then type it with the Arabic-Indic keypad."});
/* ---------- Reaction-time variants ---------- */
function react(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"⚡",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var AR=S.ar;
var L=AR?{tap:"اضغط للبدء",wait:"استنى...",go:"اضغط!",early:"بدري أوي! اضغط للمحاولة تاني",next:"اضغط للجولة التالية",avg:"المتوسط",ms:" مللي ثانية",again:"اضغط لتلعب تاني",skip:"ماتضغطش!",good:"أحسنت"}:{tap:"Tap to start",wait:"Wait for green...",go:"TAP!",early:"Too early! Tap to retry",next:"Tap for the next round",avg:"Average",ms:" ms",again:"Tap to play again",skip:"Do not tap!",good:"Well done"};
var pad=el("div","reactpad");pad.style.cssText="position:relative;width:min(100%,340px);aspect-ratio:3/4;border-radius:14px;display:flex;align-items:center;justify-content:center;text-align:center;font:bold 22px system-ui;color:#fff;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation;transition:background .08s;overflow:hidden";st.appendChild(pad);
var round=0,RO=S.rounds||5,times=[],state="ready",t0=0,timer=null,dot=null,cur="";
function setbg(c){pad.style.background=c}
function say(a,b){pad.innerHTML="";var d=el("div",null,a);if(b){var s=el("div",null,b);s.style.cssText="font-size:15px;opacity:.85;margin-top:8px";d.appendChild(s)}pad.appendChild(d)}
function rest(){state="ready";setbg("#334155");say(AR?"الجولة "+(round+1)+" من "+RO:"Round "+(round+1)+" of "+RO,L.tap)}
function arm(){state="wait";setbg("#b91c1c");say(L.wait,S.gono?L.skip:"");var dl=S.min+Math.random()*(S.max-S.min);
timer=setTimeout(function(){if(S.move){movedot()}else{cur=pickcolor();setbg(cur.c);say(cur.t,"")}state="go";t0=performance.now();if(S.gono&&cur.ok===false){guard=setTimeout(function(){if(state!=="go")return;setbg("#1d4ed8");sfx("coin");if(round+1>=RO){var av=times.length?Math.round(times.reduce(function(a,b){return a+b},0)/times.length):0;state="done";api.score(times.length);api.best(times.length);say(L.good+" · "+(AR?"متوسط ":"avg ")+(times.length?av+L.ms:"-"),L.again)}else{state="result";say(L.good,L.next)}},850)}},dl)}
function pickcolor(){if(!S.gono)return{c:"#15803d",t:L.go};var ok=Math.random()<.55;var pool=ok?["#15803d"]:["#b45309","#6d28d9","#0e7490"];var c=pool[Math.floor(Math.random()*pool.length)];return{c:c,t:ok?L.go:L.skip,ok:ok}}
function movedot(){dot=el("div");var sz=46;dot.style.cssText="position:absolute;width:"+sz+"px;height:"+sz+"px;border-radius:50%;background:#22c55e;box-shadow:0 0 14px #22c55e";var x=10+Math.random()*(pad.clientWidth-sz-20),y=10+Math.random()*(pad.clientHeight-sz-20);dot.style.left=x+"px";dot.style.top=y+"px";pad.appendChild(dot);setbg("#1e293b");pad.firstChild&&pad.firstChild.remove();pad.appendChild(dot)}
function fin(ms){times.push(ms);setbg("#1d4ed8");sfx("coin");if(round+1>=RO){var av=Math.round(times.reduce(function(a,b){return a+b},0)/times.length);state="done";api.score(RO);api.best(RO);say((AR?"متوسطك: ":"Your average: ")+av+L.ms,L.again)}else{state="result";say(ms+L.ms,L.next)}}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="arm";arm()}
else if(state==="wait"){clearTimeout(timer);state="ready";setbg("#7c2d12");sfx("hurt");say(L.early,"")}
else if(state==="go"){if(S.gono&&cur.ok===false){state="ready";setbg("#7c2d12");sfx("hurt");say(L.early,"")}else if(S.gono){times.push(Math.round(performance.now()-t0));setbg("#1d4ed8");sfx("coin");if(round+1>=RO){var av=Math.round(times.reduce(function(a,b){return a+b},0)/times.length);state="done";api.score(times.length);api.best(times.length);say(L.good+" · "+(AR?"متوسط ":"avg ")+av+L.ms,L.again)}else{state="result";say(L.good,L.next)}}else fin(Math.round(performance.now()-t0))}
else if(state==="result"){round++;arm();state="arm"}
else if(state==="done"){round=0;times=[];api.score(0);rest()}}
var guard=null;
pad.addEventListener("mousedown",tap);pad.addEventListener("touchstart",tap,{passive:false});
rest();
return cleanup([function(){clearTimeout(timer);clearTimeout(guard)}])}})}
react({id:"reactionfast",title:"Reaction Time Fast",min:500,max:1500,grad:["#ef4444","#450a0a"],desc:"A reaction test with very short waits. The green can come at any moment, so stay sharp.",how:"Tap to start. The wait before green is short and random. Tap the instant it turns green."});
react({id:"reactioncolor",title:"Reaction Colour Trap",min:1000,max:2600,gono:true,grad:["#a855f7","#3b0764"],desc:"Tap only on green. If the pad turns orange, purple or teal, hold your finger. A real self-control test.",how:"Tap to start. Tap only when the pad turns green. On any other colour, do not tap. Wrong taps restart the round."});
react({id:"reactionmove",title:"Reaction Moving Dot",min:900,max:2400,move:true,grad:["#38bdf8","#0c4a6e"],desc:"A green dot pops up at a random spot. Find it and tap it as fast as you can.",how:"Tap to start. When the green dot appears, tap the dot itself as quickly as possible."});
react({id:"reactionar",title:"Reaction Test in Arabic",min:1200,max:3000,ar:true,grad:["#10b981","#022c22"],desc:"A wait-for-green reaction test with all text in Arabic. Five rounds, your average in milliseconds.",how:"Tap to start. Wait until the pad turns green, then tap fast. All instructions are in Arabic."});
/* ---------- Runner variants ---------- */
function runv(S){reg({id:S.id,title:S.title,cat:"Arcade",icon:"🏃",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");var GY=H-70,PS=30;
var y,vy,obs,score,state,t,spawn,jumps,G=S.grav,SP=S.speed;
function reset(){y=GY-PS;vy=0;obs=[];score=0;state="ready";t=0;spawn=1;jumps=0;api.score(0)}
function jump(){if(state==="ready")state="play";else if(state==="over"&&t>.5){reset();return}
if(state==="play"){var max=S.dbl?2:1;if(jumps<max){vy=-S.lift;jumps++;sfx("jump")}}}
cv.addEventListener("mousedown",jump);cv.addEventListener("touchstart",function(e){e.preventDefault();jump()},{passive:false});reset();
var clouds=[];for(var i=0;i<5;i++)clouds.push([Math.random()*W,30+Math.random()*120,Math.random()*20+10]);
var stop=loop(function(dt){t+=dt;
if(state==="play"){vy+=G*dt;y+=vy*dt;if(y>=GY-PS){y=GY-PS;vy=0;jumps=0}
spawn-=dt;if(spawn<=0){spawn=S.every*(0.7+Math.random()*0.6);var h=22+Math.random()*S.hmax,w=16+Math.random()*20;obs.push({x:W+20,w:w,h:h})}
obs.forEach(function(o){o.x-=SP*dt;if(!o.p&&o.x+o.w<60){o.p=true;score++;api.score(score);sfx("coin")}});
obs=obs.filter(function(o){return o.x>-40});
var px=60,py=y;obs.forEach(function(o){if(px+PS-6>o.x&&px+6<o.x+o.w&&py+PS>GY-o.h){state="over";t=0;api.best(score);sfx("hurt")}});
clouds.forEach(function(c){c[0]-=SP*0.15*dt;if(c[0]<-40)c[0]=W+40})}
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.sky[0]);g.addColorStop(1,S.sky[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
if(S.stars){x.fillStyle="#fff";for(var i=0;i<24;i++){x.globalAlpha=.3+.5*Math.abs(Math.sin(i*7+t*2));x.fillRect((i*53)%W,(i*37)%(GY-80),2,2)}x.globalAlpha=1}
x.fillStyle=S.cloud;clouds.forEach(function(c){x.beginPath();x.ellipse(c[0],c[1],c[2],c[2]*.5,0,0,7);x.fill()});
x.fillStyle=S.ground[0];x.fillRect(0,GY,W,H-GY);x.fillStyle=S.ground[1];x.fillRect(0,GY,W,6);
x.fillStyle=S.obs;obs.forEach(function(o){rr(x,o.x,GY-o.h,o.w,o.h,4);x.fill();x.fillStyle="rgba(255,255,255,.15)";x.fillRect(o.x+3,GY-o.h+3,o.w-6,4);x.fillStyle=S.obs});
x.save();x.translate(60+PS/2,y+PS/2);x.fillStyle=S.hero;rr(x,-PS/2,-PS/2,PS,PS,7);x.fill();x.fillStyle="#fff";x.fillRect(2,-8,7,7);x.fillStyle="#111";x.fillRect(5,-6,3,3);x.restore();
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 36px system-ui";x.textAlign="center";x.strokeText(score,W/2,60);x.fillText(score,W/2,60);
if(state==="ready")overlay(x,W,H,S.title,"Tap to jump");if(state==="over")overlay(x,W,H,"Game over","Score "+score+" · tap to retry")});
return cleanup([stop,keys({" ":jump,ArrowUp:jump})])}})}
runv({id:"runcactus",title:"Desert Runner",grav:2100,speed:220,every:1.3,hmax:34,lift:640,sky:["#fde68a","#fdba74"],cloud:"#fff8",ground:["#d9a45b","#b45309"],obs:["#166534"],hero:"#ea580c",grad:["#fdba74","#b45309"],desc:"A one-button runner in the desert. Jump over the cacti and see how far you can go.",how:"Tap, click or press Space to jump over the obstacles. The runner moves on its own."});
runv({id:"runnight",title:"Night Runner",grav:2100,speed:235,every:1.25,hmax:36,lift:640,stars:true,sky:["#020617","#1e1b4b"],cloud:"#1e293b",ground:["#0f172a","#475569"],obs:["#0e7490"],hero:"#38bdf8",grad:["#1e1b4b","#0ea5e9"],desc:"A one-button runner under the stars. The obstacles are dark, so keep your eyes open.",how:"Tap, click or press Space to jump. Watch for the dark obstacles in the night sky."});
runv({id:"runfast",title:"Runner Fast",grav:2300,speed:330,every:1.05,hmax:36,lift:660,sky:["#fecdd3","#fda4af"],cloud:"#fff8",ground:["#9f1239","#881337"],obs:["#4c0519"],hero:"#f43f5e",grad:["#fda4af","#9f1239"],desc:"A high-speed one-button runner. Obstacles arrive quickly, so jump early.",how:"Tap, click or press Space to jump. The speed is high from the first second."});
runv({id:"runmoon",title:"Moon Runner",grav:900,speed:200,every:1.5,hmax:40,lift:430,stars:true,sky:["#0f172a","#312e81"],cloud:"#334155",ground:["#94a3b8","#64748b"],obs:["#475569"],hero:"#e2e8f0",grad:["#312e81","#0f172a"],desc:"A runner on the Moon with low gravity. Jumps are floaty, so time them early.",how:"Tap, click or press Space to jump. Gravity is low, so you float. Plan your landing."});
runv({id:"rundouble",title:"Double Jump Runner",grav:2200,speed:250,every:1.15,hmax:52,lift:600,dbl:true,sky:["#d9f99d","#86efac"],cloud:"#fff9",ground:["#3f6212","#65a30d"],obs:["#365314"],hero:"#16a34a",grad:["#86efac","#3f6212"],desc:"A runner with a double jump. Tap again in mid-air to clear the tallest obstacles.",how:"Tap, click or press Space to jump, and tap again in the air for a second jump. Tall obstacles need both."});
/* ---------- Typing variants ---------- */
function typev(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"⌨️",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");cv.style.position="relative";
var wrap=el("div");wrap.style.position="relative";cv.parentNode.insertBefore(wrap,cv);wrap.appendChild(cv);
var inp=el("input");inp.type="text";inp.setAttribute("autocomplete","off");inp.setAttribute("autocapitalize","none");inp.style.cssText="position:absolute;left:0;top:0;width:100%;height:100%;opacity:.01;border:0;font-size:16px";wrap.appendChild(inp);
var items,score,lives,state,t,spawn,cur;
function words(){return S.words[Math.floor(Math.random()*S.words.length)]}
function reset(){items=[];score=0;lives=3;state="ready";t=0;spawn=0;cur=null;api.score(0);cv.dataset.score="0";draw(0)}
function focus(){try{inp.focus({preventScroll:true})}catch(e){inp.focus()}}
function pop(i){items.splice(items.indexOf(i),1);score++;api.score(score);cv.dataset.score=String(score);sfx("coin");cur=null}
function typech(ch){if(state==="ready"){state="play"}if(state==="over"){if(t>.5)reset();return}
if(state!=="play")return;
if(cur&&Array.from(cur.txt)[cur.n]===ch){cur.n++;if(cur.n>=Array.from(cur.txt).length)pop(cur);return}
var best=null;items.forEach(function(it){if(Array.from(it.txt)[0]===ch&&(!best||it.y>best.y))best=it});
if(best){cur=best;cur.n=1;if(Array.from(best.txt).length===1)pop(best)}else{cur=null}}
function oninp(){var v=inp.value.toLowerCase();inp.value="";Array.from(v).forEach(typech)}
function onkey(e){if(document.activeElement===inp)return;if(e.key&&e.key.length===1&&!e.ctrlKey&&!e.metaKey)typech(e.key.toLowerCase())}
cv.addEventListener("mousedown",focus);cv.addEventListener("touchstart",function(e){focus()},{passive:true});
inp.addEventListener("input",oninp);
function draw(dt){var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.strokeStyle="rgba(255,255,255,.08)";for(var i=1;i<4;i++){x.beginPath();x.moveTo(0,i*H/4);x.lineTo(W,i*H/4);x.stroke()}
items.forEach(function(it){var chars=Array.from(it.txt);x.font="bold "+(S.word?"22px":"30px")+" system-ui";var tw=x.measureText(it.txt).width;
x.fillStyle=it===cur?S.hot:S.tile;rr(x,it.x-tw/2-8,it.y-20,tw+16,S.word?32:40,8);x.fill();
chars.forEach(function(c,j){x.fillStyle=(it===cur&&j<cur.n)?"#4ade80":"#fff";var before=x.measureText(chars.slice(0,j).join("")).width;x.fillText(c,it.x-tw/2+before,it.y+8)})});
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 30px system-ui";x.textAlign="center";x.strokeText(score,W/2,52);x.fillText(score,W/2,52);
x.font="22px system-ui";x.fillStyle="#f87171";x.fillText("♥".repeat(lives),W/2,84);
if(state==="ready")overlay(x,W,H,S.title,S.word?"Type the falling words":"Type the falling letters");
if(state==="over")overlay(x,W,H,"Game over","Score "+score+" · tap to retry")}
reset();
var stop=loop(function(dt){t+=dt;
if(state==="play"){spawn-=dt;if(spawn<=0){spawn=S.every;var txt=words();x.font="bold "+(S.word?"22px":"30px")+" system-ui";var tw=x.measureText(txt).width;items.push({txt:txt,x:tw/2+14+Math.random()*(W-tw-28),y:-20,vy:S.v0+score*S.inc,n:0})}
var floor=H-30;items.forEach(function(it){it.y+=it.vy*dt});cv.dataset.items=items.map(function(it){return it.txt}).join("|");
for(var i=items.length-1;i>=0;i--){if(items[i].y>floor){if(cur===items[i])cur=null;items.splice(i,1);lives--;sfx("hurt");if(lives<=0){state="over";t=0;api.best(score)}}}}
draw(dt)});
window.addEventListener("keydown",onkey);
return cleanup([stop,function(){window.removeEventListener("keydown",onkey)}])}})}
var TLET="abcdefghijklmnopqrstuvwxyz".split(""),TAR="ابتثجحخدذرزسشصضطظعغفقكلمنهوي".split("");
var TWORD=["cat","dog","sun","run","jump","fish","bird","tree","book","milk","cake","rain","snow","star","moon","play","game","ball","door","hand","blue","red","green","happy","water","apple","house","music","light","smile"];
var TARW=["باب","قمر","شمس","نور","بحر","جبل","ورد","عسل","لبن","خبز","ماء","نار","دار","فول","جمل","عصفور","قطة","كلب","سمكة","قلم","كتاب","مدرسة","تفاح","عنب","موز"];
typev({id:"typeletters",title:"Falling Letters Typing",words:TLET,every:1.5,v0:60,inc:1.2,bg:["#0f172a","#1e3a8a"],tile:"#1e40af",hot:"#7c3aed",grad:["#3b82f6","#1e3a8a"],desc:"Letters fall from the top of the screen. Type each letter before it lands. A gentle typing trainer.",how:"Type the falling letters on your keyboard. On a phone, tap the game to open the keyboard. Three missed letters end the game."});
typev({id:"typelettersfast",title:"Falling Letters Fast",words:TLET,every:0.95,v0:95,inc:1.6,bg:["#1a0505","#7c2d12"],tile:"#b91c1c",hot:"#ea580c",grad:["#ef4444","#7c2d12"],desc:"Falling letters at high speed. A real test for your typing reflexes.",how:"Type the falling letters before they land. They fall fast, so keep your fingers ready."});
typev({id:"typewords",title:"Falling Words Typing",words:TWORD,word:true,every:2.1,v0:45,inc:0.9,bg:["#052e16","#14532d"],tile:"#15803d",hot:"#65a30d",grad:["#22c55e","#14532d"],desc:"Whole words fall from the sky. Type each word letter by letter to clear it. Great spelling practice.",how:"Type the falling words. You do not need Enter: the word clears as soon as the last letter is right."});
typev({id:"typearletters",title:"Falling Arabic Letters",words:TAR,every:1.6,v0:55,inc:1.1,bg:["#022c22","#065f46"],tile:"#0f766e",hot:"#14b8a6",grad:["#14b8a6","#065f46"],desc:"Arabic letters fall from the top. Type each حرف before it lands. Perfect for learning the Arabic keyboard.",how:"Type the falling Arabic letters. On a phone, tap the game to open the keyboard and switch to Arabic."});
typev({id:"typearwords",title:"Falling Arabic Words",words:TARW,word:true,every:2.3,v0:42,inc:0.8,bg:["#1e1b4b","#4c1d95"],tile:"#6d28d9",hot:"#a855f7",grad:["#a855f7","#4c1d95"],desc:"Simple Arabic words fall from the sky. Type each word to clear it and practice Arabic spelling.",how:"Type the falling Arabic words letter by letter. The word clears as soon as you finish it."});
/* ---------- Whack-a-mole variants ---------- */
function whack(S){reg({id:S.id,title:S.title,cat:"Arcade",icon:"🔨",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var N=S.n,TOT=N*N;
var g=el("div");g.style.cssText="display:grid;grid-template-columns:repeat("+N+",1fr);gap:8px;width:min(100%,340px);aspect-ratio:1";st.appendChild(g);
var cells=[];for(var i=0;i<TOT;i++)(function(i){var c=el("button");c.type="button";c.style.cssText="border:0;border-radius:12px;background:"+S.hole+";position:relative;cursor:pointer;aspect-ratio:1;padding:0";
var m=el("div");m.style.cssText="position:absolute;left:15%;right:15%;top:15%;bottom:15%;border-radius:50%;background:"+S.mole+";transform:scale(0);transition:transform .09s";c.appendChild(m);
c.addEventListener("pointerdown",function(e){e.preventDefault();hit(i)});
g.appendChild(c);cells.push({b:c,m:m})})(i);
var score,left,run,tm,act=-1,actType,timer;
function show(i,t){act=i;actType=t;var m=cells[i].m;m.style.transform="scale(1)";m.style.background=t==="bomb"?S.bomb:t==="gold"?"#facc15":S.mole;g.dataset.active=i;g.dataset.type=t;
timer=setTimeout(function(){hide();if(run)next()},S.up)}
function hide(){if(act>=0)cells[act].m.style.transform="scale(0)";act=-1;g.dataset.active="-1";clearTimeout(timer)}
function next(){var i=Math.floor(Math.random()*TOT);var t="mole";if(S.bomb&&Math.random()<S.bomb)t="bomb";else if(S.gold&&Math.random()<S.gold)t="gold";show(i,t)}
function hit(i){if(!run){start();return}if(i!==act)return;if(actType==="bomb"){left=Math.max(0,left-3);api.msg("Time: "+left);sfx("hurt");hide();if(left>0)next();return}
var pts=actType==="gold"?5:1;score+=pts;api.score(score);sfx("coin");hide();next()}
function end(){run=false;hide();clearInterval(tm);api.best(score);api.msg("Time is up! Score "+score);g.dataset.active="-2"}
tm=null;
function start(){score=0;left=S.time;run=true;api.score(0);api.msg("Time: "+left);next();
tm=setInterval(function(){left--;api.msg("Time: "+left);if(left<=0)end()},1000)}
start();return cleanup([function(){run=false;clearInterval(tm);clearTimeout(timer)}])}})}
whack({id:"whackeasy",title:"Whack a Mole Easy",n:3,up:1100,time:30,hole:"#365314",mole:"#a16207",bomb:"#1f2937",grad:["#84cc16","#365314"],desc:"A gentle whack-a-mole game with slow moles. Tap them before they hide. 30 seconds.",how:"Tap each mole as it pops up. Every mole is one point. You have 30 seconds."});
whack({id:"whackfast",title:"Whack a Mole Fast",n:3,up:550,time:30,hole:"#450a0a",mole:"#b45309",bomb:"#1f2937",grad:["#ef4444","#450a0a"],desc:"Whack-a-mole at high speed. The moles pop up and hide in a flash.",how:"Tap each mole before it hides. They are fast, so keep your finger ready. 30 seconds."});
whack({id:"whackbig",title:"Whack a Mole Big Grid",n:4,up:850,time:40,hole:"#082f49",mole:"#9a3412",bomb:"#1f2937",grad:["#0ea5e9","#082f49"],desc:"Whack-a-mole on a big 4x4 grid. Sixteen holes means more places to watch.",how:"Tap each mole as it pops up on the 4x4 grid. You have 40 seconds."});
whack({id:"whackbomb",title:"Whack a Mole: Bombs",n:3,up:900,time:30,bomb:0.3,hole:"#292524",mole:"#a16207",bomb:"#111827",grad:["#78716c","#292524"],desc:"Whack the moles but not the bombs. Hitting a bomb costs 3 seconds.",how:"Tap the brown moles. Do NOT tap the dark bombs: each bomb costs you 3 seconds. 30 seconds."});
whack({id:"whackgold",title:"Whack a Mole: Golden",n:3,up:800,time:30,gold:0.22,hole:"#422006",mole:"#a16207",bomb:"#1f2937",grad:["#facc15","#854d0e"],desc:"Whack-a-mole with rare golden moles worth 5 points. Grab them fast.",how:"Tap the moles. Golden moles are worth 5 points but hide quickly. 30 seconds."});
/* ---------- Maze variants ---------- */
function mazev(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:"💎",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var C=S.cols,R=S.rows,cell=Math.floor(Math.min(W/C,(H-130)/R)),ox=Math.floor((W-cell*C)/2),oy=70;
var walls,px,py,gems,exit,score,state,t;
function gen(){var vis=[],stack=[[0,0]];vis[0]=true;walls=[];
for(var i=0;i<C*R;i++)walls[i]=[true,true,true,true];
while(stack.length){var cur=stack[stack.length-1],cx=cur[0],cy=cur[1],nb=[];
if(cx>0&&!vis[cy*C+cx-1])nb.push([cx-1,cy,0,2]);if(cx<C-1&&!vis[cy*C+cx+1])nb.push([cx+1,cy,2,0]);if(cy>0&&!vis[(cy-1)*C+cx])nb.push([cx,cy-1,1,3]);if(cy<R-1&&!vis[(cy+1)*C+cx])nb.push([cx,cy+1,3,1]);
if(!nb.length){stack.pop();continue}
var n=nb[Math.floor(Math.random()*nb.length)];walls[cy*C+cx][n[2]]=false;walls[n[1]*C+n[0]][n[3]]=false;vis[n[1]*C+n[0]]=true;stack.push([n[0],n[1]])}
px=0;py=0;exit=[C-1,R-1];gems=[];
var placed=0;while(placed<S.gems){var gx=Math.floor(Math.random()*C),gy=Math.floor(Math.random()*R);if((gx||gy)&&(gx!==exit[0]||gy!==exit[1])&&!gems.some(function(g){return g[0]===gx&&g[1]===gy})){gems.push([gx,gy]);placed++}}
cv.dataset.pos="0,0"}
function reset(){score=0;state="ready";t=0;gen();api.score(0)}
function go(){if(state==="ready")state="play";else if(state==="over"){reset()}}
function move(dx,dy){if(state==="ready")state="play";if(state!=="play"){if(state==="over")reset();return}
var i=py*C+px;if(dx<0&&walls[i][0])return;if(dx>0&&walls[i][2])return;if(dy<0&&walls[i][1])return;if(dy>0&&walls[i][3])return;
px+=dx;py+=dy;cv.dataset.pos=px+","+py;
for(var k=gems.length-1;k>=0;k--){if(gems[k][0]===px&&gems[k][1]===py){gems.splice(k,1);score++;api.score(score);sfx("coin")}}
if(px===exit[0]&&py===exit[1]){score+=3;api.score(score);sfx("coin");gen()}}
var sx,sy;
cv.addEventListener("touchstart",function(e){var tt=e.touches[0];sx=tt.clientX;sy=tt.clientY;e.preventDefault()},{passive:false});
cv.addEventListener("touchend",function(e){var tt=e.changedTouches[0],dx=tt.clientX-sx,dy=tt.clientY-sy;
if(Math.abs(dx)<18&&Math.abs(dy)<18){go();return}
if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1,0);else move(0,dy>0?1:-1);e.preventDefault()},{passive:false});
cv.addEventListener("mousedown",go);
reset();
var stop=loop(function(dt){t+=dt;
x.fillStyle=S.bg;x.fillRect(0,0,W,H);
x.strokeStyle=S.wall;x.lineWidth=3;x.lineCap="round";
for(var cy=0;cy<R;cy++)for(var cx=0;cx<C;cx++){var X=ox+cx*cell,Y=oy+cy*cell,w=walls[cy*C+cx];
x.beginPath();
if(w[0]){x.moveTo(X,Y);x.lineTo(X,Y+cell)}if(w[2]){x.moveTo(X+cell,Y);x.lineTo(X+cell,Y+cell)}if(w[1]){x.moveTo(X,Y);x.lineTo(X+cell,Y)}if(w[3]){x.moveTo(X,Y+cell);x.lineTo(X+cell,Y+cell)}x.stroke()}
gems.forEach(function(g){var gx=ox+g[0]*cell+cell/2,gy=oy+g[1]*cell+cell/2;x.save();x.translate(gx,gy);x.rotate(Math.PI/4);x.fillStyle=S.gem;var s2=cell*.24*(1+.12*Math.sin(t*4));x.fillRect(-s2/2,-s2/2,s2,s2);x.restore()});
x.fillStyle=S.exit;x.beginPath();x.arc(ox+exit[0]*cell+cell/2,oy+exit[1]*cell+cell/2,cell*.3,0,7);x.fill();x.fillStyle="#fff";x.font="bold "+Math.floor(cell*.4)+"px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText("★",ox+exit[0]*cell+cell/2,oy+exit[1]*cell+cell/2+1);
x.fillStyle=S.hero;x.beginPath();x.arc(ox+px*cell+cell/2,oy+py*cell+cell/2,cell*.32,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(ox+px*cell+cell/2+3,oy+py*cell+cell/2-3,cell*.09,0,7);x.fill();
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 30px system-ui";x.textAlign="center";x.textBaseline="alphabetic";x.strokeText(score,W/2,44);x.fillText(score,W/2,44);
if(state==="ready")overlay(x,W,H,S.title,"Swipe or use arrow keys")});
return cleanup([stop,keys({ArrowLeft:function(){move(-1,0)},ArrowRight:function(){move(1,0)},ArrowUp:function(){move(0,-1)},ArrowDown:function(){move(0,1)},a:function(){move(-1,0)},d:function(){move(1,0)},w:function(){move(0,-1)},s:function(){move(0,1)}})])}})}
mazev({id:"mazegems",title:"Maze Gem Hunt",cols:7,rows:9,gems:4,bg:"#0f172a",wall:"#38bdf8",gem:"#4ade80",exit:"#f43f5e",hero:"#facc15",grad:["#38bdf8","#0f172a"],desc:"Find your way through the maze, grab the gems, and reach the star. A new maze every time.",how:"Swipe or use the arrow keys to move through the maze. Collect the green gems, then reach the pink star for a new maze."});
mazev({id:"mazeeasy",title:"Maze Gem Hunt Easy",cols:5,rows:7,gems:3,bg:"#022c22",wall:"#34d399",gem:"#fbbf24",exit:"#f43f5e",hero:"#38bdf8",grad:["#34d399","#022c22"],desc:"A small, friendly maze for young players. Collect three gems and find the star.",how:"Swipe or use the arrow keys to move. The maze is small, so explore freely."});
mazev({id:"mazebig",title:"Maze Gem Hunt Big",cols:10,rows:13,gems:6,bg:"#1e1b4b",wall:"#818cf8",gem:"#4ade80",exit:"#f43f5e",hero:"#facc15",grad:["#818cf8","#1e1b4b"],desc:"A big maze with six gems and long corridors. A real navigation challenge.",how:"Swipe or use the arrow keys. The maze is large, so remember the junctions."});
mazev({id:"mazenight",title:"Maze Gem Hunt Night",cols:8,rows:10,gems:5,bg:"#020617",wall:"#334155",gem:"#22d3ee",exit:"#f472b6",hero:"#e2e8f0",grad:["#334155","#020617"],desc:"A dark maze with glowing gems. The walls are dim, so look carefully.",how:"Swipe or use the arrow keys to move. Follow the glowing gems through the dark."});
mazev({id:"mazegold",title:"Maze Gem Hunt Gold",cols:8,rows:10,gems:8,bg:"#292524",wall:"#a16207",gem:"#facc15",exit:"#f43f5e",hero:"#38bdf8",grad:["#facc15","#451a03"],desc:"A maze full of gold: eight gems to grab before you reach the star.",how:"Swipe or use the arrow keys. Collect all eight gold gems, then head for the star."});
/* ---------- Math Dash variants ---------- */
function mdash(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"➕",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var AD="٠١٢٣٤٥٦٧٨٩";
function d9(n){n=String(n);return S.ar?n.split("").map(function(c){return AD[+c]!=null?AD[+c]:c}).join(""):n}
var w=el("div");w.style.cssText="width:min(100%,340px);display:flex;flex-direction:column;gap:14px";st.appendChild(w);
var bar=el("div");bar.style.cssText="height:8px;border-radius:4px;background:#1e293b;overflow:hidden";var fill=el("div");fill.style.cssText="height:100%;width:100%;background:"+S.grad[0]+";transition:width .05s linear";bar.appendChild(fill);
var q=el("div");q.style.cssText="text-align:center;font:bold 44px system-ui;color:#fff;padding:18px 0";
var ops=el("div");ops.style.cssText="display:grid;grid-template-columns:1fr 1fr;gap:10px";
var lv=el("div");lv.style.cssText="text-align:center;font-size:20px;color:#f87171";
w.appendChild(bar);w.appendChild(q);w.appendChild(ops);w.appendChild(lv);
var score,lives,ans,run,t0,qt,tm,lock;
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function gen(){var op=S.ops[ri(0,S.ops.length-1)],a,b,r;
if(op==="+"){a=ri(S.min,S.max);b=ri(S.min,S.max);r=a+b}
else if(op==="-"){a=ri(S.min,S.max);b=ri(S.min,a);r=a-b}
else{a=ri(2,12);b=ri(2,12);r=a*b}
var o=[r],t=0;while(o.length<2&&t++<100){var f=r+ri(-10,10);if(f!==r&&f>=0&&o.indexOf(f)<0)o.push(f)}
ans=r;q.textContent=d9(a)+" "+op+" "+d9(b)+" = ?";ops.innerHTML="";
o.sort(function(){return Math.random()-.5}).forEach(function(v){var bt=el("button",null,d9(v));bt.type="button";bt.style.cssText="padding:16px;font:bold 24px system-ui;border:0;border-radius:12px;background:#1e293b;color:#fff;cursor:pointer";bt.onclick=function(){pick(v,bt)};ops.appendChild(bt)});
lock=false;t0=Date.now()}
function pick(v,bt){if(!run||lock)return;lock=true;
if(v===ans){score++;api.score(score);sfx("coin");bt.style.background="#15803d";qt=Math.max(1400,qt*0.96);setTimeout(gen,180)}
else{lives--;sfx("hurt");bt.style.background="#b91c1c";lv.textContent="♥".repeat(lives);if(lives<=0){over()}else setTimeout(gen,600)}}
function over(){run=false;clearInterval(tm);api.best(score);api.msg("Game over! Score "+score);q.textContent="Score: "+d9(score);ops.innerHTML="";var bt=el("button",null,"Play again");bt.type="button";bt.style.cssText="grid-column:1/3;padding:14px;font:bold 20px system-ui;border:0;border-radius:12px;background:"+S.grad[0]+";color:#fff;cursor:pointer";bt.onclick=start;ops.appendChild(bt)}
function tick(){if(!run)return;var p=1-(Date.now()-t0)/qt;fill.style.width=Math.max(0,p*100)+"%";
if(p<=0){lives--;sfx("hurt");lv.textContent="♥".repeat(lives);if(lives<=0)over();else gen()}}
function start(){score=0;lives=3;qt=S.qtime;run=true;lv.textContent="♥♥♥";api.score(0);api.msg("");clearInterval(tm);tm=setInterval(tick,50);gen()}
start();return cleanup([function(){run=false;clearInterval(tm)}])}})}
mdash({id:"mathadd",title:"Math Dash: Addition",ops:["+"],min:3,max:20,qtime:5000,grad:["#22c55e","#14532d"],desc:"Answer the addition before the bar runs out. Three wrong answers or timeouts end the run.",how:"Tap the right answer to each addition. The time bar gets shorter as your score grows. You have 3 lives."});
mdash({id:"mathsub",title:"Math Dash: Subtraction",ops:["-"],min:4,max:25,qtime:5000,grad:["#38bdf8","#0c4a6e"],desc:"Subtraction under pressure. Beat the bar on every question. Three lives.",how:"Tap the right answer to each subtraction. Results are never negative. The bar gets faster. You have 3 lives."});
mdash({id:"mathmul",title:"Math Dash: Multiplication",ops:["×"],min:2,max:12,qtime:6000,grad:["#f59e0b","#78350f"],desc:"Times tables against the clock. Answer before the bar empties. Three lives.",how:"Tap the right answer to each multiplication, tables from 2 to 12. The bar gets faster. You have 3 lives."});
mdash({id:"mathmix",title:"Math Dash: Mixed",ops:["+","-","×"],min:3,max:18,qtime:5500,grad:["#a855f7","#3b0764"],desc:"Addition, subtraction and multiplication mixed together. The real Math Dash test.",how:"Tap the right answer. Questions mix plus, minus and times. The bar gets faster. You have 3 lives."});
mdash({id:"mathdigits",title:"Math Dash: Arabic Numerals",ops:["+","-"],min:3,max:20,qtime:5500,ar:true,grad:["#14b8a6","#065f46"],desc:"Math Dash with Arabic-Indic digits like ٥ and ٧. Practice reading Arabic numbers fast.",how:"Tap the right answer in Arabic-Indic digits. The bar gets faster. You have 3 lives."});
/* ---------- Aim trainer variants ---------- */
function aimv(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"🎯",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var tg,score,lives,state,t,sp;
function newt(){var m=S.r0+12;tg={x:m+Math.random()*(W-2*m),y:70+m+Math.random()*(H-120-2*m),r:S.r0,vx:0,vy:0};
if(S.move){var a=Math.random()*7,spd=S.msp||60;tg.vx=Math.cos(a)*spd;tg.vy=Math.sin(a)*spd}cv.dataset.tg=Math.round(tg.x)+","+Math.round(tg.y)}
function reset(){score=0;lives=3;state="ready";t=0;sp=S.time;newt();api.score(0)}
function pt(e){var rc=cv.getBoundingClientRect(),cx=(e.touches?e.touches[0].clientX:e.clientX)-rc.left,cy=(e.touches?e.touches[0].clientY:e.clientY)-rc.top;
return[cx*W/rc.width,cy*H/rc.height]}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="play";return}
if(state==="over"){if(t>.5)reset();return}
var p=pt(e),dx=p[0]-tg.x,dy=p[1]-tg.y;
if(dx*dx+dy*dy<=(tg.r+6)*(tg.r+6)){score++;api.score(score);sfx("coin");sp=Math.max(S.tmin||500,sp*0.98);newt()}}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});reset();
var stop=loop(function(dt){t+=dt;
if(state==="play"){tg.r-=S.r0/(sp/1000)*dt;
if(S.move){tg.x+=tg.vx*dt;tg.y+=tg.vy*dt;if(tg.x<S.r0||tg.x>W-S.r0)tg.vx*=-1;if(tg.y<70+S.r0||tg.y>H-50-S.r0)tg.vy*=-1;cv.dataset.tg=Math.round(tg.x)+","+Math.round(tg.y)}
if(tg.r<=5){lives--;sfx("hurt");if(lives<=0){state="over";t=0;api.best(score)}else newt()}}
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.strokeStyle="rgba(255,255,255,.05)";for(var i=1;i<5;i++){x.beginPath();x.moveTo(0,i*H/5);x.lineTo(W,i*H/5);x.stroke()}
if(state!=="over"){x.fillStyle=S.ring;x.beginPath();x.arc(tg.x,tg.y,Math.max(5,tg.r),0,7);x.fill();
x.fillStyle=S.dot;x.beginPath();x.arc(tg.x,tg.y,Math.max(2,tg.r*.3),0,7);x.fill()}
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 30px system-ui";x.textAlign="center";x.strokeText(score,W/2,46);x.fillText(score,W/2,46);
x.font="20px system-ui";x.fillStyle="#f87171";x.fillText("♥".repeat(lives),W/2,H-16);
if(state==="ready")overlay(x,W,H,S.title,S.ar?"اضغط للبدء":"Tap to start");
if(state==="over")overlay(x,W,H,S.ar?"انتهت اللعبة":"Game over",(S.ar?"النقاط ":"Score ")+score+(S.ar?" · اضغط للإعادة":" · tap to retry"))});
return cleanup([stop])}})}
aimv({id:"aimtrainer",title:"Aim Trainer",r0:34,time:1300,tmin:600,bg:["#0f172a","#1e3a8a"],ring:"#38bdf8",dot:"#fff",grad:["#38bdf8","#1e3a8a"],desc:"Targets shrink fast. Tap them before they vanish. Three misses end the run.",how:"Tap each target before it shrinks away. Every hit makes the next one a little faster. You have 3 lives."});
aimv({id:"aimfast",title:"Aim Trainer Fast",r0:32,time:900,tmin:450,bg:["#1a0505","#7c2d12"],ring:"#f87171",dot:"#fff",grad:["#ef4444","#7c2d12"],desc:"A high-speed aim trainer. Targets shrink in under a second.",how:"Tap each target before it shrinks away. Very fast. You have 3 lives."});
aimv({id:"aimsmall",title:"Aim Trainer: Tiny Targets",r0:20,time:1200,tmin:550,bg:["#052e16","#14532d"],ring:"#4ade80",dot:"#fff",grad:["#22c55e","#14532d"],desc:"Tiny targets for precise fingers. Small circles, big challenge.",how:"Tap each small target before it shrinks away. You have 3 lives."});
aimv({id:"aimmove",title:"Aim Trainer: Moving Targets",r0:28,time:1200,tmin:550,move:true,msp:70,bg:["#1e1b4b","#4c1d95"],ring:"#c084fc",dot:"#fff",grad:["#a855f7","#4c1d95"],desc:"Moving, shrinking targets. Track them and tap before they vanish.",how:"Tap each moving target before it shrinks away. Lead your finger ahead of the motion. You have 3 lives."});
aimv({id:"aimar",title:"Aim Trainer in Arabic",r0:32,time:1300,tmin:600,ar:true,bg:["#022c22","#065f46"],ring:"#2dd4bf",dot:"#fff",grad:["#14b8a6","#065f46"],desc:"An aim trainer with Arabic on-screen text. Tap the shrinking targets.",how:"Tap each target before it shrinks away. All text is in Arabic. You have 3 lives."});
unscr({id:"unscramblesp",title:"Word Unscramble: Sports",time:75,grad:["#22d3ee","#0c4a6e"],desc:"Unscramble the letters to spell the name of a sport.",how:"Tap the letters in the right order to spell the sport shown in the hint.",words:[["soccer","played with a round ball, no hands"],["tennis","racket sport with a yellow ball"],["boxing","fighting with gloves in a ring"],["karate","a Japanese martial art"],["hockey","played with sticks and a puck"],["cricket","bat and ball, very popular in India"],["squash","racket sport played in a walled court"],["rowing","moving a boat with oars"],["fencing","fighting with thin swords"],["diving","jumping into water with style"],["archery","shooting arrows at a target"],["surfing","riding waves on a board"]]});
unscr({id:"unscramblejb",title:"Word Unscramble: Jobs",time:75,grad:["#f472b6","#500724"],desc:"Unscramble the letters to spell the name of a job.",how:"Tap the letters in the right order to spell the job shown in the hint.",words:[["doctor","works in a hospital"],["nurse","helps the doctor and patients"],["teacher","works in a school"],["farmer","grows food and keeps animals"],["baker","makes bread and cakes"],["driver","drives a bus, taxi or truck"],["pilot","flies a plane"],["dentist","fixes teeth"],["lawyer","works with the law in court"],["chef","cooks in a restaurant"],["tailor","makes and fixes clothes"],["plumber","fixes pipes and taps"]]});
unscr({id:"unscrambleaf",title:"Arabic Word Unscramble: Food",time:75,grad:["#fb923c","#7c2d12"],desc:"Put scrambled Arabic letters in order to spell a food name. Practice Arabic spelling.",how:"Tap the Arabic letters in the right order to spell the food shown in the hint.",words:[["كشري","koshari, the famous Egyptian dish"],["طعمية","taameya, Egyptian falafel"],["ملوخية","molokhia, a green soup"],["فراخ","chicken"],["لحمة","meat"],["جبنة","cheese"],["بطاطس","potatoes"],["طماطم","tomatoes"],["برتقال","orange fruit"],["قهوة","coffee"],["فول","fava beans"],["عصير","juice"]]});
/* ---------- Perfect timing variants ---------- */
function timetap(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"⏱️",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var L=30,Rt=W-30,Y=H/2;
var zx,zw,dx,dir,score,lives,state,t,sp;
function newzone(){zw=Math.max(S.zmin||16,S.z0-score*1.5);zx=L+Math.random()*(Rt-L-zw);cv.dataset.zone=zx+","+zw}
function reset(){score=0;lives=3;state="ready";t=0;sp=S.speed;dx=(L+Rt)/2;dir=1;newzone();api.score(0)}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="play";return}
if(state==="over"){if(t>.5)reset();return}
if(dx>=zx&&dx<=zx+zw){score++;api.score(score);sfx("coin");sp=Math.min(S.smax||500,sp*1.06);newzone()}
else{lives--;sfx("hurt");if(lives<=0){state="over";t=0;api.best(score)}}}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});reset();
var stop=loop(function(dt){t+=dt;
if(state==="play"){dx+=dir*sp*dt;if(dx>Rt){dx=Rt;dir=-1}if(dx<L){dx=L;dir=1}
if(S.shift){zx+=Math.sin(t*1.3)*14*dt;if(zx<L)zx=L;if(zx+zw>Rt)zx=Rt-zw;cv.dataset.zone=zx+","+zw}
cv.dataset.dot=Math.round(dx)}
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#1e293b";rr(x,L-14,Y-26,Rt-L+28,52,10);x.fill();
x.fillStyle=S.zone;rr(x,zx,Y-26,zw,52,8);x.fill();
x.fillStyle="rgba(255,255,255,.15)";for(var i=0;i<6;i++){x.fillRect(L+20+i*((Rt-L-40)/5),Y-26,1,52)}
x.fillStyle=S.dot;x.beginPath();x.arc(dx,Y,14,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(dx,Y,5,0,7);x.fill();
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 30px system-ui";x.textAlign="center";x.strokeText(score,W/2,70);x.fillText(score,W/2,70);
x.font="20px system-ui";x.fillStyle="#f87171";x.fillText("♥".repeat(lives),W/2,H-40);
if(state==="ready")overlay(x,W,H,S.title,S.ar?"اضغط في المنطقة الملونة":"Stop the dot in the zone");
if(state==="over")overlay(x,W,H,S.ar?"انتهت اللعبة":"Game over",(S.ar?"النقاط ":"Score ")+score+(S.ar?" · اضغط للإعادة":" · tap to retry"))});
return cleanup([stop])}})}
timetap({id:"timetap",title:"Perfect Timing",speed:220,z0:56,zmin:18,bg:["#0f172a","#1e3a8a"],zone:"#22c55e",dot:"#f472b6",grad:["#22c55e","#1e3a8a"],desc:"Stop the sliding dot inside the green zone. Every hit makes the zone smaller and the dot faster.",how:"Tap when the dot is inside the green zone. A hit shrinks the zone. Three misses end the run."});
timetap({id:"timetapfast",title:"Perfect Timing Fast",speed:340,z0:48,zmin:16,smax:640,bg:["#1a0505","#7c2d12"],zone:"#facc15",dot:"#38bdf8",grad:["#facc15","#7c2d12"],desc:"Perfect Timing at high speed. The dot flies across the bar.",how:"Tap when the dot is inside the yellow zone. It is fast, so watch the rhythm. Three misses end the run."});
timetap({id:"timetaptight",title:"Perfect Timing: Tight Zone",speed:240,z0:26,zmin:10,bg:["#052e16","#14532d"],zone:"#4ade80",dot:"#f472b6",grad:["#4ade80","#14532d"],desc:"A tiny target zone for precise timing. Small zone, big satisfaction.",how:"Tap when the dot is inside the small green zone. Precision is everything. Three misses end the run."});
timetap({id:"timetapshift",title:"Perfect Timing: Moving Zone",speed:250,z0:46,zmin:16,shift:true,bg:["#1e1b4b","#4c1d95"],zone:"#c084fc",dot:"#4ade80",grad:["#c084fc","#4c1d95"],desc:"The target zone drifts while the dot slides. Track both and tap at the right moment.",how:"Tap when the dot is inside the moving purple zone. Three misses end the run."});
timetap({id:"timetapar",title:"Perfect Timing in Arabic",speed:230,z0:52,zmin:18,ar:true,bg:["#022c22","#065f46"],zone:"#2dd4bf",dot:"#f472b6",grad:["#2dd4bf","#065f46"],desc:"A perfect timing game with Arabic on-screen text. Stop the dot in the coloured zone.",how:"Tap when the dot is inside the coloured zone. All text is in Arabic. Three misses end the run."});

/* ---------- Color Match engine: tap the tile that matches the color word ---------- */
function colormatch(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"🎨",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var TS=110,GX=45,GY=170,GAP=20;
var score,lives,state,t,ans,tiles,limit,left;
function pos(i){return[GX+(i%2)*(TS+GAP),GY+((i/2)|0)*(TS+GAP)]}
function round(){var pool=shuf(S.colors.slice());tiles=pool.slice(0,4);ans=Math.floor(Math.random()*4);
limit=Math.max(S.tmin||1.1,(S.t0||3)-score*0.06);left=limit;cv.dataset.answer=ans}
function reset(){score=0;lives=3;state="ready";t=0;round();api.score(0)}
function miss(){lives--;sfx("hurt");if(lives<=0){state="over";t=0;api.best(score)}else round()}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="play";return}
if(state==="over"){if(t>.5)reset();return}
var r=cv.getBoundingClientRect();
var cx=(e.clientX-r.left)*(W/r.width),cy=(e.clientY-r.top)*(H/r.height);
for(var i=0;i<4;i++){var p=pos(i);
if(cx>=p[0]&&cx<=p[0]+TS&&cy>=p[1]&&cy<=p[1]+TS){
if(i===ans){score++;api.score(score);sfx("coin");round()}else miss();return}}}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});reset();
var stop=loop(function(dt){t+=dt;if(state==="play"){left-=dt;if(left<=0)miss()}
cv.dataset.state=state;
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#1e293b";rr(x,20,24,W-40,14,7);x.fill();
x.fillStyle=S.bar||"#22c55e";var bw=(W-40)*Math.max(0,left/limit);if(bw>0){rr(x,20,24,bw,14,7);x.fill()}
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 40px system-ui";x.textAlign="center";
x.strokeText(tiles[ans][0],W/2,105);x.fillText(tiles[ans][0],W/2,105);
for(var i=0;i<4;i++){var p=pos(i);x.fillStyle=tiles[i][1];rr(x,p[0],p[1],TS,TS,14);x.fill()}
x.fillStyle="#fff";x.font="bold 26px system-ui";x.strokeText(score,W/2,460);x.fillText(score,W/2,460);
x.font="20px system-ui";x.fillStyle="#f87171";x.fillText("♥".repeat(lives),W/2,435);
if(state==="ready"){x.fillStyle="#fffd";x.font="bold 22px system-ui";x.fillText(S.go||"Tap to start",W/2,H/2+10)}
if(state==="over"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#fff";x.font="bold 34px system-ui";x.fillText(S.over||"Game Over",W/2,H/2-14);x.font="20px system-ui";x.fillText(S.again||"Tap to play again",W/2,H/2+24)}});
return function(){stop()}}})}
var CMEN=[["red","#ef4444"],["blue","#3b82f6"],["green","#22c55e"],["yellow","#eab308"],["purple","#a855f7"],["orange","#f97316"],["pink","#ec4899"],["cyan","#06b6d4"]];
var CMAR=[["أحمر","#ef4444"],["أزرق","#3b82f6"],["أخضر","#22c55e"],["أصفر","#eab308"],["بنفسجي","#a855f7"],["برتقالي","#f97316"],["وردي","#ec4899"],["سماوي","#06b6d4"]];
colormatch({id:"colormatch",title:"Color Match",colors:CMEN,t0:3,tmin:1.1,bg:["#0f172a","#312e81"],bar:"#22c55e",grad:["#3b82f6","#312e81"],desc:"Read the color word and tap the matching color tile before the bar runs out. Every hit makes the bar faster.",how:"Read the color word at the top and tap the tile with that color. Wrong tiles cost a heart, and so does letting the bar empty."});
colormatch({id:"colormatchfast",title:"Color Match Fast",colors:CMEN,t0:1.8,tmin:0.7,bg:["#0f172a","#7c2d12"],bar:"#facc15",grad:["#facc15","#7c2d12"],desc:"Color Match at double speed. Read the word, tap the color, no time to think.",how:"Read the color word and tap the matching tile fast. The bar is short and gets shorter. Three misses end the run."});
colormatch({id:"colormatchar",title:"Color Match in Arabic",colors:CMAR,t0:3,tmin:1.1,bg:["#0f172a","#065f46"],bar:"#2dd4bf",go:"اضغط للبدء",over:"انتهت اللعبة",again:"اضغط للعب تاني",grad:["#2dd4bf","#065f46"],desc:"لعبة الألوان بالعربي: اقرأ اسم اللون واضغط على المربع الصح قبل ما الشريط يخلص.",how:"اقرأ اسم اللون فوق واضغط على المربع اللي لونه زيه. الغلط أو انتهاء الشريط بيخسّرك قلب."});

/* ---------- Catch Fall engine: move the basket, catch fruit, dodge bombs ---------- */
function catchfall(S){reg({id:S.id,title:S.title,cat:"Arcade",icon:"🧺",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var BW=60,BH=16,BY=H-44;
var bx,items,score,lives,state,t,spawnT;
function spawn(){var bomb=S.bomb&&Math.random()<S.bomb;
items.push({x:14+Math.random()*(W-28),y:-14,v:(S.v0||150)+score*(S.vup||2),b:bomb?1:0})}
function reset(){bx=W/2;items=[];score=0;lives=3;state="ready";t=0;spawnT=.4;api.score(0)}
function die(){lives--;sfx("hurt");if(lives<=0){state="over";t=0;api.best(score)}}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="play";return}
if(state==="over"&&t>.5)reset()}
function move(e){var r=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r.left)*(W/r.width);
bx=Math.max(BW/2,Math.min(W-BW/2,cx))}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});
cv.addEventListener("mousemove",move);cv.addEventListener("touchmove",function(e){if(e.cancelable)e.preventDefault();move(e)},{passive:false});
reset();
var stop=loop(function(dt){t+=dt;
if(state==="play"){spawnT-=dt;
if(spawnT<=0){spawn();spawnT=Math.max(S.smin||.42,(S.s0||.85)-score*.008)}
for(var i=items.length-1;i>=0;i--){var it=items[i];it.y+=it.v*dt;
if(it.y>BY-8&&it.y<BY+BH+8&&Math.abs(it.x-bx)<BW/2+8){
if(it.b){die()}else{score++;api.score(score);sfx("coin")}
items.splice(i,1);continue}
if(it.y>H+16){if(!it.b&&S.missDie)die();items.splice(i,1)}}}
cv.dataset.state=state;cv.dataset.bx=Math.round(bx);
cv.dataset.items=items.map(function(it){return Math.round(it.x)+","+Math.round(it.y)+","+(it.b?"b":"f")}).join(";");
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
for(var i=0;i<items.length;i++){var it=items[i];
if(it.b){x.fillStyle="#1f2937";x.beginPath();x.arc(it.x,it.y,11,0,7);x.fill();x.strokeStyle="#f87171";x.lineWidth=3;x.beginPath();x.moveTo(it.x,it.y-11);x.lineTo(it.x,it.y-18);x.stroke()}
else{x.fillStyle=S.fruit||"#f59e0b";x.beginPath();x.arc(it.x,it.y,10,0,7);x.fill();x.fillStyle="#16a34a";x.fillRect(it.x-1,it.y-15,3,6)}}
x.fillStyle=S.basket||"#b45309";rr(x,bx-BW/2,BY,BW,BH,6);x.fill();
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 26px system-ui";x.textAlign="center";
x.strokeText(score,W/2,44);x.fillText(score,W/2,44);
x.font="20px system-ui";x.fillStyle="#f87171";x.fillText("♥".repeat(lives),W/2,74);
if(state==="ready"){x.fillStyle="#fffd";x.font="bold 22px system-ui";x.fillText(S.go||"Tap to start",W/2,H/2)}
if(state==="over"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#fff";x.font="bold 34px system-ui";x.fillText(S.over||"Game Over",W/2,H/2-14);x.font="20px system-ui";x.fillText(S.again||"Tap to play again",W/2,H/2+24)}});
return function(){stop()}}})}
catchfall({id:"catchfall",title:"Fruit Catcher",v0:150,vup:2,s0:.85,smin:.42,missDie:1,bg:["#0f172a","#14532d"],fruit:"#f59e0b",basket:"#b45309",grad:["#f59e0b","#14532d"],desc:"Move the basket and catch the falling fruit. Every missed fruit costs a heart. How long can you last?",how:"Move your mouse or finger to slide the basket. Catch the falling fruit. A missed fruit costs a heart, and three lost hearts end the run."});
catchfall({id:"catchfast",title:"Fruit Catcher Fast",v0:230,vup:3,s0:.6,smin:.3,missDie:1,bg:["#0f172a","#7c2d12"],fruit:"#facc15",basket:"#c2410c",grad:["#facc15","#7c2d12"],desc:"Fruit Catcher at double speed. The fruit falls fast and the basket never stops moving.",how:"Move fast and catch the falling fruit. A missed fruit costs a heart. Three lost hearts end the run."});
catchfall({id:"catchbomb",title:"Fruit Catcher: Bombs",v0:170,vup:2,s0:.8,smin:.4,bomb:.24,bg:["#0f172a","#450a0a"],fruit:"#f59e0b",basket:"#b45309",grad:["#f87171","#450a0a"],desc:"Catch the falling fruit but dodge the bombs. One bomb in the basket costs a heart.",how:"Catch the fruit and let the bombs fall past. A bomb in the basket costs a heart. Three lost hearts end the run."});

/* ---------- Path Draw engine: watch the path, then trace it from memory ---------- */
function pathdraw(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:"✏️",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var N=S.n||4,M=24,G=10,CS=Math.floor((W-2*M-(N-1)*G)/N),GY=90;
var score,lives,state,t,path,prog,showI,showT,plen;
function cell(c,r){return[M+c*(CS+G),GY+r*(CS+G)]}
function makepath(){var seen={},p=[];
var c=Math.floor(Math.random()*N),r=Math.floor(Math.random()*N);
p.push([c,r]);seen[c+","+r]=1;
while(p.length<plen){var last=p[p.length-1],opts=[];
for(var dc=-1;dc<=1;dc++)for(var dr=-1;dr<=1;dr++){if(!dc&&!dr)continue;
var nc=last[0]+dc,nr=last[1]+dr;
if(nc>=0&&nc<N&&nr>=0&&nr<N&&!seen[nc+","+nr])opts.push([nc,nr])}
if(!opts.length)break;
var nx=opts[Math.floor(Math.random()*opts.length)];
p.push(nx);seen[nx[0]+","+nx[1]]=1}
path=p;prog=0;showI=0;showT=0;
cv.dataset.path=p.map(function(q){return q[0]+","+q[1]}).join(";")}
function round(){state="show";makepath()}
function reset(){score=0;lives=3;plen=S.p0||3;t=0;prog=0;round();api.score(0)}
function wrong(){lives--;sfx("hurt");flashT=.4;
if(lives<=0){state="over";t=0;api.best(score)}else round()}
var flashT=0;
function pick(e){var r2=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r2.left)*(W/r2.width);
var cy=((e.touches?e.touches[0].clientY:e.clientY)-r2.top)*(H/r2.height);
for(var c=0;c<N;c++)for(var r=0;r<N;r++){var p2=cell(c,r);
if(cx>=p2[0]&&cx<=p2[0]+CS&&cy>=p2[1]&&cy<=p2[1]+CS)return[c,r]}
return null}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="show";showI=0;showT=0;return}
if(state==="over"){if(t>.5)reset();return}
if(state!=="input")return;
var q=pick(e);if(!q)return;
var want=path[prog];
if(q[0]===want[0]&&q[1]===want[1]){prog++;cv.dataset.progress=prog;sfx("pop");
if(prog>=path.length){score++;api.score(score);sfx("coin");
if(score%2===1&&plen<N*N-2)plen++;round()}}
else wrong()}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});
state="ready";score=0;lives=3;plen=S.p0||3;t=0;makepath();state="ready";api.score(0);
var stop=loop(function(dt){t+=dt;if(flashT>0)flashT-=dt;
if(state==="show"){showT+=dt;
if(showT>=(S.showms||450)/1000){showT=0;showI++;
if(showI>path.length){state="input";prog=0;cv.dataset.progress=0}}}
cv.dataset.state=state;
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 26px system-ui";x.textAlign="center";
x.strokeText(score,W/2,44);x.fillText(score,W/2,44);
x.font="20px system-ui";x.fillStyle="#f87171";x.fillText("♥".repeat(lives),W/2,72);
for(var c=0;c<N;c++)for(var r=0;r<N;r++){var p2=cell(c,r);
var on=-1;
for(var k=0;k<path.length;k++)if(path[k][0]===c&&path[k][1]===r){on=k;break}
var col="#1e293b";
if(state==="show"&&on>-1&&on<showI)col=S.trail||"#38bdf8";
if(state==="input"&&on>-1&&on<prog)col="#22c55e";
if(flashT>0&&on>-1&&on===prog)col="#ef4444";
x.fillStyle=col;rr(x,p2[0],p2[1],CS,CS,10);x.fill();
if(on>-1&&(state!=="input"||on<prog)){x.fillStyle="#ffffff22";rr(x,p2[0]+6,p2[1]+6,CS-12,CS-12,8);x.fill()}}
x.fillStyle="#94a3b8";x.font="16px system-ui";
x.fillText(state==="show"?(S.watch||"Watch..."):state==="input"?(S.yourturn||"Your turn"):"",W/2,GY+N*(CS+G)+24);
if(state==="ready"){x.fillStyle="#fffd";x.font="bold 22px system-ui";x.fillText(S.go||"Tap to start",W/2,H/2)}
if(state==="over"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#fff";x.font="bold 34px system-ui";x.fillText(S.over||"Game Over",W/2,H/2-14);x.font="20px system-ui";x.fillText(S.again||"Tap to play again",W/2,H/2+24)}});
return function(){stop()}}})}
pathdraw({id:"pathdraw",title:"Path Memory",n:4,p0:3,showms:450,bg:["#0f172a","#1e3a8a"],trail:"#38bdf8",grad:["#38bdf8","#1e3a8a"],desc:"Watch the path light up on the grid, then trace it from memory. Every round adds a step.",how:"Watch the squares light up in order, then tap them in the same order. A wrong square costs a heart and shows the path again. Three lost hearts end the run."});
pathdraw({id:"pathdrawfast",title:"Path Memory Fast",n:4,p0:3,showms:250,bg:["#0f172a","#7c2d12"],trail:"#facc15",grad:["#facc15","#7c2d12"],desc:"Path Memory with the lights flashing twice as fast. Blink and you miss a step.",how:"Watch the squares light up quickly, then tap them in the same order. A wrong square costs a heart. Three lost hearts end the run."});
pathdraw({id:"pathdrawlong",title:"Path Memory: Big Grid",n:5,p0:4,showms:420,bg:["#0f172a","#4c1d95"],trail:"#c084fc",grad:["#c084fc","#4c1d95"],desc:"Path Memory on a bigger 5 by 5 grid with longer paths to remember.",how:"Watch the squares light up in order, then tap them in the same order. A wrong square costs a heart. Three lost hearts end the run."});
pathdraw({id:"pathdrawar",title:"Path Memory in Arabic",n:4,p0:3,showms:450,bg:["#0f172a","#065f46"],trail:"#2dd4bf",go:"اضغط للبدء",over:"انتهت اللعبة",again:"اضغط للعب تاني",watch:"اتفرج...",yourturn:"دورك",grad:["#2dd4bf","#065f46"],desc:"لعبة ذاكرة المسار بالعربي: اتفرج على المربعات وهي بتنوّر وكرر نفس المسار.",how:"اتفرج على المربعات وهي بتنوّر بالترتيب، وبعدين اضغط عليها بنفس الترتيب. الغلط بيخسّرك قلب، وعندك 3 قلوب."});

/* ---------- Order Pop engine: tap the numbered bubbles in ascending order ---------- */
function orderpop(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"🫧",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var score,lives,state,t,bubs,next,limit,left,count;
function num(i){return S.ar?"٠١٢٣٤٥٦٧٨٩"[i]:""+(i+1)}
function round(){count=Math.min(S.max||9,(S.n0||6)+((score/4)|0));bubs=[];next=0;
limit=Math.max(S.tmin||2.2,(S.t0||5)-score*.08);left=limit;
var tries=0;
while(bubs.length<count&&tries<400){tries++;
var bx=30+Math.random()*(W-60),by=100+Math.random()*(H-160);
var ok=1;for(var i=0;i<bubs.length;i++){var d=bubs[i];
if((bx-d.x)*(bx-d.x)+(by-d.y)*(by-d.y)<64*64)ok=0}
if(ok)bubs.push({x:bx,y:by,n:bubs.length})}
cv.dataset.next=0;
cv.dataset.bubs=bubs.map(function(b){return Math.round(b.x)+","+Math.round(b.y)+","+b.n}).join(";")}
function reset(){score=0;lives=3;state="ready";t=0;round();api.score(0)}
function die(){lives--;sfx("hurt");if(lives<=0){state="over";t=0;api.best(score)}else round()}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="play";return}
if(state==="over"){if(t>.5)reset();return}
var r=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r.left)*(W/r.width);
var cy=((e.touches?e.touches[0].clientY:e.clientY)-r.top)*(H/r.height);
for(var i=0;i<bubs.length;i++){var b=bubs[i];
if((cx-b.x)*(cx-b.x)+(cy-b.y)*(cy-b.y)<32*32){
if(b.n===next){bubs.splice(i,1);next++;score++;api.score(score);sfx("pop");
cv.dataset.next=next;
cv.dataset.bubs=bubs.map(function(b2){return Math.round(b2.x)+","+Math.round(b2.y)+","+b2.n}).join(";");
if(!bubs.length){sfx("coin");round()}}
else die();
return}}}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});reset();
var stop=loop(function(dt){t+=dt;if(state==="play"){left-=dt;if(left<=0)die()}
cv.dataset.state=state;
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#1e293b";rr(x,20,20,W-40,12,6);x.fill();
x.fillStyle=S.bar||"#38bdf8";var bw=(W-40)*Math.max(0,left/limit);if(bw>0){rr(x,20,20,bw,12,6);x.fill()}
for(var i=0;i<bubs.length;i++){var b=bubs[i];
var cur=b.n===next;
x.fillStyle=cur?(S.hi||"#38bdf8"):"#475569";
x.beginPath();x.arc(b.x,b.y,26,0,7);x.fill();
x.strokeStyle="#ffffff55";x.lineWidth=3;x.beginPath();x.arc(b.x,b.y,26,0,7);x.stroke();
x.fillStyle="#fff";x.font="bold 22px system-ui";x.textAlign="center";x.textBaseline="middle";
x.fillText(num(b.n),b.x,b.y+1)}
x.textBaseline="alphabetic";
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 26px system-ui";x.textAlign="center";
x.strokeText(score,W/2,60);x.fillText(score,W/2,60);
x.font="20px system-ui";x.fillStyle="#f87171";x.fillText("♥".repeat(lives),W/2,86);
if(state==="ready"){x.fillStyle="#fffd";x.font="bold 22px system-ui";x.fillText(S.go||"Tap to start",W/2,H/2)}
if(state==="over"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#fff";x.font="bold 34px system-ui";x.fillText(S.over||"Game Over",W/2,H/2-14);x.font="20px system-ui";x.fillText(S.again||"Tap to play again",W/2,H/2+24)}});
return function(){stop()}}})}
orderpop({id:"orderpop",title:"Order Pop",n0:6,max:9,t0:5,tmin:2.4,bg:["#0f172a","#1e3a8a"],hi:"#38bdf8",bar:"#38bdf8",grad:["#38bdf8","#1e3a8a"],desc:"Tap the numbered bubbles in order from 1 up before the bar runs out. Every round adds pressure.",how:"Tap the bubbles in ascending order: 1, 2, 3 and so on. A wrong bubble or an empty bar costs a heart. Three lost hearts end the run."});
orderpop({id:"orderpopfast",title:"Order Pop Fast",n0:6,max:9,t0:3,tmin:1.4,bg:["#0f172a","#7c2d12"],hi:"#facc15",bar:"#facc15",grad:["#facc15","#7c2d12"],desc:"Order Pop with a much shorter timer. Find 1 fast, then trust your eyes.",how:"Tap the bubbles in ascending order before the short bar empties. A wrong bubble costs a heart. Three lost hearts end the run."});
orderpop({id:"orderpopbig",title:"Order Pop: More Bubbles",n0:9,max:14,t0:6,tmin:2.8,bg:["#0f172a","#4c1d95"],hi:"#c084fc",bar:"#c084fc",grad:["#c084fc","#4c1d95"],desc:"Order Pop with more bubbles on screen at once. Scanning is the skill.",how:"Tap the bubbles in ascending order. There are more of them, so scan in sweeps. A wrong bubble or an empty bar costs a heart."});
orderpop({id:"orderpopar",title:"Order Pop in Arabic",n0:6,max:9,t0:5,tmin:2.4,ar:1,bg:["#0f172a","#065f46"],hi:"#2dd4bf",bar:"#2dd4bf",go:"اضغط للبدء",over:"انتهت اللعبة",again:"اضغط للعب تاني",grad:["#2dd4bf","#065f46"],desc:"لعبة الفقاعات بالعربي: اضغط على الفقاعات المرقمة بالترتيب من ١ قبل ما الشريط يخلص.",how:"اضغط على الفقاعات بالترتيب التصاعدي: ١، ٢، ٣ وهكذا. الفقاعة الغلط أو الشريط الفاضي بيخسّروك قلب. عندك 3 قلوب."});

/* ---------- Dual Tap engine: tap the side with more dots ---------- */
function dualtap(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"⚖️",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var score,lives,state,t,lc,rc2,limit,left;
function dots(n,cx0,cx1,cy0,cy1){var pts=[];
for(var i=0;i<n;i++){pts.push([cx0+18+Math.random()*(cx1-cx0-36),cy0+18+Math.random()*(cy1-cy0-36)])}
return pts}
var Lp=[],Rp=[];
function round(){var mx=S.maxd||12;
lc=1+Math.floor(Math.random()*mx);rc2=1+Math.floor(Math.random()*mx);
if(rc2===lc)rc2=rc2===mx?rc2-1:rc2+1;
Lp=dots(lc,10,W/2-10,110,H-70);Rp=dots(rc2,W/2+10,W-10,110,H-70);
limit=Math.max(S.tmin||1.2,(S.t0||3.5)-score*.06);left=limit;
cv.dataset.left=lc;cv.dataset.right=rc2}
function reset(){score=0;lives=3;state="ready";t=0;round();api.score(0)}
function die(){lives--;sfx("hurt");if(lives<=0){state="over";t=0;api.best(score)}else round()}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="play";return}
if(state==="over"){if(t>.5)reset();return}
var r=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r.left)*(W/r.width);
var pickL=cx<W/2;
if((pickL&&lc>rc2)||(!pickL&&rc2>lc)){score++;api.score(score);sfx("coin");round()}
else die()}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});reset();
var stop=loop(function(dt){t+=dt;if(state==="play"){left-=dt;if(left<=0)die()}
cv.dataset.state=state;
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#1e293b";rr(x,20,20,W-40,12,6);x.fill();
x.fillStyle=S.bar||"#38bdf8";var bw=(W-40)*Math.max(0,left/limit);if(bw>0){rr(x,20,20,bw,12,6);x.fill()}
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 26px system-ui";x.textAlign="center";
x.strokeText(score,W/2,60);x.fillText(score,W/2,60);
x.font="20px system-ui";x.fillStyle="#f87171";x.fillText("♥".repeat(lives),W/2,86);
x.fillStyle="#ffffff10";rr(x,10,110,W/2-20,H-190,12);x.fill();rr(x,W/2+10,110,W/2-20,H-190,12);x.fill();
x.strokeStyle="#ffffff22";x.lineWidth=2;x.beginPath();x.moveTo(W/2,110);x.lineTo(W/2,H-80);x.stroke();
x.fillStyle=S.dc1||"#38bdf8";
for(var i=0;i<Lp.length;i++){x.beginPath();x.arc(Lp[i][0],Lp[i][1],9,0,7);x.fill()}
x.fillStyle=S.dc2||"#f472b6";
for(var i=0;i<Rp.length;i++){x.beginPath();x.arc(Rp[i][0],Rp[i][1],9,0,7);x.fill()}
x.fillStyle="#94a3b8";x.font="15px system-ui";x.fillText(S.hint||"Tap the side with MORE dots",W/2,H-46);
if(state==="ready"){x.fillStyle="#fffd";x.font="bold 22px system-ui";x.fillText(S.go||"Tap to start",W/2,H/2)}
if(state==="over"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#fff";x.font="bold 34px system-ui";x.fillText(S.over||"Game Over",W/2,H/2-14);x.font="20px system-ui";x.fillText(S.again||"Tap to play again",W/2,H/2+24)}});
return function(){stop()}}})}
dualtap({id:"dualtap",title:"More Dots",maxd:9,t0:3.5,tmin:1.4,bg:["#0f172a","#1e3a8a"],bar:"#38bdf8",dc1:"#38bdf8",dc2:"#f472b6",grad:["#38bdf8","#1e3a8a"],desc:"Two sides, two piles of dots. Tap the side with more dots before the bar runs out.",how:"Look at both sides and tap the one with more dots. A wrong side or an empty bar costs a heart. Three lost hearts end the run."});
dualtap({id:"dualtapfast",title:"More Dots Fast",maxd:9,t0:2,tmin:0.9,bg:["#0f172a","#7c2d12"],bar:"#facc15",dc1:"#facc15",dc2:"#2dd4bf",grad:["#facc15","#7c2d12"],desc:"More Dots with a very short bar. Count fast, tap faster.",how:"Tap the side with more dots before the short bar empties. A wrong side costs a heart. Three lost hearts end the run."});
dualtap({id:"dualtapbig",title:"More Dots: Crowded",maxd:16,t0:4,tmin:1.6,bg:["#0f172a","#4c1d95"],bar:"#c084fc",dc1:"#c084fc",dc2:"#4ade80",grad:["#c084fc","#4c1d95"],desc:"More Dots with crowded sides. Close counts make you look twice.",how:"Tap the side with more dots. The piles are bigger and closer, so count carefully. A wrong side or an empty bar costs a heart."});
dualtap({id:"dualtapar",title:"More Dots in Arabic",maxd:9,t0:3.5,tmin:1.4,bg:["#0f172a","#065f46"],bar:"#2dd4bf",dc1:"#2dd4bf",dc2:"#fb923c",go:"اضغط للبدء",over:"انتهت اللعبة",again:"اضغط للعب تاني",hint:"اضغط على الناحية اللي فيها نقاط أكتر",grad:["#2dd4bf","#065f46"],desc:"لعبة النقاط بالعربي: اضغط على الناحية اللي فيها نقاط أكتر قبل ما الشريط يخلص.",how:"بص على الناحيتين واضغط على اللي فيها نقاط أكتر. الغلط أو الشريط الفاضي بيخسّروك قلب. عندك 3 قلوب."});

/* ---------- Tile Steps engine: stones flash, then tap where they were ---------- */
function tilesteps(S){reg({id:S.id,title:S.title,cat:"Puzzle",icon:"🪨",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var C=S.c||5,R=S.r||3,M=20,G=8;
var CW=Math.floor((W-2*M-(C-1)*G)/C),CH=54,GY=150;
var score,lives,state,t,stones,found,showT;
function cell(c,r){return[M+c*(CW+G),GY+r*(CH+G)]}
function round(){stones=[];var n=Math.min(S.maxs||8,(S.s0||3)+((score/2)|0));
while(stones.length<n){var c=Math.floor(Math.random()*C),r=Math.floor(Math.random()*R);
var dup=0;for(var i=0;i<stones.length;i++)if(stones[i][0]===c&&stones[i][1]===r)dup=1;
if(!dup)stones.push([c,r])}
found=[];showT=(S.show0||1.4)+stones.length*(S.showper||.3);state="show";
cv.dataset.stones=stones.map(function(q){return q[0]+","+q[1]}).join(";");cv.dataset.found=0}
function reset(){score=0;lives=3;t=0;round();api.score(0);state="ready"}
function wrong(){lives--;sfx("hurt");
if(lives<=0){state="over";t=0;api.best(score)}else round()}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="show";showT=(S.show0||1.4)+stones.length*(S.showper||.3);return}
if(state==="over"){if(t>.5)reset();return}
if(state!=="input")return;
var r2=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r2.left)*(W/r2.width);
var cy=((e.touches?e.touches[0].clientY:e.clientY)-r2.top)*(H/r2.height);
for(var c=0;c<C;c++)for(var r=0;r<R;r++){var p2=cell(c,r);
if(cx>=p2[0]&&cx<=p2[0]+CW&&cy>=p2[1]&&cy<=p2[1]+CH){
var isS=-1;for(var i=0;i<stones.length;i++)if(stones[i][0]===c&&stones[i][1]===r)isS=i;
var done=0;for(var i=0;i<found.length;i++)if(found[i][0]===c&&found[i][1]===r)done=1;
if(done)return;
if(isS>-1){found.push([c,r]);sfx("pop");cv.dataset.found=found.length;
if(found.length>=stones.length){score++;api.score(score);sfx("coin");round()}}
else wrong();
return}}}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});
stones=[];found=[];score=0;lives=3;t=0;round();state="ready";api.score(0);
var stop=loop(function(dt){t+=dt;
if(state==="show"){showT-=dt;if(showT<=0)state="input"}
cv.dataset.state=state;
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 26px system-ui";x.textAlign="center";
x.strokeText(score,W/2,44);x.fillText(score,W/2,44);
x.font="20px system-ui";x.fillStyle="#f87171";x.fillText("♥".repeat(lives),W/2,72);
for(var c=0;c<C;c++)for(var r=0;r<R;r++){var p2=cell(c,r);
var col="#1e293b";
if(state==="show"){for(var i=0;i<stones.length;i++)if(stones[i][0]===c&&stones[i][1]===r)col=S.stone||"#38bdf8"}
if(state==="input"){for(var i=0;i<found.length;i++)if(found[i][0]===c&&found[i][1]===r)col="#22c55e"}
x.fillStyle=col;rr(x,p2[0],p2[1],CW,CH,10);x.fill()}
x.fillStyle="#94a3b8";x.font="16px system-ui";
x.fillText(state==="show"?(S.watch||"Remember the stones..."):state==="input"?(S.yourturn||"Tap where they were"):"",W/2,GY+R*(CH+G)+26);
if(state==="ready"){x.fillStyle="#fffd";x.font="bold 22px system-ui";x.fillText(S.go||"Tap to start",W/2,H/2)}
if(state==="over"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#fff";x.font="bold 34px system-ui";x.fillText(S.over||"Game Over",W/2,H/2-14);x.font="20px system-ui";x.fillText(S.again||"Tap to play again",W/2,H/2+24)}});
return function(){stop()}}})}
tilesteps({id:"tilesteps",title:"Stone Steps",c:5,r:3,s0:3,maxs:8,show0:1.4,showper:.3,bg:["#0f172a","#1e3a8a"],stone:"#38bdf8",grad:["#38bdf8","#1e3a8a"],desc:"Stones flash on the river, then vanish. Tap where they were to cross. Every round adds a stone.",how:"Watch the stones light up, then tap the same squares from memory. A wrong square costs a heart and shows the stones again. Three lost hearts end the run."});
tilesteps({id:"tilestepsfast",title:"Stone Steps Fast",c:5,r:3,s0:3,maxs:8,show0:.7,showper:.15,bg:["#0f172a","#7c2d12"],stone:"#facc15",grad:["#facc15","#7c2d12"],desc:"Stone Steps with half the viewing time. Blink and the stones are gone.",how:"Watch the stones flash quickly, then tap the same squares from memory. A wrong square costs a heart. Three lost hearts end the run."});
tilesteps({id:"tilestepslong",title:"Stone Steps: Wide River",c:6,r:4,s0:4,maxs:12,show0:1.6,showper:.3,bg:["#0f172a","#4c1d95"],stone:"#c084fc",grad:["#c084fc","#4c1d95"],desc:"Stone Steps on a wider river with more stones to remember.",how:"Watch the stones light up on the wide grid, then tap the same squares from memory. A wrong square costs a heart. Three lost hearts end the run."});
tilesteps({id:"tilestepsar",title:"Stone Steps in Arabic",c:5,r:3,s0:3,maxs:8,show0:1.4,showper:.3,bg:["#0f172a","#065f46"],stone:"#2dd4bf",go:"اضغط للبدء",over:"انتهت اللعبة",again:"اضغط للعب تاني",watch:"افتكر مكان الحجارة...",yourturn:"اضغط على أماكنها",grad:["#2dd4bf","#065f46"],desc:"لعبة الحجارة بالعربي: الحجارة بتنوّر وتختفي. اضغط على أماكنها من ذاكرتك.",how:"اتفرج على الحجارة وهي بتنوّر، وبعدين اضغط على نفس المربعات من ذاكرتك. الغلط بيخسّرك قلب وبيرجّع الحجارة تتعرض تاني. عندك 3 قلوب."});

/* ---------- Rhythm Tap engine: tap the lane when the marker crosses the line ---------- */
function rhythmtap(S){reg({id:S.id,title:S.title,cat:"Skill",icon:"🎵",grad:S.grad,desc:S.desc,how:S.how,
init:function(st,api){var W=320,H=480,cv=canvas(st,W,H),x=cv.getContext("2d");
var LY=H-90,Z=S.zone||22;
var lanes=[W/4,3*W/4];
var marks,score,lives,state,t,spawnT,sp;
function reset(){marks=[];score=0;lives=3;state="ready";t=0;spawnT=.6;sp=S.v0||180;api.score(0)}
function die(){lives--;sfx("hurt");if(lives<=0){state="over";t=0;api.best(score)}}
function tap(e){if(e.cancelable)e.preventDefault();
if(state==="ready"){state="play";return}
if(state==="over"){if(t>.5)reset();return}
var r=cv.getBoundingClientRect();
var cx=((e.touches?e.touches[0].clientX:e.clientX)-r.left)*(W/r.width);
var lane=cx<W/2?0:1;
var best=-1,bd=1e9;
for(var i=0;i<marks.length;i++){var m=marks[i];
if(m.lane!==lane)continue;
var d=Math.abs(m.y-LY);if(d<bd){bd=d;best=i}}
if(best>-1&&bd<=Z){marks.splice(best,1);score++;api.score(score);sfx("coin")}
else die()}
cv.addEventListener("mousedown",tap);cv.addEventListener("touchstart",tap,{passive:false});reset();
var stop=loop(function(dt){t+=dt;
if(state==="play"){spawnT-=dt;
if(spawnT<=0){var lane=Math.random()<.5?0:1;
if(S.dbl&&Math.random()<.3)marks.push({lane:1-lane,y:-60});
marks.push({lane:lane,y:-20});
spawnT=Math.max(S.smin||.55,(S.s0||1.05)-score*.01)}
sp=Math.min(S.vmax||320,sp+dt*2);
for(var i=marks.length-1;i>=0;i--){marks[i].y+=sp*dt;
if(marks[i].y>H-10){marks.splice(i,1);die()}}}
cv.dataset.state=state;
for(var ln=0;ln<2;ln++){var ny=-1,bd=1e9;
for(var i=0;i<marks.length;i++)if(marks[i].lane===ln&&marks[i].y<LY+Z){var d=LY-marks[i].y;if(d<bd){bd=d;ny=marks[i].y}}
cv.dataset["l"+ln]=Math.round(ny)}
cv.dataset.line=(LY-Z)+","+(LY+Z);
var g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,S.bg[0]);g.addColorStop(1,S.bg[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
x.fillStyle="#ffffff10";rr(x,20,20,W/2-30,H-40,12);x.fill();rr(x,W/2+10,20,W/2-30,H-40,12);x.fill();
x.fillStyle=(S.zone_c||"#22c55e")+"44";rr(x,20,LY-Z,W-40,Z*2,8);x.fill();
x.strokeStyle=S.zone_c||"#22c55e";x.lineWidth=3;x.beginPath();x.moveTo(20,LY);x.lineTo(W-20,LY);x.stroke();
for(var i=0;i<marks.length;i++){var m=marks[i];
x.fillStyle=m.lane?(S.c2||"#f472b6"):(S.c1||"#38bdf8");
x.beginPath();x.arc(lanes[m.lane],m.y,20,0,7);x.fill();
x.fillStyle="#ffffff55";x.beginPath();x.arc(lanes[m.lane]-6,m.y-6,6,0,7);x.fill()}
x.fillStyle="#fff";x.strokeStyle="#0006";x.lineWidth=4;x.font="bold 26px system-ui";x.textAlign="center";
x.strokeText(score,W/2,44);x.fillText(score,W/2,44);
x.font="20px system-ui";x.fillStyle="#f87171";x.fillText("♥".repeat(lives),W/2,72);
if(state==="ready"){x.fillStyle="#fffd";x.font="bold 22px system-ui";x.fillText(S.go||"Tap to start",W/2,H/2)}
if(state==="over"){x.fillStyle="#000a";x.fillRect(0,0,W,H);x.fillStyle="#fff";x.font="bold 34px system-ui";x.fillText(S.over||"Game Over",W/2,H/2-14);x.font="20px system-ui";x.fillText(S.again||"Tap to play again",W/2,H/2+24)}});
return function(){stop()}}})}
rhythmtap({id:"rhythmtap",title:"Rhythm Tap",v0:180,vmax:300,s0:1.05,smin:.55,zone:22,bg:["#0f172a","#1e3a8a"],c1:"#38bdf8",c2:"#f472b6",zone_c:"#22c55e",grad:["#38bdf8","#1e3a8a"],desc:"Markers slide down two lanes. Tap the lane the moment a marker crosses the green line.",how:"Tap the left or right half of the screen when a marker in that lane touches the green line. A mistimed tap or a missed marker costs a heart. Three lost hearts end the run."});
rhythmtap({id:"rhythmfast",title:"Rhythm Tap Fast",v0:250,vmax:400,s0:.8,smin:.42,zone:18,bg:["#0f172a","#7c2d12"],c1:"#facc15",c2:"#2dd4bf",zone_c:"#f472b6",grad:["#facc15","#7c2d12"],desc:"Rhythm Tap at high speed with a tighter hit line. Feel the beat, do not chase it.",how:"Tap the lane when the marker touches the line. Markers are fast and the zone is tight. Three misses end the run."});
rhythmtap({id:"rhythmbig",title:"Rhythm Tap: Double Time",v0:200,vmax:330,s0:.9,smin:.45,zone:20,dbl:1,bg:["#0f172a","#4c1d95"],c1:"#c084fc",c2:"#4ade80",zone_c:"#facc15",grad:["#c084fc","#4c1d95"],desc:"Rhythm Tap with double markers. Sometimes both lanes need you at once.",how:"Tap each lane when its marker touches the line. Watch both lanes: markers can come in pairs. Three misses end the run."});
rhythmtap({id:"rhythmar",title:"Rhythm Tap in Arabic",v0:180,vmax:300,s0:1.05,smin:.55,zone:22,bg:["#0f172a","#065f46"],c1:"#2dd4bf",c2:"#fb923c",zone_c:"#22c55e",go:"اضغط للبدء",over:"انتهت اللعبة",again:"اضغط للعب تاني",grad:["#2dd4bf","#065f46"],desc:"لعبة الإيقاع بالعربي: اضغط على المسار لما العلامة تعدّي على الخط الأخضر.",how:"اضغط على النص الشمال أو اليمين لما العلامة تلمس الخط الأخضر في المسار ده. الضغطة الغلط أو العلامة الفائتة بتخسّرك قلب. عندك 3 قلوب."});

window.ARCADIA={byId:byId,GAMES:GAMES};
})();
