// api/tauri.ts (file dialogs) and utils/imageCompress.ts
const misc: Record<string, string> = {
  "Select PresentMon (.csv) or CapFrameX (.json) capture": "Selecione a captura do PresentMon (.csv) ou CapFrameX (.json)",
  "Select local MiniXS.exe or MiniVI.exe (or legacy victory.exe)":
    "Selecione o MiniXS.exe ou MiniVI.exe local (ou o antigo victory.exe)",
  "Executable or Script": "Executável ou script",
  "Select your Xbox/GDK game .exe (NOT MiniXS.exe or MiniVI.exe)":
    "Selecione o .exe do jogo Xbox/GDK (NÃO o MiniXS.exe nem o MiniVI.exe)",
  "Windows Executable": "Executável do Windows",
  "Select a MiniXS diagnostic log file (.log or .txt)": "Selecione um arquivo de log de diagnóstico do MiniXS (.log ou .txt)",
  "Log Files": "Arquivos de log",
  "Select a MiniXS mod file (.dll or .asi)": "Selecione um arquivo de mod do MiniXS (.dll ou .asi)",
  "Could not decode image file.": "Não foi possível decodificar o arquivo de imagem.",
  "Could not read dimensions of \"{file}\".": "Não foi possível ler as dimensões de \"{file}\".",
  "Browser canvas is unavailable for image compression.": "O canvas do navegador não está disponível para comprimir a imagem.",
  "Could not compress \"{file}\" under 250 KB (smallest was {kb} KB). Try cropping the screenshot.":
    "Não foi possível comprimir \"{file}\" para menos de 250 KB (o menor resultado foi {kb} KB). Tente recortar a captura de tela.",
};

export default misc;
