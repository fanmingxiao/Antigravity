# 🐍 贪吃蛇游戏 Snake Game

一个功能完整的网页版贪吃蛇游戏，支持用户登录、游客模式和分数排行榜。

## ✨ 功能特色

- 🎮 经典贪吃蛇玩法，键盘/触控双支持
- 🌈 蛇身渐变色效果（绿→紫）
- 💥 死亡震动反馈
- 👤 用户注册/登录 + 游客模式
- 🏆 排行榜和历史分数记录
- 📱 响应式设计，适配移动端
- 🌙 霓虹灯深色主题

## 🚀 快速开始

### 1. 安装依赖

```bash
pip3 install flask flask-cors
```

### 2. 启动服务器

```bash
cd snake-game/backend
python3 app.py
```

### 3. 开始游戏

打开浏览器访问：**http://localhost:5001**

## 🎮 游戏控制

| 按键 | 操作 |
|------|------|
| `↑` `W` | 向上 |
| `↓` `S` | 向下 |
| `←` `A` | 向左 |
| `→` `D` | 向右 |
| `空格` | 开始/重新开始 |

移动端可使用屏幕上的方向按钮。

## 📁 项目结构

```
snake-game/
├── backend/
│   ├── app.py          # Flask API服务
│   ├── models.py       # 数据库模型
│   └── database.db     # SQLite数据库（自动生成）
└── frontend/
    ├── index.html      # 游戏页面
    ├── css/style.css   # 样式文件
    └── js/
        ├── game.js     # 游戏逻辑
        ├── auth.js     # 用户认证
        └── api.js      # API封装
```

## 🔧 技术栈

- **后端**: Python Flask + SQLite
- **前端**: HTML5 Canvas + CSS3 + JavaScript
- **设计**: 霓虹灯风格 + 玻璃拟态

## 📝 API 接口

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/register` | POST | 用户注册 |
| `/api/login` | POST | 用户登录 |
| `/api/scores` | POST | 提交分数 |
| `/api/scores` | GET | 获取排行榜 |
| `/api/user/<id>/scores` | GET | 用户历史分数 |

## 📄 License

MIT
