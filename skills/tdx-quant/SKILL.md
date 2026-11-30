---
name: tdx-quant
description: 通达信TQ。TdxQuant是由通达信软件提供的证券行情分析和量化投研平台，专注于为证券投资者提供行情信息获取、数据分析、策略研究、投资决策和智能交易的全流程解决方案
---

# Tdx Quant Skill

中文名称：通达信TQ。

> 本文档基于 tqcenter.py **Version 1.0.6（2026-03-27）**
> 官方文档：https://help.tdx.com.cn/quant/docs/markdown/mindoc-1cfsjkbf8f3is/

TdxQuant 是由深圳市财富趋势科技股份有限公司研发的专业量化投研平台，本 Skill 通过 `tqcenter.py` 模块的 `tq` 类提供与通达信客户端交互的完整接口。

---

## 重要：Python 文件路径配置

需要 Windows 上运行的通达信 TQ 终端、匹配其 DLL 架构的 Python 及终端要求的依赖。手动配置时，让 `TDX_TQ_PATH` 指向含 `tqcenter.py` 的实际目录。示例中的 pandas、NumPy 和 vectorbt 按需安装。

### 文件目录结构

```
通达信安装目录\
├── Tdxw.exe                 # 主程序
├── PYPlugins\               # 插件目录
│   ├── TPyth.dll            # 通达信Python通信DLL
│   ├── TPythClient.dll      # 通达信Python通信DLL
│   ├── user\                # 用户策略目录
│   │   └── tqcenter.py      # TdxQuant核心模块
│   ├── data\                # 下载数据目录
│   └── file\                # 发送文件目录
```

**Python 策略文件可以放在任意位置。**

导入 `tqcenter` 前，必须将通达信安装目录的 `PYPlugins\user` 路径添加到 `sys.path`。**使用 `sys.path.insert(0, ...)` 确保加载正确的 `tqcenter.py`。**

### 获取通达信安装目录

通达信Tdxw的安装目录存储在 Windows 注册表中：

- **注册表路径**：`HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\通达信金融终端64`
- **键名**：`InstallLocation`

可通过以下 Python 代码自动读取安装目录：

```python
import winreg

def get_tdx_install_path():
    """从注册表获取通达信安装目录"""
    key_path = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\通达信金融终端64"
    try:
        with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, key_path) as key:
            install_path, _ = winreg.QueryValueEx(key, "InstallLocation")
            return install_path
    except FileNotFoundError:
        print(f"未找到注册表项: HKLM\\{key_path}")
        return None

tdx_root = get_tdx_install_path()
```

- 本技能必须检测到进程中有运行的TdxW.exe进程。
- 进程路径所在的程序目录即为通达信安装目录。
- python 文件示例中，请将 `tdx_root` 替换为通达信安装目录。
- 如果检测不到tdxw.exe进程，请提示用户先运行通达信客户端。
- 通达信安装目录下面指定位置如果不存在tqcenter.py 文件，提示用户当前的客户端不支持TQ策略，需升级。
- 如果有多个TdxW.exe进程，请依次寻找，直到找到第一个含有tqcenter.py 文件的进程。
- 找到之后，请记住这个位置，作为 `tdx_root`，不用每次都查找，除非这个位置失效。

### 初始化示例（动态获取安装目录）

```python
import sys, winreg, os

# 从注册表获取安装目录
key_path = r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\通达信金融终端64"
with winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, key_path) as key:
    tdx_root, _ = winreg.QueryValueEx(key, "InstallLocation")

# 添加 PYPlugins/user 到 sys.path
sys.path.insert(0, os.path.join(tdx_root, 'PYPlugins', 'user'))

from tqcenter import tq

tq.initialize(__file__)
```

### 手动指定路径（已知安装目录时）

```python
import os
import sys
sys.path.insert(0, os.environ['TDX_TQ_PATH'])

from tqcenter import tq

tq.initialize(__file__)
```

**关键说明：**
- `tqcenter.py` 会在其上上级目录（`PYPlugins/`）自动定位 `TPythClient.dll`
- 使用 `sys.path.insert(0, ...)` 而非 `sys.path.append()`，优先加载通达信安装目录的 `tqcenter.py`
- `__file__` 为当前 Python 文件路径，用作策略唯一标识符

---

## 调用流程

1. 确认通达信 TQ 终端正在运行，按上面的示例导入 `tqcenter`，使用工作区中可写位置的 Python 脚本调用 `tq.initialize(__file__)`。
2. 根据需求读取下方对应的签名、参数和示例，检查返回错误码与数据字段。保持证券代码的市场后缀和日期口径。
3. 使用 `tq.close()` 结束会话。示例中产生的下载文件和分析输出请保存到可写目录。

## 接口与示例

- [股票代码、时间格式与常量字典](references/tqcenter-api.md#股票代码格式)
- [初始化与关闭](references/tqcenter-api.md#一初始化与关闭)
- [行情、基本面、板块及行情订阅](references/tqcenter-api.md#二行情数据接口)
- [下载、客户端交互、交易日历及公式](references/tqcenter-api.md#六下载文件接口)
- [交易与辅助接口](references/tqcenter-api.md#十交易接口)
- [策略示例](references/tqcenter-api.md#使用示例)与[故障排除](references/tqcenter-api.md#故障排除)
