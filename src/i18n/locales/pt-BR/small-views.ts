// SavesView, PreloadProgressBar, WhatsNewModal, PerfLogShareModal
const smallViews: Record<string, string> = {
  // SavesView
  "Not created yet": "Ainda não criado",
  "Modified {date} · {count} file": "Modificado em {date} · {count} arquivo",
  "Modified {date} · {count} files": "Modificado em {date} · {count} arquivos",
  "Open your active save folder, switch local save profiles, or take 1-click timestamped backups of your {id} save storage.":
    "Abra sua pasta de saves ativa, troque de perfil de save local ou faça backups com data e hora em 1 clique do armazenamento de saves {id}.",
  "Copy your current local save files into a timestamped backup folder":
    "Copiar seus saves locais atuais para uma pasta de backup com data e hora",
  "Working...": "Processando...",
  "Quick Backup": "Backup rápido",
  "Open active saves folder in Windows Explorer": "Abrir a pasta de saves ativa no Explorador de Arquivos",
  "Open Saves Folder": "Abrir pasta de saves",
  "Import one of your own local save folders into the active save directory (auto-backs up current saves first)":
    "Importar uma das suas pastas de save locais para a pasta de saves ativa (faz backup dos saves atuais antes)",
  "Import Folder...": "Importar pasta...",
  "Rescan local save folders": "Procurar pastas de save locais novamente",
  "Rescan": "Procurar de novo",
  "Active Save Directory": "Pasta de saves ativa",
  "Save Profile Folder ({var})": "Pasta do perfil de save ({var})",
  "Defaults to {dir} so saves carry over automatically across MiniXS updates.":
    "O padrão é {dir}, para que os saves continuem valendo automaticamente entre atualizações do MiniXS.",
  "This custom save folder currently has no save files — click {reset} for default saves, or use {import} to copy your existing saves in.":
    "Esta pasta de save personalizada está sem nenhum save — clique em {reset} para usar os saves padrão ou use {import} para copiar seus saves para ela.",
  "Reset": "Redefinir",
  "Save Profile Folder": "Pasta do perfil de save",
  "Browse...": "Procurar...",
  "Reset to {dir}": "Redefinir para {dir}",
  "Local Save Backups ({count})": "Backups de save locais ({count})",
  "Restoring or importing automatically backs up your current saves first.":
    "Restaurar ou importar faz backup dos seus saves atuais automaticamente antes.",
  "No local save backups yet": "Nenhum backup de save local ainda",
  "Click {quickBackup} above before trying mods, switching builds, or testing new settings to snapshot your save files safely on disk.":
    "Clique em {quickBackup} acima antes de testar mods, trocar de build ou experimentar novas configurações, para guardar uma cópia segura dos seus saves no disco.",
  "{count} file": "{count} arquivo",
  "{count} files": "{count} arquivos",
  "Restore this backup into your active save directory (creates a pre-restore safety backup first)":
    "Restaurar este backup na pasta de saves ativa (cria um backup de segurança antes)",
  "Restore": "Restaurar",
  "Delete this local backup": "Excluir este backup local",
  "Delete save backup {label}": "Excluir backup de save {label}",

  // PreloadProgressBar
  "Warming shaders for this MiniXS update — one-time per build so models & terrain load cleanly":
    "Pré-compilando shaders para esta atualização do MiniXS — só uma vez por build, para que modelos e terreno carreguem sem falhas",
  "Step {index}/{total}": "Etapa {index}/{total}",
  "Elapsed {time}": "Decorrido {time}",
  "~{time} left": "~{time} restantes",
  "Skip remaining shader warmup and launch immediately (not recommended — models or cutscenes may stutter/glitch until shaders compile)":
    "Pular o restante da pré-compilação de shaders e iniciar agora (não recomendado — modelos ou cutscenes podem travar/falhar até os shaders compilarem)",
  "Skip (not recommended)": "Pular (não recomendado)",
  "Stop": "Parar",
  "Game launches automatically when finished — repeat launches on this build start instantly.":
    "O jogo abre automaticamente ao terminar — as próximas execuções desta build iniciam na hora.",
  "Safe to stop anytime — completed shaders stay cached.":
    "Pode parar a qualquer momento — os shaders já compilados ficam no cache.",

  // WhatsNewModal
  "v{latest} available (you're on v{current})": "v{latest} disponível (você está na v{current})",
  "What's New": "Novidades",
  "Close What's New": "Fechar novidades",
  "Release notes category": "Categoria das notas de versão",
  "Launcher": "Launcher",
  "Latest MiniXS Build": "Build mais recente do MiniXS",
  "Full release on GitHub": "Versão completa no GitHub",
  "No plain-language highlights were included for this MiniXS build yet. You can view the full changelog on GitHub.":
    "Esta build do MiniXS ainda não tem um resumo das novidades. Você pode ver o changelog completo no GitHub.",

  // PerfLogShareModal
  "Help improve MiniXS?": "Quer ajudar a melhorar o MiniXS?",
  "Share Anonymized Performance Log": "Compartilhar log de desempenho anônimo",
  "Your last session hit a GPU reset after {duration}. Share an anonymized performance log (no usernames or file paths) so we can fix it faster.":
    "Sua última sessão teve um reset da GPU após {duration}. Compartilhe um log de desempenho anônimo (sem nomes de usuário nem caminhos de arquivo) para corrigirmos mais rápido.",
  "Your last session hit a crash after {duration}. Share an anonymized performance log (no usernames or file paths) so we can fix it faster.":
    "Sua última sessão travou após {duration}. Compartilhe um log de desempenho anônimo (sem nomes de usuário nem caminhos de arquivo) para corrigirmos mais rápido.",
  "Share an anonymized performance log from your {mins}m run (no usernames or file paths) to help improve MiniXS FPS, VRAM, and stability.":
    "Compartilhe um log de desempenho anônimo da sua sessão de {mins}m (sem nomes de usuário nem caminhos de arquivo) para ajudar a melhorar o FPS, o uso de VRAM e a estabilidade do MiniXS.",
  "Upload a redacted diagnostic log slice (max 190 KB — usernames, drive paths, UNC paths, and custom redactions are stripped automatically) to help improve MiniXS performance and stability.":
    "Envie um trecho anonimizado do log de diagnóstico (máx. 190 KB — nomes de usuário, caminhos de unidade, caminhos UNC e ocultações personalizadas são removidos automaticamente) para ajudar a melhorar o desempenho e a estabilidade do MiniXS.",
  "Not now": "Agora não",
  "{fps} FPS avg": "{fps} FPS médio",
  "Source: {source}": "Origem: {source}",
  "Notice any missing textures, ghosting, or stutters? (optional)":
    "Notou texturas faltando, ghosting ou travadas? (opcional)",
  "Sharing...": "Compartilhando...",
  "Retry Share": "Tentar compartilhar de novo",
  "Share Log": "Compartilhar log",
  "Share this log and automatically share future 5m+ or crash logs":
    "Compartilhar este log e, daqui em diante, compartilhar automaticamente logs de sessões com 5m+ ou com crash",
  "Always Share (5m+ runs)": "Sempre compartilhar (sessões de 5m+)",
  "Not Now": "Agora não",
  "Don't Ask Again": "Não perguntar de novo",
  "Cancel": "Cancelar",
  "Auto-strips Windows usernames, drive/UNC paths, and custom redactions before upload.":
    "Remove automaticamente nomes de usuário do Windows, caminhos de unidade/UNC e ocultações personalizadas antes do envio.",
  "You can change this anytime in Settings.": "Você pode mudar isso quando quiser em Configurações.",
  "Logs over 190 KB are smart-sliced to keep startup, errors/warnings, FPS/VRAM samples, and tail.":
    "Logs com mais de 190 KB são recortados de forma inteligente, mantendo a inicialização, erros/avisos, amostras de FPS/VRAM e o final.",
};

export default smallViews;
