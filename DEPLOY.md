# 🚀 部署指南

## 方式一：Netlify 拖拽部署（最简单）

1. 访问 [Netlify Drop](https://app.netlify.com/drop)
2. 将 `ai_resume_optimizer` 文件夹拖拽到页面
3. 等待部署完成，即可获得访问链接

## 方式二：Vercel 部署

1. 访问 [Vercel](https://vercel.com)
2. 点击 "New Project"
3. 选择 `ai_resume_optimizer` 文件夹
4. 点击 "Deploy"

## 方式三：GitHub Pages

1. 在 GitHub 上创建仓库 `ai-resume-optimizer`
2. 推送代码到仓库
3. 在仓库 Settings → Pages 中启用 GitHub Pages
4. 选择 `main` 分支作为源

## 方式四：本地运行

```bash
cd ai_resume_optimizer
python3 -m http.server 8080
```

然后在浏览器打开 `http://localhost:8080`

---

## 推荐：使用 Netlify 拖拽部署

这是最简单的方式，无需安装任何工具，只需拖拽文件夹即可部署。

访问：https://app.netlify.com/drop
