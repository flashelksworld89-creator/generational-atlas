const directory={group:'all',period:'',query:'',selected:0}
function peopleView(root){
 const d=directory,groups=series[anchor],signs=Object.keys(colors)
 const section=(parent,cls)=>{const box=el('div',undefined,cls);parent.append(box);return box}
 const generation=p=>groups.findLastIndex(g=>g[0][0]<=(p.utc||p.date+'-07-01T00:00:00Z'))
 const period=i=>i<0?'Before the Atlas':periodCode(i)+' · '+branchName(i)
 const date=p=>p.date.length===4?'c. '+p.date:new Date(p.date+'T00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'})
 const method=p=>!p.sky?'Day unknown':p.time?'Reported time':'Sunrise estimate'
 const pane=section(root,'people')
 pane.append(el('h3','Presidents, leaders & colonial figures'),el('p','45 U.S. presidents · 53 selected African American leaders · 13 colonial profiles · Barack Obama appears in both groups.','muted'))
 const top=section(pane,'peFilters')
 const name=el('input');name.type='search';name.placeholder='Search name, year or birthplace';name.setAttribute('aria-label',name.placeholder);name.value=d.query
 top.append(name)
 const group=el('select'),era=el('select')
 group.setAttribute('aria-label','People group');era.setAttribute('aria-label','Birth generation')
 for(const [key,label] of [['all','All people'],['pres','U.S. presidents'],['leaders','African American leaders'],['colonial','Colonial figures']])group.add(new Option(label,key))
 group.value=d.group;era.add(new Option('All birth generations',''))
 for(const i of [...new Set(peopleData.map(generation))].sort((a,b)=>a-b))era.add(new Option(period(i),i))
 era.value=d.period;top.append(group,era,action('Reset',()=>{name.value=d.query='';group.value=d.group='all';era.value=d.period='';d.selected=0;refresh()}))
 const summary=el('small');pane.append(summary)
 const layout=section(pane,'peLayout'),list=section(layout,'peList'),profile=section(layout,'peBio')
 profile.setAttribute('aria-live','polite')
 function show(p){
  const i=generation(p)
  profile.replaceChildren()
  profile.append(el('small',p.order?'U.S. president · No. '+p.order:p.role),el('h2',p.name),el('p',date(p)+' · '+p.place))
  if(p.note)profile.append(el('p',p.note,'muted'))
  const line=section(profile,'peEra')
  line.append(el('small','Birth generation'),el('strong',period(i)))
  if(i>=0){
   line.append(el('small',groups[i][0][0].slice(0,10)+' → '+groups[i+1][0][0].slice(0,10)+' · UTC boundaries'))
   line.append(action('View generation ↗',()=>{origin=i;tab='Atlas';render()}),action('See people in this generation',()=>{era.value=d.period=String(i);name.value=d.query='';group.value=d.group='all';refresh();pane.scrollIntoView({block:'start'})}))
  }else line.append(el('small','Born before the 1606 nodal boundary.'))
  const links=section(profile,'peLinks')
  for(const [label,url] of [['Biography & dates',p.bio],['Time source',p.timing]]){
   if(!url||label==='Time source'&&url===p.bio)continue
   const a=el('a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a)
  }
  if(!p.sky){profile.append(el('p','The birth day is unknown, so a sunrise chart cannot be calculated. The generation uses the estimated year.'));return}
  const heading=p.time?'Sidereal natal chart':'Sidereal sunrise chart'
  profile.append(el('h3',heading),el('p',method(p)+' · '+(p.time?p.time+' local'+(p.offset==null?' mean time':' (UTC−'+p.offset+')')+' · ':'')+p.utc.slice(0,16).replace('T',' ')+' UTC','peTime'))
  if(!p.time)profile.append(el('p','No reliable birth time was established. The Ascendant and houses describe sunrise at the birthplace. The Moon and other placements can change during the day.','muted'))
  else profile.append(el('small','Published birth times vary in reliability. The Ascendant and houses depend on that time.'))
  const grid=section(profile,'peChart'),center=section(grid,'peCenter'),cells=[]
  center.append(el('b',p.name),el('small',method(p)),el('small','D1 · Lahiri'))
  const rising=Math.floor(p.sky[0][0]/30)
  signs.forEach((sign,s)=>{
   const c=section(grid,'peSign'),slot=[1,2,3,7,11,15,14,13,12,8,4,0][s]
   c.style.gridArea=(1+Math.floor(slot/4))+' / '+(slot%4+1)
   const title=el('b',sign);title.style.color=colors[sign]
   c.append(title,el('small','H'+(1+(s-rising+12)%12)));cells.push(c)
  })
  const table=el('table'),row=el('tr')
  for(const h of ['Body','Sidereal position','Nakshatra · Pada','House'])row.append(el('th',h))
  table.append(row)
  const labels=['Ascendant',...body1773]
  p.sky.forEach(([x,retro],k)=>{
   const sign=Math.floor(x/30),tr=el('tr'),abbr=['Asc','Su','Mo','Me','Ve','Ma','Ju','Sa','Ur','Ne','Pl','Ra','Ke'][k]
   const [pos,nak]=coord(['',0,'',x],0)
   const line=el('span',abbr+' '+Math.floor(x%30)+'°'+(retro?' ℞':''));line.title=labels[k]+' · '+pos;cells[sign].append(line)
   for(const val of [labels[k]+(retro?' ℞':''),pos,nak,1+(sign-rising+12)%12])tr.append(el('td',val))
   table.append(tr)
  })
  section(profile,'peTable').append(table)
  profile.append(el('small','Swiss Ephemeris · Geocentric Lahiri · Mean Rahu and Ketu · Whole Sign houses · ℞ retrograde. Coordinates approximate the birth locality ('+p.lat.toFixed(2)+'°, '+p.lon.toFixed(2)+'°). Sunrise uses a level horizon.'))
 }
 function refresh(){
  const query=d.query.trim().toLowerCase()
  const rows=peopleData.filter(p=>(d.group==='all'||(d.group==='pres'?p.order:d.group==='colonial'?p.colonial:p.leader))&&(d.period===''||generation(p)===+d.period)&&[p.name,p.date,date(p),p.place,p.role].join(' ').toLowerCase().includes(query))
  if(d.group==='leaders')rows.sort((a,b)=>a.name.localeCompare(b.name))
  list.replaceChildren();profile.replaceChildren()
  summary.textContent=rows.length+' profiles · Choose a name, birth date or place to open the chart.'
  if(!rows.length){list.append(el('p','No matches. Try another name or reset the filters.'));return}
  let current=rows.includes(peopleData[d.selected])?peopleData[d.selected]:rows[0]
  for(const p of rows){
   const b=action('',()=>{
    list.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false')
    b.setAttribute('aria-pressed','true');d.selected=peopleData.indexOf(p);show(p)
    if(innerWidth<800)profile.scrollIntoView({block:'start'})
   })
   b.append(el('strong',(p.order?p.order+' · ':'')+p.name),el('span',date(p)),el('span',p.place),el('small',period(generation(p))+' · '+method(p)))
   b.setAttribute('aria-pressed',String(p===current));list.append(b)
  }
  d.selected=peopleData.indexOf(current);show(current)
  list.scrollTop=list.querySelector('[aria-pressed=true]').offsetTop
 }
 name.oninput=()=>{d.query=name.value;refresh()}
 group.onchange=()=>{d.group=group.value;refresh()}
 era.onchange=()=>{d.period=era.value;refresh()}
 refresh()
}
