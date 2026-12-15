# Learning MLX

[在线学习](https://cosekii.github.io/learning-mlx/) · [课程地图](https://cosekii.github.io/learning-mlx/#map) · [实战手册](https://cosekii.github.io/learning-mlx/#guide) · [English](#english)

[![Learning MLX：用两张小票训练一个模型，从 Python 走到 GPU](preview.png)](https://cosekii.github.io/learning-mlx/)

一张小票上有一个面包、两盒牛奶，花了 7 元。另一张有三个面包、一盒牛奶，花了 11 元。把单价遮住，电脑能从这两张小票学会给下一笔订单报价吗？

从[拖动单价滑块](https://cosekii.github.io/learning-mlx/#start/2)开始。九节动画课带你读懂 `X @ w` 背后的 MLX 实现。动画在浏览器里演算，无需安装 MLX，也不需要机器学习基础。切换中英文会保留当前步骤和实验选项，学习进度保存在本地浏览器。

## 课程
1. [线性模型与矩阵乘法](https://cosekii.github.io/learning-mlx/#start)：MLX 怎么在计算前就知道有几笔总价？
2. [数组视图、步长与广播](https://cosekii.github.io/learning-mlx/#array)：单价都对了，为什么还会算错账？
3. [计算图与惰性求值](https://cosekii.github.io/learning-mlx/#graph)：加一行日志，为什么顾客得多等一会儿？
4. [反向传播与自动微分](https://cosekii.github.io/learning-mlx/#grad)：一次倒推怎么求出所有价格的梯度？
5. [训练循环与参数更新](https://cosekii.github.io/learning-mlx/#train)：把权重换成半精度，顾客会多付钱吗？
6. [执行流与跨设备同步](https://cosekii.github.io/learning-mlx/#eval)：CPU 和 GPU 共用内存，为什么还要等？
7. [Metal 后端与内核选择](https://cosekii.github.io/learning-mlx/#backend)：一起算八笔订单，能少读多少次价目表？
8. [图编译与算子融合](https://cosekii.github.io/learning-mlx/#compile)：融合后哪些中间结果不用写回内存？
9. [注意力机制与 KV 缓存](https://cosekii.github.io/learning-mlx/#infer)：缓存多读一个全零的空位，为什么答案会变？

展开「动手跑这一课」可复制 Python 示例。按 [MLX 安装说明](https://github.com/ml-explore/mlx/blob/ea289cda26b849bd845955b3975e472d54e7ce4c/docs/src/install.rst) 准备环境。示例用 MLX 0.32.5 验证，第 6 课的跨设备代码需要 GPU。第 6、7 课动画中的排程时间和带宽是假设值。

## English
[Open the course](https://cosekii.github.io/learning-mlx/) and select **English** in the header. Train a model on two receipts, trace a matrix multiplication from Python to the GPU, and explore how a language model reuses past results. All nine lessons, animations, experiments and the troubleshooting guide are available in English. You can run the animations without installing MLX.

## 本地运行 / Local development
Serve the repository root and open [localhost](http://127.0.0.1:4173/). The site uses native ES modules and needs no build step.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Run `node --test course.test.mjs` with Node.js 24. [GitHub Actions](.github/workflows/pages.yml) runs the tests on pull requests and publishes the site on pushes to `main` after the tests pass.

This unofficial guide links to [MLX at ea289cd](https://github.com/ml-explore/mlx/tree/ea289cda26b849bd845955b3975e472d54e7ce4c). The tutorial is available under the [MIT License](LICENSE).
