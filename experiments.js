// Each experiment is independent of the main lesson's Python script.
const graphTools=`import io
import re

def nodes(*outputs):
    graph = io.StringIO()
    mx.export_to_dot(graph, *outputs)
    return re.findall(r'label\\s*=\\s*"([^"]+)"', graph.getvalue())`

const experiments={
  dtype:{
    title:'维度都对，为什么 @ 还会报错？',
    caption:'把单价固定为 3 和 2。这次只改数字的存法。int32 存整数，float32 可以存小数。先看两个输入合起来会用什么类型，再看乘法能否继续。',
    choices:['全是整数','单价用浮点数'],
    checks:[
      '两边都是 int32，合起来仍是 int32。即使 1 × 3 + 2 × 2 可以手算出 7，这版 MLX 也会在创建 Matmul 节点前拒绝这组输入。',
      '数量保留 int32，单价改为 float32。MLX 会把数量也转成 float32，再算 1 × 3 + 2 × 2 = 7 和 3 × 3 + 1 × 2 = 11。'
    ],
    note:'每个数组都有 dtype，告诉机器如何解释其中的数字。matmul 先用 promote_types 找共同类型，再检查运算是否支持它。Python 里写 3 和 3.0，构造出的数组可能不同。',
    limit:'这是普通 mx.matmul 的输入限制。不能据此推断整数数组不能相加，或量化模型不能做乘法。',
    ref:'mlx/ops.cpp#L3737',
    code:`X = mx.array([[1, 2], [3, 1]])
for w in (mx.array([3, 2]), mx.array([3., 2.])):
    try:
        p = X @ w
    except ValueError as e:
        if w.dtype != mx.int32 or "int32" not in str(e):
            raise
        print("整数输入：", e)
    else:
        print(p.dtype, p.tolist())`
  },
  broadcast:{
    title:'错误的广播，会让训练学到什么？',
    caption:'把预测从正确的 [7, 11] 改成 [9, 9]。只比较差额平方的平均值，越小越好。如果每个预测都和所有答案比较，哪个预测反而得分更好？',
    choices:['每张都对','都猜平均数','修正形状再比'],
    checks:[
      '错误配对时，四项差额是 0、−4、4、0。平方后平均为 (0 + 16 + 16 + 0) ÷ 4 = 8。正确答案也要被扣分。',
      '两个 9 都离 7 和 11 各差 2。四个平方全是 4，平均也是 4。错误目标更喜欢两个 9，训练分数下降也可能是坏消息。',
      '按位置相减，正确预测的平均平方误差为 0，而 [9, 9] 得 4。训练前先检查 prediction.shape == target.shape，再做逐项比较。'
    ],
    note:'对任意一个预测 z，错配后它要同时靠近 7 和 11。两项平方的平均值等于 (z − 9)² + 4，在 z = 9 时最小。每个预测都受到同样的拉力。',
    limit:'这里只比较平均平方误差。下一课给它再乘 ½，分数会减半，最小值的位置不变。广播本身没有错，错的是比较对象。',
    ref:'mlx/backend/common/broadcasting.cpp#L12',
    code:`y = mx.array([7., 11.])
for p in (y, mx.array([9., 9.])):
    for prediction in (p[:, None], p):
        r = prediction - y
        print(p.tolist(), r.shape, mx.mean(r * r).item())`
  },
  shared:{
    title:'同一句乘法写两次，图里会自动合并吗？',
    caption:'同时要两个输出：预测减实付，以及预测的平方。把两处 X @ w 换成同一个 p。输出的数值不变，数一数图里的 Matmul 节点。',
    choices:['各写一次 @','共用 p'],
    checks:[
      '两个表达式各自返回新的数组。求值前导出的图里有 2 个 Matmul、2 个 ExpandDims 和 2 个 Squeeze。两个分支下面的 X、w 仍然可以共用。',
      '两个分支引用同一个 p。倒着收集依赖时，MLX 发现它有两个使用者，处理完两条依赖才把它放进执行清单。图里只有 1 个 Matmul。'
    ],
    note:'MLX 按数组身份识别这里的共享。先从输出往回数引用，再排出清单，执行时反过来取出操作。图上的分叉是同一个结果被读两次，不要求乘法运行两次。',
    limit:'这里数的是未编译、未求值的图节点。mx.compile 还可能简化重复表达式。图节点数不是实际 GPU 内核启动次数。',
    ref:'mlx/transforms.cpp#L278',
    code:`${graphTools}

X = mx.array([[1., 2.], [3., 1.]])
w = mx.array([3., 2.])
y = mx.array([7., 11.])
for share in (False, True):
    p = X @ w
    r = p - y
    q = mx.square(p if share else X @ w)
    print(nodes(r, q).count("Matmul"))
    mx.eval(r, q)
    print(r.tolist(), q.tolist())`
  },
  paths:{
    title:'同一个输入用了两次，梯度会少算一半吗？',
    caption:'把平方写成 r × r。两条线都从同一个 r 出发。试试截断右边那条反向路径：正向乘法还在，回来的影响却少了一份。',
    choices:['两路都回传','截断右路'],
    checks:[
      '只看 r = −7。左边变化时，右边给出系数 −7；右边变化时，左边也给出 −7。两个贡献都回到同一个 r，合计 −14。',
      'stop_gradient(r) 的数值仍是 −7，但求导时把它当常量。右路贡献为 0，左路仍贡献 −7。两边的正向结果都是 49。'
    ],
    note:'反向遍历时，每个操作的 vjp 给出各个输入的贡献。MLX 用输入的 ID 查表：首次遇到就记下来，已有记录就用 add 相加。这也解释了为什么一份共享参数能收到多处反馈。',
    limit:'只看平方这一步，尚未乘上平均和减半带来的 ¼。原始损失对第一张票的影响是 −14 × ¼ = −3.5。',
    ref:'mlx/transforms.cpp#L610',
    code:`r = mx.array(-7.)
for fn in (lambda x: x * x,
           lambda x: x * mx.stop_gradient(x)):
    value, grad = mx.value_and_grad(fn)(r)
    print(value.item(), grad.item())`
  },
  sgd:{
    title:'把手写更新换成 nn.Linear，哪个数应该一样？',
    caption:'固定输入、零初值和学习率 0.1。切换写法，看同一对梯度从哪里来、写回哪里。SGD 是一个按梯度反方向更新参数的优化器。',
    choices:['手写更新','模型和优化器'],
    checks:[
      'w 是一维数组。第一步 w − 0.1 × g 把 [0, 0] 变为 [2, 1.25]。用新参数重新计算，损失是 (2.5² + 3.75²) ÷ 4 = 5.078125。',
      'Linear 把两个权重放在一行，前向用 X @ weight.T，输出是 (2, 1)。先 squeeze 再减 y。梯度字典里的 weight 为 [[−20, −12.5]]，SGD 更新得到 [[2, 1.25]]。'
    ],
    note:'nn.value_and_grad 取出模型中可训练的参数，返回同样结构的梯度。opt.update 按名字找到权重，计算新数组并写回模型。求值时也要带上优化器状态，下一步才接得上。',
    limit:'这里关闭偏置，把随机权重清零，使用无动量、无权重衰减的 SGD。保留默认初始化，或多训练一个偏置，就不再是同一次更新。',
    ref:'python/mlx/optimizers/optimizers.py#L281',
    code:`import mlx.nn as nn
import mlx.optimizers as optim

X = mx.array([[1., 2.], [3., 1.]])
y = mx.array([7., 11.])
def score(p):
    return 0.5 * mx.mean(mx.square(p - y))

w = mx.zeros((2,))
g = mx.grad(lambda w: score(X @ w))(w)
w = w - 0.1 * g
print(w.tolist(), score(X @ w).item())

model = nn.Linear(2, 1, bias=False)
model.weight = mx.zeros((1, 2))
opt = optim.SGD(learning_rate=0.1)
def loss(m):
    return score(m(X).squeeze(-1))

value, grads = nn.value_and_grad(model, loss)(model)
opt.update(model, grads)
mx.eval(value, model.parameters(), opt.state)
print(model.weight.tolist(), loss(model).item())`
  },
  wait:{
    title:'第二次 eval，设备还会再做一遍吗？',
    caption:'连续两次要求平方结果。第二次是拿着原来的数组再等一次，还是重新写了一遍算式？先看上方的提交点，再看下方的等待点。',
    choices:['重复 eval(q)','重新建图','先异步再等'],
    checks:[
      '第一次 eval(q) 返回时，平方已完成。第二次没有未提交的目标，只检查并等待现有结果。两次调用只提交一份平方任务。',
      '再次写 mx.square(r) 会产生另一个尚未求值的数组。虽然两份结果都是 [49, 121]，第二次仍需提交新的平方任务。',
      'async_eval(q) 提交一次，接下来的 eval(q) 等同一份结果。若设备已经完成，等待立即结束；若还没完成，就在这里等。'
    ],
    note:'eval 入口先检查所有目标的状态。只要还有未提交的工作，就进入 eval_impl；否则直接对现有输出调用 wait。能否省掉一次提交，取决于传入的数组，不取决于算式看起来是否一样。',
    limit:'代码导出的是求值前后仍连接着的 Square 节点。提交次数按源码推演，图没有测量耗时。做计时实验时，每轮重新建图，结束前同步求值。',
    ref:'mlx/transforms.cpp#L440',
    code:`${graphTools}

r = mx.array([-7., -11.])
for mode in ("reuse", "new", "async"):
    q = mx.square(r)
    if mode == "async":
        mx.async_eval(q)
    else:
        mx.eval(q)
    if mode == "new":
        q = mx.square(r)
    print(mode, nodes(q).count("Square"))
    mx.eval(q)
    print(q.tolist())`
  },
  layout:{
    title:'转置和切片都是视图，哪个会触发复制？',
    caption:'保持左边矩阵的数值和形状不变，只改变它在内存里的排法。橙色格子是用到的数。Metal 先检查步长，再决定能否直接交给乘法内核。',
    choices:['按行连续','转置视图','隔列切片'],
    checks:[
      '步长 (2, 1)。读完 1，向右一步就读到 2。列步长为 1，check_transpose 可以直接交出原数组。',
      '先把数据按 [1, 3, 2, 1] 排列，再转置。步长变成 (1, 2)。同一列上下相邻，Metal 可以用转置标记解释，不必先抄回按行排列的版本。',
      '从两行四列的表中隔列取值，步长为 (4, 2)。两个方向都不相邻，走 contiguous_copy_gpu，先把 4 个有效数排紧，再做乘法。'
    ],
    note:'这里 M = N = K = 2，左边不是向量。check_transpose 检查最后两维的列步长、行步长，先试正常读，再试转置读，两者都不行才复制。第 2 课视图省掉的复制，可能在这里又发生。',
    limit:'分支依据固定版本的 Metal 源码。Python 示例核对三种布局的计算结果相同，不能用输出相同来证明没有复制。向量和其他后端的条件可能不同。',
    ref:'mlx/backend/metal/matmul.cpp#L28',
    code:`rows = mx.array([[1., 2.], [3., 1.]])
cols = mx.array([[1., 3.], [2., 1.]]).T
wide = mx.array([[1., 0., 2., 0.], [3., 0., 1., 0.]])
shops = mx.array([[3., 2.], [2., 3.]])
for a in (rows, cols, wide[:, ::2]):
    print((a @ shops).tolist())`
  },
  outputs:{
    title:'把中间结果也返回，融合就失效了吗？',
    caption:'同一个函数，先看原图，再编译，最后多返回一份差额。数一数计算节点和输出箭头。一个融合节点也能交出两份结果。',
    choices:['原图','只返回分数','再返回差额'],
    checks:[
      '原图里有 Subtract、Square、Broadcast 和 Multiply。前三步算术里多出一个广播操作，是为了让标量 0.5 和两项平方相乘。',
      '在本机 MLX 0.32.5 的 GPU 上，导出的图里这四个操作合成一个 Compiled 节点，只返回 [24.5, 60.5]。',
      '同一次减法的结果还要交给调用者。此例仍是一个 Compiled 节点，但有两个输出：分数和 [−7, −11]。差额不能只留在内核内部。'
    ],
    note:'编译器先简化图，再找能合并的操作组。这里差额和分数都是形状 (2,) 的数组，满足多输出分组的形状条件。少一个操作节点和少一份对外可见的数组是两件事。',
    limit:'图来自求值前的 export_to_dot。具体分组会随版本、设备和表达式改变。节点数不能直接换算成硬件读写量或运行时间。',
    ref:'mlx/compile/fuse.cpp#L260',
    code:`${graphTools}

def score(p, y):
    r = p - y
    return 0.5 * mx.square(r)

def both(p, y):
    r = p - y
    return 0.5 * mx.square(r), r

p, y = mx.array([0., 0.]), mx.array([7., 11.])
for fn in (score, mx.compile(score), mx.compile(both)):
    out = fn(p, y)
    arrays = out if isinstance(out, tuple) else (out,)
    print(nodes(*arrays))
    print([a.tolist() for a in arrays])`
  },
  prefix:{
    title:'多读一个全零的空槽，答案会变吗？',
    caption:'回到三格有效、四格容量的小例子。第四格的键和值全是 0。切换读取范围，看它有没有分走本属于前三格的权重。',
    choices:['只读前三格','读满四格'],
    checks:[
      '分数是 [1, 0, 1]。指数和为 2e + 1 ≈ 6.437。第一、三格都贡献 [2, 0]，第二格贡献 [0, 2]。输出为 [4e, 2] ÷ 6.437 ≈ [1.689, 0.311]。',
      '第四格得 0 分，但 exp(0) = 1。分母从 2e + 1 变成 2e + 2，空格分走约 13.45%。分子不变，输出却缩到 [1.462, 0.269]。'
    ],
    note:'预留空间解决的是写入时反复扩容的问题，注意力算子并不知道哪些位置已经写过。有效长度应该单独记录。用前缀切片，或在 softmax 前用掩码排除空位。',
    limit:'这里用一个头、两维特征、scale = 1，没有掩码。e 约等于 2.718。源码链接指向通用计算路径，专用内核可以不显式生成整张分数表。',
    ref:'mlx/fast.cpp#L917',
    code:`q = mx.array([[[[1., 0.]]]])
k = mx.array([[[[1., 0.], [0., 1.], [1., 0.], [0., 0.]]]])
v = 2 * k
for n in (3, 4):
    out = mx.fast.scaled_dot_product_attention(
        q, k[:, :, :n], v[:, :, :n], scale=1.0)
    print(n, out.tolist())`
  }
}

export function experiment(view){
  const {title,caption,code,...rest}=experiments[view]
  return [0,title,caption,{view,...rest,code:`import mlx.core as mx\n${code}`}]
}
