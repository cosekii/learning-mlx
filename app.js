import {lessons, revision, training} from './course.js?v=9'
import {language,setLanguage,t} from './labels.js'
import {inEnglish,englishCode} from './english.js?v=9'
import {architecture, thumbnail, icon} from './art.js?v=9'
import {scene, chart, guess, attention, executionMap, traceFrame} from './scenes.js?v=9'

const $ = selector=>document.querySelector(selector)
const main=$('main')
const repo='https://github.com/ml-explore/mlx'
const source=ref=>`<a class="source" target="_blank" rel="noopener" href="${repo}/blob/${revision}/${ref}">${ref.replace('#L',':')} ↗</a>`
const number=i=>String(i+1).padStart(2,'0')
const read=key=>{try{return localStorage.getItem(`mlx:${key}`)}catch{return null}}
const save=(key,value)=>{try{localStorage.setItem(`mlx:${key}`,value)}catch{/* Private browsing can disable storage. */}}
const completed=new Set(lessons.filter(l=>read(l.id)==='done').map(l=>l.id))
const english=lessons.map(inEnglish)
let course
let timer

function theme(dark){
  document.documentElement.classList.toggle('dark',dark)
  $('#theme').innerHTML=icon(dark?'sun':'moon')
}
theme(read('theme')==='dark')
$('#theme').onclick=()=>{
  const dark=!document.documentElement.classList.contains('dark')
  theme(dark)
  save('theme',dark?'dark':'light')
}
function localize(value){
  setLanguage(value)
  course=t(lessons,english)
  document.documentElement.lang=t('zh-CN','en')
  $('meta[name=description]').content=t('从两张小票开始，用九节中英双语动画课读懂 Apple MLX 的计算图、自动微分、Metal 后端和 KV 缓存。','Learn Apple MLX through nine interactive lessons on computation graphs, autodiff, Metal and the KV cache. Available in English and Chinese.')
  $('nav').setAttribute('aria-label',t('主导航','Navigation'))
  $('nav a').textContent=t('课程地图','Lessons')
  $('nav a:last-child').textContent=t('实战手册','Guide')
  $('.github').setAttribute('aria-label',t('GitHub 上的 MLX 源码','MLX source on GitHub'))
  $('.github span').textContent=t('MLX 源码 ↗','MLX source ↗')
  $('#theme').title=t('切换深浅色','Toggle theme')
  $('#theme').setAttribute('aria-label',$('#theme').title)
  $('#language').textContent=t('English','中文')
  $('#language').lang=t('en','zh-CN')
  $('footer').innerHTML=`<a href="https://github.com/cosekii/learning-mlx" target="_blank" rel="noopener">${t('教程源码','Course source')} ↗</a><span>${t('非官方教程 · MLX 版本','Unofficial guide · MLX revision')} <a target="_blank" rel="noopener" href="${repo}/tree/${revision}">${revision.slice(0,7)} ↗</a></span>`
}
localize(read('lang'))
$('#language').onclick=()=>{
  const all=selector=>[...main.querySelectorAll(selector)]
  const choice=all('.knobs button').findIndex(b=>b.getAttribute('aria-pressed')==='true')
  const answer=all('.answers button').findIndex(b=>b.classList.contains('picked'))
  const values=all('input,select').map(el=>el.value)
  const expanded=all('details').map(el=>el.open)
  const y=window.scrollY
  localize(t('en','zh'))
  save('lang',language)
  render(true)
  all('input,select').forEach((el,i)=>{
    el.value=values[i]
    el.oninput()
  })
  all('.knobs button')[choice]?.click()
  all('.answers button')[answer]?.click()
  all('details').forEach((el,i)=>el.open=expanded[i])
  if(location.hash==='#map')$('#map').scrollIntoView()
  else window.scrollTo(0,y)
}

function home(){
  const last=course.find(l=>l.id===read('last')&&!completed.has(l.id))
  const next=last||course.find(l=>!completed.has(l.id))
  main.innerHTML=`<section class="wrap hero">
    <div><div class="eyebrow">${t('从第一行代码到 GPU 执行','From Python to the GPU')}</div>
    <h1>Learning <em>MLX</em></h1>
    <p>${t('用两张小票训练一个模型。跟着一行 Python，看 MLX 怎样算出价格、把任务交给 GPU，再试试怎样让顾客少等一会儿。','Train a model on two receipts. Follow one line of Python through MLX to the GPU, then see what makes a customer wait.')}</p>
    <div class="actions"><a class="primary" href="#${next?.id||'start'}">${!next?t('重新学习','Start over'):last||completed.size?t('继续学习','Continue'):t('开始学习','Start learning')} ${icon('arrow')}</a>
    <a class="secondary" href="#guide">${icon('book')} ${t('实战手册','Guide')}</a></div></div>
    <div class="figure">${architecture()}</div>
    </section>
    <section class="wrap" id="map"><div class="map-head"><h2>${t('课程地图','Lessons')}</h2>
      <div class="progress"><progress max="${course.length}" value="${completed.size}" aria-label="${t('已完成课程','Completed lessons')}"></progress>${completed.size} / ${course.length} ${t('已完成','done')}</div></div>
    <div class="cards">${course.map((l,i)=>`<a class="lesson" href="#${l.id}">
      <div class="meta"><span>${number(i)}</span>${l.tag}${completed.has(l.id)?icon('check'):''}</div>
      ${thumbnail(l.id)}<h3>${l.title} ${icon('arrow')}</h3><p>${l.intro}</p>
    </a>`).join('')}</div>
    <a href="#guide" class="bottom-link">${icon('book')} ${t('实战手册 · 安装、调试与性能排查','Guide to setup, debugging and performance')} ${icon('arrow')}</a></section>`
}

const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function codeBlock(text,interactive=false){
  const lines=text.split('\n').map((line,i)=>`<span class="line" data-line="${i+1}">${escape(line).replace(/\b(import|as|def|return|for|in|mx|print)\b/g,'<b>$1</b>')||' '}</span>`).join('')
  return `<div class="code"><div class="codebar">Python <button data-copy>${icon('copy')} ${interactive?t('复制完整代码','Copy script'):t('复制','Copy')}</button></div><pre><code>${lines}</code></pre></div>`
}
function bindCopy(text,button=$('[data-copy]')){
  button.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(text)
      button.innerHTML=icon('check')+t('已复制','Copied')
    }catch{
      const fallback=document.createElement('textarea')
      fallback.value=text
      button.closest('.code').append(fallback)
      fallback.select()
      button.textContent=t('请手动复制','Copy manually')
      button.disabled=true
    }
  }
}

function lesson(l,index,initial){
  const [question,a,b,correct,why]=l.quiz
  const next=course[index+1]
  const last=l.steps.length-1
  const phases=[[t('看例子','Example'),0],[t('拆开看','Steps'),2],[t('走进 MLX','Inside MLX'),l.steps.findIndex(step=>step[3])],[t('对照实验','Lab'),last-1],[t('回顾','Recap'),last]]
  main.innerHTML=`<div class="wrap reader"><aside><a href="#map">${icon('back')} ${t('课程地图','Lessons')}</a>
    <div>${course.map((item,i)=>`<a href="#${item.id}" ${item===l?'aria-current="page"':''}><small>${number(i)}</small>${item.title}${completed.has(item.id)?icon('check'):''}</a>`).join('')}</div>
    <a href="#guide">${icon('book')} ${t('实战手册','Guide')}</a></aside>
    <article>
    <div class="meta"><span>${number(index)}</span>${l.tag}</div><h1>${l.title}</h1><p>${l.lead}</p>
    <div class="lab">
      <div class="phases">${phases.map(([name,step],i)=>`<button data-jump="${step}"><small>0${i+1}</small>${name}</button>`).join('')}</div>
      <h2 id="frame-title"></h2>
      <div class="stage" id="stage"></div>
      <p class="explain" aria-live="polite"></p>
      <div id="check" hidden aria-live="polite"></div>
      <details id="closer"><summary></summary><div class="notes"></div></details>
      <div class="controls">
        <button id="play"></button>
        <button id="prev" aria-label="${t('上一步','Previous step')}">${icon('back')}</button>
        <div class="ticks">${l.steps.map((step,i)=>`<button data-step="${i}" aria-label="${t(`第 ${i+1} 步：`,`Step ${i+1}: `)}${step[1]}"></button>`).join('')}</div>
        <span id="count"></span>
        <button id="next" aria-label="${t('下一步','Next step')}">${t('下一步','Next')} ${icon('arrow')}</button>
        <button id="reset" aria-label="${t('从头开始','Restart')}">${icon('reset')}</button>
      </div>
    </div>
    <details class="deep"><summary>${t('动手跑这一课','Run this lesson')}<span>${t('完整 Python 示例、源码与常见问题','Python example, source and pitfalls')}</span></summary>
      <small class="note">${t('动画在浏览器里演算。高亮行对应本课主示例；对照实验有独立的代码，可在实验步骤里复制。','The browser simulates each step. Highlighted lines refer to the main example. The lab has a separate script you can copy.')}${l.id==='train'?t('主示例固定使用学习率 0.1。',' The script fixes the learning rate at 0.1.'):''}</small>
      ${codeBlock(l.code,true)}
      ${l.id==='start'?`<div class="stage">${executionMap()}</div>`:''}
      <p>${l.detail}</p><div class="refs">${l.refs.map(source).join('')}</div>
      <section class="pit"><b>${t('项目里要注意','In your own project')}</b><p>${l.pit}</p></section>
    </details>
    <h2>${t('换个问题试试','Check your understanding')}</h2><p>${question}</p><div class="answers"><button>${a}</button><button>${b}</button></div>
    <p id="feedback" role="status"></p>
    <div class="end"><a href="#${course[index-1]?.id||'map'}">${icon('back')} ${index?t('上一课','Previous'):t('课程地图','Lessons')}</a>
    <button class="primary" id="finish">${completed.has(l.id)?t('已完成 · ','Done · '):t('完成本课 · ','Finish · ')}${next?.title||t('实战手册','Guide')} ${icon('arrow')}</button></div>
    </article></div>`
  bindCopy(l.code)
  let s=0, deadline=0, remaining=0
  function player(){
    const playing=timer!==undefined
    $('#play').innerHTML=icon(playing?'pause':'play')+(playing?t('暂停','Pause'):s===last?t('重播','Replay'):remaining?t('继续','Resume'):t('播放','Play'))
  }
  function stop(){
    clearTimeout(timer)
    timer=undefined
    player()
  }
  function show(i){
    s=i
    const hash=`#${l.id}${i?'/'+(i+1):''}`
    if(location.hash!==hash)history.replaceState(null,'',hash)
    remaining=0
    $('#stage').classList.remove('paused')
    const [line,title,body,focus]=l.steps[i]
    $('#frame-title').textContent=title
    $('#stage').innerHTML=scene(l.id,i,focus)
    const experiment=focus?.code
    $('#check').hidden=!experiment
    $('#check').textContent=focus?.checks?.[0]||''
    $('#closer summary').textContent=experiment?t('看实现、适用条件和复现代码','How it works, assumptions and code'):t('这一步详解','How this step works')
    $('#closer .notes').innerHTML=`
      ${line?`<code class="statement">${escape(l.code.split('\n')[line-1].trim())}</code>`:''}
      <p>${focus?.note??(i===last?l.pit:l.notes[i])}</p>
      ${experiment?`<p><b>${t('适用条件','Assumptions')}</b>　${focus.limit}</p>`:''}
      ${focus?.ref?`<div class="refs">${t('相关源码','MLX source')} ${source(focus.ref)}</div>`:''}
      ${experiment?`<p><b>${t('本机复现','Run it locally')}</b>　${t('独立运行这段代码，比较上面各组选项。示例用 MLX 0.32.5 验证。','Run this standalone script to compare the options above. Tested with MLX 0.32.5.')}</p>${codeBlock(experiment,true)}`:''}`
    if(experiment)bindCopy(experiment,$('#closer [data-copy]'))
    if($('#live')){
      const prices=[...document.querySelectorAll('.price')]
      prices.forEach(el=>el.oninput=()=>{
        stop()
        el.nextElementSibling.textContent=t(el.value+' 元','¥'+el.value)
        $('#live').innerHTML=guess(...prices.map(p=>Number(p.value)))
      })
      if($('#rate'))$('#rate').oninput=$('#epoch').oninput=()=>{
        stop()
        $('#live').innerHTML=chart(Number($('#rate').value),Number($('#epoch').value))
      }
      const choices=[...document.querySelectorAll('.knobs button')]
      choices.forEach((btn,k)=>btn.onclick=()=>{
        stop()
        choices.forEach(b=>b.setAttribute('aria-pressed',b===btn))
        $('#live').innerHTML=focus?traceFrame(focus.view,k):attention(k===1)
        if(experiment)$('#check').textContent=focus.checks[k]
      })
    }
    $('.explain').textContent=body
    const phase=phases.findLastIndex(([,start])=>i>=start)
    document.querySelectorAll('[data-jump]').forEach((el,j)=>el.setAttribute('aria-pressed',phase===j))
    document.querySelectorAll('.line').forEach(el=>el.classList.toggle('active',Number(el.dataset.line)===line))
    document.querySelectorAll('[data-step]').forEach((el,j)=>el.setAttribute('aria-pressed',j===s))
    $('#count').textContent=`${i+1} / ${l.steps.length}`
    $('#prev').disabled=i===0
    $('#next').disabled=i===last
    if($('#next').disabled)stop()
    player()
  }
  function play(){
    $('#stage').classList.remove('paused')
    const delay=remaining||Math.max(5500,(l.steps[s][2].length+$('#check').textContent.length)*t(155,60))
    remaining=0
    deadline=performance.now()+delay
    timer=setTimeout(()=>{
      show(s+1)
      if(s<last)play()
    },delay)
    player()
  }
  $('#play').onclick=()=>{
    if(timer!==undefined){
      remaining=Math.max(1,deadline-performance.now())
      $('#stage').classList.add('paused')
      return stop()
    }
    if(s===last)show(0)
    play()
  }
  document.querySelectorAll('[data-jump]').forEach(btn=>btn.onclick=()=>{
    stop()
    show(Number(btn.dataset.jump))
  })
  $('.controls').addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if(!btn||btn.id==='play')return
    stop()
    show(btn.id==='prev'?s-1:btn.id==='next'?s+1:Number(btn.dataset.step||0))
  })
  $('#closer').ontoggle=()=>{if($('#closer').open)stop()}
  show(initial>0&&initial<=last&&Number.isInteger(initial)?initial:0)
  document.querySelectorAll('.answers button').forEach((btn,i)=>btn.onclick=()=>{
    $('.answers .picked')?.classList.remove('picked','wrong')
    btn.classList.add('picked')
    if(i!==correct)btn.classList.add('wrong')
    $('#feedback').textContent=(i===correct?t('答对了。','Correct. '):t('再想想。','Try again. '))+why
  })
  $('#finish').onclick=()=>{
    completed.add(l.id)
    save(l.id,'done')
    location.hash=next?.id||'guide'
  }
  save('last',l.id)
}

function fixes(){
  const entries=[
  ['安装','pip 找不到适用的版本','在 Apple 芯片的 Mac 上先检查 python3 -c "import platform; print(platform.machine())" 是否输出 arm64。按这版安装页的推荐环境使用原生 Python 3.11+、macOS 15+，创建虚拟环境后运行 python -m pip install mlx。Linux CPU 用 python -m pip install "mlx[cpu]"；NVIDIA GPU 按驱动和 CUDA 版本选择 cuda12 或 cuda13。','docs/src/install.rst#L9'],
  ...course.slice(1).map((l,i)=>[t(['广播','惰性求值','求导','训练','并发','内存','编译','推理'],['Shapes','Lazy eval','Gradients','Training','Streams','Memory','Compile','Inference'])[i],
    t(['能跑，但损失算错了','加了打印，训练突然变慢','求导报错，输出不是标量','每轮都读了损失，图还是越来越大','加了更多流也没有变快','转置之后内存占用上升','编译后日志只出现一次','长对话越生成越慢'],['The code runs but the loss looks wrong','Printing slows down training','The gradient requires a scalar','The graph grows even though I read the loss','More streams didn’t help','Memory rises after a transpose','My compiled function logs only once','Decoding slows down in long chats'])[i],
    l.pit,l.refs[0],l.id]),
  ['计时','基准快得不可信','预先求值输入，先用同形状调用预热，再在计时区间里重新构造输出并等待它完成。重复 eval 一个已完成的数组不会重跑计算。比较吞吐时保持求值频率相同，首次编译单独计时。','mlx/transforms.cpp#L440','start'],
  ['内存','删了数组，内存没马上降','分别看 mx.get_active_memory()、mx.get_cache_memory() 和 mx.get_peak_memory()。前两项区分活跃缓冲区和可复用缓存，峰值记录历史高点。mx.clear_cache() 不能释放还在被引用的数组，先检查是否把每轮结果都留在列表里。','mlx/backend/metal/allocator.cpp#L301','backend'],
  ['分布式','只有主进程打印，其他进程一直等','all_sum 是多个进程一起参与的求和，也会惰性执行。把 mx.eval(loss) 放在只让主进程打印的条件外，让所有参与进程按相同顺序执行通信。数据并行切样本、同步梯度；张量并行切分层的权重。','examples/python/distributed_data_parallel.py#L89'],
  ['导出','保存了权重，却不能在 C++ 直接运行','只想恢复参数，用模型的 save_weights 和 load_weights。想跨语言复用一段计算，看 mx.export_function 和 import_function。mx.export_to_dot 只画依赖图，无法用来执行模型。','docs/src/usage/export.rst#L8']
  ]
  if(language==='zh')return entries
  const translated={
    安装:['Setup','pip can’t find a compatible version','On Apple silicon, check that python3 -c "import platform; print(platform.machine())" prints arm64. The linked release recommends native Python 3.11+ and macOS 15+. Create a virtual environment and run python -m pip install mlx. For CPU on Linux, use python -m pip install "mlx[cpu]". For NVIDIA, choose cuda12 or cuda13 to match your drivers and CUDA version.'],
    计时:['Timing','The benchmark looks too fast','Evaluate inputs and warm up with the same shapes. Build a fresh output inside the timed region and wait for it. Evaluating a finished array again won’t rerun it. Keep evaluation frequency fixed and time first compilation separately.'],
    内存:['Memory','Deleting an array didn’t free memory','Compare mx.get_active_memory(), mx.get_cache_memory() and mx.get_peak_memory(). Separate live buffers from reusable cached ones and the historical peak. mx.clear_cache() can’t free referenced arrays. Check for lists retaining past outputs.'],
    分布式:['Distributed','Other processes hang when only the main process prints','all_sum needs every participating process and is lazy. Move mx.eval(loss) outside the print condition so all ranks perform communication in the same order. Data parallelism splits examples and synchronizes gradients. Tensor parallelism splits layer weights.'],
    导出:['Export','Saved weights won’t run directly in C++','Use save_weights and load_weights for parameters. To move a computation between languages, see mx.export_function and import_function. mx.export_to_dot draws a dependency graph, not an executable model.']
  }
  return entries.map(([tag,title,body,ref,id])=>[...(translated[tag]??[tag,title,body]),ref,id])
}

function guide(){
  const script=t(training,englishCode(training))
  main.innerHTML=`<article class="wrap guide"><a href="#map">${icon('back')} ${t('课程地图','Lessons')}</a>
    <h1>${t('实战手册','Practical guide')}</h1><p>${t('先跑一个小例子，再按遇到的现象查原因。所有链接都指向同一版 MLX。','Run the example, then look up any symptoms below. All links point to the same MLX revision.')}</p>
    <details><summary>${t('用两张小票学单价 · 完整 Python 脚本','Learn prices from two receipts · Python script')}</summary><p>${t('按下方安装说明准备好 MLX，保存为 train.py，运行 python train.py。第一行显示起始损失 42.5，以及第一次调价后的 [2, 1.25]。第二行损失约为 5.08。最后一行的两个单价约为 3.024 元和 1.961 元。','Install MLX as described below. Save this as train.py and run python train.py. The first line shows the initial loss of 42.5 alongside the updated prices [2, 1.25]. The next loss is about 5.08. Final prices are about ¥3.024 and ¥1.961.')}</p>${codeBlock(script)}</details>
    <h2>${t('排查常见问题','Troubleshooting')}</h2>
    <input type="search" id="search" aria-label="${t('搜索实战手册','Search the guide')}" placeholder="${t('搜索：内存、安装、eval、梯度…','Search memory, setup, eval, gradients…')}">
    <div id="fixes">${fixes().map(([tag,title,body,ref,id])=>`<details><summary><small>${tag}</small>${title}</summary><p>${body}</p><div class="refs">${id?`<a href="#${id}">${t('回到相关课程','Related lesson')} →</a>`:''}${source(ref)}</div></details>`).join('')}</div>
    <p id="empty" hidden>${t('没有匹配的问题。试试「训练」或「内存」。','No matches. Try “training” or “memory”.')}</p>
    <a class="bottom-link" href="#map">${t('返回课程地图','Back to lessons')} ${icon('arrow')}</a></article>`
  bindCopy(script)
  $('#search').oninput=()=>{
    const q=$('#search').value.trim().toLowerCase()
    document.querySelectorAll('#fixes details').forEach(el=>{
      el.hidden=!el.textContent.toLowerCase().includes(q)
    })
    $('#empty').hidden=!!$('#fixes details:not([hidden])')
  }
}

function render(switching=false){
  clearTimeout(timer)
  timer=undefined
  if(location.hash.split('/')[0]==='#case')history.replaceState(null,'','#map')
  const [id,step]=location.hash.slice(1).split('/')
  const i=course.findIndex(l=>l.id===id)
  if(i>=0)lesson(course[i],i,Number(step)-1)
  else if(id==='guide')guide()
  else home()
  document.title=`${course[i]?.title||(id==='guide'?t('实战手册','Practical guide'):t('交互式源码导读','Interactive source guide'))} · Learning MLX`
  if(switching)return
  main.focus({preventScroll:true})
  if(id==='map')$('#map').scrollIntoView()
  else window.scrollTo(0,0)
}
window.addEventListener('hashchange',()=>render())
render()
