var TABS=[["att","Attendance"],["wrk","Workers"],["pay","Payroll"],["set","Settings"]];
var DAYS=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
function pad(n){return n<10?"0"+n:""+n}
function monday(){var d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
var S=null;try{S=JSON.parse(localStorage.getItem("crewpay"))}catch(e){S=null}
if(!S||!S.roles)S={week:monday(),hpd:8,mult:1.25,nid:5,roles:[{id:1,n:"Laborer",r:600},{id:2,n:"Mason",r:750},{id:3,n:"Carpenter",r:750},{id:4,n:"Foreman",r:900}],workers:[]};
S.theme=S.theme||"auto";
function save(){try{localStorage.setItem("crewpay",JSON.stringify(S))}catch(e){}}
function $(i){return document.getElementById(i)}
function money(x){return x.toLocaleString("en-PH",{style:"currency",currency:"PHP"})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function num(v){var x=parseFloat(v);return isNaN(x)||x<0?0:x}
function role(id){for(var i=0;i<S.roles.length;i++)if(S.roles[i].id==id)return S.roles[i];return S.roles[0]}
function wk(id){return S.workers.filter(function(w){return w.id==id})[0]}
function pay(w){var r=role(w.role).r,d=0;w.att.forEach(function(a){d+=a});var h=r/(S.hpd||8),base=d*r,ot=w.ot*h*S.mult,g=base+ot;return{days:d,rate:r,base:base,ot:ot,gross:g,net:g-w.ded}}
function dateOf(i){var d=new Date(S.week+"T00:00:00");d.setDate(d.getDate()+i);return d}
var tab="att",day=0,confirmReset=false;
(function(){var t=Math.round((new Date(new Date().toDateString())-dateOf(0))/864e5);day=t>=0&&t<7?t:0})();
function theme(){document.documentElement.setAttribute("data-theme",S.theme=="auto"?"":S.theme)}

function render(){
$("nav").innerHTML=TABS.map(function(t){return'<button type="button" class="'+(t[0]==tab?"on":"")+'" data-tab="'+t[0]+'">'+t[1]+"</button>"}).join("");
var h="";
if(tab=="att"){
h+='<div class="pills">'+DAYS.map(function(n,i){return'<button type="button" class="pill'+(i==day?" on":"")+'" data-day="'+i+'">'+n+"<small>"+dateOf(i).getDate()+"</small></button>"}).join("")+"</div>";
var here=S.workers.filter(function(w){return w.att[day]>0}).length;
h+='<p class="mute">'+here+" of "+S.workers.length+" workers present on "+DAYS[day]+". Swipe left or right to change the day.</p>";
if(!S.workers.length)h+='<div class="empty">No workers yet. Open the Workers tab to add your crew.</div>';
S.workers.forEach(function(w){var a=w.att[day];
h+='<div class="card" data-w="'+w.id+'"><div class="wk"><b>'+esc(w.name||"Unnamed")+'</b><span class="mute">'+esc(role(w.role).n)+'</span></div><div class="three">'+
[[0,"Absent"],[.5,"Half day"],[1,"Present"]].map(function(o){return'<button type="button" class="'+(a===o[0]?"on":"")+'" data-set="'+o[0]+'">'+o[1]+"</button>"}).join("")+"</div></div>"});
}
if(tab=="wrk"){
h+='<p class="mute">Swipe a worker to the left to delete.</p>';
if(!S.workers.length)h+='<div class="empty">No workers yet.</div>';
S.workers.forEach(function(w){
h+='<div class="swipe" data-w="'+w.id+'"><button type="button" class="del" data-act="del">Delete</button><div class="front"><div class="grid"><div><label>Name</label><input data-f="name" value="'+esc(w.name)+'" placeholder="Worker name"></div><div><label>Role</label><select data-f="role">'+S.roles.map(function(r){return'<option value="'+r.id+'"'+(r.id==w.role?" selected":"")+">"+esc(r.n)+"</option>"}).join("")+'</select></div><div><label>Overtime hours (week)</label><input type="number" min="0" step="0.5" data-f="ot" value="'+(w.ot||"")+'" placeholder="0"></div><div><label>Deductions (₱)</label><input type="number" min="0" step="1" data-f="ded" value="'+(w.ded||"")+'" placeholder="0"></div></div></div></div>'});
h+='<button type="button" class="btn main" data-act="addw">Add worker</button>';
}
if(tab=="pay"){
var tot=0;S.workers.forEach(function(w){tot+=pay(w).net});
h+='<div class="total">Total take-home pay<b>'+money(tot)+'</b><span>Week of '+dateOf(0).toLocaleDateString("en-PH",{month:"short",day:"numeric"})+"</span></div>";
if(!S.workers.length)h+='<div class="empty">Add workers and attendance to see their pay.</div>';
S.workers.forEach(function(w){var p=pay(w);
h+='<button type="button" class="card" style="width:100%;text-align:left" data-slip="'+w.id+'"><div class="wk"><b>'+esc(w.name||"Unnamed")+"</b><b>"+money(p.net)+'</b></div><div class="mute">'+esc(role(w.role).n)+" · "+p.days+" days · tap for payslip</div></button>"});
}
if(tab=="set"){
h+='<h2>Pay week</h2><div class="grid"><div><label>Week starts on</label><input type="date" data-s="week" value="'+S.week+'"></div><div><label>Hours in a work day</label><input type="number" min="1" step="0.5" data-s="hpd" value="'+S.hpd+'"></div><div><label>Overtime multiplier</label><input type="number" min="1" step="0.05" data-s="mult" value="'+S.mult+'"></div><div><label>Appearance</label><select data-s="theme">'+[["auto","Match my phone"],["light","Light"],["dark","Dark"]].map(function(o){return'<option value="'+o[0]+'"'+(S.theme==o[0]?" selected":"")+">"+o[1]+"</option>"}).join("")+"</select></div></div>";
h+="<h2>Roles and daily rates (₱)</h2>";
S.roles.forEach(function(r){h+='<div class="swipe" data-r="'+r.id+'"><div class="front"><div class="grid" style="grid-template-columns:1fr 110px auto"><input aria-label="Role" data-f="rn" value="'+esc(r.n)+'"><input aria-label="Daily rate" type="number" min="0" data-f="rr" value="'+r.r+'"><button type="button" class="btn bad" data-act="delrole">Remove</button></div></div></div>'});
h+='<button type="button" class="btn" data-act="addrole">Add role</button><h2>Data</h2><button type="button" class="btn bad" data-act="reset">'+(confirmReset?"Tap again to erase everything":"Erase all data")+"</button>";
}
$("screen").innerHTML=h;
}

function slip(id){var w=wk(id),p=pay(w);
var lines=[["Days worked ("+p.days+" × "+money(p.rate)+")",money(p.base)],["Overtime ("+(w.ot||0)+" hrs)",money(p.ot)],["Gross pay",money(p.gross)],["Deductions","−"+money(w.ded)],["Take-home pay",money(p.net)]];
var txt="Payslip: "+(w.name||"Unnamed")+" ("+role(w.role).n+")\nWeek of "+S.week+"\n"+lines.map(function(l){return l[0]+": "+l[1]}).join("\n");
$("sin").innerHTML="<h2 style='margin-top:0'>"+esc(w.name||"Unnamed")+'</h2><div class="mute">'+esc(role(w.role).n)+" · week of "+S.week+"</div>"+lines.map(function(l){return'<div class="ln"><span>'+l[0]+"</span><b>"+l[1]+"</b></div>"}).join("")+'<div class="grid" style="margin-top:14px"><button type="button" class="btn main" data-act="copy" id="cp">Copy payslip</button><button type="button" class="btn" data-act="close">Close</button></div>';
$("sheet").className="show";$("sheet").dataset.txt=txt}

function go(dir){
if(tab=="att"){var n=day+dir;if(n>=0&&n<7){day=n;render()}return}
var i=TABS.map(function(t){return t[0]}).indexOf(tab)+dir;if(i>=0&&i<4){tab=TABS[i][0];render()}}

var sx=0,sy=0,scr=$("screen");
scr.addEventListener("pointerdown",function(e){sx=e.clientX;sy=e.clientY});
scr.addEventListener("pointerup",function(e){var dx=e.clientX-sx,dy=e.clientY-sy;
if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5)return;
var sw=e.target.closest(".swipe");if(sw){sw.classList.toggle("open",dx<0);return}
go(dx<0?1:-1)});

$("nav").addEventListener("click",function(e){var t=e.target.dataset.tab;if(t){tab=t;confirmReset=false;render()}});
scr.addEventListener("click",function(e){var t=e.target,c=t.closest("[data-w]"),w=c&&wk(c.dataset.w);
if(t.dataset.day!==undefined){day=+t.dataset.day;render()}
else if(t.dataset.set!==undefined&&w){w.att[day]=parseFloat(t.dataset.set);save();render()}
else if(t.closest("[data-slip]")){slip(t.closest("[data-slip]").dataset.slip)}
else if(t.dataset.act=="addw"){S.workers.push({id:S.nid++,name:"",role:S.roles[0].id,att:[0,0,0,0,0,0,0],ot:0,ded:0});save();render()}
else if(t.dataset.act=="del"&&w){S.workers=S.workers.filter(function(x){return x!==w});save();render()}
else if(t.dataset.act=="addrole"){S.roles.push({id:S.nid++,n:"New role",r:0});save();render()}
else if(t.dataset.act=="delrole"&&S.roles.length>1){var id=t.closest("[data-r]").dataset.r;S.roles=S.roles.filter(function(r){return r.id!=id});S.workers.forEach(function(x){if(x.role==id)x.role=S.roles[0].id});save();render()}
else if(t.dataset.act=="reset"){if(confirmReset){try{localStorage.removeItem("crewpay")}catch(x){}S={week:monday(),hpd:8,mult:1.25,nid:5,roles:[{id:1,n:"Laborer",r:600},{id:2,n:"Mason",r:750},{id:3,n:"Carpenter",r:750},{id:4,n:"Foreman",r:900}],workers:[],theme:"auto"};theme()}confirmReset=!confirmReset;render()}});
scr.addEventListener("input",function(e){var t=e.target,f=t.dataset.f,s=t.dataset.s;
if(s){if(s=="week")S.week=t.value||monday();else if(s=="theme"){S.theme=t.value;theme()}else S[s]=num(t.value)||(s=="hpd"?8:1);save();return}
if(!f)return;var c=t.closest("[data-w]"),w=c&&wk(c.dataset.w),r=t.closest("[data-r]");
if(w){if(f=="name")w.name=t.value;else if(f=="role")w.role=+t.value;else w[f]=num(t.value)}
else if(r){var ro=role(r.dataset.r);if(f=="rn")ro.n=t.value;else ro.r=num(t.value)}
save()});
$("sheet").addEventListener("click",function(e){var a=e.target.dataset.act;
if(e.target.id=="sheet"||a=="close")$("sheet").className="";
if(a=="copy"){var b=e.target;try{navigator.clipboard.writeText($("sheet").dataset.txt).then(function(){b.textContent="Copied"},function(){b.textContent="Copy not available"})}catch(x){b.textContent="Copy not available"}}});
theme();render();
