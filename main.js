const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 480,
    height: 800,
    minWidth: 400,
    minHeight: 700,
    resizable: true,
    frame: false,
    transparent: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      permissions: {
        audioCapture: true
      }
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    show: false
  });

  // Mic Permissions for Electron
  mainWindow.webContents.session.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission === 'media') {
      callback(true);
    } else {
      callback(false);
    }
  });

  mainWindow.loadFile('index.html');

  ipcMain.on('window-minimize', () => mainWindow.minimize());
  ipcMain.on('window-maximize', () => {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  });
  ipcMain.on('window-close', () => mainWindow.close());

  // Whisper IPC Handlers
  ipcMain.handle('transcribe-audio', async (event, audioPath) => {
    return await transcribeWithWhisper(audioPath);
  });

  ipcMain.handle('speak-text', async (event, text) => {
    return await speakWithTTS(text);
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });
}

// Whisper Transcription
async function transcribeWithWhisper(audioPath) {
  try {
    const whisperPath = path.join(__dirname, 'whisper', 'main.exe');
    const modelPath = path.join(__dirname, 'whisper', 'models', 'ggml-base.bin');
    
    // Check if whisper exists
    if (!fs.existsSync(whisperPath)) {
      return { error: 'Whisper not installed. Run: npm run setup-whisper' };
    }

    const command = `"${whisperPath}" -f "${audioPath}" -m "${modelPath}" -l ar -otxt`;
    const { stdout, stderr } = await execPromise(command, { timeout: 30000 });
    
    // Read the output text file
    const txtPath = audioPath.replace('.wav', '.txt');
    if (fs.existsSync(txtPath)) {
      const text = fs.readFileSync(txtPath, 'utf8').trim();
      fs.unlinkSync(txtPath); // Clean up
      return { text };
    }
    
    return { text: stdout.trim() };
  } catch (error) {
    console.error('Whisper error:', error);
    return { error: error.message };
  }
}

// Text to Speech (using Windows built-in)
async function speakWithTTS(text) {
  return new Promise((resolve) => {
    const psCommand = `Add-Type -AssemblyName System.Speech; $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer; $synth.Speak('${text.replace(/'/g, "''")}');`;
    
    exec(`powershell.exe -Command "${psCommand}"`, (error) => {
      if (error) {
        resolve({ error: error.message });
      } else {
        resolve({ success: true });
      }
    });
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});