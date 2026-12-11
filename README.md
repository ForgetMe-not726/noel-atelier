# Noël Atelier

可定制的圣诞树动画网站。包含星尘与云杉树、重新点亮、配色与挂饰、署名、照片墙和竖屏短片。最多导入 8 张照片，点击缩略图可以分别题字。照片和导出文件在浏览器内处理。

[访问线上版本](https://aurora-christmas.rain-726.chatgpt.site/)

## 本地构建

使用 Node.js 20 或以上版本。

```sh
npm ci
npm run build
```

构建完成后，将 `christmas-studio/` 作为静态站点根目录。为确保图片导出能读取同源素材，本地预览请通过 HTTP 访问。例如，在项目目录运行 `python -m http.server 8796 --bind 127.0.0.1 --directory christmas-studio`，然后打开 [本地预览](http://127.0.0.1:8796/)。

`src/christmas-eve/` 包含动效、场景与交互代码。`christmas-studio/` 包含页面、样式和静态资源。字体和 Three.js 的许可文件与对应资源放在一起。

## 画面与素材

- 横竖两种市集插画、极光湖景和透明云杉均为本项目使用 ImageGen 生成的场景素材，WebP 文件位于 `christmas-studio/` 下。首页用独立画布绘制雪和灯光。
- 星尘由 Three.js 实时渲染。云杉使用透明图层，流光、挂饰、湖面波纹和色彩变化共用相机投影。WebGL 不可用时自动用 Canvas 2D 绘制星尘。
- 短片默认静音。可选的八音盒使用 Franz Gruber 的《平安夜》开头两小节，参考 [1925 年《Hymnal: Church of the Brethren》第 102 首](https://hymnary.org/hymn/HCoB1925/102)，以 C 大调在浏览器中合成。
