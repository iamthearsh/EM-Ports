# EM-Ports

![EM-Ports Banner](assets/images/banner.png)

Beautiful CLI port manager for developers. See what's running, find processes by port, and kill them with ease.

## ✨ Features

- 📋 **List Ports** - See all listening ports at a glance
- 🔍 **Find Port** - Check what's running on any port
- 💀 **Kill Port** - Stop processes by port number
- 👀 **Watch Mode** - Real-time port monitoring
- 🎨 **Beautiful Output** - Colored, formatted tables
- 💻 **Cross-Platform** - Windows, Mac, and Linux
- 📦 **Zero Dependencies** - No external packages needed

## 📦 Installation

### Global Install (Recommended)
```bash
npm install -g em-ports
```

### Local Install
```bash
git clone https://github.com/iamthearsh/EM-Ports.git
cd EM-Ports
npm link
```

## 🚀 Usage

### List All Listening Ports
```bash
em-ports
# or
em-ports list
```

### Find What's Using a Port
```bash
em-ports find 3000
# or just
em-ports 3000
```

### Kill Process on Port
```bash
em-ports kill 8080
```

### Watch Ports in Real-Time
```bash
em-ports watch
```

### JSON Output
```bash
em-ports --json
```

## 📋 Commands

| Command | Description |
|---------|-------------|
| `em-ports` | List all listening ports |
| `em-ports list` | List all listening ports |
| `em-ports find <port>` | Find process on specific port |
| `em-ports kill <port>` | Kill process on port |
| `em-ports watch` | Watch ports in real-time |
| `em-ports --json` | Output as JSON |
| `em-ports --help` | Show help |

## 💻 Platform Support

| Platform | Support |
|----------|---------|
| Windows | ✅ Full support (netstat/taskkill) |
| macOS | ✅ Full support (lsof) |
| Linux | ✅ Full support (lsof) |

## 🎨 Output Example

```
╔═══════════════════════════════════════╗
║  ⚡ EM-Ports - Port Manager CLI       ║
╚═══════════════════════════════════════╝

Found 5 listening port(s):

┌──────────┬──────────┬────────────────────────────┐
│ PORT     │ PID      │ PROCESS                    │
├──────────┼──────────┼────────────────────────────┤
│ 80       │ 1234     │ nginx                      │
│ 443      │ 1234     │ nginx                      │
│ 3000     │ 5678     │ node                       │
│ 8080     │ 9012     │ java                       │
│ 27017    │ 3456     │ mongod                     │
└──────────┴──────────┴────────────────────────────┘
```

## 🔧 Development

```bash
# Clone repository
git clone https://github.com/iamthearsh/EM-Ports.git

# Run locally
node bin/cli.js

# Link globally for testing
npm link
```

## 📋 Requirements

- Node.js 14.0.0 or higher
- Admin/sudo may be required to kill certain processes

## 📄 License

MIT License - see [LICENSE](LICENSE)

## 👤 Author

**Emrys** - [@iamthearsh](https://github.com/iamthearsh)

---

Made with ❤️ by Emrys
