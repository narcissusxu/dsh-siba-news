# 正式发布手册

本文件记录 **丝芭星闻 SIBA NEWS（`dsh-siba-news`）** v2.1.1 发布准备版之后的对外步骤。**把代码推送到 GitHub 不会自动发布 npm 包、创建 GitHub Release 或提交市场收录 PR。** 这些外部发布动作由维护者在确认后执行。

> 本插件是独立产品、独立 npm 包、独立仓库。不要把它的源码再推到 `narcissusxu/dsh-hotnews`，不要修改热点简报的 npm 包、Release 或市场条目。下面的新仓库与 npm 名称在发布前都需要实时确认。

## 1. 仓库侧

- 目标公开仓库：<https://github.com/narcissusxu/dsh-siba-news>。本地为独立 Git 仓库；推送目标分支与权限以实际远端为准。
- 保留原热点简报仓库 `narcissusxu/dsh-hotnews`，本插件与它并列存在，不是升级或替代。
- 建议的 GitHub About 描述：`丝芭星闻 SIBA NEWS：DeepSeek Harness 插件，追踪 SNH48 GROUP 成员的公开动态与官方近期行程；按现役／毕业检索官方名册卡片，实时追踪人物资讯并生成可复制新闻稿。`
- 建议 topics：`dsh-plugin`、`deepseek-harness`、`snh48`、`siba-news`、`idol-news`。这些需要在 GitHub 仓库 About 中确认；自动化推送代码不修改仓库元数据。
- 市场收录通常要求仓库创建满 24 小时及公开可访问；提交前实时确认规则。

## 2. 提交前本地检查

```sh
npm run check
npm test
npm pack --dry-run
npm pack
```

预期：语法检查通过，15 项测试全部通过（含新闻稿弹层与错误边界两项界面回归），tarball 只含白名单中的 `index.js`、`client.js`、`lib/`（含 `member-news.js`）、配置、图标、六张真实界面截图、locale、文档、许可证与 `package.json`。`node_modules`、缓存、探测脚本、日志与打包产物不应入库。

tarball 为 `dsh-siba-news-2.1.1.tgz`（在 `.gitignore` 中忽略）。可在干净临时目录解包核对，再安装到干净 DSH profile 验证；不要覆盖用户正在使用的正式 profile。

## 3. npm 发布

发布前先在 npm registry 实时确认包名与权限：

```sh
npm view dsh-siba-news version
```

若该名称可用，在已登录且有发布权限的账号下执行：

```sh
npm publish --access public
```

发布后不要只看命令提示，检查 registry：

```sh
npm view dsh-siba-news@2.1.1 dist.tarball repository.url version
```

全新包可能短暂出现 `latest` 占位或 tarball 暂不可下载；以 registry 实际返回和从干净 DSH profile 安装结果为准。若刚发布版本未被标签识别，可显式指定版本：

```sh
dsh plugin add dsh-siba-news@2.1.1
```

## 4. GitHub Release（可选，推荐）

推送并验证后可创建 `v2.1.1` tag 与 GitHub Release。若市场需要预构建回退，可将 `npm pack` 生成的 `dsh-siba-news-2.1.1.tgz` 作为 Release 附件：

```yaml
tarball: https://github.com/narcissusxu/dsh-siba-news/releases/download/v2.1.1/dsh-siba-news-2.1.1.tgz
```

不要用手动 `.zip` 作为此字段；市场要求 GitHub Release 托管的 `.tgz`。本次准备只初始化独立源码仓库，不创建远端仓库、tag 或 Release。

## 5. 提交 awesome-dsh-plugin

1. Fork <https://github.com/awesome-dsh-plugin/awesome-dsh-plugin>，从默认分支切出新分支。
2. 将 [`marketplace-entry.yml`](marketplace-entry.yml) 复制为 `data/plugins/narcissusxu__dsh-siba-news.yml`。
3. 确认图标 URL 可打开且为 GitHub 托管的 PNG；不要改生成出来的 README。
4. 如果之后发布了 npm 或 GitHub Release，按实际情况补充 tarball；不写虚假的发布字段。
5. 提交 PR，描述只写实际功能。市场收录不等于安全审计或官方认证。

## 6. 发布后仍需人工确认

- 用真实 GitHub/npm 账号完成新仓库创建、推送、npm 发布、可选 Release 与市场 PR；
- 在干净 DSH profile 里从公开渠道安装并实机验证首页名册、官方名册弹层、成员实时专题、刷新、人物稿与复制；
- 在同时安装 `dsh-hotnews` 的环境中确认两个入口、缓存、主题与刷新互不干扰；
- 确认截图仍代表当前界面；星闻内容是动态的，不必为每轮变化更新截图；
- 确认没有把本机缓存、日志、调试脚本或凭据提交或打进包。
