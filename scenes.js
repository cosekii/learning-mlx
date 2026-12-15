import {label,t} from './labels.js'
const ink='var(--ink)', muted='var(--muted)', orange='var(--orange)', teal='var(--teal)'
const paper='var(--card)', soft='var(--soft)', wash='var(--wash)', accent='var(--accent)'
const fmt=x=>Number(x.toFixed(3))
const text=(x,y,value,size=17,color=ink,weight=550)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="${weight}" fill="${color}">${label(value)}</text>`
const rect=(x,y,w,h,fill=paper,stroke='var(--line)',r=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`
const at=(x,y,draw)=>`<g transform="translate(${x} ${y})">${draw}</g>`
const appear=(delay,draw,dx=0,dy=10)=>`<g class="arrive" style="--delay:${delay}s;--dx:${dx}px;--dy:${dy}px">${draw}</g>`
const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const card=(x,y,w,t,active=false,size=18)=>rect(x-w/2,y-22,w,44,active?wash:paper,active?orange: 'var(--line)')+text(x,y+6,t,size,active?accent:ink)
const line=(d,c=muted,width=1.5,extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`
const route=(d,c=orange)=>line(d,c,2,'marker-end="url(#arrow)"')+line(d,paper,2,'class="running"')
const frame=(title,body)=>`<svg viewBox="0 0 500 280" class="film" role="img" aria-label="${title}">
  <defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L8 4L0 8Z" fill="${muted}"/></marker></defs>
  ${body}</svg>`

const bread=`<g stroke="#4b2c13" stroke-width="1.6" stroke-linejoin="round">
  <path fill="#dd7d28" d="M-19 12v-12Q-22-18-4-18H7Q20-18 20-5V9L10 17H-13Z"/>
  <path fill="#ffbd63" d="M-19 0Q-19-13-7-13T10 0V17H-19Z"/>
  <path fill="#fff0c4" d="M-15 0Q-14-10-5-9T6 0V13H-15Z"/>
  <path fill="none" d="M0-16q9 0 11 8m-3-8q6 1 8 6"/>
  <path stroke="#e3a451" stroke-linecap="round" d="M-9 2h1m6 5h1m-3-9h1"/></g>`
const milk=`<g stroke="#1c3d3c" stroke-width="1.5" stroke-linejoin="round">
  <path fill="#f5fffd" d="M-13-9l8-10H8l7 10v26l-7 4h-21Z"/>
  <path fill="#72beb8" d="M-13-9h21v30h-21Zm0 0 8-10H8L0-9Z"/>
  <path fill="#39938c" d="M8-9h7v26l-7 4Z"/>
  <path fill="#f7fffe" d="M-5-19v-4H8v4z"/><path d="M-3-3q-10 12 0 13 10-1 0-13" fill="white" stroke="none"/></g>`
const food=(x,y,type,scale=1)=>at(x,y,`<g transform="scale(${scale})">${type?milk:bread}</g>`)
const quantities=[[1,2],[3,1]], paid=[7,11]
export function bill(a,b){
  const totals=[a+2*b,3*a+b]
  const [r,s]=totals.map((v,i)=>v-paid[i])
  return {totals,loss:(r*r+s*s)/4,gradient:[(r+3*s)/2,(2*r+s)/2]}
}

export function simulate(rate) {
  let a=0,b=0
  return Array.from({length:11},()=>{
    const {loss,gradient,totals}=bill(a,b)
    const result={a,b,loss,totals}
    a-=rate*gradient[0]
    b-=rate*gradient[1]
    return result
  })
}

const receipt=i=>at(29+231*i,14,
  rect(0,0,211,248,paper,'var(--line)',5)+
  row(14,j=>line(`M${j*15+3} 248l6 -5 6 5`, 'var(--line)',1))+
  text(105,32,`早餐店  /  小票 ${i?'B':'A'}`,17)+line('M17 47H194',muted,1,'stroke-dasharray="4 5"')+
  quantities[i].map((n,j)=>appear(.16*(i*2+j),food(39,78+55*j,j,.84)+text(109,84+55*j,`${j?'牛奶':'面包'} × ${n}`)+text(177,84+55*j,'?',20,muted))).join('')+
  line('M17 167H194',muted,1,'stroke-dasharray="4 5"')+text(44,207,'实付',16,muted)+text(148,211,`${paid[i]} 元`,28,ink,700))

function amounts(values,limit=15){
  return row(2,i=>{
    const y=69+i*99, width=values[i]*345/limit, target=paid[i]*345/limit
    return text(41,y+6,i?'B':'A',21)+rect(78,y-14,345,28,soft,'none',6)+
      `<g class="grow">${rect(78,y-14,width,28,i?teal:orange,'none',6)}</g>`+
      line(`M${78+target} ${y-19}v38`,ink,2)+text(78+target,y+41,`实付 ${paid[i]} 元`,15,muted)+
      text(454,y+6,fmt(values[i]),17)
  })
}

export function guess(a,b){
  const {totals}=bill(a,b)
  return frame(t('调价后两张小票的预测与实付对比','Predicted and actual totals'),text(250,26,'A：1 个面包、2 盒牛奶　 B：3 个面包、1 盒牛奶',16,muted)+amounts(totals,20)+
    row(2,i=>{
      const d=totals[i]-paid[i]
      const delta=d===0?t('刚好对上！','Exact!'):t(`${d>0?'多':'少'} ${Math.abs(d)} 元`,`${d>0?'Over':'Short'} ¥${Math.abs(d)}`)
      return text(132+i*237,254,`${i?'B':'A'}  ${delta}`,19,d===0?teal:accent)
    }))
}
function start(s){
  if(!s)return appear(0,receipt(0),-22,-12)+appear(.35,receipt(1),22,-12)
  if(s<4){
    const i=s-2, [a,b]=quantities[i]
    return text(250,31,`小票 ${i?'B':'A'} · 试价：每样 2 元`,19)+
      row(a,k=>appear(.22*k,food(140+(k-(a-1)/2)*46,90,0)))+
      row(b,k=>appear(.65+.22*k,food(360+(k-(b-1)/2)*42,90,1)))+
      appear(1.1,card(140,156,157,`${a} × 2 = ${2*a}`)+text(250,163,'＋',24)+card(360,156,157,`${b} × 2 = ${2*b}`))+
      appear(1.9,route('M140 183Q140 225 197 225')+route('M360 183Q360 225 303 225'))+
      appear(2.4,card(250,225,96,`${2*(a+b)} 元`,true,20))
  }
  if(s===4)return text(250,32,'每行数量 × 同一份单价',19)+row(2,i=>{
    const y=99+100*i
    return appear(i*1.1,text(32,y+6,i?'B':'A')+food(78,y,0,.74)+text(132,y+7,`${quantities[i][0]} × 2`,21)+text(196,y+6,'＋')+
      food(244,y,1,.74)+text(300,y+7,`${quantities[i][1]} × 2`,21)+route(`M350 ${y}h31`))+
      appear(.65+i*1.1,card(432,y,84,i?'8 元':'6 元',true))
  })+text(250,264,'X 是数量表，w 是单价，X @ w 是两笔总价',16,muted)
  if(s===5)return text(250,27,'把试价归零 · 让 MLX 算',19)+
    card(98,91,155,'数量表 X')+card(98,183,155,'单价 0、0')+
    route('M178 91Q207 91 207 120')+route('M178 183Q207 183 207 151')+
    appear(.7,card(270,136,118,'X @ w',true,21),-20,0)+
    appear(1.5,text(270,189,'先记下做法',16,muted))+
    appear(2,route('M332 136H386')+text(360,112,'eval',15))+
    appear(2.6,card(438,136,96,'0、0',true)+text(250,249,'要读总价了，才需要算出两个数',17),-18,0)
  return text(250,32,'反复换单价，直到预测接近实付',19)+
    row(3,i=>appear(.7*i,card(86+164*i,115,136,['猜单价','算总价','看差额'][i],i===0)+
      (i<2?route(`M${157+164*i} 115h22`):''),-20,0))+
    appear(2,route('M414 143V202Q414 216 400 216H100Q86 216 86 202V144')+text(250,197,'再改一点',18,accent))
}

function array(s){
  if(s<2)return text(250,31,s?'店长：两人各买多少面包？':'收银员：A 买了什么？',19)+
    food(211,75,0,.85)+food(337,75,1,.85)+row(2,i=>text(104,135+i*64,i?'B':'A',20)+
      row(2,j=>appear(.32*(s?j*2+i:i*2+j),card(211+126*j,129+64*i,112,quantities[i][j],!(s?j:i),23),s?0:-26,s?-20:0)))+
    appear(1.5,text(250,260,s?'按列读：面包 1 个、3 个':'按行读：面包 1 个、牛奶 2 盒',17,accent))
  const prices=s>=4, trans=s===3
  const data=prices?[3,2]:[1,2,3,1]
  const order=prices?[0,1,0,1]:trans?[0,2,1,3]:[0,1,2,3]
  const x=i=>prices?180+140*i:94+104*i
  return text(250,25,prices?'只存一份价目表 · 元':'内存里的顺序不变 · 份',17,muted)+
    data.map((v,i)=>card(x(i),62,80,v,prices?i===0:i===2,20)).join('')+
    row(s===4?2:4,i=>{
      const j=order[i], tx=180+i%2*140, ty=157+Math.floor(i/2)*56
      const path=i>=2&&prices?`M${x(j)} 86q${j?91:-91} 63 ${j?48:-48} 120`:`M${x(j)} 86C${x(j)} 113 ${tx} 103 ${tx} ${ty-25}`
      return appear(i*.4,route(path,j%2?teal:orange))+appear(.45+i*.4,card(tx,ty,92,data[j],prices?j===0:j===2,20),x(j)-tx,62-ty)
    })+
    text(75,163,trans?'面包':'A')+(s===4?'':text(75,219,trans?'牛奶':'B'))+
    text(250,269,['向右走 1 格，向下走 2 格','向右走 2 格，向下走 1 格','给 A 用，也能给 B 用','换一张票，地址走 0 格'][s-2]??'价格存 2 个，读出 4 格',17,accent)
}

function graph(s){
  if(s<2)return text(250,30,'假设今天这两张票都算错了',18)+
    row(2,i=>appear(.45*i,card(126+i*248,91,204,i?'B   10 − 11 = −1':'A   8 − 7 = +1')+route(`M${126+248*i} 118v32`)))+
    appear(1.1,card(126,179,160,s?'1 × 1 = 1':'+1 元',true)+card(374,179,193,s?'(−1) × (−1) = 1':'−1 元',true))+
    appear(2,text(250,251,s?'罚分：1 + 1 = 2':'差额：+1 − 1 = 0，错误消失了',20,accent))
  if(s>=7)return text(250,28,'同一把尺子，两份报价',19)+row(2,i=>appear(i*.8,
    text(130+i*240,76,i?'猜 3 元、2 元':'猜 0 元、0 元',18)+card(130+i*240,126,184,i?'差 0、0 元':'差 −7、−11 元')+
    route(`M${130+i*240} 152v34`)+card(130+i*240,215,184,i?'损失 0':'损失 42.5',i===1)))
  const done=s===6
  return text(250,22,done?'求值：按依赖填入数字':'建图：先画路线，不急着算',17,muted)+
    card(106,67,156,'数量 × 单价',s===2)+
    (s>=3?card(394,67,156,'实付 7、11')+route('M106 93V124H158')+route('M394 93V124H342')+
      appear(done?.9:.2,card(250,124,174,done?'差 −7、−11':'预测 − 实付',s===3||done)):'')+
    (s>=4?appear(done?1.55:.45,route('M250 148v12')+card(250,185,174,done?'49、121':'分别平方',s===4||done)):'')+
    (s>=5?appear(done?2.45:.7,route('M250 209v13')+card(250,247,230,done?'85 ÷ 2 = 42.5':'求平均，再减半',true)):'')+
    (done?appear(.35,text(52,132,'0、0',17,accent)):'')
}

function grad(s){
  if(s<2)return text(250,26,`只给${s?'牛奶':'面包'}涨 0.01 元`,19)+food(250,76,s)+
    row(2,i=>appear(.6+i*.5,route(`M250 100L${128+244*i} 137`)+card(128+244*i,162,203,`${i?'B':'A'}  多 ${quantities[i][s]} 分钱`,true)))+
    appear(1.7,text(250,237,`损失 42.5 → ${s?'42.375125':'42.30025'}`,22,accent))
  if(s===2)return text(250,29,'从分数倒推：平方多 1 分，损失多多少？',18)+
    card(250,230,176,'损失')+route('M250 204V171')+
    appear(.5,card(250,145,198,'减半：乘 ½',true),0,30)+
    row(2,i=>appear(1.35,route(`M250 120L${125+250*i} 88`)+card(125+250*i,62,190,`${i?'B':'A'}  再乘 ½ = ¼`,true),0,38))
  if(s===3)return rect(66,58,155,155,wash,orange,0)+text(143,133,'边长 7',18)+text(143,160,'面积 49',17)+
    appear(.4,rect(222,58,16,155,orange,'none',0),-16,0)+appear(1,rect(66,214,155,16,orange,'none',0),0,-16)+
    appear(1.45,rect(222,214,16,16,teal,'none',0))+
    text(354,90,'两条窄边',20)+text(354,129,'7 + 7 = 14',22,accent)+text(354,169,'变化率约看两条边',16,muted)+
    text(250,264,'示意：变化越小，角上的小方块越不重要',16)
  if(s===4)return text(250,26,'每张票：差额 × 2 × ¼',20)+row(2,i=>{
    const y=95+90*i
    return text(25,y+6,i?'B':'A')+card(95,y,102,i?'−11':'−7')+
      appear(.5+i*.6,route(`M150 ${y}h38`)+card(249,y,111,i?'−22':'−14'))+
      appear(1.1+i*.6,route(`M309 ${y}h38`)+card(412,y,117,i?'−5.5':'−3.5',true))
  })+text(250,253,'涨一点能减分，方向记作负号',17,accent)
  if(s===5)return row(2,j=>at(130+j*240,0,food(0,37,j,.9)+
    row(2,i=>appear(.5*(j*2+i),card(0,94+i*55,190,`${i?'B':'A'}   ${quantities[i][j]} × (${i?'−5.5':'−3.5'})`)))+
    appear(1.2+j,route('M0 174v23')+card(0,223,156,j?'−12.5':'−20',true))))+text(250,269,'同一种商品，两张小票的影响相加',16,muted)
  if(s===6)return text(250,29,'涨一分钱，损失会降多少？',19)+text(221,77,'梯度估算',16,muted)+text(390,77,'实际试价',16,muted)+
    row(2,i=>appear(i*.8,food(72,129+71*i,i)+card(221,129+71*i,132,i?'0.125':'0.2',true)+card(390,129+71*i,152,i?'0.124875':'0.19975')))+text(250,262,'估算 = 梯度的大小 × 0.01',17)
  return text(250,30,'起点：两种单价都是 0',19)+row(2,i=>at(0,93+i*92,
    food(43,0,i,.85)+text(112,6,i?'−12.5':'−20',21)+
    `<g class="grow">${rect(174,-12,i?155:248,24,i?teal:orange,'none')}</g>`+
    appear(1,text(259,38,'单价往上调 ↑',16,muted))))+text(250,268,'条越长，在这里对损失的影响越大',16)
}

export function chart(rate,step){
  const rows=simulate(rate)
  const max=Math.max(...rows.map(v=>v.loss)), current=rows[step]
  const x=i=>78+i*39, y=v=>174-v.loss/max*125
  return frame(t('每次调价后的损失，纵轴随学习率缩放','Loss per update, scaled to the learning rate'),
    text(250,22,'损失越低，报价越准',17)+
    line('M78 49H468M78 174H468','var(--line)')+
    text(38,55,fmt(max),14,muted)+text(50,178,'0',15,muted)+
    line('M'+rows.map((v,i)=>`${x(i)} ${y(v)}`).join('L'),orange,3,'pathLength="1" class="trace"')+
    rows.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="${step===i?7:3}" fill="${step===i?ink:orange}"/>`).join('')+
    text(78,197,'0',14,muted)+text(468,197,'10',14,muted)+text(260,198,t(`已更新 ${step} 次`,`Updates: ${step}`),16)+
    text(250,232,t(`面包 ${fmt(current.a)} 元　牛奶 ${fmt(current.b)} 元`,`Bread ¥${fmt(current.a)}    Milk ¥${fmt(current.b)}`),17)+
    text(250,264,`损失 ${Number(current.loss.toPrecision(5))}`,19,accent))
}

function train(s){
  if(s===0)return text(250,28,'如果一步走完',20)+
    card(124,96,195,'面包 20 元')+card(376,96,195,'牛奶 12.5 元')+
    appear(.7,text(250,167,'A：20 + 2 × 12.5 = 45 元',21))+
    appear(1.4,card(250,230,262,'比 7 元多了 38 元',true,20))
  if(s===1)return text(250,36,'新单价 = 原单价 − 学习率 × 梯度',18)+row(2,i=>{
    const y=106+i*94
    return food(47,y,i)+appear(.4*i,card(204,y,218,`0 − 0.1 × (${i?'−12.5':'−20'})`))+
      appear(.7+i*.65,route(`M318 ${y}h35`)+card(420,y,120,i?'1.25 元':'2 元',true))
  })
  if(s===2)return text(250,26,'第一次调价后 · 元',18)+amounts([4.5,7.25])+appear(1,text(250,260,'损失 42.5 → 5.078125',21,accent))
  if(s===3){
    const rows=simulate(.1)
    return text(250,25,'学习率 0.1 · 竖线是实付',18)+row(2,j=>{
      const y=84+j*85
      return text(40,y+5,j?'B':'A')+rect(78,y-14,345,28,soft,'none')+
        row(5,i=>appear(i*.72,rect(78,y-14,rows[i].totals[j]*28,28,j?teal:orange,'none'),0,0))+
        line(`M${78+paid[j]*28} ${y-20}v40`,ink,2)+text(451,y+5,paid[j]+' 元',17)
    })+row(5,i=>appear(i*.72,card(60+95*i,240,80,t(`第 ${i} 轮`,`Step ${i}`),i===4,16)))
  }
  return text(250,26,'第十轮后 · 试一张新订单',19)+food(120,87,0)+food(165,87,0)+text(242,96,'＋',25)+food(332,86,1)+
    appear(.7,text(250,158,'2 × 3.024 + 1 × 1.961',23))+
    appear(1.5,card(250,217,237,'预测约 8.01 元',true,21))+text(250,269,'按真实单价：2 × 3 + 2 = 8 元',16,muted)
}

function schedule(s){
  if(s<2)return text(250,30,'共用一块订单板',20)+
    card(82,133,117,'收银员')+route('M145 133h26')+rect(176,66,148,136)+
    food(211,105,0,.7)+food(211,160,1,.7)+text(271,110,'× 1')+text(271,166,s?'× 2':'× ?')+
    (s?appear(.7,route('M327 133h30')+card(423,133,114,'厨房接单',true),-20,0):card(421,133,111,'厨房等候'))+
    appear(.9,text(250,252,s?'数量写完 ✓　可以开始备餐':'数量没写完，先准备空袋子',18,accent))
  const done=s>=6
  return text(250,25,s<4?'先分配任务，还没开工':done?'两次交接，最后读出结果':'沿着箭头等上一项完成',18)+
    text(36,82,'CPU',17)+text(36,202,'GPU',17)+
    line('M68 76H482M68 196H482','var(--line)',2)+
    card(129,76,112,done?'0、0':'算总价',s===2||s===4)+
    (s>=3?card(260,196,137,done?'−7、−11':'减实付',s===3||s===4):'')+
    (s>=4?appear(.4,route('M130 103V150Q130 196 187 196')+text(182,137,'Fence',16,accent)):'')+
    (s>=5?appear(.85,route('M335 196Q403 196 403 143V103',teal)+text(350,137,'Event',16,teal)+
      card(403,76,147,done?'49、121':'分别平方',true)):'')+
    text(250,263,['先记下算总价的任务','第二项要等第一项','第一轮提交 · 不必等结果','第二轮需要前一轮的结果','同步等待结束'][s-2]??'能读到数值，才算交接完成',16,muted)
}

function backend(s){
  if(s>=5)return text(250,25,'同样的数量表，配不同的价格表',18)+row(2,i=>at(0,95+108*i,
    card(76,0,124,i?'两家店':'一家店')+route('M143 0H182')+
    appear(.6+i*.5,card(253,0,130,i?'两列答案':'一列答案',true)+route('M322 0H355')+card(414,0,107,i?'GEMM':'GEMV'))))
  const cols=s===0?1:2
  const prices=[[3,2],[2,3]]
  return text(250,23,'顾客 × 门店',18)+row(cols,j=>{
    const x=240+j*155
    return text(x,57,j?'分店':'总店',16)+card(x,88,121,prices[j].join('、'),s===j+2)
  })+text(86,86,'面包、牛奶',15,muted)+row(2,i=>{
    const y=147+52*i
    return card(86,y,135,`${i?'B':'A'}　${quantities[i].join('、')}`,s===4?i===1:s>1&&i===0)+row(cols,j=>{
      const [a,b]=prices[j]
      const filled=s===0||s===4||(i===0&&s>=2+j)
      return appear(.25*(2*i+j),card(240+j*155,y,121,filled?bill(a,b).totals[i]+' 元':'?',filled),0,-22)
    })
  })+text(250,261,['两张票 × 一家店 = 两个总价','两张票 × 两家店 = 四个总价','A × 总店：1 × 3 + 2 × 2 = 7','A × 分店：1 × 2 + 2 × 3 = 8','B × 总店 = 11　 B × 分店 = 9'][s],18,accent)
}

function compile(s){
  const fresh=s>=4
  const vals=fresh?['−2.5','6.25','3.125']:['−7','49','24.5']
  return text(250,26,`小票 A · 预测 ${fresh?'4.5':'0'} 元，实付 7 元`,19)+
    (s>0?rect(25,63,450,102,wash,orange,16):'')+
    row(3,i=>{
      const x=100+150*i
      return appear(i*.5,card(x,112,109,['求差','平方','减半'][i])+(i<2?route(`M${x+59} 112h32`):''),-14,0)+
        (s===0||i===2?appear(.5+i*.6,route(`M${x} 156v28`)+card(x,211,110,vals[i],true),0,-44):'')
    })+
    (s>0?text(163,212,s===2?'第一次输入时整理步骤':fresh?'沿用做法，代入新数':'中间两张表可以省掉',16,muted):'')+
    appear(2,text(250,269,['三次写出','只写最后的答案','编译：先准备好入口','融合示意：一次写出','新结果是 3.125'][s]??'求值后，两个结果都能读取',17,accent))
}

export function attention(alt=false,s=0){
  const percent=alt?27:73
  return frame(t('牛奶和面包各占多少份量','Attention shares for milk and bread'),text(250,25,s===0?`再加一${alt?'个':'盒'}`:'查询 Q = [1, 0] · 线索是“盒”',20)+
    row(2,i=>{
      const y=91+i*96
      const p=i?100-percent:percent
      return food(42,y,i?0:1)+text(108,y+6,i?'面包':'牛奶',18)+
        (s<3?appear(i*.5,card(228,y,127,s===0?(i?'个':'盒'):(i?'K [0, 1]':'K [1, 0]'),p>50)+route(`M296 ${y}h42`)+
          card(410,y,122,s===0?(p>50?'更相关':'较少关注'):s===1?(i?'V [0, 2]':'V [2, 0]'):(i?'得分 0':'得分 1'),p>50,16)):
          `<g class="grow">${rect(160,y-14,2.65*p,28,i?orange:teal,'none')}</g>`+text(416,y+6,`${p}%`,19))
    })+appear(.95,text(250,262,['同一句话，换一个量词','键 K 用来比对，值 V 用来取信息','相乘再加总，牛奶得分更高','2.72 ÷ (2.72 + 1) ≈ 73%','[2 × 0.731, 2 × 0.269] ≈ [1.462, 0.538]'][s],17,accent)))
}

function infer(s){
  if(s===5)return text(250,35,'保留旧信息，只加新位置',20)+row(3,i=>appear(i*.85,at(101+i*149,0,
    text(0,83,['牛奶','面包','新位置'][i],17)+card(0,127,120,'键 K',i===2)+card(0,182,120,'值 V',i===2)),0,-18))+
    text(168,247,'沿用缓存',17,muted)+appear(1.7,text(399,247,'追加',17,accent))
  return row(2,i=>at(0,83+i*121,food(43,0,i)+card(143,0,113,i?'相关性':'购买数量')+
    text(228,6,'×',20)+card(300,0,102,i?'信息':'单价')+route('M355 0h30')+
    appear(.7+i*.65,card(435,0,88,i?'混合':'合计',true),-30,0)))+text(250,27,'两种加权求和',18)
}

export function executionMap(){
  return frame(t('从 Python 的矩阵乘法到 C++ 建图和后端执行。CPU 与 GPU 两条路径二选一。','Python matmul, C++ graph and execution on the CPU or GPU'),
    card(250,25,286,'Python   ·   X @ w',true)+
    appear(.5,route('M250 49v17')+card(250,91,320,'ops.cpp   ·   构建 Matmul 节点'))+
    appear(1,route('M250 116v17')+card(250,158,380,'transforms.cpp   ·   eval_impl 排好顺序'))+
    appear(1.55,route('M180 183L120 218')+route('M320 183L380 218')+
      text(250,211,'二选一',16,muted)+card(120,244,206,'CPU · eval_cpu')+card(380,244,206,'GPU · eval_gpu')))
}

const heading=t=>text(250,26,t,18)
const result=t=>appear(1.5,text(250,263,t,18,accent,650))
const chain=(y,labels,until=labels.length-1)=>row(labels.length,i=>{
  const w=480/labels.length,x=10+w*(i+.5)
  return appear(i*.34,card(x,y,w-26,labels[i],i<=until,16)+
    (i?line(`M${x-w/2-11} ${y}h20`,i<=until?orange:muted,1.6,'marker-end="url(#arrow)"'):''),-12,0)
})

function dims(k){
  const n=k+2
  return heading('形状检查 · 先对齐商品数')+
    card(92,78,138,`w  (${n},)`)+route('M166 78H318')+text(242,62,'ExpandDims',16)+
    appear(.4,card(403,78,149,`(${n}, 1)`,true))+
    appear(.8,text(96,147,'X  (2, 2)',21)+text(211,147,'@',21)+text(318,147,`(${n}, 1)`,21)+
      line('M126 156V169H300V156',k?accent:teal,2))+
    appear(1.1,text(250,205,k?'2 种商品 ≠ 3 个单价':'2 种商品 = 2 个单价',18,k?accent:teal))+
    result(k?'ValueError · 还没进入计算':'Matmul (2, 1)   →   Squeeze (2,)')
}

function request(k){
  return heading(k?'mx.eval(p)':'p.shape')+
    chain(83,['Python @','matmul','数组 p'])+
    text(250,141,'已知形状 (2,)',18,accent)+
    (k?appear(.7,route('M410 110V151H88V175')):'')+
    appear(.85,chain(203,['eval_impl','CPU 或 GPU','[0, 0]'],k?2:-1))+
    result(k?'等待计算完成，读到两笔总价':'只读形状，下面的任务还没提交')
}

function offset(k){
  const data=k===2?[3,2]:[1,2,3,1],stride=[2,1,0][k],col=[1,2,1][k]
  const x=i=>250+(i-(data.length-1)/2)*111
  return heading(`行步长 ${stride}　列步长 ${col}`)+
    row(data.length,i=>text(x(i),62,`偏移 ${i}`,15,muted)+card(x(i),95,86,data[i],i===stride))+
    row(4,i=>card(208+i%2*86,162+Math.floor(i/2)*49,74,data[Math.floor(i/2)*stride+i%2*col],i===2))+
    appear(.5,route(`M166 211H118V131H${x(stride)}V120`))+
    result(`1 × ${stride} + 0 × ${col} = ${stride}　${t('读到','read')} ${data[stride]}`)
}

function pair(k){
  const totals=bill(3,2).totals
  return heading(k?'(2,) − (2,) → (2,)':'(2, 1) − (2,) → (2, 2)')+
    row(2,j=>text(222+164*j,77,`实付 ${paid[j]}`,17,muted))+
    row(2,i=>text(74,127+70*i,`预测 ${totals[i]}`)+row(2,j=>{
      const x=222+j*164,y=121+i*70
      if(k&&i!==j)return line(`M${x-22} ${y}h44`,'var(--line)',2)
      return appear((i*2+j)*.3,card(x,y,134,`${totals[i]} − ${paid[j]} = ${totals[i]-paid[j]}`,i!==j))
    }))+result(k?'对应相减，差额 [0, 0]':'橙色两格：拿别人的实付来对账')
}

function mean(){
  return heading('从 mx.square(r) 的结果开始')+
    ['Sum','Squeeze','Multiply','Multiply'].map((op,i)=>appear(i*.35,at(0,65+50*i,
      text(90,6,op,17)+card(245,0,134,['[49, 121]','[170]','170 × ½','85 × ½'][i],i===3)+
      route('M318 0H362')+card(423,0,106,['[170]','170','85','42.5'][i],i===3)))).join('')+
    result('前 3 步是 mean，最后一步是乘 0.5')
}

function target(k){
  return heading(k?'从 value 往回找':'从 p 往回找')+
    row(4,i=>text(70+120*i,67,['p','r','q','value'][i],18,i===0||k?accent:muted))+
    (k?row(3,i=>appear(.24*(2-i),route(`M${169+i*120} 84h-78`))):'')+
    appear(.7,chain(125,['总价','差额','平方','损失'],k?3:0))+
    row(4,i=>appear(.85+i*.25,text(70+120*i,202,i===0||k?['[0, 0]','[−7, −11]','[49, 121]','42.5'][i]:'未求值',17,i===0||k?ink:muted)))+
    result(k?'依赖齐了，按正向顺序算到损失':'只到预测为止，不用读实付')
}

function vjp(){
  return heading('Matmul::vjp　从小票倒推单价')+
    text(118,65,'数量表 X.T',17,muted)+text(280,65,'每票的影响',17,muted)+text(430,65,'梯度',17,muted)+
    rect(228,88,104,116)+text(204,153,'@',20)+text(356,153,'=',20)+
    row(2,j=>at(0,112+68*j,food(32,0,j,.7)+
      appear(j*.5,card(122,0,115,quantities.map(q=>q[j]).join('　'),true),0,-20)+
      text(280,6,j?'B  −5.5':'A  −3.5')+appear(.8+j*.45,card(433,0,97,j?'−12.5':'−20',true))))+
    result('面包这一行：1 × (−3.5) + 3 × (−5.5) = −20')
}

function reduce(k){
  return heading(`损失 = ½ × ${k?'sum 求和':'mean 平均'}（差额的平方）`)+
    row(2,i=>{
      const factor=k?2*(i+1):1
      return at(0,93+i*95,row(2*(i+1),j=>appear(.23*j,card(42+59*j,0,52,j%2?'B':'A',j>=2)))+
        appear(.85,route('M255 0h30')+card(390,0,187,`[${bill(0,0).gradient.map(g=>g*factor).join(', ')}]`,true)))
    })+result(k?'两张变四张，梯度也翻倍':'两张变四张，平均以后梯度不变')
}

function log(){
  const rows=simulate(.1)
  return heading('同一行输出，两代价格')+
    text(98,78,'本轮损失',17,muted)+text(371,78,'更新后的 w',17,muted)+
    row(2,i=>appear(i*.95,at(0,122+i*88,card(98,0,157,rows[i].loss,i===1)+
      route('M183 0h78')+card(371,0,205,`[${rows[i+1].a}, ${rows[i+1].b}]`,i===0))))+
    appear(.6,route('M371 147V165H98V184'))+result('上一轮的新价格，决定下一轮的损失')
}

function roots(k){
  return heading(k?'mx.eval(value, w)':'mx.eval(value)')+
    card(83,140,118,'差额 r',true)+route('M146 140Q175 140 175 82H195')+
    appear(.35,card(291,82,180,'损失 value',true)+text(432,89,'42.5',18,accent))+
    (k?route('M146 140Q175 140 175 193H195'):line('M146 140Q175 140 175 193H195',muted))+
    appear(.7,card(262,193,118,'梯度 g',!!k)+route('M326 193h29')+card(419,193,118,'新价格 w',!!k))+
    result(k?'两个目标都完成，新价格 [2, 1.25]':'取得损失，不保证下面的更新已完成')
}

function status(){
  return heading('跟踪数组 r · 从建图到能读')+
    ['unscheduled','evaluated','available'].map((state,i)=>appear(.63*i,at(0,72+i*72,
      card(134,0,191,state,i===1)+text(355,6,['只记了减法','后端已接手','数值可以读'][i])+
      (i<2?route('M134 25v20'):'')))).join('')+result('evaluated 仍可能要等设备完成')
}

function event(k){
  return heading('第二次提交 · CPU 要用 GPU 的结果')+
    text(51,87,'GPU')+text(51,184,'CPU')+
    rect(97,59,k?108:224,44,soft)+text(k?151:209,87,'算差额 r')+
    line('M236 45V221',muted,1.4,'stroke-dasharray="5 5"')+text(236,240,'提交平方',15,muted)+
    appear(.35,route(`M${k?205:321} 104V137H${k?244:330}V155`))+
    (k?'':appear(.45,rect(237,156,85,44,wash,orange)+text(279,184,'等 r',16,accent)))+
    appear(k?.45:1.25,card(k?303:386,178,121,'算平方',true),-15,0)+
    result(k?'Event 已完成，直接往下算':'Event 未完成，先等差额写好')
}

function sizes(k){
  const m=k?2:1,n=k===2?2:1
  return heading(t(`M = ${m} 张票　K = 2 种商品　N = ${n} 家店`,`Orders: ${m}    Items: 2    Stores: ${n}`))+
    [[m,2],[2,n],[m,n]].map(([r,c],i)=>at(88+162*i,0,
      text(0,73,['数量','价格','总价'][i],17,muted)+
      row(r,j=>row(c,h=>appear(i*.45+j*.18+h*.15,card((h-(c-1)/2)*60,140+(j-(r-1)/2)*50,54,
        [quantities,[[3,2],[2,3]],[[7,8],[11,9]]][i][j][h],i===2))))+
      text(0,221,`${r} × ${c}`,17)+(i?text(-81,146,i===1?'@':'=',22):''))).join('')+
    result(t(`${m*n} 格答案 × 每格 2 次乘法 = ${m*n*2} 次乘法`,`${m*n} × 2 = ${m*n*2} multiplications`))
}

function metal(k){
  return heading(`Matmul::eval_gpu　M = ${k?2:1}　N = ${k===2?2:1}`)+
    ['M = N = 1','min(M, N) = 1','其余情况'].map((cond,i)=>appear(.42*i,at(0,72+65*i,
      card(132,0,189,cond,i===k)+
      (i<k?route('M132 23v16'):'')+(i===k?route('M230 0h48'):'')+
      card(382,0,189,['dot_product','gemv','steel_matmul'][i],i===k,17)))).join('')+
    result(['点积 · 只算一个数','矩阵乘向量 · 算出一列','矩阵乘矩阵 · 算出整张表'][k])
}

function traffic(k){
  const n=[2,1024,1048576][k]
  const bytes=v=>v>=1048576?`${v/1048576} MiB`:v>=1024?`${v/1024} KiB`:`${v} B`
  return heading('只数中间表 · 每个数 4 字节')+
    chain(76,['减实付','平方','减半'])+
    row(2,i=>at(170+i*160,0,appear(i*.5,route('M-73 102V134H-38V161')+text(-47,125,'写',16,accent))+
      appear(.25+i*.5,card(0,187,145,`${i?'平方':'差额'} ${bytes(4*n)}`,true,16))+
      appear(.55+i*.5,route('M38 161V134H73V102',teal)+text(47,125,'读',16,teal))))+
    result(`${t('融合后可省：4 趟','Potential savings: 4')} × ${bytes(4*n)} = ${bytes(n*16)}`)
}

function cache(k){
  return heading('默认编译缓存 · 对照两次输入')+
    text(221,72,'上次',17,muted)+text(393,72,'这次',17,muted)+
    ['票数','类型'].map((name,i)=>at(0,112+62*i,text(69,6,name)+card(221,0,147,i?'float32':'2')+
      appear(i*.5,card(393,0,147,i?k===2?'float16':'float32':k===1?'3':'2',k===i+1)))).join('')+
    result(k?'不匹配 · 需要为新输入准备另一版':'缓存命中 · 代入新金额，重新算分')
}

function slots(k){
  return heading('四格容量 · 只读已写入的位置')+
    card(250,72,127,`查询 Q${k?'₃':'₂'}`,true)+
    row(4,i=>at(82+i*112,0,(i<k+2?appear(.25*i,route(`M${168-i*112} 96L0 131`)):'')+
      row(2,j=>appear(i===2?.6:0,card(0,157+51*j,94,i<k+2?`${j?'V':'K'}${i+1}`:'空',i===2&&!!k)))))+
    result(k?'新算 1 对 K、V，读取 3 对，不再用旧 Q':'读前 2 对 K、V，后 2 格不参与')
}

function kvBytes(k){
  const n=[1,1024,8192][k]
  return heading('一段对话 · 32 层 × 每层 8 组')+
    row(2,j=>at(130+j*240,0,card(0,78,194,`${j?'V':'K'} · 128 个数`,true)+
      appear(.4,route('M0 103v18')+text(0,146,'每组 256 字节',17))))+
    appear(.85,card(250,197,405,'32 × 8 × (256 + 256) = 128 KiB',true))+
    result(`${n.toLocaleString('en-US')} × 128 KiB = ${['128 KiB','128 MiB','1 GiB'][k]}`)
}

function dtype(k){
  return heading('形状一致 · 只改变 w 的数据类型')+
    card(132,77,184,'X   int32')+card(368,77,184,k?'w   float32':'w   int32',true)+
    appear(.3,route('M132 103L187 137')+route('M368 103L313 137'))+
    appear(.65,card(250,162,248,k?'共同类型   float32':'共同类型   int32',true))+
    appear(1.05,route('M250 189v29'))+
    result(k?'转换 X   →   Matmul   →   [7, 11]':'ValueError · 没有创建乘法节点')
}

function broadcast(k){
  const p=k===1?[9,9]:paid
  const diffs=p.flatMap((v,i)=>k===2?[v-paid[i]]:paid.map(y=>v-y))
  const squares=diffs.map(v=>v*v)
  const mean=squares.reduce((a,b)=>a+b)/squares.length
  return heading(`预测 [${p.join(', ')}]　实付 [7, 11]`)+
    ['差额','平方'].map((label,i)=>at(0,91+i*93,
      text(49,6,label,17,muted)+row(diffs.length,j=>{
        const x=287+(j-(diffs.length-1)/2)*100
        return appear(.2*j+.7*i,(i?route(`M${x} -66v39`):'')+
          card(x,0,80,i?squares[j]:diffs[j],diffs[j]!==0,20))
      }))).join('')+result(`${t('平均','Mean')} = (${squares.join(' + ')}) ÷ ${squares.length} = ${mean}`)
}

function shared(k){
  return heading(k?'p = X @ w　两处都用 p':'每个分支各写一次 X @ w')+
    card(69,140,105,'X、w')+
    (k?route('M126 140h40')+card(245,140,146,'Matmul',true):'')+
    row(2,i=>{
      const y=i?202:78
      return appear(.35+i*.45,(k?route(`M321 140L363 ${y}`):
        route(`M126 140L163 ${y}`)+card(243,y,147,'Matmul',true)+route(`M320 ${y}h41`))+
        card(428,y,125,i?'预测平方':'减实付'))
    })+result(`图中 ${k?1:2} 个 Matmul　→　2 个输出`)
}

function paths(k){
  return heading('前向完全相同： (−7) × (−7) = 49')+
    card(250,79,126,'乘法')+
    row(2,i=>{
      const x=i?383:117,blocked=i&&k
      return appear(.32+i*.4,route(`M${i?288:212} 104L${x} 135`)+
        card(x,161,181,blocked?'截断：0':`${i?'右':'左'}路：−7`,!blocked)+
        (blocked?'':route(`M${x} 186L${i?290:210} 215`)))
    })+appear(1.25,card(250,240,249,k?'梯度 −7 + 0 = −7':'梯度 −7 − 7 = −14',true))
}

function sgd(k){
  return heading(k?'nn.Linear(2, 1, bias=False)':'手写参数 w · 两个权重')+
    ['参数','梯度','更新后'].map((label,i)=>{
      const v=['0, 0','−20, −12.5','2, 1.25'][i]
      return appear(i*.48,at(0,70+64*i,text(51,6,label,16,muted)+
        text(181,6,(k?['model.weight','grads[“weight”]','opt.update']:['w','grad(loss)','w − 0.1 × g'])[i],16)+
        card(381,0,197,k?`[[${v}]]`:`[${v}]`,i===2)+
        (i<2?route('M381 24v14'):'')))
    }).join('')+result('更新后重新算损失：5.078125')
}

function wait(k){
  return heading('同一个 r = [−7, −11]，两次请求结果')+
    text(157,71,'第一次',16,muted)+text(385,71,'第二次',16,muted)+
    text(38,122,'提交',16)+text(38,207,'等待',16)+
    card(157,116,153,'Square',true)+
    appear(.42,k===2?route('M236 116L310 177'):route('M157 142v34')+card(157,201,153,'完成'))+
    appear(.85,card(385,116,175,k===1?'新 Square':'没有新任务',k===1)+
      (k===1?route('M385 142v34'):'')+card(385,201,175,k===1?'等新结果':'等原结果',true))+
    result(`${k===1?2:1} 次提交平方任务　·　读到 [49, 121]`)
}

function layout(k){
  const values=[[1,2,3,1],[1,3,2,1],[1,0,2,0,3,0,1,0]][k]
  const [r,c]=[[2,1],[1,2],[4,2]][k]
  return heading(t(`行步长 ${r}，列步长 ${c}　·　逻辑形状 (2, 2)`,`Strides (${r}, ${c}) · shape (2, 2)`))+
    values.map((v,i)=>card(250+(i-(values.length-1)/2)*58,77,49,v||'·',!!v,20)).join('')+
    row(4,i=>{
      const index=Math.floor(i/2)*r+(i%2)*c
      const x=250+(index-(values.length-1)/2)*58
      return appear(.28*i,route(`M${x} 103L${124+i*84} 151`)+card(124+i*84,178,70,values[index],k===2))
    })+result(['直接按行读','用转置标记读，无需复制','先复制成连续的 4 个数'][k])
}

function outputs(k){
  return heading(k?'编译后 · 一个融合节点':'编译前 · 四个操作节点')+
    (k?rect(18,40,464,129,wash,orange)+text(98,81,'Compiled',16,accent):'')+
    card(97,132,118,'减法')+
    appear(.28,route('M161 132h26')+card(248,132,112,'平方'))+
    appear(.54,card(248,76,112,'广播 ½')+route('M308 76H408V106'))+
    appear(.82,route('M309 132h37')+card(408,132,115,'乘法'))+
    (k===2?appear(1,route('M97 158v29')+card(121,215,199,'差额 [−7, −11]',true)):'')+
    appear(1.15,route('M408 158v29')+card(362,215,228,'分数 [24.5, 60.5]',true))+
    result(`${k?1:4} 个节点　·　${k===2?2:1} 份输出`)
}

function prefix(k){
  const scores=k?[1,0,1,0]:[1,0,1]
  const total=scores.reduce((sum,v)=>sum+Math.exp(v),0)
  return heading('每格的得分 → 指数 → 注意力占比')+
    row(4,i=>{
      const x=70+i*120,used=i<scores.length
      if(!used)return text(x,121,'不读',17,muted)
      const weight=Math.exp(scores[i])/total
      return appear(i*.2,card(x,70,89,`分数 ${scores[i]}`,i===3,16)+
        text(x,128,scores[i]?'2.718':'1',17)+
        `<g class="grow">${rect(x-48,149,weight*222,15,i===3?orange:teal,'none',4)}</g>`+
        text(x,196,`${(weight*100).toFixed(2)}%`,18,i===3?accent:ink))
    })+result(`${t('输出','Output')} [${fmt(4*Math.E/total)}, ${fmt(2/total)}] · ${t('分母','sum')} ${fmt(total)}`)
}

function diagram(body){
  const description=Array.from(body.matchAll(/<text [^>]+>([^<]+)<\/text>/g),m=>m[1]).join(t('，',', '))
  return frame(description,body)
}

// The same 64 prices appear first as one vector, then as a row per store.
function inventory(k){
  const n=k?1024:1
  return heading(`X (${n}, 64)    @    w (64,)    →    p (${n},)`)+
    row(k?6:1,i=>appear(i*.13,
      row(8,j=>rect(23+j*21,(k?60:120)+i*24,18,18,teal,'none',3))+
      rect(405,(k?60:120)+i*24,64,18,teal,'none',3)))+
    text(222,136,'@',24)+row(6,i=>appear(i*.09,rect(269,60+24*i,54,18,orange,'none',3)))+
    route('M343 130h42')+text(106,225,k?'256 KiB':'256 B')+text(296,225,'256 B',18,accent)+
    text(437,225,k?'4 KiB':'4 B')+result('w = 64 × 4 B = 256 B')
}
function selectRows(k){
  return heading('W  ·  1,024 × 64  ·  256 KiB')+
    row(8,i=>{
      const hit=!k||i===1||i===6
      return text(43,59+i*23,['0','1','2','…','…','1021','1022','1023'][i],13,muted)+
        row(7,j=>rect(75+j*29,46+i*23,25,17,hit?orange:soft,'none',3))+
        (hit?appear(.15*i,route(`M286 ${55+i*23}h66`)+rect(363,46+i*23,103,17,teal,'none',3),-40,0):'')
    })+result(k?'2 × 64 × 4 B = 512 B':'1,024 × 64 × 4 B = 256 KiB')
}
function report(k){
  return heading(k?'print(value.item())   →   p.tolist()':'p.tolist()')+
    card(80,92,124,'X @ w',true)+route('M144 92h45')+
    appear(.3,card(253,92,120,'p = [0, 0]',true))+
    appear(k?1.9:.55,route('M316 92h36')+card(416,92,120,'[0, 0]',true))+
    appear(.65,line('M253 117v32H80v25',k?orange:muted)+chain(201,['p − y','square',k?'loss = 42.5':'loss …'],k?2:-1))+
    appear(k?2.2:1,text(250,263,k?'value ✓   →   p ✓':'p ✓    value …',18,accent))
}
function passes(k){
  const n=k?64:2
  return heading(k?'w (64,)':'w (2,)')+text(250,60,'loss(w)   +   loss(w + δᵢ)',17,muted)+
    row(n+1,i=>appear(.015*i,rect(26+i*448/(n+1),76,448/(n+1)-2,39,i?orange:teal,'none',2)))+
    text(250,143,`1 + ${n} = ${n+1}`,19,accent)+
    appear(1,card(128,200,215,'→ loss(w)',true)+card(372,200,215,'← grad(w)',true))+
    result('mx.value_and_grad  ·  1 →  +  1 ←')
}
function precision(k){
  return heading(`float${k?16:32}   ·   w = 2 × ${k?2:4} B`)+
    row(2,i=>appear(i*.25,food(55,78+62*i,i)+card(157,78+62*i,130,`${2-i} × w${i?'₁':'₀'}`)))+
    appear(.55,route('M228 78L292 106')+route('M228 140L292 111')+
      card(386,110,171,k?'8.0078125':'8.0089407',true))+
    appear(1,card(250,200,342,k?'Δ ≈ 0.00113 > 0.001':'Δ = 0 ≤ 0.001',!!k))+
    result('≈ ¥8.01')
}
function overlap(k){
  return heading('CPU  1 ms   +   GPU  3 ms')+
    row(2,i=>text(44,95+i*71,i?'GPU':'CPU',16)+line(`M82 ${89+i*71}h384`,'var(--line)'))+
    row(3,i=>{
      const cpu=k?[0,1,4][i]:4*i,gpu=k?1+3*i:cpu+1
      return row(2,j=>{
        const x=82+32*(j?gpu:cpu),w=j?96:32,y=68+71*j
        return appear((j?gpu:cpu)*.16,rect(x,y,w-2,42,j?wash:soft,j?orange:teal,5)+
          text(x+w/2,y+27,'ABC'[i]),-12,0)
      })
    })+row(7,i=>text(82+64*i,210,i*2,14,muted))+
    result(k?'1 + 3 × 3 = 10 ms':'3 × (1 + 3) = 12 ms')
}
function batch(k){
  return heading('W  ·  256 KiB    /    32 KiB/μs')+
    row(8,i=>appear(i*.13,card(54+i*56,68,45,'ABCDEFGH'[i],true)+
      route(`M${54+i*56} 94L${k?250:54+i*56} 142`)))+
    appear(.8,row(k?1:8,i=>card(k?250:54+i*56,171,k?150:45,'W',true)))+
    text(250,223,k?'256 KiB':'8 × 256 KiB = 2 MiB')+
    result(k?'256 ÷ 32 = 8 μs':'2,048 ÷ 32 = 64 μs')
}
function padding(k){
  return heading('score(p, y)    ·    3  →  8  →  3')+
    [3,8,3].map((n,i)=>appear(.4*i,at(100+150*i,0,
      row(k?8:n,j=>rect(-58,48+j*19,116,15,j<n?teal:soft,'none',3))+
      text(0,225,k||n===8?'(8,)':'(3,)',16)))).join('')+
    result(k?'8 + 8 + 8 = 24':'3 + 8 + 3 = 14')
}
function verify(k){
  const keep=[1,2,0][k]
  const items=['牛奶','面包']
  return heading('贪婪验证 · 每格只看左边')+
    ['草稿','模型预测','保留 KV'].map((name,j)=>text(77,83+j*62,name,16,muted)+
      row(2,i=>{
        const ok=i<keep
        const value=j===0?items[i]:ok?(j===1?items[i]:`KV${i+1}`):j===2?'×':i===keep?items[1-i]:'…'
        return appear(.5*j+i*.18,card(220+157*i,77+j*62,141,value,j>0&&ok))
      })).join('')+result(t(`保留 ${keep} 项`,`Accepted: ${keep}`))
}

export function traceFrame(view,k=0){
  const render={dims,request,offset,pair,mean,target,vjp,reduce,log,roots,status,event,sizes,metal,traffic,cache,slots,kvBytes,
    inventory,selectRows,report,passes,precision,overlap,batch,padding,verify,
    dtype,broadcast,shared,paths,sgd,wait,layout,outputs,prefix}[view]
  return diagram(render(k))
}

export function scene(id,s,focus){
  if(focus){
    const svg=traceFrame(focus.view)
    if(!focus.choices)return svg
    return `<div id="live" aria-live="polite">${svg}</div><div class="knobs">${focus.choices.map((name,k)=>`<button aria-pressed="${k===0}">${name}</button>`).join('')}</div>`
  }
  if(id==='start'&&s===1)return `<div id="live" aria-live="polite">${guess(2,2)}</div>
    <div class="knobs">${['面包','牛奶'].map(label).map(name=>`<label>${name}<input type="range" class="price" min="0" max="5" value="2" aria-label="${name}${t('单价',' price')}"><output>${t('2 元','¥2')}</output></label>`).join('')}</div>`
  if(id==='train'&&s===4)return `<div id="live" aria-live="polite">${chart(.1,10)}</div>
    <div class="knobs"><label>${t('学习率','Learning rate')} <select id="rate"><option>0.01</option><option selected>0.1</option><option>0.35</option></select></label>
    <label>${t('更新次数','Updates')} <input id="epoch" type="range" min="0" max="10" value="10"></label></div>`
  if(id==='infer'&&s<5)return s?attention(false,s):`<div id="live" aria-live="polite">${attention()}</div>
    <div class="knobs"><button aria-pressed="true">${label('再加一盒')}</button><button aria-pressed="false">${label('再加一个')}</button></div>`
  const render={start,array,graph,grad,train,eval:schedule,backend,compile,infer}[id]
  return diagram(render(s))
}
