import test from 'node:test'
import assert from 'node:assert/strict'
import {lessons} from './course.js'
import {thumbnail,architecture} from './art.js'
import {scene,simulate,bill,guess,attention,traceFrame,chart,executionMap} from './scenes.js'
import {inEnglish} from './english.js'
import {setLanguage} from './labels.js'

test('英文版覆盖全部交互状态，保留实验、代码行和答案',t=>{
  setLanguage('en')
  t.after(()=>setLanguage('zh'))
  const output=[architecture(),executionMap(),attention(true)]
  for(const lesson of lessons){
    const en=inEnglish(lesson)
    output.push(JSON.stringify(en))
    assert.equal(en.quiz[3],lesson.quiz[3])
    for(const [i,[line,title,body,f]] of en.steps.entries()){
      const [originalLine,,,original]=lesson.steps[i]
      assert.equal(line,originalLine)
      assert.ok(title && body && (f?.note||en.notes[i]||i===en.steps.length-1))
      assert.equal(f?.choices?.length,original?.choices?.length)
      assert.equal(f?.checks?.length,original?.checks?.length)
      output.push(scene(en.id,i,f))
      f?.choices?.forEach((_,k)=>output.push(traceFrame(f.view,k)))
    }
  }
  for(let i=0;i<=5;i++)for(let j=0;j<=5;j++)output.push(guess(i,j))
  for(const rate of [.01,.1,.35])for(let i=0;i<=10;i++)output.push(chart(rate,i))
  const leftovers=output.join('\n').match(/[\p{Script=Han}]+|undefined|NaN/gu)??[]
  assert.deepEqual([...new Set(leftovers)],[])
})

test('课程地图用技术标题，每课都能复现实验并看到对照结果',()=>{
  for(const l of lessons){
    assert.equal(l.notes.length,l.steps.findIndex(step=>step[3]))
    assert.doesNotMatch(l.title,/小票|价格|单价|账|早餐|一盒|谁在等谁/)
    const lab=l.steps.at(-2)[3]
    assert.match(lab.code,/import mlx.core as mx/)
    assert.ok(lab.choices.length>=2)
    assert.equal(lab.checks.length,lab.choices.length)
    assert.ok(lab.limit && lab.checks.every(Boolean))
  }
})

test('九章沿用同一套模型，切换条件时重新计算开销和有效输出',()=>{
  assert.equal(lessons.length,9)
  const cases=[/256 KiB/,/512 B/,/42.5/,/65/,/8.00781/,/10 ms/,/8 μs/,/24/,/面包/]
  lessons.forEach((l,i)=>assert.match(traceFrame(l.steps.at(-3)[3].view,1),cases[i]))
  assert.match(traceFrame('overlap',0),/12 ms/)
  assert.match(traceFrame('batch',0),/64 μs/)
  assert.match(traceFrame('verify',2),/0 项/)
})

test('每课有开场、拆解、回顾；涉及 Python 的步骤指向有效代码行',()=>{
  assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length)
  for(const l of lessons){
    assert.doesNotMatch(thumbnail(l.id),/undefined/)
    assert.ok(l.steps.length>=4 && l.steps.some(([line])=>line>0))
    assert.ok(l.steps.slice(-3,-1).every(step=>step[3]),`${l.id} 缺少实现拆解`)
    l.steps.forEach(([line,title,caption,focus],i)=>{
      assert.ok(title && caption)
      if(line!==0)assert.ok(l.code.split('\n')[line-1]?.trim(),`${l.id}:${line}`)
      const html=scene(l.id,i,focus)
      assert.match(html,/class="film"/)
      assert.doesNotMatch(html,/undefined|NaN/)
      if(focus){
        assert.match(focus.ref,/#L\d+$/)
        assert.ok(focus.note.length>10)
        const variants=focus.choices?.map((_,k)=>traceFrame(focus.view,k))??[html]
        assert.equal(new Set(variants).size,variants.length,focus.view)
        variants.forEach(svg=>assert.doesNotMatch(svg,/undefined|NaN/))
      }
    })
  }
})

test('实验保留出错的对照组，并给出可验算的结果',()=>{
  assert.match(traceFrame('dims',1),/ValueError/)
  assert.match(traceFrame('pair',0),/7 − 11 = -4/)
  assert.doesNotMatch(traceFrame('pair',1),/7 − 11/)
  assert.match(traceFrame('reduce',1),/\[-80, -50\]/)
  assert.match(traceFrame('traffic',0),/4 趟 × 8 B = 32 B/)
  assert.match(traceFrame('traffic',2),/4 趟 × 4 MiB = 16 MiB/)
  assert.match(traceFrame('kvBytes',2),/8,192 × 128 KiB = 1 GiB/)
})

test('两张票必须同时对上，才算找到单价',()=>{
  assert.deepEqual(bill(3,2),{totals:[7,11],loss:0,gradient:[0,0]})
  assert.equal(guess(3,2).match(/刚好对上/g).length,2)
  assert.equal(guess(1,3).match(/刚好对上/g).length,1)
  assert.notEqual(attention(true),attention(false))
})

test('倒推的梯度和逐个试价的变化率相符',()=>{
  const h=.00001
  for(const [a,b] of [[0,0],[2,1.25],[3,2]]){
    const [da,db]=bill(a,b).gradient
    assert.ok(Math.abs(da-(bill(a+h,b).loss-bill(a-h,b).loss)/(2*h))<1e-6)
    assert.ok(Math.abs(db-(bill(a,b+h).loss-bill(a,b-h).loss)/(2*h))<1e-6)
  }
})

test('训练演算与线性回归的初始损失、第一次更新和十步结果一致',()=>{
  const rows=simulate(.1)
  assert.equal(rows[0].loss,42.5)
  assert.equal(rows[1].a,2)
  assert.equal(rows[1].b,1.25)
  assert.equal(rows[1].loss,5.078125)
  assert.ok(Math.abs(rows[10].a-3.02384186)<1e-6)
  assert.ok(Math.abs(rows[10].b-1.96125698)<1e-6)
  assert.equal((2*rows[10].a+rows[10].b).toFixed(2),'8.01')
  assert.ok(simulate(.35)[10].loss>rows[0].loss)
})
