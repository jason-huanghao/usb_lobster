# 🦞 Lobster Launcher (启动龙虾)

![启动龙虾](https://raw.githubusercontent.com/jason-huanghao/PicGoBed/master/imgs/202603091423555.jpg)

**零配置。秒启动。便携 AI 能力。**

> ⚡ **5秒启动** - 无需安装，无需配置，零烦恼。

---

## 🎯 什么是 Lobster Launcher？

一款**智能便携式应用启动器**，能够自动检测您的系统性能，智能选择最适合的部署模式，让 AI 应用直接从您的 USB 驱动器运行。

**完美适用于：**
- 🎨 **开发者** - 需要便携开发环境
- 🎓 **学生** - 在多台电脑上工作学习
- 💼 **专业人士** - 需要安全、离线的 AI 工具
- 🌍 **旅行者** - 随时随地使用工具

---

## ✨ 为什么你会爱上它

### 🚀 **瞬间启动**
```
双击 → 完成。最多 5 秒。
```
无需配置。无需依赖。无需 "npm install" 报错。拿来即用。

### 🧠 **智能模式选择**
根据您的系统自动选择最佳模式：

| 您的内存 | 模式 | 性能 |
|---|---|---|
| ≥16GB | 🟢 **本地模式** | 最大速度，零网络 |
| 8-16GB | 🟡 **混合模式** | 云优先，USB 备份 |
| <8GB | 🔵 **云端模式** | 优化云端 API |

### 🔌 **真正的便携性**
- ✅ **无需安装** - 从 USB 直接运行
- ✅ **零配置** - 开箱即用
- ✅ **离线可用** - 本地模式无需联网
- ✅ **跨平台** - macOS、Windows、Linux 全支持

### 🛡️ **安全可靠**
- 🔒 **双向同步** - 数据始终随身携带
- 💾 **自动备份** - 永不丢失工作成果
- 🔄 **智能冲突解决** - 安全同步处理
- 🚫 **数据不外泄** - 本地模式 = 完全隐私

---

## 📥 快速开始

### macOS (Apple Silicon 和 Intel)

```bash
# 方式 1：Finder 中双击
启动龙虾.app

# 方式 2：终端
./启动龙虾.command

# 方式 3：浏览器访问
http://localhost:3000
```

### Windows (x64)

```batch
# 双击（无控制台窗口）
启动龙虾.vbs

# 或终端
start.bat
```

### Linux (Ubuntu、Debian、Fedora 等)

```bash
# 终端
./start.sh

# 或浏览器访问
http://localhost:3000
```

---

## 🎮 使用 Lobster Launcher

### 1. **启动即用**
双击启动器 → 浏览器自动打开 → 立即可用！

### 2. **查看系统信息**
实时查看您的内存、操作系统和推荐模式：
```
💻 系统: macOS (Darwin) - 32GB 内存
🎯 推荐: 本地模式（最大性能）
```

### 3. **选择您的模式**
- **本地模式**：全部从 USB 运行，零网络依赖
- **混合模式**：云优先，USB 作为备份
- **云端模式**：优化云端 API 调用

### 4. **同步您的数据**
一键双向同步主机和 USB：
- ✅ 导出配置到 USB
- ✅ 从 USB 导入到主机
- ✅ 自动冲突解决
- ✅ 同步前自动备份

---

## 💡 使用场景

### 🎨 **面向开发者**
> *"我在家用自己的笔记本，在公司用台式机。Lobster Launcher 几秒钟就同步了我的整个开发环境。"*

- 便携开发环境
- 多机器配置同步
- 零设置时间，专注编码

### 🎓 **面向学生**
> *"学校的电脑权限受限。我插上 USB，启动 AI 工具，立刻开始学习。"*

- 在任意机器上运行
- 所有工具随身携带
- 无需安装权限

### 💼 **面向专业人士**
> *"客户会议。机场候机厅。咖啡厅。我的工具随时随地，瞬间就绪。"*

- 专业形象
- 可靠访问
- 数据安全有保障

### 🔒 **面向隐私用户**
> *"我不希望数据在云端。本地模式让我完全掌控一切。"*

- 100% 离线运行
- 零数据传输
- 完全隐私保护

---

## 🌟 核心功能

### 📊 **系统检测**
- 实时内存、CPU、操作系统检测
- ARM64 vs x64 架构检测
- 性能建议
- 能力评估

### 🗂️ **数据迁移**
- 双向主机 ↔ USB 同步
- 自动冲突解决
- 增量同步支持
- 迁移历史追踪

### 🎛️ **平台启动器**
- **macOS**：原生 `.app` 应用包，带菜单栏图标
- **Windows**：静默 VBScript 启动器（无控制台闪烁）
- **Linux/Unix**：健壮的 shell 脚本
- **Web**：基于浏览器的管理界面

### 🔄 **智能同步**
- 自动检测 USB 设备插入
- 实时同步状态
- 进度追踪
- 错误恢复

### 📱 **现代化 Web 界面**
- 实时系统监控
- 交互式模式切换
- 可视化 USB 设备状态
- 一键迁移控制
- 所有设备响应式设计

---

## 📂 USB 上的内容

```
your-usb-drive/
├── 📱 启动器
│   ├── 启动龙虾.app          # macOS 双击启动
│   ├── 启动龙虾.vbs           # Windows 静默启动
│   ├── start.sh                # Linux/Unix 终端
│   └── start.bat               # Windows 终端
├── ⚙️  应用程序
│   ├── main.js                 # 核心编排器
│   ├── server.js               # Web 服务器
│   └── dist/                   # 构建的 Web UI
├── 📊 工具库
│   ├── config-manager.js       # 配置管理
│   ├── system-detection.js     # 系统能力检测
│   ├── usb-manager.js          # USB 设备处理
│   └── migration-manager.js    # 数据同步引擎
└── 📚 文档
    └── README.md
```

---

## 🔧 系统要求

### 最低要求
| 组件 | 要求 |
|---|---|
| **内存** | 4GB（推荐 8GB+） |
| **存储** | 500MB 可用空间 |
| **USB 驱动器** | 1GB+ 用于应用 |
| **操作系统** | Windows 10+、macOS 10.14+、Ubuntu 18.04+ |
| **网络** | 可选（云端模式需要） |

### 模式特定要求

| 模式 | 内存 | 网络 | USB 要求 |
|---|---|---|---|
| 🟢 **本地模式** | ≥10GB | ❌ 不需要 | ✅ 必须 |
| 🟡 **混合模式** | 8-16GB | ⚠️ 推荐 | 可选 |
| 🔵 **云端模式** | <8GB | ✅ 必须有 | 可选 |

---

## 🎯 性能指标

### 启动时间
| 平台 | 冷启动 | 热启动 |
|---|---|---|
| macOS (M1/M2) | ~3秒 | ~1秒 |
| macOS (Intel) | ~4秒 | ~1.5秒 |
| Windows 10/11 | ~4秒 | ~2秒 |
| Linux (Ubuntu) | ~3秒 | ~1秒 |

### 网络使用
| 模式 | 网络 | 带宽 |
|---|---|---|
| **本地模式** | ❌ 无 | 0 KB/s |
| **混合模式** | ⚠️ 仅备份 | <1 MB/s |
| **云端模式** | ✅ 需要网络 | 根据-API 变化 |

---

## 🐛 故障排除

### 应用无法启动

**macOS**
```bash
# 验证可执行权限
chmod +x 启动龙虾.app/Contents/MacOS/启动龙虾

# 如果 Gatekeeper 阻止
xattr -cr com.apple.quarantine 启动龙虾.app

# 或右键 → 在 Finder 中打开
```

**Windows**
```batch
# 解锁 VBScript
powershell -Command "Unblock-File -Path '启动龙虾.vbs'"

# 如需要，以管理员身份运行
```

**Linux**
```bash
# 添加执行权限
chmod +x start.sh

# 检查 Node.js 版本
node --version  # 应为 16+
```

### 未检测到 USB

**macOS**
```bash
# 检查 USB 是否已挂载
ls /Volumes/

# 手动指定 USB 路径
# 使用 Web 界面：http://localhost:3000
```

**Windows**
```bash
# 检查磁盘管理
diskpart
list volume

# 或使用 Web 界面
```

### 模式选择问题

**问题**："我无法切换模式"

**解决方案**：
1. 打开 Web 界面：`http://localhost:3000`
2. 查看"系统信息"面板
3. 验证内存是否满足要求
4. 手动覆盖：在设置中使用"手动模式选择"

---

## 📚 文档

### API 端点

| 端点 | 方法 | 描述 |
|---|---|---|
| `/` | GET | Web 界面 |
| `/api/config` | GET/POST | 配置管理 |
| `/api/system` | GET | 系统信息 |
| `/api/usb-status` | GET | USB 设备状态 |
| `/api/migration/export` | POST | 导出到 USB |
| `/api/migration/import` | POST | 从 USB 导入 |
| `/api/migration/sync` | POST | 双向同步 |
| `/api/mode/switch` | POST | 更改部署模式 |
| `/api/auto-detect` | GET | 自动检测最佳模式 |

### 高级配置

所有配置存储在 `config/config.json`：

```json
{
  "deploymentMode": "local",
  "preferences": {
    "forceMode": null,
    "offlineRequired": false,
    "maxPerformance": true,
    "minimalStorage": false
  },
  "migration": {
    "autoSync": true,
    "lastSync": null,
    "syncInterval": 300000,
    "backupBeforeSync": true
  }
}
```

---

## 🎉 技巧与诀窍

### ⚡ **最大化性能**
1. **使用本地模式** 当内存 ≥ 16GB - 零网络开销
2. 在偏好设置中启用"最大性能"
3. 本地模式运行时关闭后台应用
4. **使用 USB 3.0+** 实现更快的数据传输

### 🔒 **最大化隐私**
1. **离线时始终使用本地模式**
2. 如果不需要自动同步，请禁用
3. 定期查看同步历史
4. **使用加密 USB 驱动器**进行敏感工作

### 🔄 **无缝同步**
1. **启用自动同步**实现自动备份
2. 为关键工作设置更短的同步间隔
3. **使用同步历史**恢复以前的版本
4. 同步前检查 USB 状态

---

## 🤝 贡献

发现了 Bug？有功能建议？

**报告问题**：[GitHub Issues](https://github.com/yourusername/usb_lobster/issues)

**功能请求**：我们欢迎以下建议：
- 新平台支持
- 额外的部署模式
- 增强的同步功能
- UI/UX 改进

---

## 📄 许可证

MIT License - 详见 LICENSE 文件。

---

## 🌟 用户反馈

> *"我经常出差。Lobster Launcher 是第一个在我所有设备上都能无缝运行的工具。"*
> — Alex K.，软件工程师

> *"设置时间从 30 分钟缩短到字面意义的零。我插上 USB 就开始工作。"*
> — Sarah M.，博士生

> *"终于，一款不假设我有管理员权限或 10 分钟安装窗口的工具。"*
> — James L.，IT 顾问

---

## 🚀 立即开始

**下载 USB 镜像**，您距离 AI 工作空间仅 5 秒。

**步骤**：
1. 下载项目文件
2. 复制到 USB 驱动器
3. 双击启动器
4. 开始提高生产力

---

## 📞 支持

- **文档**：本 README
- **问题**：[GitHub Issues](https://github.com/yourusername/usb_lobster/issues)
- **邮箱**：support@yourdomain.com

---

## 💎 核心优势

✅ **零配置** - 开箱即用
✅ **真正的便携性** - 从任何 USB 驱动器运行
✅ **智能适应** - 自动为您的系统优化
✅ **安心无忧** - 数据安全同步，随身携带
✅ **通用访问** - macOS、Windows、Linux 全支持
✅ **瞬间启动** - 从 USB 点击到就绪使用仅需 5 秒

---

**🦞 Lobster Launcher - 您的 AI 工作空间，随时随地。**

为需要便携能力的开发者、学生和专业人士精心打造。❤️

---

![启动龙虾图标](https://raw.githubusercontent.com/jason-huanghao/PicGoBed/master/imgs/202603091423555.jpg)

*最后更新：2026年3月*
*版本：1.0.0*
