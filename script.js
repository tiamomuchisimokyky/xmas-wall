(async function(){
var list=document.getElementById('list'),st=document.getElementById('status'),t=document.getElementById('t'),b=document.getElementById('b');
var db=null;
try{db=await claude.use('db')}catch(e){}
if(!db){st.textContent='plz sign in to github.com to view and post messages.';return}
var timer=setTimeout(function(){st.textContent='oops, could not load wishes (>_<) try refreshing!'},10000);
var col=db.collection('messages');
col.orderBy('ts','desc').limit(200).onSnapshot(function(s){
clearTimeout(timer);
st.textContent=s.empty?'no wishes yet. be the first ! ‧˚꒰🐾୭ ˚. ᵎᵎ':'';
list.textContent='';
s.docs.forEach(function(d){
var x=d.data()||{};
var el=document.createElement('div');el.className='msg';
el.textContent=String(x.text||'');
var sm=document.createElement('small');
sm.textContent=x.ts?'♡ '+new Date(x.ts).toLocaleDateString():'';
el.appendChild(sm);list.appendChild(el);
});
},function(){clearTimeout(timer);st.textContent='oops, could not load wishes (>_<)'});
b.disabled=false;
b.onclick=async function(){
var v=t.value.trim();if(!v)return;
b.disabled=true;
try{await col.add({text:v.slice(0,300),ts:Date.now()});t.value=''}
catch(e){st.textContent='oops, could not send (>_<) plz try again!'}
b.disabled=false;
};
})();
