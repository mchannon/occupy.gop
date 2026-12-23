(function(){
const NAMES={city:'Local',county:'Bernalillo County',state:'New Mexico',federal:'United States'};
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const money=j=>j.pay===null?'Not yet verified':j.pay===0?'Not paid':'$'+Math.round(j.pay).toLocaleString('en-US');
const dots=n=>'\u25CF'.repeat(n)+'\u25CB'.repeat(5-n);
const cov=$('coverage');
for(const k of ['city','county','state','federal']){
  const [have,total,what]=COVER[k], list=JOBS.filter(j=>j.level===k), paid=list.filter(j=>j.pay!==null).length;
  const pct=have/total*100, shown=pct>=1?pct.toFixed(0):pct.toPrecision(2);
  const tr=el('tr');
  [k==='city'?'Local':k[0].toUpperCase()+k.slice(1), k==='federal'?'100% of elected; appointees not yet itemized':shown+'%', have.toLocaleString()+' of '+total.toLocaleString()+' '+what, paid+' of '+list.length].forEach(t=>tr.appendChild(el('td',t)));
  cov.appendChild(tr);
}
let zip=null;
function render(){
  if(!zip) return;
  const  level=$('level').value, kind=$('kind').value, sort=$('sort').value, note=$('note');
  let allowed=['city','county','state','federal']; note.textContent='';
  {
    const inNM=/^(87\d{3}|88[0-4]\d{2})$/.test(zip);
    allowed=['federal'];
    if(inNM) allowed.push('state');
    if(COUNTY_ZIPS.includes(zip)) allowed.push('county');
    if(CITY_ZIPS.includes(zip)) allowed.push('city');
    note.textContent=!inNM?'So far we only have federal offices for your area. Help us add yours.'
      :allowed.includes('city')?'ZIP codes cross boundaries. Check your address before filing for a city or county seat.'
      :allowed.includes('county')?'Showing county, state and federal offices. Check your address for city limits.'
      :'Showing state and federal offices. Help us add your county and town.';
  }
  const village={'87107':'losranchos','87114':'losranchos','87059':'tijeras'}[zip];
  const here=j=>(j.area==='abq'?CITY_ZIPS.includes(zip):j.area==='losranchos'||j.area==='tijeras'?village===j.area:allowed.includes(j.level));
  if(COUNTY_ZIPS.includes(zip)&&!allowed.includes('city')) allowed.push('city');
  let list=JOBS.filter(j=>allowed.includes(j.level)&&here(j)&&(kind==='all'||j.kind===kind)&&(level==='all'||j.level===level));
  if(sort!=='level') list=[...list].sort((a,b)=>sort==='pay'?(b.pay??-1)-(a.pay??-1):sort==='need'?(b.need??-1)-(a.need??-1):(a.pop??9)-(b.pop??9));
  $('count').textContent=list.length+' entries';
  const out=$('results'); out.textContent='';
  for(const j of list){
    const c=el('article',null,'job'), head=el('div'), payBox=el('div'), info=el('div');
    c.append(head,payBox,info);
    let nums=j.dist&&ZIPD[zip]?ZIPD[zip][j.dist]:null, when=nums&&nums.length?(nums.length>1?'Districts ':'District ')+nums.join(', ')+' in 2028':null;
    const local=ZIPD[zip]||{};
    if(j.title.startsWith('City Councilor')&&local.cc&&local.cc.length){
      const even=j.title.includes('2, 4, 6, 8');
      nums=local.cc.filter(d=>(d%2===0)===even);
      if(!nums.length) continue;
      when=(nums.length>1?'Districts ':'District ')+nums.join(', ')+' in '+(even?2027:2029);
    }
    if(j.title==='County Commissioner'&&local.bc&&local.bc.length){
      nums=local.bc;
      when=nums.map(d=>'District '+d+' in '+([2,3,4].includes(d)?2028:2030)).join('; ');
    }
    const noun=nums&&nums.length>1?'Districts ':'District ';
    head.appendChild(el('h3',nums&&nums.length?j.title.split(', districts')[0]+', '+noun+nums.join(', '):j.title));
    head.appendChild(el('p',NAMES[j.level]+' \u00B7 '+j.goal,'tag'));
    payBox.appendChild(el('p',j.kind==='board'&&j.pay===null?'Pay not confirmed (boards are often volunteer)':money(j),j.pay===null?'small':'pay'));
    if(j.payNote) payBox.appendChild(el('p',j.payNote,'small'));
    const dl=el('dl');
    [['Up for election',when||j.up],['Seats',j.seats??'Not yet listed'],['Chosen by',j.how],['Term',j.term?j.term+' years':'Varies'],['Next election',j.next??(j.how.startsWith('Appointed')?'None (appointed)':'Not yet listed')],['GOP need',j.need?dots(j.need):'Not yet rated'],['Race popularity',j.pop?dots(j.pop):'Not yet rated'],['Hours a year',j.hours?j.hours+' (estimate)':'Not yet estimated']]
      .filter(([k,v])=>(j.kind!=='board'||k==='Chosen by')&&v!==undefined&&!(k==='Next election'&&(j.up||nums)))
      .forEach(([k,v])=>{const pair=el('div');pair.append(el('dt',k),el('dd',String(v)));dl.appendChild(pair);});
    info.appendChild(dl);
    const links=el('p',null,'small');
    if(j.src){const a=el('a','Source');a.href=j.src;links.appendChild(a);links.appendChild(document.createTextNode(' \u00B7 '));}
    const fix=el('a','Suggest a correction');fix.href='mailto:data@occupy.gop?subject='+encodeURIComponent('Correction: '+j.title);links.appendChild(fix);
    info.appendChild(links); out.appendChild(c);
  }
}
['level','kind','sort'].forEach(id=>$(id).addEventListener('input',render));
$('find').addEventListener('submit',e=>{
  e.preventDefault();
  const v=$('zip').value.trim(), ok=/^\d{5}$/.test(v);
  zip=ok?v:null;
  $('after').hidden=!ok;
  if(ok) render(); else $('zipmsg').textContent='Enter a 5-digit ZIP code.';
  if(ok) $('zipmsg').textContent='';
});
})();
