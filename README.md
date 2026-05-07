# 🤖 RAFIQ AI — Voice Assistant for Mini PC

&lt;p align="center"&gt;
  &lt;img src="assets/preview.png" alt="RAFIQ AI Preview" width="400"/&gt;
&lt;/p&gt;

&lt;p align="center"&gt;
  &lt;strong&gt;Offline Voice Assistant built with Electron + Whisper.cpp&lt;/strong&gt;&lt;br&gt;
  Works on Mini PC, Raspberry Pi, and any low-power device!
&lt;/p&gt;

---

## ✨ Features

| Feature | Status | Description |
|---------|--------|-------------|
| 🎙️ **Voice Recognition** | ✅ Offline | Whisper.cpp AI — no internet needed |
| 🗣️ **Text-to-Speech** | ✅ Built-in | Windows TTS / Web Speech API |
| 🎨 **Pixel-perfect UI** | ✅ Active | Matches the original device design |
| 😊 **4 Animated States** | ✅ Active | Idle → Listening → Thinking → Speaking |
| 🖥️ **Mini PC Ready** | ✅ Tested | Low CPU & RAM usage |
| 🌐 **Arabic + English** | ✅ Supported | Full RTL support |

---


## 📦 Requirements

| Requirement | Version | Notes |
|-------------|---------|-------|
| **Node.js** | 20 LTS | ⚠️ Node 22 has SSL issues with Electron |
| **Windows** | 10/11 | Linux & macOS supported |
| **RAM** | 4 GB+ | 2 GB for tiny model |
| **Disk** | 500 MB | 150 MB for base model |

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/MalakMohamed18/rafiq-ai.git
cd rafiq-ai
npm install

2. Download Whisper Model
Option A: Automatic (PowerShell)
powershell
Copy
# Run as Administrator
.\scripts\setup-whisper.ps1
Option B: Manual
Download whisper-bin-x64.zip
Extract to rafiq-ai/whisper/
Download ggml-base.bin
Place in rafiq-ai/whisper/models/
3. Run
bash
Copy
npm start
📁 Project Structure
plain
Copy
rafiq-ai/
├── 📄 main.js              # Electron main process
├── 📄 preload.js           # Secure IPC bridge
├── 📄 renderer.js          # UI logic & animations
├── 📄 index.html           # App layout
├── 📄 styles.css           # Design system
├── 📄 package.json         # Dependencies
├── 📄 README.md            # This file
├── 📁 whisper/             # Whisper.cpp engine
│   ├── main.exe            # Speech-to-text binary
│   └── models/
│       └── ggml-base.bin   # AI model (142 MB)
└── 📁 assets/              # Icons & images
🎯 Usage
Table
Action	How
Start Listening	Click 🎙️ or press Space
Stop Listening	Click 🎙️ again or wait 5 sec
Minimize	Click − in title bar
Close	Click × in title bar
🔧 AI Integration (Optional)
To connect a real AI API (GPT-4, Claude, Gemini):
Edit renderer.js
Replace generateResponse() with your API call:
JavaScript
Copy
async function callAI(text) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [{ role: 'user', content: text }]
    })
  });
  return response.json();
}
🖥️ Mini PC Deployment
Build for Production
bash
Copy
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
Auto-start on Boot (Windows)
Press Win + R → type shell:startup
Create shortcut to rafiq-ai.exe
Done! 🎉
🛠️ Troubleshooting
Table
Problem	Solution
npm install hangs	Use Node.js 20 LTS, not 22
SSL error	Run npm config set registry https://registry.npmjs.org
Mic not working	Check Windows Privacy → Microphone permissions
Whisper not found	Run .\scripts\setup-whisper.ps1
Arabic TTS broken	Install Arabic language pack in Windows
📊 Performance
Table
Model	Size	Speed	Quality	Best For
tiny	39 MB	⚡ Fast	⭐⭐⭐	Raspberry Pi
base	74 MB	🚀 Good	⭐⭐⭐⭐	Mini PC ⭐
small	244 MB	🐢 Slow	⭐⭐⭐⭐⭐	Desktop PC
🤝 Contributing
bash
Copy
# Fork the repo
# Create branch
git checkout -b feature/amazing-feature

# Commit
git commit -m "Add amazing feature"

# Push
git push origin feature/amazing-feature

# Open Pull Request
📜 License
MIT License — free for personal & commercial use.
🙏 Credits
Whisper.cpp by Georgi Gerganov
Electron by OpenJS Foundation
Design inspired by smart speaker devices
<p align="center">
  <strong>Made with ❤️ for Mini PC & Edge Devices</strong><br>
  <a href="https://github.com/MalakMohamed18/rafiq-ai.git">⭐ Star this repo if you like it!</a>
</p>
```
📦 ملفات إضافية محتاجاهم
scripts/setup-whisper.ps1 (للتنزيل الأوتوماتيك)
powershell
Copy
# setup-whisper.ps1
$ErrorActionPreference = "Stop"

Write-Host "🚀 Setting up Whisper.cpp for RAFIQ AI..." -ForegroundColor Cyan

$projectRoot = Split-Path -Parent $PSScriptRoot
$whisperDir = Join-Path $projectRoot "whisper"
$modelsDir = Join-Path $whisperDir "models"

# Create directories
New-Item -ItemType Directory -Force -Path $modelsDir | Out-Null

# Download whisper binary
$whisperUrl = "https://github.com/ggerganov/whisper.cpp/releases/download/v1.8.4/whisper-bin-x64.zip"
$whisperZip = Join-Path $projectRoot "whisper-temp.zip"

Write-Host "📥 Downloading Whisper binary (3.9 MB)..." -ForegroundColor Yellow
Invoke-WebRequest -Uri $whisperUrl -OutFile $whisperZip -UseBasicParsing

Write-Host "📦 Extracting..." -ForegroundColor Yellow
Expand-Archive -Path $whisperZip -DestinationPath $whisperDir -Force
Remove-Item $whisperZip

# Download model
$modelUrl = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin"
$modelPath = Join-Path $modelsDir "ggml-base.bin"

Write-Host "📥 Downloading AI model (142 MB)... This may take a few minutes." -ForegroundColor Yellow
Invoke-WebRequest -Uri $modelUrl -OutFile $modelPath -UseBasicParsing

Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host "   Location: $whisperDir" -ForegroundColor Gray
Write-Host "   Model: $modelPath" -ForegroundColor Gray
Write-Host ""
Write-Host "🎯 Run: npm start" -ForegroundColor Cyan