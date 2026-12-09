# MiniXS Launcher

[English](README.md) · **Português (Brasil)**

Um launcher para Windows leve e fácil de usar para o [`Androtim/MiniXS`](https://github.com/Androtim/MiniXS), feito com **Tauri v2**, **Rust** e **React/TypeScript**.

Jogadores e testadores podem instalar versões verificadas do GitHub Releases (tags `v*`; `MiniXS.exe` a partir da v2.0.0, com compatibilidade total com as builds antigas `MiniVI.exe`), iniciar o jogo com configurações padrão ajustadas ao hardware detectado, rodar em um clique os assistentes de SDK e de pré-compilação de shaders, fazer benchmarks no **PortWatch Lab** e exportar, em um clique, relatórios de bug limpos e anonimizados.

## Recursos

- **Jogar e atualizador integrado do `MiniXS.exe`**
  - **GitHub Releases (`Androtim/MiniXS`, tags `v*`):** baixa o `MiniXS.exe` (v2.0.0+) ou o `MiniVI.exe` (builds antigas da v1) e confere rigorosamente o hash SHA-256 com o arquivo `.sha256` publicado junto, antes de ativar a build.
  - **Compilação pelo código-fonte e executável local:** se quiser, clone/atualize e compile localmente a partir do código-fonte, ou escolha qualquer executável que já esteja no seu PC, sem alterar seus arquivos.
  - **Autoatualização e avisos ao vivo:** instalador do Windows verificado por SHA-256 em um clique (`%LOCALAPPDATA%\MiniXS Launcher\`) e atualizações da versão portátil, migração automática de instalações antigas do `MiniVI Launcher`, além de avisos remotos sobre builds sem precisar atualizar o launcher (`advisories.json`).
  - **Barra de status do hardware sempre visível:** adaptador de GPU via DXGI em tempo real, faixa de VRAM dedicada (`<= 8 GB`, `10–12 GB`, `16 GB+`), RAM do sistema, núcleos lógicos, build do Windows e verificação de compatibilidade com DirectX 12 Feature Level 12_2 / Mesh Shaders.
- **Instalação guiada e verificação prévia**
  - Seletor da pasta/executável do jogo estritamente somente leitura (detecta automaticamente pelo `MicrosoftGame.config` e confere se subpastas obrigatórias como `data\` estão intactas), sem nunca copiar ou modificar os arquivos do jogo.
  - Preserva saves, caches de shader, configurações e pastas de SDK já existentes (`%LOCALAPPDATA%\victory` e `%LOCALAPPDATA%\larp`).
  - Instala automaticamente o DirectX 12 Agility SDK `1.620+` para builds do MiniXS v2.0.0+, avisa sobre Agility SDKs desatualizados (`< 1.620`), oferece em um clique a **correção do shader heap da NVIDIA (2048 MB)** como administrador (`nv-profile --mb 2048`) e integra os assistentes `get-dlss`, `get-fsr`, `get-d3d12`, `get-mfg` e de pré-compilação de shaders.
- **Configuração automática inteligente e perfis**
  - Recomenda automaticamente valores ajustados para GPUs NVIDIA, AMD RDNA 2/3/4 e Intel Arc em cada faixa de VRAM (incluindo ray tracing por hardware DXR 1.1 na v2.0.0+ para GPUs com RT e 8 GB ou mais).
  - Gerencie os perfis padrão (`Auto-Detected Default`, `PortWatch Lab Report`, `PortWatch Lab Report (RT On)`) e perfis personalizados com flags aplicadas a cada execução: perfil de console (Series X / Series S), resolução, DLSS/FSR, Frame Generation, ray tracing em 3 modos (`Off` / `Software RT` / `Hardware RT`), HDR10 (`LARP_HDR=1`), limite de FPS, escolha do adaptador de GPU, caminhos personalizados de cache/saves e controles avançados recolhíveis (`LARP_PRELOAD_THREADS`, DRED, nível de detalhe do log e variáveis `VICTORY_*` / `LARP_*` / `MINIVI_*`).
- **Testes do PortWatch Lab e integração com o PresentMon**
  - O botão **Ativar captura silenciosa do PresentMon (uma vez só)** adiciona sua conta do Windows ao grupo `Performance Log Users`, para que os testes do Lab capturem CSVs de frame time limpos sem rodar o launcher como administrador (com atalho `F9` dentro do jogo e suporte a `.json` do CapFrameX).
  - Uma trava integrada para capturas com `< 300 quadros` / `< 60s` evita enviar CSVs vazios ou incompletos por engano, junto com uma ficha de relatório 1:1 do PortWatch Lab, cópia de cada campo em um clique e captura de tela em 4K com `F12` (com suporte a DPI) como prova.
- **Análise de sessões, logs e diagnóstico com foco em privacidade**
  - Gráficos interativos de FPS, frame time, VRAM e RAM, com comparação lado a lado entre sessões nos arquivos `minixs-play-*.log`, `minivi-play-*.log` e `victory-play-*.log`.
  - Console em tela cheia com numeração de linhas, diagnóstico de crashes/erros em linguagem simples, anonimização automática de dados pessoais e do jogo (`<USER>`, `<PC>`, `<TITLE_DIR>`), pacote de relatório em `.zip`, links de issue no GitHub já preenchidos, central opcional de QA e feedback (`https://api.minixs.dev`) e presença/telemetria sem dados pessoais, sempre opcional.
- **Idiomas da interface**
  - Inglês e português (Brasil). Troque quando quiser em **Configurações → Tela e entrada → Idioma**; a escolha fica salva, e na primeira abertura o launcher segue o idioma do Windows.
  - As traduções ficam em `src/i18n/locales/` (o texto em inglês é a chave, então qualquer texto sem tradução aparece em inglês). Para adicionar um idioma, copie `src/i18n/locales/pt-BR/`, traduza os valores e registre o idioma em `src/i18n/index.ts`.

## Compilando a partir do código-fonte

```powershell
npm install
cd src-tauri
cargo test
cd ..
npm run build
npx tauri build
```

## Testes seguros

Selecione `scripts\mock-victory.bat` em **Exe local** para testar com segurança a execução do jogo, o log ao vivo, a pré-compilação de shaders, crashes simulados (`MOCK_VICTORY_FAIL=1`) e o pacote de relatório em `.zip`.

## Créditos e projetos de origem

O MiniXS Launcher é um aplicativo de código aberto que acompanha o [`Androtim/MiniXS`](https://github.com/Androtim/MiniXS) (GPL-3.0-or-later), que por sua vez se baseia na comunidade de compatibilidade de código aberto — incluindo [`larpcity/larp`](https://github.com/larpcity/larp) (antes `gamingwithhomie/larp`), `CNF` / `Darner`, [`CaullenOmdahl/Boxon`](https://github.com/CaullenOmdahl/Boxon), [`iceboerg00/larp-amd`](https://github.com/iceboerg00/larp-amd), [`RicerBoy/DropItLikeItsHot`](https://github.com/RicerBoy/DropItLikeItsHot), [`wizard369op/wizardslop`](https://github.com/wizard369op/wizardslop), [`hawttawtyprincess/CNF-KittyGasm`](https://github.com/hawttawtyprincess/CNF-KittyGasm), [`JustNowaa/JustCity`](https://github.com/JustNowaa/JustCity), [`Tim-van-Oudheusden/VIctory-xmem-RDNA3`](https://github.com/Tim-van-Oudheusden/VIctory-xmem-RDNA3), [`ReTerryDavis/ReVIctory`](https://github.com/ReTerryDavis/ReVIctory), [`lobomfz/VIctory-xmem`](https://github.com/lobomfz/VIctory-xmem), [`Zelbrad/VIda-LARP`](https://github.com/Zelbrad/VIda-LARP) e colaboradores da comunidade (veja [`Androtim/MiniXS/NOTICE`](https://github.com/Androtim/MiniXS/blob/v2.1/NOTICE) para a atribuição completa, commit a commit).

Feito com [Tauri v2](https://tauri.app/), [React](https://react.dev/), [Rust](https://www.rust-lang.org/) e integração opcional com o [Intel PresentMon](https://github.com/GameTechDev/PresentMon) para benchmarks no [PortWatch Lab](https://portwatch-vi.xyz/).

## Aviso de uso não comercial e aos detentores de direitos

O MiniXS Launcher (`Androtim/MiniXS-Launcher`) é um launcher de código aberto estritamente não comercial (sem doações, anúncios ou acesso pago) e não contém nenhum arquivo, binário, recurso ou chave de descriptografia proprietária de jogos. Se algum detentor de direitos tiver alguma preocupação ou quiser a remoção de qualquer material, entre em contato pelo e-mail minivi.landmine288@passmail.com e atenderemos prontamente, sem contestação.
