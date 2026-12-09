// App.tsx: toasts, banners, consent and pre-launch guard modals
const app: Record<string, string> = {
  "Auto-updating to v{version}...": "Atualizando automaticamente para v{version}...",
  "Auto-update failed: {error}": "Falha na atualização automática: {error}",
  "MiniXS Launcher v{version} is available.": "MiniXS Launcher v{version} está disponível.",
  "Updated to MiniXS Launcher v{version}.": "Atualizado para MiniXS Launcher v{version}.",
  "Sanitized report sent automatically.": "Relatório anonimizado enviado automaticamente.",
  "Auto-send report skipped: {error}": "Envio automático do relatório ignorado: {error}",
  "Saved screenshot: {name} ({width}x{height})": "Captura de tela salva: {name} ({width}x{height})",
  "Could not auto-share performance log: {error}":
    "Não foi possível compartilhar automaticamente o log de desempenho: {error}",
  "Tester": "Testador",
  "Your tester access was approved and activated automatically!":
    "Seu acesso de testador foi aprovado e ativado automaticamente!",
  "Application is still pending review — check back soon!":
    "Sua inscrição ainda está em análise — volte em breve!",
  "Your tester key is already active.": "Sua chave de testador já está ativa.",
  "No approved tester key is ready to claim yet.": "Ainda não há chave de testador aprovada para resgatar.",
  "Could not reach the tester approval server right now.":
    "Não foi possível acessar o servidor de aprovação de testadores agora.",
  "MiniXS Launcher failed to initialize": "O MiniXS Launcher não conseguiu iniciar",
  "Initializing hardware probe...": "Detectando o hardware...",
  "Select your Xbox/GDK game folder (the folder containing MicrosoftGame.config)":
    "Selecione a pasta do jogo Xbox/GDK (a pasta que contém o MicrosoftGame.config)",
  "Game folder verified.": "Pasta do jogo verificada.",
  "No Xbox/GDK game executable was detected in that folder — make sure it contains MicrosoftGame.config, or try Pick Game .exe... instead.":
    "Nenhum executável de jogo Xbox/GDK foi encontrado nessa pasta — confira se ela contém o MicrosoftGame.config ou use Escolher .exe do jogo... no lugar.",
  "Game executable verified.": "Executável do jogo verificado.",
  "Selected executable could not be verified as a game executable.":
    "Não foi possível confirmar que o executável escolhido é do jogo.",
  "Added local build.": "Build local adicionada.",
  "Could not register build: {error}": "Não foi possível registrar a build: {error}",
  "Installed & switched to MiniXS {tag} (SHA-256 verified).":
    "MiniXS {tag} instalado e ativado (SHA-256 verificado).",
  "Install failed: {error}": "Falha na instalação: {error}",
  "Could not switch build: {error}": "Não foi possível trocar de build: {error}",
  "Deleted {version} from disk.": "{version} excluída do disco.",
  "Removed build from list.": "Build removida da lista.",
  "Could not remove build: {error}": "Não foi possível remover a build: {error}",
  "Could not switch profile: {error}": "Não foi possível trocar de perfil: {error}",
  "Saved profile \"{name}\".": "Perfil \"{name}\" salvo.",
  "Could not save profile: {error}": "Não foi possível salvar o perfil: {error}",
  "Updated profile \"{name}\".": "Perfil \"{name}\" atualizado.",
  "Custom": "Personalizado",
  "Could not update profile: {error}": "Não foi possível atualizar o perfil: {error}",
  "Deleted profile.": "Perfil excluído.",
  "Could not delete profile: {error}": "Não foi possível excluir o perfil: {error}",
  "Built MiniXS from source.": "MiniXS compilado a partir do código-fonte.",
  "Build failed: {error}": "Falha na compilação: {error}",
  "Toolchain ready.": "Ferramentas de compilação prontas.",
  "Missing build tools.": "Faltam ferramentas de compilação.",
  "Toolchain check failed: {error}": "Falha ao verificar as ferramentas de compilação: {error}",
  "Launch failed: {error}": "Falha ao iniciar: {error}",
  "Native": "Nativa",
  "HW RT On": "RT por hardware ligado",
  "RT Off": "RT desligado",
  "Auto-Tuned for {gpu}: {res}, {rt}, Auto Stream Budget.":
    "Ajuste automático para {gpu}: {res}, {rt}, Stream Budget automático.",
  "Auto-Tune failed: {error}": "Falha no ajuste automático: {error}",
  "Switched to Series S (RT Off) — launching MiniXS.":
    "Mudado para Series S (RT desligado) — iniciando o MiniXS.",
  "Enabled Hardware RT On (Series X) — launching MiniXS.":
    "RT por hardware ativado (Series X) — iniciando o MiniXS.",
  "Could not enable Hardware RT: {error}": "Não foi possível ativar o RT por hardware: {error}",
  "Applied 2048 MB NVIDIA Shader Heap profile for {exe}.":
    "Perfil NVIDIA Shader Heap de 2048 MB aplicado para {exe}.",
  "Applied 1024 MB NVIDIA Shader Heap profile for {exe}.":
    "Perfil NVIDIA Shader Heap de 1024 MB aplicado para {exe}.",
  "Reverted NVIDIA Shader Heap profile.": "Perfil NVIDIA Shader Heap revertido.",
  "Could not run {action}: {error}": "Não foi possível executar {action}: {error}",
  "Could not stop process: {error}": "Não foi possível parar o processo: {error}",
  "Skipping shader warmup — launching game now.":
    "Pulando a pré-compilação de shaders — iniciando o jogo agora.",
  "Could not skip warmup: {error}": "Não foi possível pular a pré-compilação: {error}",
  "Could not save settings: {error}": "Não foi possível salvar as configurações: {error}",
  "Reset to auto-detected settings.": "Configurações redefinidas para as detectadas automaticamente.",
  "Reset failed: {error}": "Falha ao redefinir: {error}",
  "Could not read log file: {error}": "Não foi possível ler o arquivo de log: {error}",
  "Could not parse comparison log: {error}": "Não foi possível interpretar o log de comparação: {error}",
  "Could not refresh logs: {error}": "Não foi possível atualizar os logs: {error}",
  "Exported report ({count} files) and revealed in Explorer.":
    "Relatório exportado ({count} arquivos) e aberto no Explorador de Arquivos.",
  "Export failed: {error}": "Falha ao exportar: {error}",
  "Sanitized report sent.": "Relatório anonimizado enviado.",
  "Could not send report: {error}": "Não foi possível enviar o relatório: {error}",
  "Sanitized summary copied to clipboard.": "Resumo anonimizado copiado para a área de transferência.",
  "Could not open GitHub: {error}": "Não foi possível abrir o GitHub: {error}",
  "MiniXS Launcher v{version} is up to date.": "MiniXS Launcher v{version} está atualizado.",
  "Update check failed: {error}": "Falha ao verificar atualizações: {error}",
  "A game session is currently running. Close the game first so your logs and session stats are saved, then update the launcher.":
    "Há uma sessão de jogo em andamento. Feche o jogo primeiro para que seus logs e estatísticas sejam salvos e depois atualize o launcher.",
  "Starting update to v{version}...": "Iniciando atualização para v{version}...",
  "Launcher update blocked: {error}": "Atualização do launcher bloqueada: {error}",
  "Screenshot failed: {error}": "Falha na captura de tela: {error}",
  "Copied {width}x{height} image to clipboard.":
    "Imagem {width}x{height} copiada para a área de transferência.",
  "Copy image failed: {error}": "Falha ao copiar a imagem: {error}",
  "Saved: presence & anonymous telemetry enabled and remembered.":
    "Salvo: presença e telemetria anônima ativadas e lembradas.",
  "Saved: anonymous telemetry enabled and remembered.": "Salvo: telemetria anônima ativada e lembrada.",
  "Saved: active-user presence enabled and remembered (no hardware/settings sent).":
    "Salvo: presença de usuário ativo ativada e lembrada (sem envio de hardware/configurações).",
  "Closed: presence and telemetry remain disabled for this version.":
    "Fechado: presença e telemetria continuam desativadas nesta versão.",
  "Could not save privacy choice: {error}": "Não foi possível salvar a escolha de privacidade: {error}",
  "// Loading payload preview...": "// Carregando prévia dos dados...",
  "Active-User Count & Anonymous Telemetry (v{version})":
    "Contagem de usuários ativos e telemetria anônima (v{version})",
  "Enable Anonymous Build & Hardware Telemetry? (v{version})":
    "Ativar telemetria anônima de build e hardware? (v{version})",
  "Enable Active-User Presence? (v{version})": "Ativar presença de usuário ativo? (v{version})",
  "Check the option(s) you want to enable and click Confirm, or click Close to continue without enabling them. Selected options are remembered across future updates. Zero IP storage, zero usernames, zero file paths.":
    "Marque as opções que deseja ativar e clique em Confirmar, ou clique em Fechar para continuar sem ativá-las. As opções escolhidas ficam lembradas nas próximas atualizações. Nenhum IP armazenado, nenhum nome de usuário, nenhum caminho de arquivo.",
  "Active-User Presence is already enabled and remembered. Check the box below and click Confirm to also share anonymous build & hardware telemetry, or click Close to keep it off.":
    "A presença de usuário ativo já está ativada e lembrada. Marque a caixa abaixo e clique em Confirmar para também compartilhar telemetria anônima de build e hardware, ou clique em Fechar para mantê-la desligada.",
  "Anonymous Build & Hardware Telemetry is already enabled and remembered. Check the box below and click Confirm to also enable Active-User Presence, or click Close to keep it off.":
    "A telemetria anônima de build e hardware já está ativada e lembrada. Marque a caixa abaixo e clique em Confirmar para também ativar a presença de usuário ativo, ou clique em Fechar para mantê-la desligada.",
  "Confirm Selected": "Confirmar seleção",
  "Confirm Telemetry": "Confirmar telemetria",
  "Confirm Presence Only": "Confirmar só a presença",
  "Confirm": "Confirmar",
  "Confirm & Enable Telemetry": "Confirmar e ativar telemetria",
  "Confirm & Enable Presence": "Confirmar e ativar presença",
  "You're approved! Welcome to MiniXS v2.0 Early Access, {name}":
    "Você foi aprovado! Bem-vindo ao acesso antecipado do MiniXS v2.0, {name}",
  "Key Activated": "Chave ativada",
  "Your tester invite key was automatically saved and v2.0 pre-releases are now unlocked. DM {bot} with {cmd} to get your Discord/Fluxer tester role.":
    "Sua chave de convite de testador foi salva automaticamente e as pré-versões da v2.0 estão liberadas. Mande uma DM para {bot} com {cmd} para receber o cargo de testador no Discord/Fluxer.",
  "Copied !verify command — paste it in a DM to MiniVI_Bot.":
    "Comando !verify copiado — cole-o em uma DM para o MiniVI_Bot.",
  "Could not copy to clipboard.": "Não foi possível copiar para a área de transferência.",
  "Copied !verify": "!verify copiado",
  "Copy !verify Command": "Copiar comando !verify",
  "Tester invite key copied to clipboard.": "Chave de convite de testador copiada para a área de transferência.",
  "Could not copy key to clipboard.": "Não foi possível copiar a chave para a área de transferência.",
  "Copied Key": "Chave copiada",
  "Copy Key": "Copiar chave",
  "Dismiss approval banner": "Fechar aviso de aprovação",
  "ETW permission setup skipped: {error}": "Configuração de permissão ETW ignorada: {error}",
  "Prerelease warning banner hidden for test builds.": "Aviso de pré-versão ocultado para builds de teste.",
  "Prerelease warning banner re-enabled.": "Aviso de pré-versão reativado.",
  "Safely disabled winmm.dll (renamed to winmm.dll.disabled).":
    "winmm.dll desativado com segurança (renomeado para winmm.dll.disabled).",
  "Could not disable winmm.dll: {error}": "Não foi possível desativar o winmm.dll: {error}",
  "Preflight updated.": "Verificação prévia atualizada.",
  "Launcher will auto-update on startup when new versions release.":
    "O launcher vai se atualizar automaticamente ao abrir quando sair uma nova versão.",
  "Launcher will notify you when updates are available.":
    "O launcher vai avisar quando houver atualizações disponíveis.",
  "Report submission settings saved.": "Configurações de envio de relatórios salvas.",
  "Fallback release feed saved.": "Feed alternativo de versões salvo.",
  "Fallback release feed cleared.": "Feed alternativo de versões removido.",
  "Presence & telemetry settings saved.": "Configurações de presença e telemetria salvas.",
  "Could not save telemetry preferences: {error}":
    "Não foi possível salvar as preferências de telemetria: {error}",
  "Generated a new random anonymous install ID.": "Novo ID de instalação anônimo e aleatório gerado.",
  "Could not reset install ID: {error}": "Não foi possível redefinir o ID de instalação: {error}",
  "Performance logs will share automatically after 5m+ runs or crashes.":
    "Os logs de desempenho serão compartilhados automaticamente após sessões de 5m+ ou crashes.",
  "Post-run performance log prompts disabled (manual sharing stays available).":
    "Perguntas sobre logs de desempenho após a sessão desativadas (o compartilhamento manual continua disponível).",
  "Launcher will ask before sharing performance logs after 5m+ runs or crashes.":
    "O launcher vai perguntar antes de compartilhar logs de desempenho após sessões de 5m+ ou crashes.",
  "Could not save preference: {error}": "Não foi possível salvar a preferência: {error}",
  "Select Cache Folder (VICTORY_CACHE_DIR)": "Selecionar pasta de cache (VICTORY_CACHE_DIR)",
  "Cache folder updated.": "Pasta de cache atualizada.",
  "CLI command copied.": "Comando de linha de comando copiado.",
  "Installed official MIT PresentMon console binary.":
    "Binário oficial do PresentMon (licença MIT) instalado.",
  "PresentMon install failed: {error}": "Falha ao instalar o PresentMon: {error}",
  "Mods folder rescanned.": "Pasta de mods verificada novamente.",
  "Could not open mods folder: {error}": "Não foi possível abrir a pasta de mods: {error}",
  "Added {file} to mods folder.": "{file} adicionado à pasta de mods.",
  "Could not add mod: {error}": "Não foi possível adicionar o mod: {error}",
  "Updated {file} in mods folder.": "{file} atualizado na pasta de mods.",
  "Could not overwrite mod: {error}": "Não foi possível substituir o mod: {error}",
  "Mod enabled.": "Mod ativado.",
  "Mod disabled (renamed to .disabled).": "Mod desativado (renomeado para .disabled).",
  "Could not toggle mod: {error}": "Não foi possível ativar/desativar o mod: {error}",
  "Enabled all mods.": "Todos os mods ativados.",
  "Disabled all mods.": "Todos os mods desativados.",
  "Bulk toggle error: {error}": "Erro ao ativar/desativar em massa: {error}",
  "Removed mod file.": "Arquivo de mod removido.",
  "Could not remove mod: {error}": "Não foi possível remover o mod: {error}",
  "Restored winmm.dll beside MiniXS.exe.": "winmm.dll restaurado ao lado do MiniXS.exe.",
  "Could not toggle winmm.dll: {error}": "Não foi possível ativar/desativar o winmm.dll: {error}",
  "Switched active save folder.": "Pasta de saves ativa alterada.",
  "Reset to default save folder.": "Pasta de saves redefinida para a padrão.",
  "Select Saves / Data Folder (VICTORY_DATA_DIR / LARP_DATA_DIR)":
    "Selecionar pasta de saves / dados (VICTORY_DATA_DIR / LARP_DATA_DIR)",
  "Saves folder updated.": "Pasta de saves atualizada.",
  "Save folders and backups refreshed.": "Pastas de save e backups atualizados.",
  "Backed up {count} save file(s) ({label}).": "Backup de {count} arquivo(s) de save feito ({label}).",
  "Save backup failed: {error}": "Falha no backup dos saves: {error}",
  "Restored save backup (previous saves backed up automatically).":
    "Backup de save restaurado (os saves anteriores ganharam backup automático).",
  "Restore failed: {error}": "Falha ao restaurar: {error}",
  "Select Local Save Folder to Import (00000000-0000-0000-0000-00007952987a)":
    "Selecionar pasta de save local para importar (00000000-0000-0000-0000-00007952987a)",
  "Imported {count} save file(s) (previous saves backed up automatically).":
    "{count} arquivo(s) de save importado(s) (os saves anteriores ganharam backup automático).",
  "Save import failed: {error}": "Falha ao importar os saves: {error}",
  "Deleted local save backup.": "Backup de save local excluído.",
  "Delete failed: {error}": "Falha ao excluir: {error}",
  "Could not open folder: {error}": "Não foi possível abrir a pasta: {error}",
  "Lab runs refreshed.": "Testes do Lab atualizados.",
  "Re-parsed run log and screenshots.": "Log e capturas de tela do teste reprocessados.",
  "Refresh failed: {error}": "Falha ao atualizar: {error}",
  "{kind} attached (Ready).": "{kind} anexado (pronto).",
  "{kind} attached.": "{kind} anexado.",
  "Attach capture failed: {error}": "Falha ao anexar a captura: {error}",
  "Report copied (note: only {frames} PresentMon frames captured — PortWatch requires ≥ 300 frames / 1+ min).":
    "Relatório copiado (atenção: só {frames} quadros do PresentMon foram capturados — o PortWatch exige ≥ 300 quadros / 1+ min).",
  "Objective PortWatch Lab report copied.": "Relatório objetivo do PortWatch Lab copiado.",
  "Copy report failed: {error}": "Falha ao copiar o relatório: {error}",
  "RT On Lab run": "Teste do Lab com RT ligado",
  "RT Off Lab run": "Teste do Lab com RT desligado",
  "Lab run removed.": "Teste do Lab removido.",
  "Live Session ({count} lines)": "Sessão ao vivo ({count} linhas)",
  "Tester key verified — welcome, {name}!": "Chave de testador verificada — bem-vindo, {name}!",
  "Signed out of Selected Tester mode.": "Você saiu do modo de testador selecionado.",
  "Display name updated.": "Nome de exibição atualizado.",
  "No saved tester token found.": "Nenhum token de testador salvo foi encontrado.",
  "Copied !verify command — DM MiniVI_Bot on Fluxer to unlock #testers.":
    "Comando !verify copiado — mande uma DM para o MiniVI_Bot no Fluxer para liberar o #testers.",
  "Could not copy !verify command to clipboard.":
    "Não foi possível copiar o comando !verify para a área de transferência.",
  "Tester token copied to clipboard.": "Token de testador copiado para a área de transferência.",
  "Could not copy tester token to clipboard.":
    "Não foi possível copiar o token de testador para a área de transferência.",
  "Tester application submitted — pending review.": "Inscrição de testador enviada — aguardando análise.",
  "Feedback report #{id} submitted.": "Relatório de feedback nº {id} enviado.",
  "Feedback report submitted.": "Relatório de feedback enviado.",
  "Toolchain: {kind}": "Ferramentas de compilação: {kind}",
  "Toolchain incomplete": "Ferramentas de compilação incompletas",
  "F1 Menu · F3 Stats": "F1 Menu · F3 Estatísticas",
  "Choose Your Input Method": "Escolha como você vai jogar",
  "MiniVI uses either {controller} or {kbm} mode — when Keyboard + Mouse is enabled, controllers will not respond until you switch back. Pick how you plan to play:":
    "O MiniVI usa o modo {controller} ou o modo {kbm} — com Teclado + mouse ativado, os controles não respondem até você voltar. Escolha como pretende jogar:",
  "Controller": "Controle",
  "Keyboard + Mouse": "Teclado + mouse",
  "Input set to Controller. You can change this anytime in Settings.":
    "Entrada definida como Controle. Você pode mudar isso quando quiser em Configurações.",
  "Could not save input mode: {error}": "Não foi possível salvar o modo de entrada: {error}",
  "Xbox / PlayStation / XInput gamepad. Disables the Keyboard + Mouse override so your controller works right away.":
    "Controle de Xbox / PlayStation / XInput. Desativa o modo Teclado + mouse para o seu controle funcionar na hora.",
  "Input set to Keyboard + Mouse. You can change this anytime in Settings.":
    "Entrada definida como Teclado + mouse. Você pode mudar isso quando quiser em Configurações.",
  "Play without a controller (enables {controls} & {prompts} on v2.0+, {mnk} on v1). Turn off in Settings if you plug in a controller later.":
    "Jogue sem controle (ativa {controls} e {prompts} na v2.0+, {mnk} na v1). Desative em Configurações se conectar um controle depois.",
  "You can change this anytime in {path} (or toggle it in-game via the {f1} menu).":
    "Você pode mudar isso quando quiser em {path} (ou alternar dentro do jogo pelo menu {f1}).",
  "Settings → Mouse & Keyboard Input": "Configurações → Entrada de mouse e teclado",
  "Close without enabling": "Fechar sem ativar",
  "Active-User Presence (Online Count Only)": "Presença de usuário ativo (só a contagem de online)",
  "Counts this install as active without sending hardware specs, MiniVI version, or settings — sends only a random resettable install ID and launcher version.":
    "Conta esta instalação como ativa sem enviar especificações de hardware, versão do MiniVI ou configurações — envia só um ID de instalação aleatório (que pode ser redefinido) e a versão do launcher.",
  "Anonymous Build, Hardware & Session Performance Telemetry":
    "Telemetria anônima de build, hardware e desempenho da sessão",
  "Shares zero-PII MiniVI build tag, GPU/VRAM, CPU, RAM, OS/driver, preset, and post-session summary metrics (duration, avg/min/max FPS, frametime, peak VRAM/RAM, exit/DRED/crash counts, and on crashes only a sanitized crash bucket + module/code signature). Never includes IPs, logs, file paths, usernames, or screenshots.":
    "Compartilha, sem nenhum dado pessoal, a tag da build do MiniVI, GPU/VRAM, CPU, RAM, sistema/driver, preset e métricas resumidas pós-sessão (duração, FPS médio/mín./máx., frametime, pico de VRAM/RAM, contagem de saídas/DRED/crashes e, só em crashes, uma categoria de crash anonimizada + assinatura de módulo/código). Nunca inclui IPs, logs, caminhos de arquivo, nomes de usuário ou capturas de tela.",
  "Preview exact JSON": "Ver o JSON exato",
  "Preview of payload if enabled above:": "Prévia dos dados enviados se ativado acima:",
  "Check one or both boxes to enable, or click Close.": "Marque uma ou as duas caixas para ativar, ou clique em Fechar.",
  "You can change these preferences or reset your anonymous install ID anytime in {path}.":
    "Você pode mudar essas preferências ou redefinir seu ID de instalação anônimo quando quiser em {path}.",
  "Settings → Active-User Presence & Anonymous Telemetry":
    "Configurações → Presença de usuário ativo e telemetria anônima",
  "720p + FSR / FSR 4 can crash on launch (+0x28f03e8)":
    "720p + FSR / FSR 4 pode travar ao iniciar (+0x28f03e8)",
  "Running MiniXS at {p720} with {fsr} enabled is known to trigger a {code} crash on FSR 4 setups. Switch to {p1080} or disable FSR to launch cleanly.":
    "Rodar o MiniXS em {p720} com {fsr} ativado é conhecido por causar o crash {code} em configurações com FSR 4. Mude para {p1080} ou desative o FSR para iniciar sem problemas.",
  "Cancel launch": "Cancelar início",
  "Switched resolution to 1080p — launching MiniXS.": "Resolução alterada para 1080p — iniciando o MiniXS.",
  "Could not update resolution: {error}": "Não foi possível alterar a resolução: {error}",
  "Switch to 1080p & Play": "Mudar para 1080p e jogar",
  "Recommended": "Recomendado",
  "Keeps FSR upscaling active while avoiding the 720p + FSR 4 crash.":
    "Mantém o upscaling do FSR ativo e evita o crash de 720p + FSR 4.",
  "Disabled FSR upscaler — launching MiniXS at 720p.": "Upscaler FSR desativado — iniciando o MiniXS em 720p.",
  "Could not update upscaler: {error}": "Não foi possível alterar o upscaler: {error}",
  "Turn Upscaler Off & Play at 720p": "Desligar o upscaler e jogar em 720p",
  "Keeps 720p output without FSR upscaling.": "Mantém a saída em 720p sem o upscaling do FSR.",
  "Launch Anyway": "Iniciar mesmo assim",
  "Continue with 720p + FSR as currently configured.": "Continuar com 720p + FSR, como está configurado.",
  "6 GB VRAM GPU detected ({vram})": "GPU com 6 GB de VRAM detectada ({vram})",
  "Windows and open browsers reserve roughly {vram}, leaving ~5 GB usable for MiniXS. Launching with {rt} or above {p1080} can run out of VRAM and crash or stutter heavily.":
    "O Windows e os navegadores abertos reservam cerca de {vram}, deixando ~5 GB livres para o MiniXS. Iniciar com {rt} ou acima de {p1080} pode esgotar a VRAM e causar crashes ou travadas fortes.",
  "~1 GB of VRAM": "~1 GB de VRAM",
  "Ray Tracing On": "Ray tracing ligado",
  "Switched to Safe 1080p + RT Off — launching MiniXS.":
    "Mudado para 1080p seguro + RT desligado — iniciando o MiniXS.",
  "Could not update settings: {error}": "Não foi possível alterar as configurações: {error}",
  "Switch to Safe 1080p + RT Off & Play": "Mudar para 1080p seguro + RT desligado e jogar",
  "Series S 1080p, Ray Tracing Off, and Auto Stream Budget (DXGI Smart Memory).":
    "Series S 1080p, ray tracing desligado e Stream Budget automático (DXGI Smart Memory).",
  "Keep your current Ray Tracing / resolution settings (close background browsers to free VRAM).":
    "Manter suas configurações atuais de ray tracing / resolução (feche navegadores em segundo plano para liberar VRAM).",
  "Series X + RT Off causes white/blue overexposure":
    "Series X + RT desligado causa superexposição branca/azul",
  "On {v200}, launching with {console} and {rt} (including the PortWatch Normal preset) currently causes severe white/blue overexposure until {v201} ships. Choose how you want to launch:":
    "No {v200}, iniciar com {console} e {rt} (incluindo o preset PortWatch Normal) causa uma superexposição branca/azul forte até o lançamento do {v201}. Escolha como quer iniciar:",
  "Console = Series X": "Console = Series X",
  "Ray Tracing = Off": "Ray tracing = desligado",
  "Switch to Series S (RT Off)": "Mudar para Series S (RT desligado)",
  "Avoids overexposure completely with clean lighting and lower VRAM usage.":
    "Evita totalmente a superexposição, com iluminação limpa e menor uso de VRAM.",
  "Enable Hardware RT (DXR 1.1) on Series X and launch": "Ativar RT por hardware (DXR 1.1) no Series X e iniciar",
  "Requires a DXR 1.1 GPU (NVIDIA RTX, AMD RDNA 2+, or Intel Arc)":
    "Exige uma GPU com DXR 1.1 (NVIDIA RTX, AMD RDNA 2+ ou Intel Arc)",
  "Enable HW RT On (Series X)": "Ativar RT por hardware (Series X)",
  "Switches to Lab RT On": "Muda para Lab com RT ligado",
  "Full Series X RTGI indirect lighting (~270 MB VRAM, no overexposure).":
    "Iluminação indireta RTGI completa do Series X (~270 MB de VRAM, sem superexposição).",
  "Unavailable — detected GPU does not report DXR 1.1 Hardware RT support.":
    "Indisponível — a GPU detectada não informa suporte a RT por hardware DXR 1.1.",
  "Proceed with Series X + RT Off (expect white/blue overexposure on v2.0.0).":
    "Continuar com Series X + RT desligado (espere superexposição branca/azul na v2.0.0).",
  "Won't ask again. You can still share manually from Logs or Lab Runs.":
    "Não vamos perguntar de novo. Você ainda pode compartilhar manualmente em Logs ou Testes do Lab.",
  "Could not share log: {error}": "Não foi possível compartilhar o log: {error}",
  "Welcome": "Bem-vindo",
};

export default app;
