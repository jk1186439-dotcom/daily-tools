# 随手工具箱 · Daily Tools

一组离线可用的浏览器工具。无需账号，无需安装依赖，输入只在当前页面处理。

## 01　还要下多久？

下载 [index.html](./index.html) 后用浏览器打开。输入文件总大小、当前下载速度和已下载的百分比，结果会随输入更新。无需联网，也不会发起测速。

在「希望几分钟内下完？」中填写大于 0 的分钟数，可用小数。留空或进度达到 100% 时不显示目标速度。文件为 6 GB、进度为 50%、目标为 4 分钟时，100 Mbps 刚好够用，99 Mbps 则不足。

| 文件大小 | 下载速度 | 已下载 | 预计剩余 |
| --- | --- | --- | --- |
| 5 GB | 100 Mbps | 0% | 6 分 40 秒 |
| 5 GB | 100 MB/s | 0% | 50 秒 |
| 1 GiB | 1 MiB/s | 50% | 8 分 32 秒 |

小写 b 表示位，大写 B 表示字节。1 MB = 1,000,000 字节，1 MiB = 1,048,576 字节。按当前速度匀速计算，非整秒向上取整。网络波动和服务器限速会改变实际耗时。

## Download time calculator

Download [index.html](./index.html) and open it in a browser. Enter total size, choose the speed unit, and move the progress slider. The page runs offline, sends no data and does not measure your connection.

At a constant 100 Mbps, 5 GB takes 6 minutes 40 seconds. At 100 MB/s the same file takes 50 seconds. Estimates round up to the next second. Decimal and binary units are supported. Network fluctuations and server limits can change the actual time.

Enter a positive number of minutes, including fractions, in the optional deadline field. The target disappears when the field is empty or the download reaches 100%. With 3 GB left and four minutes to go, 100 Mbps is sufficient and 99 Mbps falls short.

## 测试 · Tests

在仓库根目录运行以下命令。测试需要 Node.js 20 或更新版本，无需安装依赖。

Run from the repository root with Node.js 20 or newer. No package installation is needed.

```sh
node --test download.test.mjs
```

## 更新 · Changes

**v1.1.0**　填写目标分钟数，查看剩余数据需要的平均速度及预计能否按时完成。6 GB 文件已下载一半，希望在 4 分钟内下载完，需平均 100 Mbps。留空即可只看剩余时间。

Set an optional deadline in minutes to see the required average speed and whether the current rate is sufficient. A half-finished 6 GB download needs 100 Mbps to finish in four minutes.

**v1.0.0**　首次发布下载时间计算器，支持单位换算、进度调整和输入校验。  
First release with unit conversion, partial downloads and input validation.
