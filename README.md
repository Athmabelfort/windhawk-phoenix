<p align="center">
  <img src="docs/assets/phoenix-icon.svg" alt="Ícone do Windhawk Phoenix" width="112" height="112" />
</p>

<h1 align="center">Windhawk Phoenix</h1>

<p align="center">
  <strong>Uma edição modernizada e turbinada do Windhawk para Windows.</strong><br />
  Interface redesenhada, sistema avançado de temas, perfis de mods, diagnósticos em tempo real e backup unificado — baseado no Windhawk v2.0.0-beta.1.
</p>

<p align="center">
  <a href="https://github.com/Athmabelfort/windhawk-phoenix/releases"><img src="https://img.shields.io/github/v/tag/Athmabelfort/windhawk-phoenix?label=vers%C3%A3o&color=ea580c" alt="Versão" /></a>
  <a href="https://github.com/Athmabelfort/windhawk-phoenix/actions/workflows/build-phoenix.yml"><img src="https://github.com/Athmabelfort/windhawk-phoenix/actions/workflows/build-phoenix.yml/badge.svg" alt="Build Windows x64" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Athmabelfort/windhawk-phoenix?color=334155" alt="Licença" /></a>
</p>

---

## Capturas de tela

### Tela Inicial (Mods Instalados, Perfis e Saúde)

![Tela Inicial do Windhawk Phoenix no tema Phoenix Ember mostrando mods instalados, perfis, pausar todos e painel de saúde](docs/assets/phoenix-home.jpg)

### Explorar (Catálogo de Mods)

![Tela Explorar do Windhawk Phoenix no tema Phoenix Ember mostrando o catálogo de mods da comunidade](docs/assets/phoenix-explore.jpg)

---

## Novidades do Windhawk Phoenix

- **Identidade visual Phoenix:** Nova logo minimalista da Fênix aplicada na interface, favicon, ícone nativo do executável (`.ico`) e splash screen de abertura.
- **7 Presets de Tema & Personalização Avançada:** *Obsidian Minimal* (padrão), *Phoenix Ember*, *Midnight Glass*, *Nord Frost*, *AMOLED Black*, *Classic Dark* e *Slate Light*, com cor de destaque *Ember*, densidade **Confortável / Compacta** e importação/exportação de temas em JSON.
- **Perfis de Mods & Pausa Segura:** Salve, alterne e atualize combinações de mods (ex.: *Trabalho*, *Jogos*, *Minimalista*) e pause/restaure todos os mods ativos com 1 clique.
- **Paleta de Comandos (`Ctrl+K`):** Busca rápida global para navegar entre telas, abrir configurações de mods e executar ações pelo teclado.
- **Saúde & Diagnósticos do Engine:** Painel lateral em tempo real com contagem de mods ativos, mods globais (`*`), alertas, atualizações disponíveis e atalhos rápidos.
- **Backup Phoenix (Snapshot Completo):** Exporte e restaure em um único arquivo JSON seu tema, densidade, favoritos, perfis e estado dos mods instalados.
- **Build Nativo Automatizado (Windows x64):** Pipeline via GitHub Actions compilando Frontend (React/Vite), Core/UI em Rust (Tauri) e Engine C++ (x86/x64) com mais de 970 testes automatizados.

---

## Como instalar (Modo Portátil)

1. Baixe o instalador oficial do [Windhawk 2.0.0-beta.1](https://github.com/ramensoftware/windhawk/releases) e extraia em **modo portátil** (ex.: `C:\Windhawk\windhawk-portable`).
2. Baixe o pacote `windhawk-phoenix-windows-x64` na aba [Releases](https://github.com/Athmabelfort/windhawk-phoenix/releases) ou [Actions](https://github.com/Athmabelfort/windhawk-phoenix/actions).
3. Aplique os binários do Phoenix sobre a pasta portátil usando o script [`scripts/apply-to-portable.ps1`](scripts/apply-to-portable.ps1) (um backup automático dos originais é criado em `_backup-original`).

---

## Créditos e Licença

Windhawk Phoenix é um fork comunitário baseado no projeto original [ramensoftware/windhawk](https://github.com/ramensoftware/windhawk), mantendo total compatibilidade com o ecossistema de mods e licenciado sob a **GNU General Public License v3.0** ([LICENSE](LICENSE)).
