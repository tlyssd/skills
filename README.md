# 方法库 · Skill 目录

把 B 端产品里最难对齐的判断，写成 **AI 能执行、团队能验收** 的 Skill。静态多页站点，零依赖、无构建。

线上地址（开启 GitHub Pages 后）：<https://tlyssd.github.io/skills/>

## 页面

| 文件 | 页面 | 说明 |
|---|---|---|
| `index.html` | 首页 | 首屏定位、已上线 Skill 预览、怎么合作、底部 CTA |
| `library.html` | Skill 库 | 搜索 + 分类筛选 + 状态筛选；筛选状态同步到 URL 参数 `q / cat / status` |
| `skill.html?id=<id>` | Skill 详情 | 每条独立 URL；依次展示 为什么值钱 / 谁付费 / 交付什么 / AI 怎么用 / 边界 / 参考报价；不存在时显示 404 样式 |
| `contact.html` | 预约咨询 | 留资表单（可带 `?skill=<id>` 预选），本地保存 + 生成邮件内容 |
| `about.html` | 关于 | 背景、方法原则、不接什么 |
| `404.html` | 404 | GitHub Pages 自定义 404 |

共享资源在 `assets/`：`style.css`（暖纸 / 宋体 / 朱红 token，带深色模式）、`data.js`（Skill 数据）、`app.js`（顶栏页脚、筛选搜索、详情渲染、表单逻辑）。

## 改内容

- **新增 / 修改 Skill**：只改 `assets/data.js` 里的 `SKILLS` 数组，加一个对象即可；`id` 唯一、仅小写字母数字连字符；`status` 取 `live` 或 `soon`。筛选分类按 `SKILL_CATS` 排序，数据里出现的分类会自动出现在筛选条。
- **联系邮箱**：`assets/app.js` 顶部的 `CONTACT_EMAIL`，目前是占位 `hello@example.com`，上线前替换。
- **品牌名**：`assets/app.js` 里 `mountChrome()` 的 `方法库` 与各页 `<title>`。

## 本地预览

```bash
cd skill-site
python3 -m http.server 4180 --bind 127.0.0.1
# 打开 http://127.0.0.1:4180/
```

（也可直接双击 HTML 文件，脚本均用相对路径、数据走 `data.js`，`file://` 下可用。）

## 功能现状

- ✅ 多页面骨架：首页 / Skill 库 / 独立详情页 / 预约咨询 / 关于 / 404，带站内导航与深链
- ✅ 搜索、分类筛选、状态筛选、空结果重置、URL 参数记忆
- ✅ 预约表单：预选 Skill、必填校验、需求文本整理、一键生成邮件（mailto）、复制文本
- ⚠️ 未接后端：留资只存本机浏览器 `localStorage`（key `skill-site-inquiries`，最多 50 条），不会自动送达；要真实入库需接云服务或表单服务
- ⬜ 账号 / 后台 / 支付：未做

## 说明

演示内容（Skill 文案、人物背景）来自个人真实经历整理；页面内不含第三方代码，代码采用 MIT License（见 `LICENSE`）。
