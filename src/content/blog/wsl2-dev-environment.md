---
title: 'WSL2 日常开发环境配置手记'
description: '理顺 Windows 与 Linux 子系统之间的 Node 工具链、文件位置与常见启动提示'
pubDate: '2024-11-06'
tags: ['Linux', '效率工具']
featured: false
---

> 让开发环境各自待在最舒服的位置：Linux 负责编译、包管理与 Git，浏览器和编辑器留在 Windows。

## 为什么优先把代码放在 WSL 文件系统

在 WSL2 里访问 `/mnt/c/` 或 `/mnt/d/` 属于跨文件系统调用，当项目里包含成千上万个 `node_modules` 小文件时，安装依赖和热更新速度都会明显变慢。

把源码目录放回 WSL 自己的 ext4 分区（例如 `~/projects/`），`npm install` 和 `astro build` 的速度几乎与原生 Linux 一致。

## 区分 Windows 与 WSL 的命令行环境

刚接触双环境时，最常见的报错就是在 Windows CMD 里敲 `npm` 提示“不是内部或外部命令”。原因通常只是 Node.js（通过 `fnm` 或 `nvm`）装在了 WSL 子系统里，Windows 这侧并没有装。

进入终端后先确认自己身处哪个环境，或者直接执行 `wsl` 切入 Linux 环境再运行项目脚本。

## 处理 fstab 启动警告

如果在打开 WSL 时遇到 `wsl: Processing /etc/fstab with mount -a failed.` 提示，通常是因为开启了 `systemd=true` 且 `/etc/fstab` 中包含指向 `/mnt/c` 的绑定挂载，在早期启动阶段时机冲突所致。

多数情况下系统启动完成后 systemd 已正常挂载完毕，不影响命令行使用；如果希望去掉提示，可以在 `/etc/wsl.conf` 里将 `[automount]` 下的 `mountFsTab` 设为 `false`，再执行一次 `wsl --shutdown` 重启即可。
