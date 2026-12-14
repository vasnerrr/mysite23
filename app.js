const money=v=>v.toLocaleString('ru-RU')+' ₽'
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s)
function menu(open){$('#links').classList.toggle('open',open);$('.menu').setAttribute('aria-expanded',open)}
$('.menu').onclick=()=>menu(!$('#links').classList.contains('open'))
$('#links').onclick=()=>menu(false)
let slide=0
new ResizeObserver(()=>{if(slide) $('.scene').style.backgroundSize='max(202vw, '+Math.ceil($('.hero').offsetHeight*3.04)+'px) auto'}).observe($('.hero'))
all('.controls button').forEach((b,i)=>b.onclick=()=>{
 slide=(slide+(i?1:2))%3
 all('.controls i').forEach((el,n)=>el.classList.toggle('on',n===slide))
 $('.scene').style.background=slide?'url(games.png) '+(slide===1?'0 0':'100% 100%')+' / max(202vw, 303cqh) auto':''
 
 $('.scene').style.backgroundSize=slide?'max(202vw, '+Math.ceil($('.hero').offsetHeight*3.04)+'px) auto':''
})
const zones=[['Столик с PS4',3,3],['Малая VIP-зона',5,5],['Средняя VIP-зона',8,10],['Большая VIP-зона',12,12],['Party House',16,16]]
zones.forEach(([name,min,max],i)=>{
 $('#rates').insertAdjacentHTML('beforeend','<div class="rate"><div class="rcap"><b>'+max+'</b>чел. максимум</div><h3>'+name+'</h3><small>За 100 минут на всю компанию'+(min<max?'. С 9-го гостя доплата':'')+'</small><div class="row"><strong>'+(min<max?'от ':'')+money(min*250)+'</strong><button data-book="'+i+'" aria-label="Выбрать '+name+'">Выбрать</button></div></div>')
})
const places=[
 ['Стол 1',0],['Стол 2',0],['Стол 3',0],['VIP 1',1],['VIP 2',1],['VIP 3',2],['VIP 4',3],['Party',4]
]
const day=$('#day'),start=$('#start'),len=$('#length'),count=$('#count'),device=$('#device'),plan=$('#plan'),dlg=$('dialog'),stage=$('#stage')
const dateText=d=>d.split('-').reverse().join('.')
const now=()=>new Date(Date.now()+18000000), iso=d=>d.toISOString().slice(0,10),clock=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
const key='papas-demo-2'
let records=[],sel=0
const statusA={booked:'Подтверждено',arrived:'В клубе',block:'Закрыто',done:'Завершено',cancel:'Отменено'}
const modes=['PS4','PS5','Xbox','Без предпочтений']
function readData(){
 try{
 const a=JSON.parse(localStorage.getItem(key)||'[]')
 if(Array.isArray(a))records=a.filter(r=>r&&typeof r.id==='string'&&/^[A-Z0-9-]{5,30}$/.test(r.id)&&typeof r.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.day)&&[r.i,r.m,r.d,r.price,r.num].every(Number.isInteger)&&places[r.i]&&modes.includes(r.console)).map(r=>({...r,st:Object.keys(statusA).includes(r.st)?r.st:'booked'}))
 }catch{}
}
readData()
function active(r){return !['cancel','done'].includes(r.st)}
function guestRecords(){return records.filter(r=>!r.staff&&active(r)&&r.st!=='block')}
function schedule(date){
 const seed=Math.floor(Date.parse(date)/86400000)
 const out=records.filter(r=>r.day===date)
 const names=['Алина','Денис','Тимур','Регина','Артём','Марат','Полина','Айдар','Лилия']
 for(let j=0;j<9;j++){
 const i=j===8?7:j
 const m=j<5?720+((seed+i*9)%25)*30:[960,1080,1170,810][j-5]
 const id='D'+seed+'-'+j,z=places[i][1],num=[2,3,2,4,5,8,10,14,2][j]
 const d=j<5?120:[180,180,210,120][j-5]
 if(records.some(r=>r.id===id)||out.some(r=>active(r)&&r.i===i&&overlap(r.m,r.d,m,d)))continue
 const block=j===8
 out.push({id,i,day:date,m,d,num,staff:true,name:block?'Уборка':names[(seed+j)%names.length],console:z?'PS5':'PS4',price:block?0:Math.max(zones[z][1],num)*d*2.5,st:block?'block':j===5?'arrived':'booked'})
 }
 return out.sort((a,b)=>a.m-b.m)
}
function save(){try{localStorage.setItem(key,JSON.stringify(records))}catch{}}
for(let i=1;i<=16;i++)count.add(new Option(i,i,false,i===2))
function times(){
 const t=now(), old=+start.value||1080
 day.min=iso(t)
 if(!day.value||day.value<day.min)day.value=day.min
 start.replaceChildren()
 const close=[5,6].includes(new Date(day.value).getUTCDay())?1680:1560
 for(let i=720;i<1440&&i+Number(len.value)<=close;i+=30){
 if(day.value===day.min&&i<=t.getUTCHours()*60+t.getUTCMinutes())continue
 start.add(new Option(clock(i),i,false,i===old))
 }
 if(!start.value)start.add(new Option('Нет времени',''))
}
function overlap(a,b,c,d){return a<c+d&&c<a+b}
function state(i){
 const n=places[i][1], m=+start.value,d=+len.value
 if(zones[n][2]<Number(count.value))return 'small'
 if(!m||schedule(day.value).some(r=>active(r)&&r.i===i&&overlap(m,d,r.m,r.d)))return 'busy'
 return ''
}
function cost(i){return Math.max(+count.value,zones[places[i][1]][1])*2.5*Number(len.value)}
function title(i){const [name,z]=places[i];return z===4?'Party House':name+' · '+(z?['','Малая зона','Средняя зона','Большая зона'][z]:'PS4')}
const table='<svg viewBox="0 0 64 40"><rect x="13" y="9" width="38" height="22" rx="6" fill="currentColor" opacity=".28"/><rect x="13" y="9" width="38" height="22" rx="6"/><path d="M5 12v16M59 12v16M25 36h14M24 3h16" stroke-width="5"/></svg>'
const sofa='<svg viewBox="0 0 64 40"><path d="M6 5h9v20h34V5h9v30H6z" fill="currentColor" opacity=".4"/><path d="M6 5h9v20h34V5h9v30H6zM20 25v10m24-10v10M23 3h18"/><rect x="22" y="10" width="20" height="9" rx="3"/></svg>'
const pool='<div class="pool"><svg viewBox="0 0 90 50"><rect width="90" height="50" rx="6" fill="#a17a4b"/><rect x="4" y="4" width="82" height="42" rx="4" fill="#228260"/><path d="M6 5h78M6 45h78" stroke="#0b2a22" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 38"/><circle cx="24" cy="25" r="3" fill="white"/><path d="M55 25l12-7v14Z" fill="#ffcd76"/></svg>Бильярд</div>'
function draw(auto=false){
 if(auto&&(sel<0||state(sel)))sel=places.findIndex((_,i)=>!state(i))
 if(sel>=0&&state(sel))sel=-1
 plan.innerHTML=pool+places.map(([name,z],i)=>{
 const s=state(i),status=s==='busy'?'Занято':s==='small'?'Мало мест':i===sel?'Выбрано':'Свободно'
 return '<button style="grid-area:'+'abcdefgh'[i]+'" class="place '+s+'" data-i="'+i+'" aria-label="'+name+', до '+zones[z][2]+' чел., '+status+'" aria-pressed="'+(i===sel)+'" '+(s?'disabled':'')+'>'+(z?sofa:table)+name+'<small>'+(s?status:'до '+zones[z][2]+' чел.')+'</small>'+(s?'':'<em>'+money(cost(i))+'</em>')+'</button>'
 }).join('')
 $('#capacity').hidden=$('#deviceLabel').hidden=$('#pay').disabled=$('#request').hidden=sel<0
 $('#amount').textContent=sel<0?'—':money(cost(sel))
 dockUpdate();quickMark();heroInfo()
 if(sel<0){$('#details').innerHTML='<p>'+(start.value?'Выберите другое место на схеме или измените время.':'Сегодня уже поздно для такого визита. Выберите другой день или сократите время.')+'</p>';return}
 const z=places[sel][1],old=device.value
 device.replaceChildren()
 for(const v of (z===0?['PS4']:['Без предпочтений','PS5','PS4','Xbox']))device.add(new Option(v,v,false,v===old))
 $('#deviceLabel').firstChild.textContent=z?'Приставка по запросу':'Приставка'
 $('#capacity').textContent='До '+zones[z][2]+' чел.'
 $('#details').innerHTML='<h3>'+title(sel)+'</h3><div class="facts"><div><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 4h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M7 2v5m10-5v5M3 10h18M8 15h2m4 0h2"/></svg>'+line(current())+'</div><div><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 20q0-6 7-6t7 6M9 3a4 4 0 1 0 .01 0M16 4q6 3 0 7m2 4q4 1 4 5"/></svg>Гостей — '+count.value+' · '+len.value+' мин</div></div>'
}
plan.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;sel=+b.dataset.i;draw();plan.querySelector('[aria-pressed=true]').focus({preventScroll:true});if(innerWidth<851)$('.summary').scrollIntoView({block:'nearest'})}
$('#view').onclick=e=>e.target.textContent=plan.classList.toggle('list')?'На схеме':'Списком'
function heroInfo(){
 const free=places.filter((_,i)=>!state(i)).length,m=+start.value
 const w=free%10===1&&free%100!==11?'место':[2,3,4].includes(free%10)&&![12,13,14].includes(free%100)?'места':'мест'
 $('#freeNow').textContent=!m?'На этот день время уже прошло':free?'Свободно '+free+' '+w+' на это время':'На это время всё занято'
 $('#freeNow').classList.toggle('none',!m||!free)
 $('#when').textContent=m?'На '+dateText(day.value)+', '+clock(m)+' – '+clock(m+ +len.value)+', гостей: '+count.value+'. Нажмите на свободное место, цена уже посчитана.':'На этот день время уже прошло. Выберите другой день выше.'
}
function dockUpdate(){$('#dockName').textContent=sel<0?'':title(sel)+' · '+clock(+start.value||0);$('#dockSum').textContent=sel<0?'':money(cost(sel));dockShow()}
let inBook=false,sumSeen=false
function dockShow(){$('#dock').hidden=!(inBook&&!sumSeen&&sel>=0&&!dlg.open)}
new IntersectionObserver(e=>{inBook=e[0].isIntersecting;dockShow()}).observe($('#layout'))
new IntersectionObserver(e=>{sumSeen=e[0].isIntersecting;dockShow()},{threshold:.6}).observe($('.summary'))
$('#dockGo').onclick=()=>$('.summary').scrollIntoView({behavior:'smooth',block:'center'})
function quickDays(){
 const base=Date.parse(iso(now())),wd=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],out=[]
 for(let k=0;k<5;k++){const d=new Date(base+k*864e5),w=d.getUTCDay();out.push([iso(d),k===0?'Сегодня':k===1?'Завтра':wd[w]+', '+d.getUTCDate()])}
 $('#quick').innerHTML=out.map(([v,t])=>'<button type="button" data-day="'+v+'">'+t+'</button>').join('')
}
function quickMark(){all('#quick button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.day===day.value))}
$('#quick').onclick=e=>{const b=e.target.closest('button');if(!b)return;day.value=b.dataset.day;times();draw(true)}
quickDays()
day.onchange=start.onchange=len.onchange=count.onchange=()=>{times();draw(true)}
day.value=iso(now());times()
if(!start.value){day.value=iso(new Date(+now()+86400000));times()}
draw(true)
all('[data-book]').forEach(b=>b.onclick=()=>{
 const z=+b.dataset.book
 if(b.closest('#rates')){
 if(+count.value>zones[z][2])count.value=zones[z][2]
 sel=places.findIndex((p,i)=>p[1]===z&&!state(i));draw()
 }
 b.closest('#rates')?$('#booking').scrollIntoView():$('.quickCard').scrollIntoView({block:'center'})
})
function show(html){stage.innerHTML=html;if(!dlg.open)dlg.showModal();dockShow();dlg.scrollTop=0;$('.close').focus({preventScroll:true})}
$('.close').onclick=()=>dlg.close()
dlg.addEventListener('close',dockShow)
function current(){
 return {day:day.value,i:sel,m:+start.value,d:+len.value,num:+count.value,price:cost(sel),console:device.value}
}
function line(r){return dateText(r.day)+' · '+clock(r.m)+' – '+clock(r.m+r.d)+(r.m+r.d>=1440?' (+1 день)':'')}
function summary(r){return '<h3>'+title(r.i)+'</h3><p>'+line(r)+'</p><p>Гостей — '+r.num+' · '+r.d+' мин</p><p>'+r.console+'</p>'}
function valid(){
 const d=day.value,m=start.value;times()
 if(d!==day.value||m!==start.value||sel<0||state(sel)){draw(true);show('<h2 id="title">Проверьте время</h2><p>Выберите новое время или место на схеме.</p>');return false}
 return true
}
$('#request').onclick=()=>{
 if(!valid())return
 const r=current(),msg='Здравствуйте! Хочу забронировать '+zones[places[r.i][1]][0]+' на '+line(r)+'. Гостей — '+r.num+'. Приставка — '+r.console+'. Подскажите, свободно ли это время и сколько будет стоить визит?'
 show('<h2 id="title">Запрос в клуб</h2><p>'+msg+'</p><p class="muted">Это реальный контакт клуба. Сообщение отправляете вы. Дождитесь ответа администратора.</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/79173685546?text='+encodeURIComponent(msg)+'">Открыть WhatsApp</a>')
}
$('#pay').onclick=()=>{
 if(!valid())return
 const r=current()
 show('<h2 id="title">Проверка и оплата</h2>'+summary(r)+'<div class="bank"><div class="row"><b>Демо-карта</b><span>•••• 4242</span></div><p>К оплате за компанию</p><strong>'+money(r.price)+'</strong></div><p class="muted">Тестовый платёж. Деньги не спишутся, клуб не получит заявку.</p><button id="confirm" class="btn">Оплатить '+money(r.price)+' · Демо</button><button class="plain" id="back">Изменить бронь</button>')
 $('#back').onclick=()=>dlg.close()
 $('#confirm').onclick=e=>{
 if(!valid())return
 e.target.disabled=true;e.target.textContent='Оформляем билет…'
 r.id=Date.now().toString(36).toUpperCase().slice(-6)
 r.st="booked";records.push(r);save();draw(true);saved()
 setTimeout(()=>{if(dlg.open)ticket(r)},500)
 }
}
function ticket(r){
 show('<div class="check">✓</div><h2 id="title">Демо-оплата прошла</h2><div class="ticket"><div class="row"><b>Papa’s Club</b><small>№ '+r.id+'</small></div>'+summary(r)+'<hr><div class="row">Оплачено в демо <b>'+money(r.price)+'</b></div><p>Уфа, Кавказская, 6/8</p><div class="barcode"></div></div><p>Это пример билета. Реальная бронь не создана.</p><button class="btn" id="done">Готово</button><div class="row"><button class="plain" id="print">Печать билета</button><button class="plain" id="cancel">Отменить бронь</button></div>')
 $('#done').onclick=()=>{dlg.close();$('#saved').scrollIntoView({block:'nearest'})}
 $('#print').onclick=()=>window.print()
 $('#cancel').onclick=()=>{
 show('<h2 id="title">Отменить демо-бронь?</h2>'+summary(r)+'<p>Место снова станет доступным на схеме.</p><button class="btn" id="yes">Да, отменить</button><button class="plain" id="no">Оставить бронь</button>')
 $('#no').onclick=()=>ticket(r)
 $('#yes').onclick=()=>{records=records.map(x=>x.id===r.id?{...x,st:"cancel"}:x);save();saved();day.value=r.day;len.value=r.d;count.value=r.num;times();if([...start.options].some(o=>+o.value===r.m))start.value=r.m;sel=r.i;draw(true);dlg.close();$('#booking').scrollIntoView()}
 }
}
function saved(){
 $('#saved').innerHTML=guestRecords().map((r,i)=>'<div class="row saved"><span>Демо · '+title(r.i)+' · '+line(r)+'</span><button data-ticket="'+i+'">Открыть билет</button></div>').join('')
 all('[data-ticket]').forEach(b=>b.onclick=()=>ticket(guestRecords()[b.dataset.ticket]))
}
saved()

const ad=$('#adate'),area=$('#areaA'),qA=$('#queryA'),filterA=$('#filterA')
let listMode=innerWidth<760, toastTimer, lastDate=''
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const iconA=p=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+p+'"/></svg>'
const pathsA=['M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5','M3 21v-2q0-5 6-5t6 5v2M9 3a4 4 0 1 0 .1 0M16 4q6 3 0 7m2 4q4 1 3 6','M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z','M8 21V4h6a5 5 0 1 1 0 10H5m0 4h10']
$('#add').innerHTML=iconA('M12 5v14M5 12h14')+'Новая бронь'
$('#block').innerHTML=iconA('M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3')+'Закрыть место'
$('#alogo').append($('.brand').cloneNode(true))
const closing=d=>[5,6].includes(new Date(d).getUTCDay())?1680:1560
const range=r=>clock(r.m)+'–'+clock(r.m+r.d)
const nameA=r=>String(r.name||(r.st==='block'?'Закрыто':'Гость сайта'))
const labelA=i=>i===7?'Party House':places[i][0]
function toastA(msg){clearTimeout(toastTimer);$('#toastA').hidden=false;$('#toastA').textContent=msg;toastTimer=setTimeout(()=>$('#toastA').hidden=true,3200)}
function refreshA(scroll=false){
 const date=ad.value||iso(now()),rows=schedule(date), t=now(),cur=(Date.parse(iso(t))-Date.parse(date))/60000+t.getUTCHours()*60+t.getUTCMinutes(),end=closing(date),hours=(end-720)/60
 const paid=rows.filter(r=>!['block','cancel'].includes(r.st))
 const occupied=rows.filter(r=>active(r)&&cur>=r.m&&cur<r.m+r.d).length
 const current=cur>=720&&cur<end
 const blocked=rows.filter(r=>r.st==='block').length
 $('#localA').textContent=new Date(date).toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})+' · Уфа, '+clock(t.getUTCHours()*60+t.getUTCMinutes())
 $('#metrics').innerHTML=[[paid.length,'Броней за день'],[paid.reduce((a,r)=>a+r.num,0),'Гостей за день'],current?[8-occupied+' из 8','Свободно сейчас']:[blocked,'Блокировок'],[money(paid.reduce((a,r)=>a+r.price,0)),'Сумма броней']].map(([v,l],i)=>`<div class="metric"><i>${iconA(pathsA[i])}</i><div><strong>${v}</strong><span>${l}</span></div></div>`).join('')
 const needle=qA.value.trim().toLowerCase()
 const found=rows.filter(r=>!r.removedBlock&&(!filterA.value||filterA.value===r.st)&&[nameA(r),r.id,labelA(r.i),r.console].join(' ').toLowerCase().includes(needle))
 const list=listMode||['cancel','done'].includes(filterA.value)
 $('#chartA').setAttribute('aria-pressed',!list);$('#listA').setAttribute('aria-pressed',list)
 const legend=Object.keys(statusA).filter(s=>list||!['cancel','done'].includes(s)).map(s=>`<span><i class="${s}"></i>${statusA[s]}</span>`).join('')
 $('#guideA').innerHTML=legend+'<em>'+(list?'Выберите запись для изменения':'Нажмите на свободный час, чтобы добавить бронь')+'</em>'
 const oldX=area.scrollLeft
 const display=list?found:found.filter(active)
 if(!display.length&&(list||needle||filterA.value))area.innerHTML='<div class="emptyA">Записей не найдено</div>'
 else if(list)area.innerHTML=found.map(r=>`<button class="itemA" data-rec="${r.id}"><span><b>${range(r)}</b><small>${labelA(r.i)}</small></span><span>${esc(nameA(r))}<small>№ ${r.id}</small></span><span>${r.st==='block'?'Место закрыто':r.num+' чел. · '+r.console}</span><span class="pillA ${r.st}">${statusA[r.st]}</span><strong>${r.st==='block'?'—':money(r.price)}</strong></button>`).join('')
 else{
 const mark=current?`<i class="markA" style="left:${(cur-720)/(end-720)*100}%"></i>`:''
 const ticks=Array.from({length:hours},(_,i)=>720+i*60)
 const head=`<div class="aline"><div class="aname">Место</div><div class="ticks">${ticks.map(m=>'<span>'+clock(m)+'</span>').join('')}${mark}</div></div>`
 area.innerHTML=`<div class="agenda" style="--hours:${hours}">${head}`+places.map(([name,z],i)=>{
 const at=display.filter(r=>r.i===i)
 const bars=at.map(r=>`<button data-rec="${r.id}" title="${esc(nameA(r))} · ${range(r)} · ${statusA[r.st]}" class="eventA ${r.st}" style="left:calc(${(r.m-720)/(end-720)*100}% + 2px);width:calc(${r.d/(end-720)*100}% - 4px)"><b>${esc(nameA(r))}${r.st==='block'?'':' · '+r.num}</b><small>${range(r)}</small></button>`).join('')
 const cells=ticks.map(m=>`<button class="slot" aria-label="${labelA(i)}, ${clock(m)}" data-slot="${i},${m}" ${rows.some(r=>active(r)&&r.i===i&&m>=r.m&&m<r.m+r.d)?'disabled':''}></button>`).join('')
 return `<div class="aline"><div class="aname"><b>${labelA(i)}</b><small>до ${zones[z][2]} чел.</small></div><div class="track">${cells}${bars}${mark}</div></div>`
 }).join('')+'</div>'
 area.scrollLeft=scroll||lastDate!==date?(current?Math.max(0,(cur-900)/(end-720)*(area.scrollWidth-130)):0):oldX
 }
 lastDate=date
}
function shiftA(n){ad.value=iso(new Date(Date.parse(ad.value||iso(now()))+86400000*n));refreshA(true)}
$('#prevA').onclick=()=>shiftA(-1);$('#nextA').onclick=()=>shiftA(1)
$('#todayA').onclick=()=>{ad.value=iso(now());refreshA(true)}
ad.onchange=()=>{if(!ad.value)ad.value=iso(now());refreshA(true)}
qA.oninput=filterA.onchange=()=>refreshA()
$('#listA').onclick=()=>{listMode=true;refreshA()}
$('#chartA').onclick=()=>{listMode=false;if(['cancel','done'].includes(filterA.value))filterA.value='';refreshA(true)}
function routeA(){
 const wasAdmin=!$("#admin").hidden;const admin=location.hash==='#admin'
 document.documentElement.classList.toggle('adminMode',admin)
 for(const el of all('body>header,body>main,body>footer'))el.hidden=admin
 $('#admin').hidden=!admin
 if(dlg.open)dlg.close()
 if(admin){ad.value=day.value||iso(now());refreshA(true);scrollTo(0,0)}
 else{if(wasAdmin&&ad.value){day.value=ad.value;times();draw(true);saved()}
 if(wasAdmin&&!location.hash)scrollTo(0,0);if(location.hash==='#booking')$('#booking').scrollIntoView({behavior:'instant'})
 }
}
window.addEventListener('hashchange',routeA)
window.addEventListener('storage',e=>{if(e.key===key){readData();draw(true);saved();if(!$('#admin').hidden)refreshA();if(dlg.open){dlg.close();if(!$('#admin').hidden)toastA('Расписание обновилось. Проверьте изменения.')}}})
setInterval(()=>{if(!$('#admin').hidden&&!dlg.open&&!area.contains(document.activeElement))refreshA()},60000)
routeA()


function conflictA(r){return schedule(r.day).find(x=>x.id!==r.id&&active(x)&&x.i===r.i&&overlap(x.m,x.d,r.m,r.d))}
function commitA(r,msg){
 records=records.filter(x=>x.id!==r.id);records.push(r);save()
 ad.value=r.day;day.value=r.day;if([...len.options].some(o=>+o.value===r.d))len.value=r.d;times()
 if([...start.options].some(o=>+o.value===r.m))start.value=r.m
 if([...len.options].some(o=>+o.value===r.d))len.value=r.d
 count.value=2;times();draw(true);saved();dlg.close()
 qA.value=filterA.value='';refreshA();const bar=area.querySelector('[data-rec='+String.fromCharCode(34)+r.id+String.fromCharCode(34)+']');if(bar&&!listMode)bar.scrollIntoView({block:'nearest',inline:'nearest'});toastA(msg)
}
function formA(old=null,block=false,index=0,min=null){
 const edit=!!old
 block=edit?old.st==='block':block
 const date=ad.value||iso(now()), t=now(), local=t.getUTCHours()*60+t.getUTCMinutes()
 const defaultTime=local>1080&&date===iso(t)?Math.ceil(local/30)*30:1080
 const r=old||{id:'',staff:true,day:date,i:index,m:min??defaultTime,d:block?60:120,num:2,console:'PS4',st:block?'block':'booked',name:''}
 if(!edit&&min===null){
 const options=[]
 for(let m=720;m+r.d<=closing(date);m+=30)for(let i=0;i<places.length;i++)if(!conflictA({...r,i,m}))options.push({m,i})
 const fit=options.find(x=>x.m>=r.m)||options[0]
 if(fit)Object.assign(r,fit)
 }
 const opts=(values,selected)=>values.map(([k,v])=>`<option value="${k}" ${k==selected?'selected':''}>${v}</option>`).join('')
 const cancel=old?.st==='cancel',done=old?.st==='done'
 show(`<h2 id="title">${block?(edit?'Блокировка':'Закрыть место'):(edit?'Бронь № '+r.id:'Новая бронь')}</h2>
 <form class="aform" id="aform">
 <label>${block?'Причина':'Имя гостя'}<input id="personA" maxlength="45" value="${esc(r.name)}" placeholder="${block?'Уборка, ремонт':'Например, Алина'}"></label>
 <div class="pair"><label>Дата<input type="date" required id="dateA" value="${r.day}"></label><label>Место<select id="placeA">${opts(places.map((p,i)=>[i,labelA(i)]),r.i)}</select></label></div>
 <div class="pair"><label>Начало<select id="fromA"></select></label><label>Длительность<select id="durA">${opts([...new Set([...(block?[30,60]:[]),100,120,150,180,210,240,300,360,480,r.d].sort((a,b)=>a-b))].map(m=>[m,(m>=60?Math.floor(m/60)+' ч ':'')+(m%60?m%60+' мин':'')]),r.d)}</select></label></div>
 <div class="pair" ${block?'hidden':''}><label>Гостей<input type="number" min="1" max="16" required value="${r.num}" id="numA"></label><label>Приставка<select id="consoleA">${opts(modes.map(c=>[c,c]),r.console)}</select></label></div>
 <label ${block?'hidden':''}>Статус<select id="statusA">${opts(Object.entries(statusA).filter(([s])=>['booked','arrived','done'].includes(s)),r.st)}</select></label>
 <div class="row"><small id="rangeA"></small><b id="sumA"></b></div>
 <p id="errA" role="alert"></p>
 <button class="abtn primary" id="submitA">${cancel?'Восстановить бронь':block&&!edit?'Закрыть место':edit?'Сохранить изменения':'Создать бронь'}</button>
 ${edit&&!cancel&&!done?'<button class="dangerA" type="button" id="removeA">'+(block?'Снять блокировку':'Отменить бронь')+'</button>':''}
 </form>`)
 const field=id=>$('#'+id+'A'),from=field('from'),d=field('date'),dur=field('dur')
 function fillTimes(){
 const initial=+from.value||r.m
 let vals=[]
 for(let n=720;n<closing(d.value);n+=30)vals.push([n,clock(n)+(n>=1440?' (+1)':'')])
 from.innerHTML=opts(vals,initial)
 }
 fillTimes()
 function check(){
 const p={...r,day:d.value,i:+field('place').value,m:+from.value,d:+dur.value,num:block?1:+field('num').value,name:field('person').value.trim(),st:block?'block':field('status').value,console:field('console').value}
 const z=places[p.i][1],cap=zones[z][2]
 field('console').disabled=z===0
 if(!z)p.console=field('console').value='PS4'
 p.price=block?0:Math.max(p.num,zones[z][1])*2.5*p.d
 const other=conflictA(p)
 let error=''
 if(!d.value)error='Выберите дату.'
 else if(p.m+p.d>closing(p.day))error='Клуб закрывается в '+clock(closing(p.day))+'. Измените время или длительность.'
 else if(!Number.isInteger(p.num)||p.num<1||p.num>cap)error='Вместимость — до '+cap+' чел. Измените место или число гостей.'
 else if(other)error='Место занято с '+clock(other.m)+' до '+clock(other.m+other.d)+'. Выберите другое время или место.'
 field('sum').textContent=block?'':money(p.price)
 field('range').textContent=range(p)+(p.m+p.d>=1440?' · после полуночи':'')+' · до '+cap+' чел.'
 field('err').textContent=error
 field('submit').disabled=!!error
 return error?null:p
 }
 $('#aform').oninput=e=>{if(e.target===d)fillTimes();check()}
 $('#aform').onchange=check
 check()
 $('#aform').onsubmit=e=>{
 e.preventDefault()
 const p=check();if(!p)return
 if(!p.id)p.id='A'+Date.now().toString(36).toUpperCase()
 if(!p.name)p.name=block?'Закрыто':r.staff?'Гость':'Гость сайта'
 commitA(p,block?'Место закрыто':edit?'Изменения сохранены':'Бронь создана')
 }
 if($('#removeA'))$('#removeA').onclick=()=>{
 show(`<h2 id="title">${block?'Снять блокировку?':'Отменить бронь?'}</h2><p>${esc(nameA(r))} · ${labelA(r.i)}<br>${dateText(r.day)} · ${range(r)}</p><p>Место освободится на гостевой схеме.</p><div class="row"><button class="abtn" id="keepA">Назад</button><button class="abtn primary" id="yesA">${block?'Снять блокировку':'Да, отменить'}</button></div>`)
 $('#keepA').onclick=()=>formA(old)
 $('#yesA').onclick=()=>commitA({...r,st:'cancel',removedBlock:block},block?'Блокировка снята':'Бронь отменена')
 }
}
$('#add').onclick=()=>formA()
$('#block').onclick=()=>formA(null,true)
area.onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 if(btn.dataset.rec)formA(schedule(ad.value).find(r=>r.id===btn.dataset.rec))
 if(btn.dataset.slot){const [i,m]=btn.dataset.slot.split(',').map(Number);formA(null,false,i,m)}
}
