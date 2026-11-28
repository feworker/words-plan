# Words Plan · 小学英语词汇测评

**在线使用：<https://feworker.github.io/words-plan/>**

浏览器端独立运行的 1–6 年级词汇测评页面：完整词库、认义/听辨/拼写/语境测评、手动“不会”标记、永久错题记录及独立收藏复习。无需后端、账号或语音 API。

## 使用

1. 选择全部年级或单独年级，选择每轮题量，开始测试。
2. 不会的词点击“不会”，拿不准点击“不确定”；可返回首页后继续，刷新也保留进度。
3. 交卷后查看逐词诊断，进入错题本、收藏或词库针对性复习。
4. 定期导出备份；数据保存在当前浏览器，不会同步到服务器。

默认包括全部 12 册、1,235 个去重词条，其中含短语、词形及 93 个专有名词。101 个常用词配有人工编写语境句，其余可测认义、听辨与拼写。未测能力不会被判为掌握。

## 离线使用

下载仓库里的 `index.html` 后，用浏览器直接打开。SDK、模型、Worker、Lit、样式、图标与许可均内嵌。页面首次在线打开需要下载约 11.6 MB 的 HTML；下载后单文件可离线使用，不保证未下载页面的离线刷新。

语音由内嵌 tiny-voca Web SDK 在浏览器本地生成并直接播放，支持语速和停止，不生成 MP3/WAV 文件。默认美式 F2；音标为英式参考。已经验证桌面 Chrome file:// 和 HTTPS；实体 iPad/Safari 的文件打开与音频权限需按设备确认。

## 源码与构建

- `src/`：可编辑应用、样式、词库与音标数据。
- `vendor/template.html`：固定的离线 SDK/model/Lit/样式基础及保留许可，内嵌模板，不依赖运行时下载。
- `scripts/build.py`：Python 标准库构建脚本，无 npm/CDN 构建依赖。
- `tests/validate.cjs`：Node 逻辑验证，包含词库与音标覆盖、评分、保存、错题、收藏、手动标记与恢复。

```sh
python3 scripts/build.py --check
python3 scripts/build.py
node tests/validate.cjs
```

构建输出 `index.html` 和 `site/index.html`。推送 main 后，GitHub Actions 自动部署到 GitHub Pages 的 `/words-plan/`。

可选的真实浏览器验证（需已安装 Playwright 和浏览器）：

```sh
node tests/browser-check.cjs
node tests/browser-check.cjs https://feworker.github.io/words-plan/
```

可用 `PLAYWRIGHT_MODULE` 指定 Playwright 模块路径，`CHROME_PATH` 指定 Chrome 可执行文件。检查包含 CSP、内嵌字体、首页先于模型启动、实际单词播放和启动失败恢复。首次访问需下载约 11 MB 的单文件资源；页面先显示，模型位于文件末尾，下载完成后在浏览器本地初始化。准备发音期间可以进行词义、拼写测试。

## 致谢与许可

致敬 [tiny-voca](https://github.com/n4ze3m/tiny-voca) 的作者和开源贡献者；浏览器发音采用 [tiny-voca-web-sdk](https://github.com/feworker/tiny-voca-web-sdk)。本项目保留其 SDK、模型及第三方许可与来源说明。

应用代码采用 MIT；第三方组件及教材数据按各自的许可/权利范围处理，见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。教材系列与实物印次的区别保留在来源说明中。
