# codex-structured-titles

用统一的任务标题，让 Codex 侧边栏更易浏览。codex-structured-titles 会将新建的 Codex Desktop 任务命名为 `MMDD｜Type｜Topic`，其中任务类型和主题使用你的请求语言。

<!-- README-I18N:START -->

[English](../../README.md) | **简体中文**

<!-- README-I18N:END -->

| 用户请求 | 标题示例 |
| --- | --- |
| Add email sign-in（添加邮箱登录） | `0910｜Feature｜Add email sign-in` |
| Fix sign-in errors（修复登录错误） | `0910｜Fix｜Resolve sign-in errors` |

这些示例使用英文请求，并假设任务在系统所在时区的 9 月 10 日创建。

## 快速开始

**运行要求：** 支持插件 Hook 的 Codex Desktop、可通过 PATH 中的 `node` 命令运行的 Node.js，以及 macOS 或 Linux 上的 POSIX Shell。

从 GitHub 安装：

```bash
codex plugin marketplace add yangchuansheng/codex-structured-titles --ref main
codex plugin add codex-structured-titles@yangchuansheng
```

<details>
<summary>从本地仓库安装</summary>

在仓库根目录运行：

```bash
codex plugin marketplace add .
codex plugin add codex-structured-titles@yangchuansheng
```

</details>

随后：

1. 在 Codex 中打开 `/hooks`，**审查并信任** codex-structured-titles 的启动 Hook。
2. 创建一个**新任务**并描述要做的工作，例如“添加邮箱登录”。
3. 请求处理后，在侧边栏查看生成的结构化标题。

命名会自动执行。“你好”之类的问候会让标题保持待定，直到你提出具体请求。Codex 提示 Hook 定义有更新时，请重新审查。

## 标题规则

| 组成部分 | 规则 |
| --- | --- |
| `MMDD` | 根据任务启动时读取的系统时区计算创建日期，月份和日期补齐前导零。 |
| `Type` | 从八种类别中选择一种，并翻译为请求使用的语言。 |
| `Topic` | 简短描述要完成的工作，省略项目名称。 |

八种类别为**功能、设计、修复、优化、发布、探索、文档和研究**。类型和主题都遵循首次实质性请求的语言和文字体系。对于混合语言请求，以你的主要指令确定语言；代码、引用文档和工具输出作为参考材料。

Hook 通过 Node.js 读取系统默认时区。显式设置的 `TZ` 环境变量会覆盖该默认值。日期转换采用任务创建时该时区的偏移量，并考虑夏令时。重试会沿用启动时读取的时区。

命名成功后，后续消息、语言变化和系统时区变化都会保留已有标题。任何语言的三段式标题都视为已完成命名。手动设置的其他格式标题仍可能触发自动命名。读取或更新失败时，会在下一次实质性请求时重试，并沿用首次请求的语言和主题。

## 故障排查

| 现象 | 检查方法 |
| --- | --- |
| 标题保持原样 | 在 `/hooks` 中信任 Hook，创建新任务，并提出具体请求。已有的结构化标题会被视为已完成命名。 |
| Hook 提示 `node` 无法使用 | 确保 Codex Hook 进程使用的 PATH 中包含 Node.js。 |
| 已安装旧版 `auto-title` 插件 | 安装并信任 `codex-structured-titles`，随后运行 `codex plugin remove auto-title@longnv-tools`，再创建新任务。 |
| 重复尝试命名 | 从 `~/.codex/hooks.json` 或 `~/.codex/config.toml` 中移除旧的 `auto-title.js` 注册项，并保留其他 Hook。Codex 会合并多个来源的 Hook。 |

该插件面向 Codex Desktop 中的根任务，使用 Desktop 的 `read_thread` 和 `set_thread_title` 工具；任一工具无法使用时，策略会要求代理静默跳过命名。

## 开发

[启动 Hook](../../plugins/codex-structured-titles/hooks/hooks.json) 会运行一个仅使用标准库的简短 [Node.js 脚本](../../plugins/codex-structured-titles/scripts/codex-structured-titles.js)。脚本向当前 Desktop 模型提供命名策略，由模型读取和更新标题。仅命名一次、仅在根任务中执行，都依赖模型遵循该策略。

在仓库根目录运行自检：

```bash
node plugins/codex-structured-titles/scripts/codex-structured-titles.js --self-test
```

运行成功后会输出 `ok`。检查覆盖事件过滤、无效会话标识符、多语言标题识别、标题结构，以及不同时区下的策略输出。请在已信任 Hook 的 Desktop 新任务中验证模型的实际行为。

提交问题报告时，请提供 Codex 版本、操作系统和复现步骤。修改代码时，请运行自检，并说明已验证的行为。

参考资料：[术语表](../../CONTEXT.md) · [Codex Hooks](https://learn.chatgpt.com/docs/hooks) · [构建插件](https://learn.chatgpt.com/docs/build-plugins)。
