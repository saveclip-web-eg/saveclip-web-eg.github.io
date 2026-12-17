(function(){
"use strict";
function $(s,r){return (r||document).querySelector(s)}
var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
var q=$("#q");
function filter(){var t=q.value.trim().toLowerCase(),n=0,tiles=document.querySelectorAll(".grid:not(.mosaic) [data-text],.grid:not(.mosaic)>[data-text]");tiles.forEach(function(a){var ok=!t||a.getAttribute("data-text").indexOf(t)>-1;a.classList.toggle("hide",!ok);if(ok)n++});var e=$("#empty");if(e)e.hidden=n>0;var app=document.getElementById("app"),res=$("#sresults");if(!app){document.querySelectorAll(".extra,.hero").forEach(function(el){el.style.display=t?"none":""});return}if(!res){res=document.createElement("div");res.id="sresults";res.className="grid";res.hidden=true;app.insertBefore(res,app.firstChild)}if(t){res.innerHTML="";var c=0;tiles.forEach(function(a){if(!a.classList.contains("hide")&&c<60){res.appendChild(a.cloneNode(true));c++}});res.hidden=false;[].forEach.call(app.children,function(el){if(el!==res)el.style.display="none"})}else{res.hidden=true;res.innerHTML="";[].forEach.call(app.children,function(el){el.style.display=""})}}
if(q){var p=new URLSearchParams(location.search).get("q");
 if(document.querySelector("[data-text]")){if(p){q.value=p;filter()}q.addEventListener("input",filter);q.form.addEventListener("submit",function(e){e.preventDefault();filter()})}
 else{q.form.addEventListener("submit",function(e){e.preventDefault();location.href="/?q="+encodeURIComponent(q.value)})}}
var id=document.body.getAttribute("data-game");
function lget(k){try{return JSON.parse(store.get(k)||"[]")}catch(e){return[]}}
if(!id){var all=document.querySelectorAll(".grid:not(.mosaic)>a.tile[href^='/games/']");function row(box,list){var b=$(box);if(!b||!list.length)return;var g=$(".grid",b),n=0;list.forEach(function(h){for(var i=0;i<all.length;i++){if(all[i].getAttribute("href")===h&&n<8){g.appendChild(all[i].cloneNode(true));n++;break}}});if(n)b.hidden=false}
row("#recent",lget("recent"));row("#favs",lget("favs"))}
if(id){var h="/games/"+id+"/",r=lget("recent").filter(function(x){return x!==h});r.unshift(h);store.set("recent",JSON.stringify(r.slice(0,8)))}
if(id){var s=document.createElement("script");s.src="/assets/games.js?v=93e6832dff";s.onload=function(){mount(id)};s.onerror=function(){var m=$('#msg');if(m)m.innerHTML=(__ar?'تعذّر تحميل اللعبة. راجع اتصالك و<a href="">أعد تحميل الصفحة</a>.':'The game could not load. Check your connection and <a href="">reload the page</a>.')};document.body.appendChild(s)}
function mount(id){var g=window.ARCADIA.byId[id];
 if(!g&&!window.__retried){window.__retried=1;var r=document.createElement("script");r.src="/assets/games.js?v=93e6832dff?retry="+Date.now();r.onload=function(){mount(id)};r.onerror=function(){var m1=$('#msg');if(m1)m1.textContent=__ar?'تعذّر تحميل اللعبة. أعد تحميل الصفحة.':'This game could not load. Please reload the page.'};document.body.appendChild(r);return}
 if(!g){var m0=$('#msg');if(m0)m0.textContent=__ar?'تعذّر تحميل اللعبة. أعد تحميل الصفحة.':'This game could not load. Please reload the page.';return}var stage=$("#stage"),sc=$("#sc"),bs=$("#bs"),msg=$("#msg"),rs=$("#rs"),cleanFn=null,__ar=location.pathname.indexOf("/ar/")===0,__S=__ar?"النقاط: ":"Score: ",__B=__ar?"أفضل نتيجة: ":"Best: ";if(__ar){if(sc)sc.textContent=__S+"0";if(bs)bs.textContent=__B+"0";}
 bs.textContent="Best: "+(store.get("best-"+id)||0);
 var api={score:function(n){sc.textContent=__S+n},best:function(n){var k="best-"+id,o=+store.get(k)||0;if(n>o){store.set(k,String(n));bs.textContent=__B+n}},msg:function(t){msg.textContent=t},onRestart:function(){}};
 function start(){if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();if(cleanFn){cleanFn();cleanFn=null}stage.innerHTML="";document.querySelectorAll(".stagebox .pad").forEach(function(e){e.remove()});msg.textContent="";sc.textContent=__S+"0";bs.textContent=__B+"0";cleanFn=g.init(stage,api)}
 rs.addEventListener("click",start);start();
 var fav=$("#fav"),fs=$("#fs"),hh="/games/"+id+"/";function fset(){var on=lget("favs").indexOf(hh)>-1,ar=location.pathname.indexOf("/ar/")===0,lb=fav.querySelector(".lb");if(lb)lb.textContent=on?(ar?"محفوظة":"Saved"):(ar?"حفظ":"Save");else fav.textContent=on?(ar?"محفوظة":"Saved"):(ar?"حفظ":"Save");fav.setAttribute("aria-pressed",on)}
 if(fav){fset();fav.addEventListener("click",function(){var l=lget("favs"),i=l.indexOf(hh);if(i>-1)l.splice(i,1);else l.unshift(hh);store.set("favs",JSON.stringify(l));fset();fav.blur()})}
 var box=$(".stagebox");if(fs&&box&&(box.requestFullscreen||box.webkitRequestFullscreen)){fs.hidden=false;fs.addEventListener("click",function(){if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{(box.requestFullscreen||box.webkitRequestFullscreen).call(box)}fs.blur()})}}

(function(){var h=document.querySelector(".allh");if(!h)return;var grid=h.nextElementSibling;if(!grid||!grid.classList.contains("grid"))return;var tiles=[].slice.call(grid.children).filter(function(a){return a.classList.contains("tile")});var orig=tiles.slice();var bar=document.createElement("div");bar.className="chips";bar.setAttribute("role","group");bar.setAttribute("aria-label","Filter games");var cur="all";
function bd(a){var b=a.querySelector(".bd");return b?b.textContent.trim().toLowerCase():""}
var defs=[["all","All"],["3d","3D"],["new","New"],["top","Top"],["hot","Hot"]];
function apply(){tiles.forEach(function(a){var ok=cur==="all"||bd(a)===cur;a.classList.toggle("chiphide",!ok)})}
defs.forEach(function(d){var b=document.createElement("button");b.type="button";b.className="chip"+(d[0]==="all"?" on":"");b.textContent=d[1];b.onclick=function(){cur=d[0];[].forEach.call(bar.children,function(x){x.classList.toggle("on",x===b)});apply()};bar.appendChild(b)});
var so=document.createElement("select");so.className="chipsort";so.setAttribute("aria-label","Sort games");[["pop","Popular"],["az","A to Z"]].forEach(function(o){var op=document.createElement("option");op.value=o[0];op.textContent=o[1];so.appendChild(op)});
so.onchange=function(){var l=orig.slice();if(so.value==="az")l.sort(function(a,b){return a.querySelector("b").textContent.localeCompare(b.querySelector("b").textContent)});l.forEach(function(a){grid.appendChild(a)})};bar.appendChild(so);h.parentNode.insertBefore(bar,grid)})();
if("serviceWorker"in navigator){window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})})}
})();
