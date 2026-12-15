import {t} from './labels.js'

const repeat = (count, draw) => Array.from({length:count}, (_,i)=>draw(i)).join('')
const ink = '#272723'
const orange = '#ff6729'
const wire = (d, color=ink, width=1.3, more='') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${more}/>`
const dot = (x,y,r=3,color=orange) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
const label = (x,y,str,size=14,anchor='middle',fill='currentColor') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${fill}">${str}</text>`
const translate = (x,y,child) => `<g transform="translate(${x} ${y})">${child}</g>`
const amber = ['#ff8446','#ff5b16','#d94508']
const paper = ['#fffef9','#e6e5e0','#bdbeb9']
const slate = ['#444544','#292a28','#151614']

function tile(x,y,w,h,colors,depth=w*.45) {
  return translate(x,y,`<g stroke="${ink}" stroke-linejoin="round" stroke-width=".95">
    <path d="M${-w} 0 0 ${depth}v${h}l${-w} ${-depth}Z" fill="${colors[1]}"/>
    <path d="M${w} 0 0 ${depth}v${h}l${w} ${-depth}Z" fill="${colors[2]}"/>
    <path d="M${-w} 0 0 ${-depth} ${w} 0 0 ${depth}Z" fill="${colors[0]}"/></g>`)
}

function grid(n,w,height,paint) {
  return repeat(n,i=>repeat(n,j=>{
    const [colors,lift=0,cls='']=paint(i,j)
    return translate((i-j)*w,(i+j-n+1)*w*.45,`<g class="${cls}">${tile(0,-lift,w-1,height,colors)}</g>`)
  }))
}

export function architecture(){
  const pinRows = repeat(4,k=>`<g transform="scale(${k%2?-1:1} ${k>1?-1:1})">${repeat(23,i=>
    wire(`M${i*6+6} ${(140-i*6)*.45}l13 6`, '#888883',3))}</g>`)
  const traces = repeat(4,k=>`<g transform="scale(${k%2?-1:1} ${k>1?-1:1})">${repeat(9,i=>
    wire(`M${i*8+8} ${49-i*3.6}l7 3h9l14 6.3`,i%4?'#999b96':'#ff965a',1.1))}</g>`)
  const base = pinRows+tile(0,2,149,14,slate)+traces+
    tile(0,-9,98,10,['#313230','#181917','#141414'])+
    `<g transform="matrix(1 .45 -1 .45 0 -2)" font-family="Arial" font-weight="700">${label(0,0,'MLX',30,'middle','#fff')}</g>`+
    repeat(13,i=>wire(`M${-137+i*6} ${12+i*2.7}v5`,'#a6a6a1',2))
  const nodes=[[-90,-9],[-48,-29],[-38,14],[10,-8],[20,36],[68,13],[99,-3]]
  const graph=tile(0,0,160,8,paper)+tile(0,-6,160,6,paper)+
    wire('M-90 -9 -48 -29 10 -8 68 13 99 -3M-90 -9 -38 14 10 -8M-38 14 20 36 68 13',ink,2)+
    wire('M-48 -29 10 -8 68 13 99 -3',orange,3,'class="running"')+
    nodes.map(([x,y],i)=>tile(x,y-5,14,6,i===3||i===6?amber:paper)).join('')
  const top=tile(0,0,155,6,paper)+grid(6,24,13,(i,j)=>{
    const raised = i===4 && j===1
    return [raised?['#ffb078','#ff7025','#ed4908']:['#ff864b','#ff621d','#e94d0c'],raised?44:14,raised?'float':'']
  })
  const layer = (y,href,title,image,callout) =>
    `<a href="#${href}" aria-label="${title}" class="layer"><title>${title}</title>${translate(279,y,image)}${callout}</a>`
  const call = (x,y,dx,dy,name,sub) => {
    const dir=Math.sign(dx), end=x+dx
    return `<g class="annotation">${wire(`M${x} ${y}l${dir*29} ${dy}H${end}`,'currentColor',1)}
      ${dot(x,y,4)}${dot(end,y+dy,2,'currentColor')}
      ${label(end,y+dy-10,name,15,dir>0?'end':'start')}
      ${label(end,y+dy+17,sub,11,dir>0?'end':'start','var(--muted)')}</g>`
  }
  const backend=t('执行后端','Backend'), graphLabel=t('计算图','Graph'), array=t('数组','Array')
  return `<svg class="architecture" viewBox="0 0 590 432" role="group" aria-label="${t('MLX 分层图，点击任一层进入课程','Select an MLX layer to open its lesson')}">
    <defs><pattern id="grid" width="44" height="20" patternUnits="userSpaceOnUse">${wire('M0 0 44 20M0 20 44 0','currentColor',.65)}</pattern>
    <radialGradient id="fade"><stop offset=".48" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient>
    <mask id="mask"><ellipse cx="280" cy="221" rx="303" ry="222" fill="url(#fade)"/></mask></defs>
    <g mask="url(#mask)" opacity=".15"><path fill="url(#grid)" d="M0 0H590V432H0Z"/></g>
    ${[[84,94],[482,334],[416,28],[79,346]].map(([x,y])=>wire(`M${x-5} ${y}h10m-5 -5v10`,'var(--muted)',1)).join('')}
    ${wire('M124 104V326M434 104V326M279 170V399M279 31V261','currentColor',1,'stroke-dasharray="4 5" opacity=".5"')}
    ${translate(279,355,'<path d="M-149 0 0 -67 149 0 0 67Z" fill="currentColor" opacity=".09"/>')}
    ${layer(326,'backend',backend,base,call(376,310,181,26,backend,'CPU / GPU'))}
    ${layer(216,'graph',graphLabel,graph,call(176,222,-156,-25,graphLabel,'Primitive'))}
    ${layer(106,'array',array,top,call(396,95,161,-30,array,'mx.array'))}
    ${wire('M279 183v27M279 295v28',orange,3,'class="running"')}
  </svg>`
}

export function thumbnail(id) {
  let image
  if(id==='start') image=tile(0,22,47,6,slate)+tile(0,0,47,5,paper)+tile(0,-22,47,5,amber)
  if(id==='array') image=grid(4,13,9,(i,j)=>i===1&&j===1?[amber,18]:[i===1?amber:paper])
  if(id==='graph') image=wire('M-48 0 -18 -24 18 0 48 0M-48 0 -18 24 18 0')+
    [[-48,0],[-18,-24],[-18,24],[18,0],[48,0]].map(([x,y],i)=>tile(x,y-4,12,10,i===3?amber:paper)).join('')
  if(id==='grad') image=wire('M-56 -32Q0 93 56 -32M-56 31H56')+wire('M41 -10 11 24l2 -10M11 24l10 -2', orange,3)+dot(41,-4,6)+dot(0,31,4,ink)
  if(id==='eval') image=repeat(3,i=>translate(0,i*23-23,wire('M-56 0H56',ink,1,'stroke-dasharray="3 3"')+tile((i-1)*27,-3,22,6,i===1?amber:paper)))
  if(id==='backend') image=tile(0,3,58,10,slate)+tile(0,-7,38,8,amber)+repeat(10,i=>wire(`M${-51+i*5} ${9+i*2.25}l-7 3`,ink,2))
  if(id==='compile') image=repeat(3,i=>tile(-34,i*20-24,19,5,paper))+wire('M-12 -20 6 0 -12 20M6 0H22')+tile(37,-4,24,9,amber)
  if(id==='train') image=wire('M-37 6a39 31 0 1 1 17 20l11 1M-20 26l7 10')+tile(0,-5,27,11,amber)
  if(id==='infer') image=repeat(5,i=>tile((i-2)*20,11-i*4,12,10+i*2,i===4?amber:paper))+tile(40,-27,12,8,amber)
  return `<svg class="thumb" viewBox="-68 -51 136 102" aria-hidden="true">${image}</svg>`
}

export function icon(name){
  const parts={
    arrow:'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7',
    play:'M7 4v16l13-8Z', pause:'M8 5v14m8-14v14', reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
    moon:'M20 15A9 9 0 0 1 9 4 9 9 0 1 0 20 15Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    check:'M4 12l5 5L20 6', copy:'M9 9h11v12H9zM15 6V3H4v12h2',
    book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    layers:'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2'
  }
  return `<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${parts[name]}"/></svg>`
}
