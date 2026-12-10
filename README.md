# Noël Atelier

可定制的圣诞树动画网站。包含星尘与云杉树、重新点亮、配色与挂饰、署名、照片墙和竖屏短片。照片和导出文件在浏览器内处理。

[访问线上版本](https://aurora-christmas.wiggly-chair-4457.chatgpt.site/)

## 本地构建

使用 Node.js 20 或以上版本。

```sh
npm ci
npm run build
```

构建后可直接在浏览器打开 `christmas-studio/index.html`。部署时，将 `christmas-studio/` 作为静态站点根目录。

`src/christmas-eve/` 包含动效、场景与交互代码。`christmas-studio/` 包含页面、样式和静态资源。字体和 Three.js 的许可文件与对应资源放在一起。
