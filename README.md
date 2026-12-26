# 实验小鼠之家 · MouseHome

在 DeepSeek Harness 侧栏输入研究目标，核对候选小鼠与文献，查看实验设计、预计周期和非预期结果。另有品系图鉴、小鼠知识、官网核价与繁育计划。内置中文面板和 6 个对话工具。

MouseHome is a DeepSeek Harness community plugin for comparing laboratory mouse strains, exploring husbandry and study design, reviewing research timelines and checking public supplier prices. The panel is in Chinese. The bundled skill can respond in the language of your conversation.

[下载安装包](https://github.com/gugewang76-ops/dsh-mousehome/releases/download/v0.2.0/dsh-mousehome-0.2.0.tgz) · [校验文件](https://github.com/gugewang76-ops/dsh-mousehome/releases/download/v0.2.0/dsh-mousehome-0.2.0.tgz.sha256) · [隐私说明](PRIVACY.md) · [问题反馈](https://github.com/gugewang76-ops/dsh-mousehome/issues)

![实验小鼠之家品系图鉴](https://raw.githubusercontent.com/gugewang76-ops/dsh-mousehome/main/screenshots/atlas.jpg)

图中 C57BL/6J 示例照片由 Shipelin 提供，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。照片详情和其余图像署名见[第三方材料](NOTICES.md)。

## 0.2.0 新功能

- **小鼠知识**收录 27 篇文章、113 个小节，涵盖饲养、繁育、鼠群管理、研究设计与福利。每篇都有核对清单和来源。
- **目标选鼠**接受自然语言。试试「乳腺癌原位荷瘤」，按来源查看候选和适用条件。再补充「不看转移，只看原发灶」，检查主要终点是否符合预期。
- **实验介绍**涵盖 44 个方向，列出观察终点、简短设计、对照和注意事项。预计周期区分观察的起点、终点和另计时间。非预期结果分列现象、可能原因和优先核对项。参考时间来自特定文献，无法给出匹配周期时会注明限制。

![目标选鼠和预计实验周期](https://raw.githubusercontent.com/gugewang76-ops/dsh-mousehome/main/screenshots/goal.jpg)

## 从旧版更新

npm 上架后，已从 npm 安装的用户可在「插件」或「插件市场」的已安装列表中检查更新，核对包名为 `dsh-mousehome`、版本为 `0.2.0`，选择更新并按提示重新加载。若所选社区索引尚未同步，请刷新或使用下方作者索引。作者索引支持在 npm 同步前从指定 GitHub 提交安装新版。按文件、网址或固定 Git 提交安装的版本可能需要切换安装来源。重载前请先导出个人报价和临时计划。

## 安装

适用于带 Web 工作区的 DSH 0.3 系列，从 0.3.0-rc.3 起。已打包运行文件，无需另行构建或为插件配置密钥。使用对话功能时，宿主需已配置模型。

### 在桌面版「发现」中安装

已经添加 **Awesome DSH Plugin 插件精选** 的用户，可直接在「插件 → 发现」里选中该索引，搜索 **实验小鼠之家** 或 `dsh-mousehome`。若搜不到，请先点右上角的「刷新」。

首次使用「发现」时，按下列步骤操作。

1. 打开「插件」。看不到「发现」时，在「已安装 → 实验性插件」里启用「自定义插件索引」。
2. 在「发现」中点「添加索引源」，粘贴下方社区索引地址。已有其他来源时，从左侧索引菜单进入「管理索引源」。
3. 搜索「实验小鼠之家」，打开 [`gugewang76-ops/dsh-mousehome`](https://awesome-dsh-plugin.com/zh/p/gugewang76-ops/dsh-mousehome/)。核对推荐版本为 `0.2.0`。安装确认框会显示来源，可能是 [npm 的 dsh-mousehome](https://www.npmjs.com/package/dsh-mousehome) 或作者的 GitHub 仓库。若仍显示 0.1.13，请使用作者索引或下方安装包。
4. 点击「安装」并按提示启用。在侧栏或「更多」打开「实验小鼠之家」。

```text
https://awesome-dsh-plugin.com/index.json
```

社区索引加载失败时，可改用 [jsDelivr 镜像](https://cdn.jsdelivr.net/npm/dsh-plugin-catalog/index.json)。只想浏览本插件时，可使用下方「实验小鼠之家 · 作者索引」。选一个来源即可。

```text
https://raw.githubusercontent.com/gugewang76-ops/dsh-mousehome/main/index.json
```

In **Plugins → Discover**, select **Awesome DSH Plugin** and search for `dsh-mousehome`. If Discover is hidden, enable **Custom plugin index** under experimental plugins. To add a source, use the first URL for the community catalog or the second for MouseHome alone.

当 npm 已列出 0.2.0 时，也可以点「添加插件」并输入 `dsh-mousehome@0.2.0`。使用命令行时，可运行 `dsh plugin --profile web add dsh-mousehome@0.2.0` 安装到 Web 配置。

### 其他安装方式

在支持自定义来源的插件管理界面，可使用下方安装包地址。安装后在侧栏或「更多」中打开「实验小鼠之家」。如已装有同名版本，先导出当前面板的个人记录，再切换版本。

```text
https://github.com/gugewang76-ops/dsh-mousehome/releases/download/v0.2.0/dsh-mousehome-0.2.0.tgz
```

使用命令行时，将 `web` 换成要安装到的配置名。也可把地址换成已下载的 .tgz 文件的绝对路径。

```sh
dsh plugin --profile web add https://github.com/gugewang76-ops/dsh-mousehome/releases/download/v0.2.0/dsh-mousehome-0.2.0.tgz
```

也可以直接安装固定版本的 Git 仓库。

```sh
dsh plugin --profile web add git+https://github.com/gugewang76-ops/dsh-mousehome.git#v0.2.0
```

移除插件时，在相同配置中运行以下命令。

```sh
dsh plugin --profile web remove dsh-mousehome
```

## 第一次使用

在「小鼠知识」中搜索「什么时候断奶」或「换笼」，阅读文章、查看来源并勾选核对项。在「实验索引」搜索研究方向，点击「查看对应候选」进入目标选鼠。面板检索在本机完成。「将目标带到 DSH 对话」只生成草稿，确认发送后才会使用宿主配置的模型。

1. 在「品系图鉴」输入 `JAX:000664`。核对品系、亚系、遗传和免疫背景，展开文献与资料出处。可把两到三个条目放在一起对比。
2. 在「快捷核价」输入 `比价 ICR 8周 雌` 并按回车。核对各家的规格、适用范围、来源链接和核验时间。输入 `导出核价单` 可保存 CSV。桌面版可核对保存路径，Web 版请查看浏览器下载记录。
3. 需要按供应方筛选时，进入「查价与预算 → 官方实时价」。如显示「需询价」，可查看已收录的业务入口和联系方式。可生成询价草稿，是否发送由你决定。
4. 在「个人报价簿」手动录入或导入 CSV。报价簿只保存在当前面板会话中，刷新或退出前请导出。
5. 在「目标选鼠」核对常规非感染性研究的候选品系与证据。在「繁育计划」按已有审批和统计设计填写数量、时间及现有库存，核对资源缺口。支持导出 CSV 和 ICS 草稿。

## 资料与核价范围

- 0.2.0 公开目录含 **116 个品系或品系家族条目**、27 个供应方或单位条目及 21 个资源入口。部分条目只有家族层面的参考资料。收录情况不能代表实时库存或全部在售品系。
- 国内核价覆盖 12 家企业的价格或询价路径。只有在主动核价且存在适用来源时，才访问对应的公开页面。官网价目版本、公布日期、本次核验时间分开显示。实际结算以供应方确认为准。
- 未匹配、页面失效、超过有效期、访问失败或无公开价格时显示「需询价」。百试通的 2025 版价格须经官网版面及原图核验后才展示，未标明截止日，使用前请确认执行价。详见[国内报价来源与核验方式](docs/DOMESTIC-QUOTES.md)。
- 公开版不附带个人报价、批量历史价库或供应商原始价表。离线模式可查图鉴、供应方及资料来源。联网核价结果与手工报价应按规格、地区、币种及适用条件分别核对。

## 对话工具

| 工具 | 可以这样问 |
| --- | --- |
| `mousehome_lookup` | 帮我查 JAX:000664 的品系背景和来源。 |
| `mousehome_recommend` | 请查乳腺癌原位荷瘤的候选、预计实验周期和非预期结果。 |
| `mousehome_papers` | 列出 C57BL/6J 的前三条文献记录和链接。 |
| `mousehome_prices` | 实时比较国内 ICR 8 周雌鼠官网价，缺价的给询价入口。 |
| `mousehome_resources` | 在小鼠知识里查换笼注意事项，附资料来源。 |
| `mousehome_plan` | 根据我提供的已批准数量和库存，核对缺口。缺少参数请先问我。 |

`mousehome_prices` 在 `live=true` 时读取已配置的官网来源。个人报价簿不会自动进入对话。宿主可能将对话和工具结果发送给你配置的模型，请避免提交敏感信息。插件不代发询价、不下单，也不写入系统日历。

本插件用于低风险、非感染性的资料核对与日常资源估算。研究设计、动物福利和伦理审批请依照所在机构要求执行。

## 核验与维护

[资料来源](SOURCES.md) · [数据与计算方法](METHODS.md) · [构建与验证](docs/VERIFICATION.md) · [授权和署名](NOTICES.md) · [DSH 插件开发说明](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/develop/basic/publish.zh.md)

项目独立维护。反馈时请提供 DSH 版本、插件版本、脱敏后的查询条件与复现步骤。请勿上传个人报价簿、凭据或含隐私信息的截图。
