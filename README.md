# 旅绘 TripDeck

在 Anna 中用自然语言生成 1–14 天的旅行演示文稿。每次生成或调整调用一次 Anna LLM，编辑文字、切换主题和导出均由浏览器完成。无需第三方模型密钥。

![TripDeck 首页](docs/home.png)

![TripDeck 编辑器](docs/studio.png)

## Anna 应用

- 名称为旅绘 TripDeck，开发者为 @alan-liu，slug 为 tripdeck-lyk。
- 应用形态为 Anna 静态 SPA，使用官方宿主 SDK。当前模型偏好为 qwen3.8-flash，实际路由由 Anna 决定。
- 已验证从墨尔本到悉尼的两人三日行程。输出包括六页 PPTX、同版 PDF 和可编辑 DOCX。单次创建或调整会将本次需求和必要的行程内容交给 Anna，导出和切换主题留在浏览器内。

## 本地运行

需要 Node.js 22+、npm。Anna 开发环境还需要 uv 和 uvx。在本机安装 uv，确保两个命令都在 PATH 中。以下命令适用于 macOS 和 Linux。

```sh
npm ci
npm run build
npm run validate -- --strict
npm test
```

- `npm run dev` 启动纯网页预览。可从首页右上角查看示例、编辑和导出，AI 功能仅在 Anna 环境可用。
- `npm run mock` 在 http://localhost:5182 打开 Anna 模拟环境。固定返回关西五日行程，不能用于验证模型效果。
- 首次登录运行 `npx anna-app login --host https://staging.anna.partners`，使用官方网页确认设备码。首次注册应用需要开发者 handle。
- `npm run anna` 在 http://127.0.0.1:5181 打开连接账号的纯净首页，http://127.0.0.1:5181/dashboard 保留调试工具。请先确认当前 CLI 账号为 staging。改动源码后需重新构建。使用固定英文 slug 避免中文目录名导致 iframe 返回 404。

## 演示路径

1. 输入“两个人从墨尔本出发去悉尼玩3天，预算一共人民币8000元，想看歌剧院和海边，行程轻松。”
2. 点击生成，查看封面、路线、每日活动及预算估算。
3. 可直接修改本页，也可以在调整模式输入“把第二天改成雨天室内方案”。后者会再次调用模型。
4. 切换主题，放大预览，使用键盘左右键翻页。导出 PPTX、PDF、Word，或复制纯文本。

## 实现与边界

- src/anna.js 使用 Anna SDK 的 llm.complete。src/plan.js 验证字段、字数和预算。src/slides.js 共用页面布局。src/export.js 导出文件。
- PPTX 为可编辑文字叠加插画背景，字体替换可能影响排版。PDF 为图像型幻灯片。Word 是可编辑文字行程。复制被浏览器限制时提供手动复制。
- 费用是人民币估算，未接入实时票价、地图或预订服务。支持撤销最近十次行程修改，在允许会话存储时可恢复同一标签页的草稿。关闭前请导出。
- 自动测试需要 Google Chrome。运行 npm run preview 后执行 node tests/browser.mjs，或启动模拟服务后执行 node tests/browser.mjs mock。真实测试 node tests/browser.mjs real 会向当前登录的 Anna 账号发起新建和修改两次模型请求，可能消耗额度。结果保存在 test-output，默认不提交。
- bundle 由 npm run build 生成，不提交构建产物。发布前单独核对 staging 账号、应用名称和版本，测试不等同于上线。

## 上游与许可

改编自 [Anna LLM Demo](https://github.com/whtcjdtc2007/anna-executa-examples/tree/cdb2d2627516def5c32678bc5961277ff7ce7441/examples/anna-app-llm-demo)，沿用 SDK 连接和直接调用模式，简化清单并迁移到 schema 4。旅行界面、数据校验、插画与导出逻辑为本项目新增。原 MIT 许可见 LICENSE。依赖许可见各 npm 包。
