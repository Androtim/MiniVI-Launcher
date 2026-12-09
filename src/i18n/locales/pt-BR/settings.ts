// SettingsView
const settings: Record<string, string> = {
  "No warmup restart": "Sem reinício após pré-compilação",
  "Record pipelines": "Gravar pipelines",
  "Direct mouse camera": "Câmera direta pelo mouse",
  "MiniXS v2.0: sets LARP_MOUSE_CAMERA=direct for direct mouse-look camera control":
    "MiniXS v2.0: define LARP_MOUSE_CAMERA=direct para controlar a câmera diretamente pelo mouse",
  "Slot eviction": "Liberação de slots",
  "Disable watchdog": "Desativar watchdog",
  "Active profile": "Perfil ativo",
  "Profile: {name}": "Perfil: {name}",
  "Changes auto-save to this custom profile — click to rename or save explicitly":
    "As alterações são salvas automaticamente neste perfil personalizado — clique para renomear ou salvar manualmente",
  "Update Profile": "Atualizar perfil",
  "New Profile": "Novo perfil",
  "Delete active profile": "Excluir perfil ativo",
  "Restore Lab Specs": "Restaurar especificações do Lab",
  "Reset Auto": "Redefinir automático",
  "Built-in profile {name} cannot be overwritten — your tweaks apply to this session only.":
    "O perfil padrão {name} não pode ser sobrescrito — seus ajustes valem só para esta sessão.",
  "Custom profile to update": "Perfil personalizado a atualizar",
  "Save as New": "Salvar como novo",
  "Custom profile name...": "Nome do perfil personalizado...",
  "Save Changes": "Salvar alterações",
  "8 GB VRAM / 16 GB RAM Safe Profile Active": "Perfil seguro para 8 GB de VRAM / 16 GB de RAM ativo",
  "Tuned for 8 GB VRAM + 16 GB RAM rigs: Series S (1080p) · {upscaler} · RT Off · Frame Gen Off · {budget}.":
    "Ajustado para PCs com 8 GB de VRAM + 16 GB de RAM: Series S (1080p) · {upscaler} · RT desligado · Frame Gen desligado · {budget}.",
  "DLSS Quality": "DLSS Qualidade",
  "FSR Quality": "FSR Qualidade",
  "Auto Stream Budget (DXGI Smart Memory)": "Stream Budget automático (DXGI Smart Memory)",
  "On NVIDIA GPUs, also apply {cmd} once so shader heap stays safely within 16 GB system RAM.":
    "Em GPUs NVIDIA, aplique também {cmd} uma vez para que o shader heap fique dentro dos 16 GB de RAM do sistema.",
  "1024 MB heap applied": "Heap de 1024 MB aplicado",
  "Apply nv-profile --mb 1024 (Admin)": "Aplicar nv-profile --mb 1024 (Admin)",
  "PortWatch Lab Report Specs Active — 1440p → 4K (Render 2560×1440, Output 3840×2160)":
    "Especificações do relatório PortWatch Lab ativas — 1440p → 4K (renderização 2560×1440, saída 3840×2160)",
  "Modified from PortWatch Lab Specs": "Diferente das especificações do PortWatch Lab",
  "Restore Exact Specs": "Restaurar especificações exatas",
  "Locked to vanilla 1440p → 4K · Quality Upscaler (DLSS/FSR Quality) · Frame Generation Off · F3 FPS Overlay On · Uncapped FPS · DRED Off · No custom flags or driver upscaling (RSR/NIS).":
    "Travado no padrão 1440p → 4K · Upscaler em Qualidade (DLSS/FSR Qualidade) · Frame Generation desligado · Overlay de FPS F3 ligado · FPS ilimitado · DRED desligado · Sem flags personalizadas nem upscaling do driver (RSR/NIS).",
  "Windowed or Borderless Fullscreen can be toggled freely below (ideal for 21:9 / 32:9 ultrawide monitors).":
    "Janela ou tela cheia sem bordas podem ser alternadas livremente abaixo (ideal para monitores ultrawide 21:9 / 32:9).",
  "Custom settings & mods are temporarily bypassed for clean Lab reports ({noMods}) and automatically restored when you switch profiles.":
    "Configurações personalizadas e mods ficam temporariamente desativados para relatórios limpos do Lab ({noMods}) e voltam automaticamente quando você troca de perfil.",
  "On a 1440p or 1080p display, MiniXS v2.1.0-rc.2+ captures true 3840×2160 backbuffer screenshots natively on F12 into your Screenshots folder.":
    "Em uma tela 1440p ou 1080p, o MiniXS v2.1.0-rc.2+ salva capturas reais de 3840×2160 do backbuffer ao pressionar F12, na sua pasta de capturas.",
  "Name for new profile (copies current settings)...": "Nome do novo perfil (copia as configurações atuais)...",
  "Save New": "Salvar novo",
  "Or update an existing custom profile:": "Ou atualize um perfil personalizado existente:",
  "Existing custom profile to overwrite": "Perfil personalizado existente a sobrescrever",
  "Update Existing": "Atualizar existente",
  "Graphics": "Gráficos",
  "Adjust Profile, Resolution, DLSS/FSR, Ray Tracing, and FPS Cap here (clean per-launch flags). Leave in-game {f10} Graphics on default so overrides don't stick across restarts.":
    "Ajuste aqui o perfil, a resolução, DLSS/FSR, ray tracing e o limite de FPS (flags aplicadas a cada execução). Deixe os gráficos do jogo ({f10}) no padrão para que as alterações não fiquem presas entre reinícios.",
  "Console Profile": "Perfil de console",
  "Series X for 10 GB+ VRAM; Series S for 8 GB headroom and faster frame pacing.":
    "Series X para 10 GB+ de VRAM; Series S para folga com 8 GB e quadros mais estáveis.",
  "Output Resolution": "Resolução de saída",
  "Native / Desktop omits --res (leaves LARP_RESOLUTION unset) so 21:9 and 32:9 ultrawide monitors keep native aspect ratio without 16:9 stretching.":
    "Nativa / área de trabalho omite --res (deixa LARP_RESOLUTION sem valor), para que monitores ultrawide 21:9 e 32:9 mantenham a proporção nativa sem esticar para 16:9.",
  "Native 1440p, 1080p upscaled to 1440p, or stock 4K.": "1440p nativo, 1080p com upscale para 1440p ou 4K padrão.",
  "Native / Desktop (Ultrawide safe)": "Nativa / área de trabalho (segura para ultrawide)",
  "Native / Desktop (1440p on v1)": "Nativa / área de trabalho (1440p na v1)",
  "Series S Resolution": "Resolução do Series S",
  "Series S Scene Height": "Altura da cena do Series S",
  "Choose Native / Desktop for ultrawide (omits --res), or 1080p / 900p / 720p.":
    "Escolha Nativa / área de trabalho para ultrawide (omite --res), ou 1080p / 900p / 720p.",
  "Paired with DLSS mode when DLSS is enabled.": "Combinada com o modo do DLSS quando o DLSS está ativado.",
  "720p (Quality)": "720p (Qualidade)",
  "626p (v1 only -> 720p)": "626p (só v1 -> 720p)",
  "626p (Balanced)": "626p (Equilibrado)",
  "540p (v1 only -> 720p)": "540p (só v1 -> 720p)",
  "540p (Performance)": "540p (Desempenho)",
  "Upscaler": "Upscaler",
  "NVIDIA DLSS supported on this GPU.": "NVIDIA DLSS compatível com esta GPU.",
  "Built-in / FSR upscaling recommended on non-RTX GPUs.": "Upscaling integrado / FSR recomendado em GPUs sem RTX.",
  "Off": "Desligado",
  "Quality": "Qualidade",
  "Balanced": "Equilibrado",
  "Performance": "Desempenho",
  "Frame Generation": "Frame Generation",
  "Uses ~1.5-2 GB extra VRAM. Auto picks DLSS FG (RTX 40/50) or FSR 3.":
    "Usa ~1,5-2 GB a mais de VRAM. Automático escolhe DLSS FG (RTX 40/50) ou FSR 3.",
  "Auto (2x)": "Automático (2x)",
  "Backend: {name}": "Backend: {name}",
  "Ray Tracing": "Ray tracing",
  "Hardware RT (DXR 1.1) — recommended default on MiniXS v2.0 (~270 MB VRAM, 30+ fps on 8 GB RTX). Required for RTGI indirect lighting in interiors and at night.":
    "RT por hardware (DXR 1.1) — padrão recomendado no MiniXS v2.0 (~270 MB de VRAM, 30+ fps em RTX de 8 GB). Necessário para a iluminação indireta RTGI em interiores e à noite.",
  "Software RT is v1-only — switch to Hardware RT (DXR 1.1) on MiniXS v2.0, otherwise night and interiors will be pitch black without RTGI.":
    "RT por software existe só na v1 — mude para RT por hardware (DXR 1.1) no MiniXS v2.0; caso contrário, noites e interiores ficam completamente escuros sem RTGI.",
  "Ray Tracing Off (LARP_HW_RT=0) — Warning: MiniXS v2.0 relies on Hardware RTGI for indirect lighting, so night and interiors will appear very dark / pitch black.":
    "Ray tracing desligado (LARP_HW_RT=0) — Atenção: o MiniXS v2.0 depende do RTGI por hardware para a iluminação indireta, então noites e interiores ficam muito escuros / completamente pretos.",
  "Hardware RT (DXR 1.1) — uses dedicated RT cores (RTX / RDNA 2+ / Arc; requires v2026.12.03.08+).":
    "RT por hardware (DXR 1.1) — usa os núcleos de RT dedicados (RTX / RDNA 2+ / Arc; exige v2026.12.03.08+).",
  "Software RT — compute BVH ray-traced lighting (works on all GPUs; heavier GPU load).":
    "RT por software — iluminação com ray tracing via BVH em compute (funciona em todas as GPUs; carga maior na GPU).",
  "Ray-traced lighting. Hardware RT (DXR 1.1) is recommended on your GPU when turning RT on.":
    "Iluminação com ray tracing. O RT por hardware (DXR 1.1) é o recomendado na sua GPU ao ligar o RT.",
  "Ray-traced lighting. Update to v2026.12.03.08+ or v2.0 to use Hardware RT (DXR 1.1).":
    "Iluminação com ray tracing. Atualize para v2026.12.03.08+ ou v2.0 para usar RT por hardware (DXR 1.1).",
  "Ray-traced lighting (Hardware RT requires NVIDIA RTX, AMD RDNA 2+, or Intel Arc).":
    "Iluminação com ray tracing (RT por hardware exige NVIDIA RTX, AMD RDNA 2+ ou Intel Arc).",
  "Warning: MiniXS v2.0 relies on Hardware RTGI for indirect lighting — disabling RT (LARP_HW_RT=0) makes night and interiors very dark / pitch black.":
    "Atenção: o MiniXS v2.0 depende do RTGI por hardware para a iluminação indireta — desligar o RT (LARP_HW_RT=0) deixa noites e interiores muito escuros / completamente pretos.",
  "Disable Ray Tracing (VICTORY_HW_RT=0)": "Desligar ray tracing (VICTORY_HW_RT=0)",
  "Software RT (v1 only: VICTORY_BVH_BUILDER=1, VICTORY_RAYS=1)": "RT por software (só v1: VICTORY_BVH_BUILDER=1, VICTORY_RAYS=1)",
  "Software RT": "RT por software",
  "Hardware RT DXR 1.1 (VICTORY_HW_RT=1, LARP_HW_RT=1 — recommended default on MiniXS v2.0)":
    "RT por hardware DXR 1.1 (VICTORY_HW_RT=1, LARP_HW_RT=1 — padrão recomendado no MiniXS v2.0)",
  "Hardware RT DXR 1.1 (VICTORY_HW_RT=1, VICTORY_RAYS=1 — v2026.12.03.08+)":
    "RT por hardware DXR 1.1 (VICTORY_HW_RT=1, VICTORY_RAYS=1 — v2026.12.03.08+)",
  "Requires NVIDIA RTX, AMD RDNA 2+ (RX 6000+), or Intel Arc GPU": "Exige GPU NVIDIA RTX, AMD RDNA 2+ (RX 6000+) ou Intel Arc",
  "Hardware RT (DXR 1.1)": "RT por hardware (DXR 1.1)",
  "Display & Input": "Tela e entrada",
  "Language": "Idioma",
  "Launcher interface language.": "Idioma da interface do launcher.",
  "Fullscreen": "Tela cheia",
  "Launch in borderless fullscreen instead of windowed mode. Unlocked on PortWatch Lab presets — use Windowed on 21:9 / 32:9 ultrawide monitors to avoid 16:9 stretching.":
    "Iniciar em tela cheia sem bordas em vez de janela. Liberado nos presets do PortWatch Lab — use janela em monitores ultrawide 21:9 / 32:9 para evitar que a imagem estique para 16:9.",
  "Launch in fullscreen instead of windowed mode.": "Iniciar em tela cheia em vez de janela.",
  "HDR Output (LARP_HDR=1)": "Saída HDR (LARP_HDR=1)",
  "Enables HDR10 output on HDR-capable displays with Windows HDR turned on (MiniXS v2.0+).":
    "Ativa a saída HDR10 em telas compatíveis com HDR e com o HDR do Windows ligado (MiniXS v2.0+).",
  "F3 Stats Overlay on Startup": "Overlay de estatísticas F3 ao iniciar",
  "Show FPS, frame time, and VRAM immediately on launch.": "Mostra FPS, frame time e VRAM logo ao iniciar.",
  "Frame Rate Limit": "Limite de FPS",
  "Cap maximum FPS or leave uncapped for benchmarking.": "Limite o FPS máximo ou deixe ilimitado para benchmarks.",
  "Uncapped": "Ilimitado",
  "Mouse & Keyboard Input": "Entrada de mouse e teclado",
  "Enable for Mouse & Keyboard controls with PC keyboard prompts ({controls}, {prompts}). Leave off for Auto mode so controllers work out of the box.":
    "Ative para controles de mouse e teclado com dicas de teclas do PC ({controls}, {prompts}). Deixe desligado (modo automático) para os controles funcionarem direto.",
  "Temporarily disables physical controllers until coexistence ships. Enable for Keyboard + Mouse ({mnk}), or leave off for controllers (synced to victory-settings.txt so in-game F1 toggles also work).":
    "Desativa temporariamente os controles físicos até que os dois modos possam coexistir. Ative para teclado + mouse ({mnk}) ou deixe desligado para controles (sincronizado com o victory-settings.txt, então alternar pelo F1 no jogo também funciona).",
  "Skip Intro Videos": "Pular vídeos de abertura",
  "Faster startup loop for repeated testing.": "Inicialização mais rápida para testes repetidos.",
  "Storage & Saves": "Armazenamento e saves",
  "Saves & Local Backups": "Saves e backups locais",
  "Open your saves folder, switch save profiles, or take 1-click backups in the dedicated Saves tab.":
    "Abra sua pasta de saves, troque de perfil de save ou faça backups em 1 clique na aba Saves.",
  "({count} local backup)": "({count} backup local)",
  "({count} local backups)": "({count} backups locais)",
  "Manage Saves": "Gerenciar saves",
  "Cache Folder (VICTORY_CACHE_DIR / LARP_CACHE_DIR)": "Pasta de cache (VICTORY_CACHE_DIR / LARP_CACHE_DIR)",
  "Translated shaders and pipeline caches. Move to another drive if C: is low on space.":
    "Shaders traduzidos e caches de pipeline. Mova para outro disco se o C: estiver com pouco espaço.",
  "{dir} (default)": "{dir} (padrão)",
  "Mods (MiniXS v2.1.0+)": "Mods (MiniXS v2.1.0+)",
  "Native Mod Manager": "Gerenciador de mods nativo",
  "Add, toggle, or remove {dll} / {asi} mods and manage {winmm} proxies in the dedicated Mods tab.":
    "Adicione, ative/desative ou remova mods {dll} / {asi} e gerencie proxies {winmm} na aba Mods.",
  "({active} active of {total} installed)": "({active} ativo(s) de {total} instalado(s))",
  "(No mods installed yet)": "(Nenhum mod instalado ainda)",
  "Manage Mods": "Gerenciar mods",
  "Diagnostics & Testing": "Diagnóstico e testes",
  "Auto-Start PresentMon Once In-World (Silent ETW)": "Iniciar o PresentMon automaticamente dentro do jogo (ETW silencioso)",
  "When silent ETW permission is enabled, automatically starts PresentMon after {draws} is sustained for ~10s in-world so menu/loading frames are never recorded. Manual capture via {f9} or the {start} button on Play always works regardless of this toggle.":
    "Com a permissão de ETW silencioso ativada, inicia o PresentMon automaticamente depois que {draws} se mantém por ~10s dentro do jogo, para que quadros de menu/carregamento nunca sejam gravados. A captura manual pelo {f9} ou pelo botão {start} na tela Jogar sempre funciona, independente desta opção.",
  "Start Capture": "Iniciar captura",
  "Disabled until silent ETW (Performance Log Users) is enabled so PresentMon never interrupts gameplay with a UAC prompt mid-game.":
    "Desativado até o ETW silencioso (Usuários de log de desempenho) ser ativado, para que o PresentMon nunca interrompa o jogo com uma janela do UAC.",
  "Downloading...": "Baixando...",
  "Install PresentMon (MIT)": "Instalar PresentMon (MIT)",
  "Enable Silent ETW (Performance Log Users)": "Ativar ETW silencioso (Usuários de log de desempenho)",
  "D3D12 DRED Crash Breadcrumbs": "Rastros de crash D3D12 DRED",
  "Off by default. Light and Full are for GPU crash debugging only and hurt FPS.":
    "Desligado por padrão. Leve e Completo servem só para depurar crashes da GPU e reduzem o FPS.",
  "Recommended for normal play and benchmarking (no driver overhead)":
    "Recomendado para jogar normalmente e para benchmarks (sem custo extra no driver)",
  "GPU crash debugging only — reduces FPS": "Só para depurar crashes da GPU — reduz o FPS",
  "GPU crash debugging only — noticeable NVIDIA driver overhead and lower FPS":
    "Só para depurar crashes da GPU — custo perceptível no driver NVIDIA e FPS menor",
  "Light": "Leve",
  "Full": "Completo",
  "Hide prerelease warning banner for test builds": "Ocultar aviso de pré-versão em builds de teste",
  "Replaces the prerelease caution/recall banner on {test} builds with a subtle {pill} pill (always enabled automatically for verified testers; recalled stable builds still warn).":
    "Troca o aviso de cautela/recolhimento de pré-versão nas builds {test} por uma etiqueta discreta {pill} (sempre ativado automaticamente para testadores verificados; builds estáveis recolhidas continuam avisando).",
  "Tester Preview Build": "Build de prévia para testadores",
  "Log Verbosity": "Nível de detalhe do log",
  "Use Debug or Trace when capturing detailed bug reports.": "Use Debug ou Trace ao capturar relatórios de bug detalhados.",
  "GPU Adapter": "Adaptador de GPU",
  "Pin a specific Direct3D 12 adapter on multi-GPU systems.": "Fixa um adaptador Direct3D 12 específico em sistemas com várias GPUs.",
  "Auto (primary discrete GPU)": "Automático (GPU dedicada principal)",
  "Auto-Warm Shaders on New Builds (Recommended)": "Pré-compilar shaders automaticamente em builds novas (recomendado)",
  "On by default. Runs a one-time shader & used-pipeline warmup whenever you install or update MiniXS so models, terrain, and cutscenes load cleanly (repeat launches on the same build start in ~25s).":
    "Ligado por padrão. Faz uma pré-compilação única dos shaders e pipelines usados sempre que você instala ou atualiza o MiniXS, para que modelos, terreno e cutscenes carreguem sem falhas (as próximas execuções da mesma build iniciam em ~25s).",
  "Preload Shaders Before Launch": "Pré-carregar shaders antes de iniciar",
  "Passes {flag} directly to the runtime on every launch (not needed when Auto-Warm Shaders on New Builds above is enabled).":
    "Passa {flag} direto para o runtime a cada execução (desnecessário se a pré-compilação automática em builds novas, acima, estiver ativada).",
  "Auto-Install Launcher Updates on Startup": "Instalar atualizações do launcher automaticamente ao abrir",
  "Launcher always checks for updates automatically at startup and in the background; enable this to download and restart automatically without clicking Update.":
    "O launcher sempre procura atualizações ao abrir e em segundo plano; ative para baixar e reiniciar automaticamente sem precisar clicar em Atualizar.",
  "Auto-Send Sanitized Reports After Runs (Opt-In)": "Enviar relatórios anonimizados automaticamente após as sessões (opcional)",
  "Off by default. Requires a custom Report Endpoint URL below — automatically POSTs the sanitized JSON report (hardware, build SHA, settings, FPS/VRAM/timings, crash line, and 200 KiB log tail) right after a run exits.":
    "Desligado por padrão. Exige uma URL de endpoint de relatórios abaixo — envia automaticamente (POST) o relatório JSON anonimizado (hardware, SHA da build, configurações, FPS/VRAM/tempos, linha do crash e os últimos 200 KiB do log) assim que a sessão termina.",
  "Report Endpoint URL (Optional Override)": "URL do endpoint de relatórios (opcional)",
  "HTTPS intake URL for one-click Send Report and opt-in auto-send (no secrets or GitHub tokens are ever stored in the launcher).":
    "URL HTTPS de recebimento para o botão Enviar relatório e o envio automático opcional (nenhum segredo ou token do GitHub é guardado no launcher).",
  "Save": "Salvar",
  "Fallback Release Feed URL (Optional)": "URL alternativa do feed de versões (opcional)",
  "Forgejo/Codeberg REST Releases API or static {file} mirror used automatically if GitHub returns 404/451.":
    "API REST de versões do Forgejo/Codeberg ou espelho estático {file}, usado automaticamente se o GitHub responder 404/451.",
  "Active-User Presence & Anonymous Telemetry (Opt-In)": "Presença de usuário ativo e telemetria anônima (opcional)",
  "Zero IP · Zero PII · Selected options remembered across updates":
    "Nenhum IP · Nenhum dado pessoal · Opções lembradas entre atualizações",
  "Active User Presence (Online Count Only)": "Presença de usuário ativo (só a contagem de online)",
  "Counts this install as active without sending hardware specs, MiniXS version, or settings (sends only random install_id, event, and launcher_version).":
    "Conta esta instalação como ativa sem enviar especificações de hardware, versão do MiniXS ou configurações (envia só um install_id aleatório, o evento e a launcher_version).",
  "Shares zero-PII GPU, VRAM, CPU, RAM, OS, driver, MiniXS build, preset, and post-session summary metrics (duration, avg/min/max FPS, frametime, peak VRAM/RAM, exit/DRED/crash counts, and on crashes only a sanitized crash bucket + module/code signature). Never includes IPs, logs, usernames, paths, or screenshots.":
    "Compartilha, sem nenhum dado pessoal, GPU, VRAM, CPU, RAM, sistema, driver, build do MiniXS, preset e métricas resumidas pós-sessão (duração, FPS médio/mín./máx., frametime, pico de VRAM/RAM, contagem de saídas/DRED/crashes e, só em crashes, uma categoria de crash anonimizada + assinatura de módulo/código). Nunca inclui IPs, logs, nomes de usuário, caminhos ou capturas de tela.",
  "Performance Log Sharing (5m+ Runs & Crashes)": "Compartilhamento de logs de desempenho (sessões de 5m+ e crashes)",
  "Optionally share a redacted diagnostic log slice (max 190 KB, no usernames or file paths) after runs of 5+ minutes or crashes to help improve MiniXS FPS and stability.":
    "Compartilhe, se quiser, um trecho anonimizado do log de diagnóstico (máx. 190 KB, sem nomes de usuário nem caminhos de arquivo) após sessões de 5+ minutos ou crashes, para ajudar a melhorar o FPS e a estabilidade do MiniXS.",
  "Ask": "Perguntar",
  "Always (5m+)": "Sempre (5m+)",
  "Don't Ask": "Não perguntar",
  "Anonymous Install ID": "ID de instalação anônimo",
  "Not generated": "Não gerado",
  "Hide JSON Preview": "Ocultar prévia do JSON",
  "Preview Payload": "Ver dados enviados",
  "Reset Anonymous ID": "Redefinir ID anônimo",
  "Exact JSON sent when Anonymous Build & Hardware Telemetry is enabled:":
    "JSON exato enviado quando a telemetria anônima de build e hardware está ativada:",
  "Exact JSON sent when Active User Presence (only) is enabled:":
    "JSON exato enviado quando só a presença de usuário ativo está ativada:",
  "Both toggles are currently off — nothing is sent. Below is the exact JSON if enabled:":
    "As duas opções estão desligadas — nada é enviado. Abaixo está o JSON exato que seria enviado se ativadas:",
  "Telemetry Endpoint URL (Optional Override)": "URL do endpoint de telemetria (opcional)",
  "Telemetry & QA API base URL (default: {url}). Leave empty to use the built-in default.":
    "URL base da API de telemetria e QA (padrão: {url}). Deixe vazio para usar o padrão.",
  "Advanced Environment Overrides (VICTORY_* / LARP_* / MINIVI_*)":
    "Variáveis de ambiente avançadas (VICTORY_* / LARP_* / MINIVI_*)",
  "{count} active": "{count} ativa(s)",
  "Texture Stream Budget Override ({flag})": "Stream Budget de texturas manual ({flag})",
  "Manual override (--stream-budget {mb}). Click Auto (Recommended) to let MiniXS v2.1+ DXGI Smart Memory manage VRAM dynamically.":
    "Valor manual (--stream-budget {mb}). Clique em Automático (recomendado) para o DXGI Smart Memory do MiniXS v2.1+ gerenciar a VRAM dinamicamente.",
  "Auto (Recommended) — omits --stream-budget so MiniXS v2.1+ built-in DXGI Auto Stream Budget manages VRAM dynamically without blurry textures.":
    "Automático (recomendado) — omite --stream-budget para que o Stream Budget automático DXGI do MiniXS v2.1+ gerencie a VRAM dinamicamente, sem texturas borradas.",
  "Clear manual override and let MiniXS v2.1+ DXGI Smart Memory manage VRAM automatically":
    "Remover o valor manual e deixar o DXGI Smart Memory do MiniXS v2.1+ gerenciar a VRAM automaticamente",
  "Auto (Recommended)": "Automático (recomendado)",
  "Manual texture stream budget in MB": "Stream Budget de texturas manual em MB",
  "Shader Compile Threads ({var})": "Threads de compilação de shaders ({var})",
  "Omitted on Auto (recommended). Helpful on 16-core/32-thread CPUs (e.g. 7950X) with 32–64 GB RAM for faster shader warmup.":
    "Omitido no Automático (recomendado). Ajuda em CPUs de 16 núcleos/32 threads (ex.: 7950X) com 32–64 GB de RAM, para pré-compilar shaders mais rápido.",
  "Shader compile threads": "Threads de compilação de shaders",
  "Low": "Baixo",
  "Medium": "Médio",
  "High": "Alto",
  "Max (32+ GB RAM)": "Máximo (32+ GB de RAM)",
  "Switch prefix": "Prefixo das variáveis",
  "Auto-detect": "Detectar automaticamente",
  "Adds {key}={value}": "Adiciona {key}={value}",
  "Key (pasting KEY=VALUE auto-splits)": "Chave (colar CHAVE=VALOR separa automaticamente)",
  "Value": "Valor",
  "0 or 1": "0 ou 1",
  "Add": "Adicionar",
  "This flag is ignored by MiniXS v2.0 (larp)": "Esta flag é ignorada pelo MiniXS v2.0 (larp)",
  "v1 only": "só v1",
  "Copy CLI": "Copiar linha de comando",
  "Full Offline Preload (Slow, 1–2h)": "Pré-carregamento offline completo (lento, 1–2h)",
  "Runs exhaustive {preload} across all 88,000+ pipelines. Only needed for full offline caching — normal Play warmup uses fast {shaders} + {warm} (~4 min).":
    "Executa o {preload} completo em todos os 88.000+ pipelines. Só é necessário para cache offline total — a pré-compilação normal da tela Jogar usa os rápidos {shaders} + {warm} (~4 min).",
};

export default settings;
