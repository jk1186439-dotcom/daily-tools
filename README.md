# 随手工具箱 · Daily Tools

一组离线可用的浏览器工具。无需账号，无需安装依赖，输入只在当前页面处理。

## 01　还要下多久？

下载 [index.html](./index.html) 后用浏览器打开。输入文件总大小、当前下载速度和已下载的百分比，结果会随输入更新。无需联网，也不会发起测速。

在「希望几分钟内下完？」中填写大于 0 的分钟数，可用小数。页面会估算所需平均速度、目标时间内可下载的数据量，以及与剩余文件大小相比还差多少或富余多少。留空或下载完成时隐藏这些估算。

例如，6 GB 的文件已下载一半，剩余 4 分钟。100 Mbps 刚好能下完。降到 99 Mbps 时，4 分钟可下载约 2.97 GB，还差 0.03 GB。如果进度为 75%，同样的速度和时间则富余 1.47 GB。余量按当前速度估算，单位与所选文件大小单位一致。

| 文件大小 | 下载速度 | 已下载 | 预计剩余 |
| --- | --- | --- | --- |
| 5 GB | 100 Mbps | 0% | 6 分 40 秒 |
| 5 GB | 100 MB/s | 0% | 50 秒 |
| 1 GiB | 1 MiB/s | 50% | 8 分 32 秒 |

小写 b 表示位，大写 B 表示字节。1 MB = 1,000,000 字节，1 MiB = 1,048,576 字节。按当前速度匀速计算，非整秒向上取整。网络波动和服务器限速会改变实际耗时。

是否按时完成按未取整的耗时判断。例如，1.8 MB 按 1 MB/s 下载恰好需要 0.03 分钟。页面显示 2 秒，仍会提示可以按时完成。

### 手机流量够用吗？

在「可用流量（GB）」中填写套餐剩余额度，可填 0。无需输入网速。6 GB 文件已下载 75% 时，还需传输 1.5 GB。若可用流量为 3 GB，下载后预计还剩 1.5 GB。清空额度或下载完成后，估算自动隐藏。

额度按十进制 GB 计算，文件大小可选 GiB。结果仅计文件本身，请为协议开销、重传及其他应用预留流量。

## Download time calculator

Download [index.html](./index.html) and open it in a browser. Enter total size, choose the speed unit, and move the progress slider. The page runs offline, sends no data and does not measure your connection.

At a constant 100 Mbps, 5 GB takes 6 minutes 40 seconds. At 100 MB/s the same file takes 50 seconds. Estimates round up to the next second. Decimal and binary units are supported. Network fluctuations and server limits can change the actual time.

The deadline check uses the unrounded duration. For example, 1.8 MB at 1 MB/s takes exactly 0.03 minutes. The display rounds up to 2 seconds, but the download still meets that deadline.

Enter a positive number of minutes, including fractions, in the optional deadline field. The calculator shows the required speed, how much data you can transfer in that time, and any shortfall or surplus in the selected file size unit. These estimates disappear when the field is empty or the download reaches 100%.

For a 6 GB file at 50% progress with four minutes left, 100 Mbps is just enough. At 99 Mbps you can transfer about 2.97 GB, leaving a 0.03 GB shortfall. At 75% progress, the same speed and time give you 1.47 GB to spare.

### Will my mobile data last?

Enter the remaining data allowance in decimal GB, including zero. No speed input is needed. With 75% of a 6 GB file downloaded, a 3 GB allowance leaves about 1.5 GB to spare. Clear the field or set progress to 100% to hide the estimate.

File sizes in GiB are converted automatically. Allow extra data for protocol overhead, retransmissions and other apps.

## 02　视频能录多久？

下载 [recording.html](./recording.html) 后用浏览器离线打开。填写可用空间、预留空间和音视频合计的平均码率（Mbps）。空间单位统一选 GB 或 GiB，预留留空按 0 计算。点击「恢复示例」可重置输入。

例如，10 GB 可用空间预留 1 GB，按 20 Mbps 可录 1 小时。结果向下取整到秒。可变码率、封装开销及设备限制会影响实际时长。工具不会读取设备容量或媒体文件。

## Recording time calculator

Open [recording.html](./recording.html) offline. Enter free space and optional reserved space in the same unit (GB or GiB), then enter the combined average audio and video bitrate in Mbps. Leave the reserve blank for zero.

With 10 GB free and 1 GB reserved, 20 Mbps gives one hour. Estimates round down to whole seconds. Variable bitrate, container overhead and device limits can change actual recording time. The page reads neither device storage nor media files.

## 测试 · Tests

在仓库根目录运行以下命令。测试需要 Node.js 20 或更新版本，无需安装依赖。

Run from the repository root with Node.js 20 or newer. No package installation is needed.

```sh
node --test download.test.mjs recording.test.mjs
```

## 更新 · Changes

**v1.4.0**　新增离线录像时长计算器，支持预留空间。下载工具的自动测试已适配多段页面脚本。

Added an offline recording time calculator with a storage reserve. Updated the download tests to locate the calculator among multiple scripts.

**v1.3.0**　新增可用流量估算，显示下载后的余额或缺口。小于 0.01 GB 的差额用 MB 显示。

Added an optional mobile data check. Surpluses and shortfalls below 0.01 GB are shown in MB.

**v1.2.0**　新增目标时间内可下载量估算，随速度、进度和时间变化显示缺口或余量。修复小数输入导致的临界误判和多算一秒的问题。4.03 MB 按 10 KB/s 下载需要 403 秒。

Added an estimate of how much data can be transferred before the deadline. The shortfall or surplus updates as speed, progress or time changes. Fixed rounding errors near deadlines and whole seconds. A 4.03 MB download at 10 KB/s now correctly takes 403 seconds.

**v1.1.0**　填写目标分钟数，查看剩余数据需要的平均速度及预计能否按时完成。6 GB 文件已下载一半，希望在 4 分钟内下载完，需平均 100 Mbps。留空即可只看剩余时间。

Set an optional deadline in minutes to see the required average speed and whether the current rate is sufficient. A half-finished 6 GB download needs 100 Mbps to finish in four minutes.

**v1.0.0**　首次发布下载时间计算器，支持单位换算、进度调整和输入校验。  
First release with unit conversion, partial downloads and input validation.
