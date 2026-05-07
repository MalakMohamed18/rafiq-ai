const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  
  // Whisper APIs
  transcribeAudio: (audioPath) => ipcRenderer.invoke('transcribe-audio', audioPath),
  speakText: (text) => ipcRenderer.invoke('speak-text', text),
  
  platform: process.platform
});