// Directed edges reuse World History records. Override the key at slot 10 for additional records on a shared date.
const chainId=r=>r[10]||r[0]
const chainStarts=[
 ['Montgomery buses','1956-06-05'],['Virginia slavery laws','1662'],['Empire & independence','1765-03-22'],
 ['Civil War & emancipation','1863-01-01'],['Reconstruction','1868-07-09'],['Voting rights','1965-08-06'],
 ['Segregation in court','1954-05-17'],['NATO expansion','1949-04-04']
]
const chainLinks=[
 ['1619','1640-07-19','Context','The arrival of captive Africans in Virginia preceded the court’s lifetime sentence for John Punch. The arrival record alone cannot tell us each person’s legal status.'],
 ['1640-07-19','1656-07-31','Contrast','Punch was sentenced to lifetime service. Elizabeth Key later won freedom in a separate case.'],
 ['1656-07-31','1662','Contrast','Key’s claim drew in part on her free English father. The later statute made the mother’s status decisive for children born in Virginia.'],
 ['1662','1667','Restriction','Virginia had made enslavement hereditary through the mother. Lawmakers then closed another possible avenue to freedom by ruling out baptism.'],
 ['1667','1705','Context','The baptism statute addressed one question. The later Virginia code regulated many aspects of labor and bondage.'],
 ['1705','1723','Restriction','Virginia further limited the ability of slaveholders to free enslaved people.'],
 ['1754-07-03','1763-02-10','Settlement','Fighting over the Ohio country widened into war. The peace settlement shifted much of France’s North American territory to Britain.'],
 ['1763-02-10','1765-03-22','Context','After the war, Parliament sought revenue from the colonies through a stamp tax on printed materials.'],
 ['1765-03-22','1773-12-16','Context','Opposition to parliamentary taxation resurfaced over tea. The dispute involved a different law and a new form of protest.'],
 ['1773-12-16','1776-07-04','Context','The dispute over imperial authority widened from resistance to British policy to a formal claim of independence.'],
 ['1776-07-04','1778-02-06','Alliance','The newly declared United States secured a formal military alliance with France against Britain.'],
 ['1860-11-06','1861-04-12','Context','Southern secession followed Lincoln’s election. The attack on Fort Sumter opened armed conflict.'],
 ['1861-04-12','1862-09-22','Policy shift','During the war Lincoln announced a future emancipation order for areas still in rebellion.'],
 ['1862-09-22','1863-01-01','Implementation','The warning became a wartime order covering designated areas in rebellion. It exempted loyal slave states and parts of the Confederacy.'],
 ['1863-01-01','1865-06-19','Enforcement','Union troops in Galveston announced freedom in Texas more than two years after the proclamation.'],
 ['1863-01-01','1865-01-31','Expansion','Congress proposed a nationwide constitutional ban to reach beyond the limits of the wartime order.'],
 ['1865-01-31','1865-12-06','Ratification','State ratification made abolition constitutional law, with an exception for punishment after conviction.'],
 ['1865-12-06','1868-07-09','Expansion','After abolition, the Fourteenth Amendment addressed citizenship and equal protection.'],
 ['1868-07-09','1870-02-03','Expansion','The Fifteenth Amendment added explicit protection against voting discrimination based on race, color or previous servitude.'],
 ['1870-02-03','1965-03-07','Contrast','Nearly a century later, Black citizens still faced violent resistance while organizing for access to the ballot.'],
 ['1870-02-03','1965-08-06','Enforcement','Congress gave federal officials new powers to enforce the Fifteenth Amendment.'],
 ['1965-03-07','1965-08-06','Response','National attention to violence in Selma helped build pressure for federal voting legislation.'],
 ['1965-08-06','2013-06-25','Reversal','Shelby County invalidated the formula determining which jurisdictions needed advance approval for voting changes. Other provisions remained in force.'],
 ['1868-07-09','1896-05-18','Restriction','The Court read equal protection to allow state-imposed separation in railway travel.'],
 ['1892-06-07','1896-05-18','Ruling','Plessy challenged Louisiana’s separate railway car law. The Supreme Court upheld it.'],
 ['1896-05-18','1954-05-17','Reversal','Brown rejected “separate but equal” in public education. Other forms of segregation still faced separate legal battles.'],
 ['1954-05-17','1956-06-05','Precedent','The judges cited Brown when they applied equal protection to compulsory segregation on buses.'],
 ['1955-12-01','1955-12-05','Response','Organizers used Parks’s arrest to rally Black riders to stay off city buses.'],
 ['1955-12-05','1956-02-01','Parallel action','While the boycott continued, a separate group of women challenged bus segregation in federal court. Parks was not a plaintiff in Browder.'],
 ['1956-02-01','1956-06-05','Ruling','The plaintiffs won a federal ruling against compulsory segregation on buses.'],
 ['1956-06-05','1956-11-13','Affirmation','The Supreme Court upheld the lower court’s ruling. The boycott continued until the order reached Montgomery.'],
 ['1956-11-13','1956-12-21','Implementation','After the order arrived, the boycott ended and integrated service began.'],
 ['1955-12-05','1956-12-21','Outcome','Black riders returned after more than a year of coordinated protest and a successful legal challenge.'],
 ['1949-04-04','2024-03-07','Expansion','Sweden joined the transatlantic alliance as its 32nd member, up from twelve founding members.']
]
let chainFocus=chainStarts[0][1],chainDrafts=[]
const chainStore='atlas-chain-drafts-v1'
try{let saved=JSON.parse(localStorage.getItem(chainStore));if(Array.isArray(saved))chainDrafts=saved}catch{}
function chainView(root,redraw,era){
 const rows=new Map(worldEvents.map(r=>[chainId(r),r]))
 for(const d of chainDrafts)if(d.row)rows.set(chainId(d.row),d.row)
 const edges=[...chainLinks,...chainDrafts.map(d=>d.link)].filter(e=>rows.has(e[0])&&rows.has(e[1]))
 const id=rows.has(chainFocus)?chainFocus:chainStarts[0][1],r=rows.get(id)
 const go=k=>{chainFocus=k;redraw();document.querySelector('.chainGrid').scrollIntoView({block:'nearest'})}
 const box=(p,c,tag='div')=>{const b=el(tag,undefined,c);p.append(b);return b}
 const link=(p,url,title)=>{if(!/^https?:\/\//i.test(url))return;const a=el('a',title+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';p.append(a)}
 const picker=(p,items)=>{let s=box(p,'','select');for(let [k,t] of items)s.add(new Option(t,k));return s}
 const options=[...rows].sort((a,b)=>a[1][0].localeCompare(b[1][0])).map(([k,x])=>[k,x[0]+' · '+x[5].slice(0,72)+(x[5].length>72?'…':'')])
 const bar=box(root,'wbar chainShort')
 for(let [name,k] of chainStarts)bar.append(action(name,()=>go(k),id===k))
 const label=el('label','Jump to any event');box(root,'wbar').append(label)
 const jump=picker(label,options);jump.value=id;jump.onchange=()=>go(jump.value)
 root.append(el('p','Choose a connection to follow it. Context and contrast show comparisons without assuming cause.','muted'))
 // Reachability in either direction gives the whole thread without inventing direct edges.
 const connected=new Set([id])
 for(const k of connected)for(const [a,b] of edges){
  if(a===k)connected.add(b)
  if(b===k)connected.add(a)
 }
 if(connected.size>1){
  root.append(el('small','Connected records in date order · '+connected.size+' across all branches'))
  const rail=box(root,'chainYears')
  const keys=options.map(o=>o[0]).filter(k=>connected.has(k))
  for(const k of keys){
   const x=rows.get(k),y=x[0].slice(0,4)
   const b=action(keys.some(j=>j!==k&&rows.get(j)[0].startsWith(y))?x[0]:y,()=>go(k),k===id)
   b.title=x[5];b.setAttribute('aria-label',x[0]+' · '+x[5]);rail.append(b)
  }
  const active=rail.querySelector('.active')
  rail.scrollLeft=active.offsetLeft-rail.clientWidth/2+active.offsetWidth/2
 }
 const grid=box(root,'chainGrid'),before=box(grid,'','section'),focus=box(grid,'wbox','section'),after=box(grid,'','section')
 focus.append(el('small',r[0]+'   /   '+(r[10]?'Private draft':r[2])+'   ·   '+(r[0].length===10?'Atlas '+periodCode(era(r[0])):'Approx. period '+periodCode(era(r[0])))),el('h3',r[5]))
 link(focus,r[6],'Read source')
 if(!r[10])focus.append(action(worldCycles[r[0]]?'View event & planetary returns →':'View historical record →',()=>{world.selected=r;worldOpen();document.querySelector('.world .wlayout .wbox')?.scrollIntoView()}))
 else focus.append(el('small','Transit calculations are unavailable for private drafts.'))
 function side(p,i){
  let links=edges.filter(e=>e[1-i]===id).sort((a,b)=>rows.get(a[i])[0].localeCompare(rows.get(b[i])[0]))
  p.append(el('small',(i?'WHAT FOLLOWED':'WHAT CAME BEFORE')+'   /   '+links.length))
  if(!links.length)p.append(el('p','No connections recorded yet.','muted'))
  for(let e of links){
   const other=rows.get(e[i]),c=box(p,''),b=action('',()=>go(e[i]))
   const days=Math.abs(Date.parse(other[0])-Date.parse(r[0]))/86400000
   const gap=r[0].length===10&&other[0].length===10?' · '+(days<731?days+' day'+(days===1?'':'s'):'≈ '+(days/365.2425).toFixed(1)+' years')+(i?' later':' earlier'):''
   b.append(el('small',(i?'→ ':'← ')+other[0]+gap+(e[4]?' · Your draft':'')),el('b',e[2]),el('span',e[3]))
   c.append(b)
   link(c,e[4]||rows.get(e[1])[6],e[4]?'Link source':'Later record source')
  }
 }
 side(before,0);side(after,1)
 const edit=box(root,'chainEdit','details')
 edit.append(el('summary','+ Connect an event  ·  '+chainDrafts.length+' private links'),el('p','Saved only in this browser on this site. Export research includes your drafts. Each new link needs a source for the relationship.'))
 focus.append(action('+ Connect an event',()=>{edit.open=true;edit.scrollIntoView({block:'nearest'})}))
 const form=box(edit,'wbox','form')
 function field(p,name){const l=el('label',name);p.append(l);return l}
 function input(p,name,type='text'){const t=box(field(p,name),'',type==='textarea'?'textarea':'input');if(type!=='textarea')t.type=type;t.required=true;return t}
 const dir=picker(field(form,'Direction'),[['next','What followed'],['prev','What came before']])
 const existing=picker(field(form,'Reuse a record or add a fact'),[['','New event'],...options.filter(([k])=>k!==id)])
 const fields=box(form,'','fieldset'),date=input(fields,'Date','date'),fact=input(fields,'What happened?','textarea'),src=input(fields,'Event source','url')
 date.min='1607-01-01';date.max='2080-12-31'
 existing.onchange=()=>{fields.hidden=fields.disabled=!!existing.value}
 const kind=picker(field(form,'Connection'),[...new Set(chainLinks.map(e=>e[2]))].sort().map(t=>[t,t]));kind.value='Context'
 const note=input(form,'What changed between the earlier and later events?','textarea'),url=input(form,'Source for this connection','url')
 src.onchange=()=>{if(!url.value)url.value=src.value}
 const result=box(form,'','p');result.role='alert'
 form.append(el('button','Save private link'))
 function save(data,k){
  try{localStorage.setItem(chainStore,JSON.stringify(data))}catch{result.textContent='Storage unavailable. Link changes could not be saved.';return}
  chainDrafts=data;go(k)
 }
 form.onsubmit=ev=>{
  ev.preventDefault()
  const fail=t=>result.textContent=t,valid=v=>/^https?:\/\//i.test(v)&&URL.canParse(v)
  if(!note.value.trim()||!valid(url.value)||(!existing.value&&(!fact.value.trim()||!valid(src.value))))return fail('Include a description and valid HTTP or HTTPS sources.')
  const row=existing.value?null:[date.value,'','Private draft','','',fact.value.trim(),src.value,'','','','local-'+crypto.randomUUID()]
  const other=row||rows.get(existing.value),k=chainId(other)
  if(row&&[...rows.values()].some(x=>x[0]===row[0]&&x[5].toLowerCase()===row[5].toLowerCase()))return fail('This event exists. Choose it from the list.')
  let [a,b]=dir.value==='next'?[r,other]:[other,r]
  const full=x=>/^\d{4}-\d\d-\d\d$/.test(x[0])
  if(!(full(a)&&full(b)?a[0]<b[0]:/^\d{4}(-\d\d-\d\d)?$/.test(a[0])&&/^\d{4}(-\d\d-\d\d)?$/.test(b[0])&&parseInt(a[0])<parseInt(b[0])))return fail('Check the direction. Use distinct dates or years. Date ranges need more precise dates.')
  if(edges.some(e=>e[0]===chainId(a)&&e[1]===chainId(b)))return fail('These records are already linked.')
  save([...chainDrafts,{row,link:[chainId(a),chainId(b),kind.value,note.value.trim(),url.value]}],k)
 }
 if(chainDrafts.length){
  const last=chainDrafts.at(-1).link
  edit.append(action('Undo last private link · '+last[3].slice(0,60),()=>save(chainDrafts.slice(0,-1),id)))
 }
}
