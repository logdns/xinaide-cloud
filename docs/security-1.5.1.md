# xinaide-cloud v1.5.1 安全更新

核对日期为 2026-12-19。仓库仅维护 `main`。v1.2.0、v1.3.2、v1.3.3、v1.4.0、v1.4.1、v1.5.0 六个标签的锁文件在去掉项目根条目后完全一致。所有旧版本均建议升级到 v1.5.1，历史标签及附件保持原样。

## 依赖核对

通过 npm 审计、[OSV 批量查询](https://google.github.io/osv.dev/post-v1-querybatch/) 和 GitHub Advisory Database 交叉核对。旧锁文件 116 个包名和版本组合中，3 个包直接命中 8 条公告。npm 另计依赖受影响服务端渲染器的 `vue`，共计 1 项严重、3 项高危。该统计描述依赖树，无法据此判定线上站点受到攻击。

| 依赖 | 旧版 → 新版 | 公告与适用场景 |
| --- | --- | --- |
| Vite | 6.4.3 → 8.4.4 | [CVE-2026-140097](https://github.com/advisories/GHSA-p4f5-76q4-ffq7) 涉及暴露在网络上的开发服务器。另有[中间件](https://github.com/advisories/GHSA-9jrq-w75r-8gcw)、[文件访问](https://github.com/advisories/GHSA-rq7h-c2jc-7f22)及编辑器集成的[参数](https://github.com/advisories/GHSA-r825-w8mm-5pxw)、[路径](https://github.com/advisories/GHSA-587h-7wmj-h5pm)、[转义](https://github.com/advisories/GHSA-698v-4r3x-3vcv)问题。生产主题无需启动 Vite。 |
| Vue 和 @vue/server-renderer | 3.5.41 → 3.5.48 | [GHSA-g2v6-rqmx-r4w6](https://github.com/advisories/GHSA-g2v6-rqmx-r4w6) 涉及 Vue 服务端渲染。主题使用 PHP 模板和浏览器端 Vue。 |
| source-map-js | 1.2.1 → 1.3.0 | [CVE-2026-93749](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) 涉及处理特定 source map 时的拒绝服务。 |
| @soybeanjs/ui 和 @vitejs/plugin-vue | 0.29.3 → 0.50.0，5.2.4 → 6.1.2 | 更新到核对时的稳定版，适配新版主题配置和构建工具。 |

新版锁文件 90 个包名和版本组合在 OSV 未命中已知公告。`npm audit` 和 `npm audit --omit=dev` 均为 0。本机安装的 64 个包全部通过 npm 注册表签名验证，其中 42 个有可验证的来源证明。间接依赖遵循上游声明的兼容范围。公开数据库可能有收录延迟。

## 主题与站点

- 分享摘要和分享图跳过密码保护内容、预览和非公开内容。未解锁时，列表和详情页隐藏正文衍生的封面与阅读时长。仅标题搜索使用 WordPress 的 `post_search_columns`，保留核心过滤条件。
- 点赞校验 POST、文章 ID、按文章生成的 nonce、可见性和主题开关。计数 Cookie 使用 HttpOnly、SameSite=Lax 和按 HTTPS 启用的 Secure。访客 Cookie 只能减少重复点击，不能保证一人一票。
- 自定义 CSS 的编辑遵循 `edit_css` 权限。后台媒体预览使用图片节点，背景图地址按 CSS 和 HTML 上下文处理。手机菜单复用主导航，使用浏览器原生对话框。
- 升级前备份文件及数据库，保留子主题和自行修改的模板。上传新版主题后清理页面缓存和 CDN 缓存，避免旧分享摘要和旧点赞凭据继续生效。检查缓存服务是否排除密码解锁后的页面。若此前发布过受保护内容，请复核搜索索引和社交预览缓存。

## 运行环境

本仓库未包含生产主机、WordPress 核心、插件清单或数据库配置。下表列出核对时的上游版本，实际站点的系统、Web 服务、数据库、插件及扩展需要依据部署清单另行核对。安装主题不会更新这些组件。

| 组件 | 核对结果 |
| --- | --- |
| WordPress | [官方版本状态](https://api.wordpress.org/core/stable-check/1.0/) 标记 7.2 为最新版，6.2、6.7 和 7.1.4 为不安全版本。优先升级 7.2。暂留旧分支可按[更新接口](https://api.wordpress.org/core/version-check/1.7/)核对 7.1.5、7.0.9、6.9.12、6.8.13、6.7.12、6.6.12、6.5.15、6.4.15、6.3.15、6.2.16。旧分支仍可能过时。 |
| 公开记录 | WPVulnerability 对 [7.1.4](https://www.wpvulnerability.net/core/7.1.4/) 返回 24 条记录，涉及查询、权限和信息披露等。[7.2](https://www.wpvulnerability.net/core/7.2/) 未返回记录，[本主题](https://www.wpvulnerability.net/theme/xinaide-cloud/) 未找到已收录的版本资料。测试核心自带的 jQuery 3.6.4 和 3.7.1 在 OSV 未命中公告。 |
| PHP | [12 月 17 日安全发布](https://www.php.net/ChangeLog-8.php) 包括 8.2.37、8.3.38、8.4.29、8.5.14、8.6.1。按[支持周期](https://www.php.net/supported-versions.php)与插件兼容性选择维护中的分支，应用最新补丁或发行商的等效回补。PHP 7.4 已结束支持。 |
| Node.js | 使用 26.15.1 构建，包含 [12 月安全更新](https://nodejs.org/en/blog/vulnerability/december-2026-security-releases)。开发和预览服务器默认监听本机回环地址。 |

## 复测与发布

本次在 WordPress Playground 的 SQLite 环境验证了 WordPress 7.2 / PHP 8.5.13 和 WordPress 6.2.16 / PHP 7.4.33。这些是本地兼容性测试版本。两个组合均通过三组回归测试。Chrome 验证了搜索、切换明暗模式、文章目录、点赞、手机菜单，以及后台保存自定义 CSS、锚点和相对路径。PHP 语法检查覆盖 15 个文件。

使用独立的临时 Playground，测试会创建示例文章和写入点赞计数。在仓库根目录执行以下命令。

```sh
npm ci --ignore-scripts
npm audit
npm audit signatures
npm run build
for file in *.php inc/*.php template-parts/*.php; do php -l "$file" || exit 1; done
npx --yes @wp-playground/cli@3.1.71 server --wp 7.2 --php 8.5 --port 19634 \
  --mount="$PWD:/wordpress/wp-content/themes/xinaide-cloud" \
  --blueprint="$PWD/tests/wordpress.json" --define-bool WP_HTTP_BLOCK_EXTERNAL true
```

在第二个终端执行 `npm test`。复测旧版时将参数改为 `--wp 6.2.16 --php 7.4`。构建并核对暂存文件后，从暂存区生成安装包，确保 `assets/dist` 已暂存。

```sh
git archive --format=zip --prefix=xinaide-cloud/ --output=releases/xinaide-cloud.zip \
  "$(git write-tree)" -- '*.php' style.css LICENSE screenshot.png assets/admin assets/dist assets/images
(cd releases && unzip -tq xinaide-cloud.zip && shasum -a 256 xinaide-cloud.zip > xinaide-cloud.zip.sha256)
```

解压安装包，并用解压出的主题目录替换 `--mount` 的本地路径，再次运行测试。提交安装包及校验文件，推送同一提交的版本标签，在 GitHub Release 附上这两个文件并核对下载后的摘要。
