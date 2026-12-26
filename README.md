# Orbit · 3D AI Agent 虚拟办公室

在 Three.js 搭建的微缩办公室里，观察四个智能体工作、开会和返回工位。点击任意机器人，可以查看任务、进度和 Token 统计。

![召集会议后，四名机器人从工位走到圆桌，再返回工作](./meeting.gif)

**[在线体验](https://webvueblog.github.io/orbit-ai-office/)** · [高清效果图](./Orbit.png) · [下载 Blender 可导入的 GLB 模型](./Orbit.glb)

**默认使用模拟数据。** 任务进度和 Token 数字在浏览器内生成，不调用模型，也不消耗真实 Token。刷新页面即可重置模拟。

## 体验办公室

- 拖动场景旋转视角，用滚轮或右侧按钮缩放。点击小房子图标恢复默认视角。
- 点击 Nova、Byte、Mochi 或 Pixel，查看各自的任务并分配模拟任务。按 Esc 关闭详情。
- 点击「召集会议」让机器人前往圆桌，点击「结束会议」让它们返回工位。

## 本地启动

使用 Node.js 24 和 npm，在项目目录运行以下命令。

```sh
npm ci
npm run dev
```

打开终端显示的本地网址。运行 `npm run build` 生成可部署到子目录的静态站点 `dist/`。

## 读取外部任务状态

在本地网址末尾加 `?live` 进入只读模式。页面每两秒读取一次 [public/agents.json](./public/agents.json)。由外部程序按示例更新四个角色的数据，页面只展示状态，会议按钮只控制动画。

| 字段 | 含义 |
| --- | --- |
| completed | 已完成的任务总数 |
| task | 可展示的任务摘要 |
| state | 角色状态，填「空闲」会停止工作动作 |
| percent | 0 到 100 的进度 |
| tokens | 累计 Token 数，非负整数 |

读取失败时保留上一次数据。静态站点读取部署目录中的 `agents.json`，访问者也能读取该文件。请勿提交密钥、个人信息或内部任务记录。

## 模型与测试

[office.js](./office.js) 生成场景模型，[main.js](./main.js) 控制动画和交互。Orbit.glb 是静态快照，可在 Blender 中选择 glTF 2.0 导入。

在本机 5173 端口启动项目后，运行 `node check.js`，脚本会使用 Chrome 测试会议、返回工位和手机视图，并重新生成 Orbit.png 和 Orbit.glb。
