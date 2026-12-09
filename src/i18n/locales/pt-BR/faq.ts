const faq: Record<string, string> = {
  "Close": "Fechar",
  "Close FAQ": "Fechar FAQ",
  "FAQ sections": "Seções do FAQ",
  "Performance & Settings": "Desempenho e configurações",
  "Common Fixes & Mods": "Soluções comuns e mods",
  "MiniXS v2.1+ Quick Guide": "Guia rápido do MiniXS v2.1+",
  "First-launch shaders & cache location:": "Shaders na primeira execução e local do cache:",
  "MiniXS v2.0+ compiles and caches GPU pipelines automatically on demand into {cache} (with {manifest} under {blobs}). Brief hitches for the first 2–3 minutes on a new build are normal; subsequent launches start in seconds.":
    "O MiniXS v2.0+ compila e armazena em cache os pipelines da GPU automaticamente, conforme a demanda, em {cache} (com {manifest} dentro de {blobs}). Pequenos travamentos nos primeiros 2–3 minutos de uma build nova são normais; as execuções seguintes iniciam em segundos.",
  "8 GB vs 12+ GB VRAM & Stream Budget:": "VRAM de 8 GB vs 12+ GB e Stream Budget:",
  "Always keep {streamBudget} on {auto} on MiniXS v2.1+. MiniXS uses its built-in DXGI Smart Memory governor to scale texture streaming cleanly — hardcoding {mb} can cause blurry textures while VRAM is still free. 6–8 GB GPUs run cleanest on {seriesS} / 1080p with RT Off; 12+ GB GPUs handle {seriesX} 1440p/Native + HW RT.":
    "No MiniXS v2.1+, mantenha sempre o {streamBudget} em {auto}. O MiniXS usa seu gerenciador DXGI Smart Memory integrado para ajustar o streaming de texturas — fixar {mb} pode deixar as texturas borradas mesmo com VRAM livre. GPUs de 6–8 GB rodam melhor em {seriesS} / 1080p com RT desligado; GPUs de 12+ GB aguentam {seriesX} 1440p/nativo + RT por hardware.",
  "Stream Budget": "Stream Budget",
  "Auto": "Automático",
  "RT On vs RT Off & Frame Generation:": "RT ligado vs RT desligado e Frame Generation:",
  "Hardware RT ({hwrt}) adds ~1–1.5 GB VRAM overhead. NVIDIA DLSS / DLSS Frame Generation requires installing the {dlssSdk} on the Setup tab (RTX 40/50 for DLSS FG; RTX 20/30 automatically fall back to {fgAuto} / FSR 3). AMD {rdna4} and RDNA 2/3 GPUs can use {fsr} upscaling & Frame Generation (avoid combining 720p with FSR).":
    "O RT por hardware ({hwrt}) consome ~1–1,5 GB a mais de VRAM. O NVIDIA DLSS / DLSS Frame Generation exige instalar o {dlssSdk} na aba Instalação (RTX 40/50 para DLSS FG; RTX 20/30 voltam automaticamente para {fgAuto} / FSR 3). GPUs AMD {rdna4} e RDNA 2/3 podem usar upscaling e Frame Generation do {fsr} (evite combinar 720p com FSR).",
  "NVIDIA DLSS & Frame Gen SDK": "SDK NVIDIA DLSS e Frame Gen",
  "Troubleshooting & Community": "Solução de problemas e comunidade",
  "Check GPU Playability %": "Ver % de jogabilidade por GPU",
  "Stray {dll} next to MiniXS.exe:": "{dll} perdido ao lado do MiniXS.exe:",
  "If launching fails immediately or reports an Agility SDK error, remove any stray {d3d12} / {core} left manually beside {exe} and click {repair} on the Setup tab.":
    "Se o jogo falhar ao abrir ou acusar erro do Agility SDK, remova qualquer {d3d12} / {core} deixado manualmente ao lado do {exe} e clique em {repair} na aba Instalação.",
  "Install / Repair D3D12 Agility SDK": "Instalar / reparar o D3D12 Agility SDK",
  "“cannot write logs” error:": "Erro “cannot write logs”:",
  "Make sure Windows Controlled Folder Access / antivirus isn't blocking {larpLogs} or {victoryLogs}, and avoid placing the launcher inside protected {programFiles} folders.":
    "Verifique se o Acesso Controlado a Pastas do Windows ou o antivírus não está bloqueando {larpLogs} ou {victoryLogs}, e evite colocar o launcher dentro de pastas protegidas como {programFiles}.",
  "NVIDIA 0x887A0005 / driver cache issues:": "NVIDIA 0x887A0005 / problemas de cache do driver:",
  "Update to NVIDIA {driver} (or latest Game Ready driver), apply the {heapFix} on Setup, and if crashes persist after a driver update, clear {dxcache}.":
    "Atualize para o driver NVIDIA {driver} (ou o Game Ready mais recente), aplique o {heapFix} na aba Instalação e, se os crashes continuarem após atualizar o driver, limpe {dxcache}.",
  "Shader Heap Fix (Admin)": "Correção do Shader Heap (Admin)",
  "Mods ({dll} / {asi}) & Tester Hub:": "Mods ({dll} / {asi}) e central de testadores:",
  "MiniXS v2.1+ loads native {dll} and {asi} mods from the top-level {modsTab} tab (automatically bypassed via {noMods} during PortWatch Lab runs). Approved testers automatically claim their {key} key inside {qa}.":
    "O MiniXS v2.1+ carrega mods nativos {dll} e {asi} pela aba {modsTab} (desativados automaticamente via {noMods} durante os testes do PortWatch Lab). Testadores aprovados recebem a chave {key} automaticamente em {qa}.",
  "Open playability.minixs.dev": "Abrir playability.minixs.dev",
  "Got it": "Entendi",
};

export default faq;
