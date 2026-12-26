# 验证安装包与构建结果

## 检查发布文件

从 [GitHub Release](https://github.com/gugewang76-ops/dsh-mousehome/releases/tag/v0.2.0) 下载同一版本的 `.tgz` 和 `.tgz.sha256`，在同一目录下比较 SHA-256。Linux 可运行以下命令。

```sh
sha256sum -c dsh-mousehome-0.2.0.tgz.sha256
```

Windows PowerShell 可将下面两行给出的哈希值做不区分大小写的比较。

```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath .\dsh-mousehome-0.2.0.tgz).Hash
Get-Content -LiteralPath .\dsh-mousehome-0.2.0.tgz.sha256
```

## 独立试装

选择一个未使用的测试配置名，以下示例为 `mousehome-check`。安装命令使用本地包的绝对路径。

```sh
dsh --profile mousehome-check --from-default-profile web --dump-config
dsh plugin --profile mousehome-check add "/path/to/dsh-mousehome-0.2.0.tgz"
dsh --profile mousehome-check --host 127.0.0.1 --no-open
```

请在本机打开终端给出的临时链接，勿转发链接或配置输出。进入「目标选鼠」，搜索「乳腺癌原位荷瘤」，检查候选、实验周期、资料依据和三条非预期结果。再查「乳腺癌原位荷瘤，不看转移，只看原发灶」，核对主要终点。打开「小鼠知识」，确认可查到繁育和饲养文章。需要核验公开价格时，在「快捷核价」输入 `比价 ICR 8周 雌`，检查结果的来源、时间与需询价标记，并导出核价单。公开页面随时可能更新，测试不要求命中某个固定报价。

停止测试宿主后，移除测试配置里的插件。

```sh
dsh plugin --profile mousehome-check remove dsh-mousehome
```

## 从仓库验证代码

使用 Node.js 24 和 pnpm 11。在仓库根目录执行以下命令。安装插件本身无需运行这些命令。

```sh
cd source
pnpm install --frozen-lockfile --ignore-scripts
node build.mjs --check
node --test tests/*.test.mjs
```

`build.mjs --check` 在内存中重新构建，并与仓库 `lib` 下两个文件逐字节比较。省略 `--check` 可更新构建产物。测试使用公开目录和模拟价表，覆盖自然语言匹配、文章索引、实验周期和非预期结果、核价、导出、参数校验、计划估算及 DSH 注册。测试不向供应商发送询价。

回到仓库根目录运行 `pnpm pack` 可制作安装包。运行时入口、技能、图标、语言文件和文档经根目录的 `package.json` 选入。开发依赖、图片预览和测试文件留在仓库中。
