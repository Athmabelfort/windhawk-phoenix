; Windhawk Phoenix Windows x64 Installer (NSIS 3+)
; Supports:
;   - Standard installation (Program Files + Windows Service + Start Menu + Uninstaller)
;   - Portable installation (any folder, Portable=1, no service/registry footprint)
;   - Automatic in-app self-update (/AUTO_UPDATE and /PORTABLE /AUTO_UPDATE /D=...)
;
; Build example:
;   makensis /DPHOENIX_VERSION=2.0.0-phoenix.1 /DSTAGE_DIR=stage /DICON_PATH=..\src\windhawk-core\ui\icons\icon.ico /DOUT_FILE=windhawk-phoenix-setup.exe windhawk-phoenix-setup.nsi

Unicode true
SetCompressor /SOLID lzma

!include "MUI2.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"
!include "nsDialogs.nsh"
!include "x64.nsh"

!ifndef PHOENIX_VERSION
  !define PHOENIX_VERSION "2.0.0-phoenix.1"
!endif

!ifndef STAGE_DIR
  !define STAGE_DIR "stage"
!endif

!ifndef ICON_PATH
  !define ICON_PATH "..\src\windhawk-core\ui\icons\icon.ico"
!endif

!ifndef OUT_FILE
  !define OUT_FILE "windhawk-phoenix-setup.exe"
!endif

!define PRODUCT_NAME "Windhawk Phoenix"
!define PRODUCT_PUBLISHER "Windhawk Phoenix (Community Edition)"
!define PRODUCT_WEB_SITE "https://github.com/Athmabelfort/windhawk-phoenix"
!define UNINST_REG_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Windhawk Phoenix"
!define ENGINE_VERSION "2.0.0"

Name "${PRODUCT_NAME} ${PHOENIX_VERSION}"
OutFile "${OUT_FILE}"
InstallDir "$PROGRAMFILES64\Windhawk Phoenix"
RequestExecutionLevel admin
BrandingText "${PRODUCT_NAME} v${PHOENIX_VERSION}"

VIProductVersion "2.0.0.1"
VIAddVersionKey "ProductName" "${PRODUCT_NAME}"
VIAddVersionKey "CompanyName" "${PRODUCT_PUBLISHER}"
VIAddVersionKey "FileDescription" "${PRODUCT_NAME} Installer"
VIAddVersionKey "FileVersion" "${PHOENIX_VERSION}"
VIAddVersionKey "ProductVersion" "${PHOENIX_VERSION}"
VIAddVersionKey "LegalCopyright" "GNU General Public License v3.0"

; --- Variables ---
Var IsPortable
Var IsAutoUpdate
Var ModeDialog
Var RadioStandard
Var RadioPortable
Var CreateDesktopShortcut
Var DesktopCheckbox
Var ExistingCompilerPath
Var ExistingUIPath

; --- Modern UI Configuration ---
!define MUI_ICON "${ICON_PATH}"
!define MUI_UNICON "${ICON_PATH}"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION LaunchWindhawkPhoenix

; --- Pages ---
!define MUI_PAGE_CUSTOMFUNCTION_PRE SkipIfAutoUpdate
!insertmacro MUI_PAGE_WELCOME

Page custom ModePageCreate ModePageLeave

!define MUI_PAGE_CUSTOMFUNCTION_PRE SkipIfAutoUpdate
!insertmacro MUI_PAGE_DIRECTORY

!insertmacro MUI_PAGE_INSTFILES

!define MUI_PAGE_CUSTOMFUNCTION_PRE SkipIfAutoUpdate
!insertmacro MUI_PAGE_FINISH

; Uninstaller pages
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

; Languages
!insertmacro MUI_LANGUAGE "PortugueseBR"
!insertmacro MUI_LANGUAGE "English"

; Localized strings
LangString MODE_TITLE ${LANG_PORTUGUESEBR} "Tipo de Instalação"
LangString MODE_SUBTITLE ${LANG_PORTUGUESEBR} "Escolha como deseja instalar o Windhawk Phoenix."
LangString MODE_STANDARD_LABEL ${LANG_PORTUGUESEBR} "Instalação Padrão (Recomendado)"
LangString MODE_STANDARD_DESC ${LANG_PORTUGUESEBR} "Instala em Arquivos de Programas, registra o serviço do Windows e cria atalhos no Menu Iniciar."
LangString MODE_PORTABLE_LABEL ${LANG_PORTUGUESEBR} "Instalação Portátil"
LangString MODE_PORTABLE_DESC ${LANG_PORTUGUESEBR} "Extrai todos os arquivos em uma pasta à sua escolha, sem instalar serviço ou entradas no Registro."
LangString DESKTOP_SHORTCUT_LABEL ${LANG_PORTUGUESEBR} "Criar atalho na Área de Trabalho"

LangString MODE_TITLE ${LANG_ENGLISH} "Installation Mode"
LangString MODE_SUBTITLE ${LANG_ENGLISH} "Choose how you want to install Windhawk Phoenix."
LangString MODE_STANDARD_LABEL ${LANG_ENGLISH} "Standard Installation (Recommended)"
LangString MODE_STANDARD_DESC ${LANG_ENGLISH} "Installs to Program Files, registers the Windows service, and creates Start Menu shortcuts."
LangString MODE_PORTABLE_LABEL ${LANG_ENGLISH} "Portable Installation"
LangString MODE_PORTABLE_DESC ${LANG_ENGLISH} "Extracts all files to a folder of your choice without registering a service or Registry entries."
LangString DESKTOP_SHORTCUT_LABEL ${LANG_ENGLISH} "Create Desktop shortcut"

; --- Helper Macro: Safe In-Place Binary Replacement ---
; Renames existing binaries before writing so even DLLs briefly held by Windows
; processes can be updated immediately without forcing a reboot.
!macro SafeReplaceFile SrcFile DestName
  ${If} ${FileExists} "$OUTDIR\${DestName}"
    Delete "$OUTDIR\${DestName}.old"
    Rename "$OUTDIR\${DestName}" "$OUTDIR\${DestName}.old"
    Delete /REBOOTOK "$OUTDIR\${DestName}.old"
  ${EndIf}
  File "/oname=${DestName}" "${SrcFile}"
!macroend

; --- Initialization ---
Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP|MB_OK "Windhawk Phoenix requires 64-bit Windows."
    Abort
  ${EndIf}

  SetRegView 64

  StrCpy $IsPortable "0"
  StrCpy $IsAutoUpdate "0"
  StrCpy $CreateDesktopShortcut "1"

  ${GetParameters} $R0

  ClearErrors
  ${GetOptions} $R0 "/PORTABLE" $R1
  ${IfNot} ${Errors}
    StrCpy $IsPortable "1"
  ${EndIf}

  ClearErrors
  ${GetOptions} $R0 "/AUTO_UPDATE" $R1
  ${IfNot} ${Errors}
    StrCpy $IsAutoUpdate "1"
    SetAutoClose true
  ${EndIf}

  ; If standard auto-update and no custom /D= was provided, reuse previous InstallLocation
  ${If} $IsAutoUpdate == "1"
  ${AndIf} $IsPortable == "0"
    ReadRegStr $R2 HKLM "${UNINST_REG_KEY}" "InstallLocation"
    ${If} $R2 != ""
      StrCpy $INSTDIR $R2
    ${EndIf}
  ${EndIf}
FunctionEnd

Function SkipIfAutoUpdate
  ${If} $IsAutoUpdate == "1"
    Abort
  ${EndIf}
FunctionEnd

; --- Custom Installation Mode Page ---
Function OnSelectStandard
  ${NSD_Check} $RadioStandard
  ${NSD_Uncheck} $RadioPortable
  EnableWindow $DesktopCheckbox 1
FunctionEnd

Function OnSelectPortable
  ${NSD_Uncheck} $RadioStandard
  ${NSD_Check} $RadioPortable
  EnableWindow $DesktopCheckbox 0
FunctionEnd

Function ModePageCreate
  ${If} $IsAutoUpdate == "1"
    Abort
  ${EndIf}

  !insertmacro MUI_HEADER_TEXT "$(MODE_TITLE)" "$(MODE_SUBTITLE)"

  nsDialogs::Create 1018
  Pop $ModeDialog
  ${If} $ModeDialog == error
    Abort
  ${EndIf}

  ${NSD_CreateRadioButton} 0u 6u 100% 14u "$(MODE_STANDARD_LABEL)"
  Pop $RadioStandard
  ${NSD_OnClick} $RadioStandard OnSelectStandard
  ${NSD_CreateLabel} 16u 22u 95% 24u "$(MODE_STANDARD_DESC)"
  Pop $0

  ${NSD_CreateRadioButton} 0u 54u 100% 14u "$(MODE_PORTABLE_LABEL)"
  Pop $RadioPortable
  ${NSD_OnClick} $RadioPortable OnSelectPortable
  ${NSD_CreateLabel} 16u 70u 95% 24u "$(MODE_PORTABLE_DESC)"
  Pop $0

  ${NSD_CreateCheckbox} 0u 106u 100% 14u "$(DESKTOP_SHORTCUT_LABEL)"
  Pop $DesktopCheckbox

  ${If} $CreateDesktopShortcut == "1"
    ${NSD_Check} $DesktopCheckbox
  ${EndIf}

  ${If} $IsPortable == "1"
    Call OnSelectPortable
  ${Else}
    Call OnSelectStandard
  ${EndIf}

  nsDialogs::Show
FunctionEnd

Function ModePageLeave
  ${NSD_GetState} $RadioPortable $R0
  ${If} $R0 == ${BST_CHECKED}
    StrCpy $IsPortable "1"
    ${If} $INSTDIR == "$PROGRAMFILES64\Windhawk Phoenix"
      StrCpy $INSTDIR "C:\Windhawk\windhawk-phoenix-portable"
    ${EndIf}
  ${Else}
    StrCpy $IsPortable "0"
    ${If} $INSTDIR == "C:\Windhawk\windhawk-phoenix-portable"
      StrCpy $INSTDIR "$PROGRAMFILES64\Windhawk Phoenix"
    ${EndIf}
  ${EndIf}

  ${NSD_GetState} $DesktopCheckbox $R1
  ${If} $R1 == ${BST_CHECKED}
    StrCpy $CreateDesktopShortcut "1"
  ${Else}
    StrCpy $CreateDesktopShortcut "0"
  ${EndIf}
FunctionEnd

; --- Stop Running Processes / Service Safely ---
Function StopRunningWindhawk
  DetailPrint "Stopping running Windhawk Phoenix instances..."

  ; Stop Windows service if installed (standard mode)
  ${If} $IsPortable == "0"
    nsExec::ExecToLog 'sc.exe stop Windhawk'
    Pop $0
  ${EndIf}

  ; Ask running windhawk.exe to exit cleanly
  ${If} ${FileExists} "$INSTDIR\windhawk.exe"
    nsExec::ExecToLog '"$INSTDIR\windhawk.exe" -exit'
    Pop $0
  ${EndIf}

  Sleep 1200

  ; Ensure UI and daemon processes release file locks before replacing binaries
  nsExec::ExecToLog 'taskkill.exe /F /IM windhawk-ui.exe /T'
  Pop $0
  nsExec::ExecToLog 'taskkill.exe /F /IM windhawk.exe /T'
  Pop $0

  Sleep 600
FunctionEnd

; --- Relaunch Function ---
Function LaunchWindhawkPhoenix
  ${If} $IsPortable == "0"
    nsExec::ExecToLog 'sc.exe start Windhawk'
    Pop $0
    Sleep 400
    Exec '"$INSTDIR\windhawk.exe"'
  ${Else}
    Exec '"$INSTDIR\windhawk.exe"'
  ${EndIf}
FunctionEnd

; --- Main Install Section ---
Section "Windhawk Phoenix" SecMain
  SetShellVarContext all
  SetRegView 64

  ; Preserve optional DevTools paths if upgrading an existing install
  StrCpy $ExistingCompilerPath ""
  StrCpy $ExistingUIPath ""
  ${If} ${FileExists} "$INSTDIR\windhawk.ini"
    ReadINIStr $ExistingCompilerPath "$INSTDIR\windhawk.ini" "Storage" "CompilerPath"
    ReadINIStr $ExistingUIPath "$INSTDIR\windhawk.ini" "Storage" "UIPath"
  ${EndIf}

  Call StopRunningWindhawk

  SetOutPath "$INSTDIR"
  CreateDirectory "$INSTDIR\Engine\${ENGINE_VERSION}\32"
  CreateDirectory "$INSTDIR\Engine\${ENGINE_VERSION}\64"
  CreateDirectory "$INSTDIR\ModsRuntime\32"
  CreateDirectory "$INSTDIR\ModsRuntime\64"

  ; Core Windhawk Phoenix executables & libraries
  !insertmacro SafeReplaceFile "${STAGE_DIR}\windhawk.exe" "windhawk.exe"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\windhawk-ui.exe" "windhawk-ui.exe"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\windhawk-core.dll" "windhawk-core.dll"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\windhawk-cli.exe" "windhawk-cli.exe"

  ; Runtime mod helper executables
  !insertmacro SafeReplaceFile "${STAGE_DIR}\windhawk-mod.exe" "windhawk-mod.exe"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\windhawk-mod-elevated.exe" "windhawk-mod-elevated.exe"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\windhawk-mod-uiaccess.exe" "windhawk-mod-uiaccess.exe"

  ; Engine 32-bit
  SetOutPath "$INSTDIR\Engine\${ENGINE_VERSION}\32"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\Engine\${ENGINE_VERSION}\32\windhawk.dll" "windhawk.dll"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\Engine\${ENGINE_VERSION}\32\windhawk.lib" "windhawk.lib"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\Engine\${ENGINE_VERSION}\32\msdia140_windhawk.dll" "msdia140_windhawk.dll"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\Engine\${ENGINE_VERSION}\32\symsrv_windhawk.dll" "symsrv_windhawk.dll"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\Engine\${ENGINE_VERSION}\32\symsrv.yes" "symsrv.yes"

  ; Engine 64-bit
  SetOutPath "$INSTDIR\Engine\${ENGINE_VERSION}\64"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\Engine\${ENGINE_VERSION}\64\windhawk.dll" "windhawk.dll"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\Engine\${ENGINE_VERSION}\64\windhawk.lib" "windhawk.lib"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\Engine\${ENGINE_VERSION}\64\msdia140_windhawk.dll" "msdia140_windhawk.dll"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\Engine\${ENGINE_VERSION}\64\symsrv_windhawk.dll" "symsrv_windhawk.dll"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\Engine\${ENGINE_VERSION}\64\symsrv.yes" "symsrv.yes"

  ; ModsRuntime (required by all compiled Windhawk mods: libc++, libunwind, mod shim)
  SetOutPath "$INSTDIR\ModsRuntime\32"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\32\libc++.whl" "libc++.whl"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\32\libunwind.whl" "libunwind.whl"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\32\windhawk-mod-shim.dll" "windhawk-mod-shim.dll"

  SetOutPath "$INSTDIR\ModsRuntime\64"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\64\libc++.whl" "libc++.whl"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\64\libunwind.whl" "libunwind.whl"
  !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\64\windhawk-mod-shim.dll" "windhawk-mod-shim.dll"

  SetOutPath "$INSTDIR"

  ; Write windhawk.ini and engine.ini for the chosen mode, and seed Engine\Mods runtime libs
  ${If} $IsPortable == "1"
    CreateDirectory "$INSTDIR\AppData"
    CreateDirectory "$INSTDIR\AppData\Engine"
    CreateDirectory "$INSTDIR\AppData\Engine\Mods\32"
    CreateDirectory "$INSTDIR\AppData\Engine\Mods\64"

    SetOutPath "$INSTDIR\AppData\Engine\Mods\32"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\32\libc++.whl" "libc++.whl"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\32\libunwind.whl" "libunwind.whl"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\32\windhawk-mod-shim.dll" "windhawk-mod-shim.dll"

    SetOutPath "$INSTDIR\AppData\Engine\Mods\64"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\64\libc++.whl" "libc++.whl"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\64\libunwind.whl" "libunwind.whl"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\64\windhawk-mod-shim.dll" "windhawk-mod-shim.dll"

    SetOutPath "$INSTDIR"

    WriteINIStr "$INSTDIR\windhawk.ini" "Storage" "Portable" "1"
    WriteINIStr "$INSTDIR\windhawk.ini" "Storage" "AppDataPath" "AppData"
    WriteINIStr "$INSTDIR\windhawk.ini" "Storage" "EnginePath" "Engine\${ENGINE_VERSION}"
    DeleteINIStr "$INSTDIR\windhawk.ini" "Storage" "RegistryKey"

    ${If} $ExistingCompilerPath != ""
      WriteINIStr "$INSTDIR\windhawk.ini" "Storage" "CompilerPath" "$ExistingCompilerPath"
    ${EndIf}
    ${If} $ExistingUIPath != ""
      WriteINIStr "$INSTDIR\windhawk.ini" "Storage" "UIPath" "$ExistingUIPath"
    ${EndIf}

    WriteINIStr "$INSTDIR\Engine\${ENGINE_VERSION}\engine.ini" "Storage" "Portable" "1"
    WriteINIStr "$INSTDIR\Engine\${ENGINE_VERSION}\engine.ini" "Storage" "AppDataPath" "..\..\AppData\Engine"
    DeleteINIStr "$INSTDIR\Engine\${ENGINE_VERSION}\engine.ini" "Storage" "RegistryKey"
  ${Else}
    CreateDirectory "$COMMONPROGRAMDATA\Windhawk"
    CreateDirectory "$COMMONPROGRAMDATA\Windhawk\Engine"
    CreateDirectory "$COMMONPROGRAMDATA\Windhawk\Engine\Mods\32"
    CreateDirectory "$COMMONPROGRAMDATA\Windhawk\Engine\Mods\64"

    SetOutPath "$COMMONPROGRAMDATA\Windhawk\Engine\Mods\32"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\32\libc++.whl" "libc++.whl"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\32\libunwind.whl" "libunwind.whl"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\32\windhawk-mod-shim.dll" "windhawk-mod-shim.dll"

    SetOutPath "$COMMONPROGRAMDATA\Windhawk\Engine\Mods\64"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\64\libc++.whl" "libc++.whl"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\64\libunwind.whl" "libunwind.whl"
    !insertmacro SafeReplaceFile "${STAGE_DIR}\ModsRuntime\64\windhawk-mod-shim.dll" "windhawk-mod-shim.dll"

    SetOutPath "$INSTDIR"

    WriteINIStr "$INSTDIR\windhawk.ini" "Storage" "Portable" "0"
    WriteINIStr "$INSTDIR\windhawk.ini" "Storage" "AppDataPath" "%ProgramData%\Windhawk"
    WriteINIStr "$INSTDIR\windhawk.ini" "Storage" "EnginePath" "Engine\${ENGINE_VERSION}"
    WriteINIStr "$INSTDIR\windhawk.ini" "Storage" "RegistryKey" "HKEY_LOCAL_MACHINE\SOFTWARE\Windhawk"

    ${If} $ExistingCompilerPath != ""
      WriteINIStr "$INSTDIR\windhawk.ini" "Storage" "CompilerPath" "$ExistingCompilerPath"
    ${EndIf}
    ${If} $ExistingUIPath != ""
      WriteINIStr "$INSTDIR\windhawk.ini" "Storage" "UIPath" "$ExistingUIPath"
    ${EndIf}

    WriteINIStr "$INSTDIR\Engine\${ENGINE_VERSION}\engine.ini" "Storage" "Portable" "0"
    WriteINIStr "$INSTDIR\Engine\${ENGINE_VERSION}\engine.ini" "Storage" "AppDataPath" "%ProgramData%\Windhawk\Engine"
    WriteINIStr "$INSTDIR\Engine\${ENGINE_VERSION}\engine.ini" "Storage" "RegistryKey" "HKEY_LOCAL_MACHINE\SOFTWARE\Windhawk\Engine"

    ; Register or update Windows Service
    nsExec::ExecToLog 'sc.exe query Windhawk'
    Pop $0
    ${If} $0 == 0
      nsExec::ExecToLog 'sc.exe config Windhawk binPath= "\"$INSTDIR\windhawk.exe\" -service" start= auto DisplayName= "${PRODUCT_NAME}"'
      Pop $0
    ${Else}
      nsExec::ExecToLog 'sc.exe create Windhawk binPath= "\"$INSTDIR\windhawk.exe\" -service" start= auto DisplayName= "${PRODUCT_NAME}"'
      Pop $0
    ${EndIf}
    nsExec::ExecToLog 'sc.exe description Windhawk "Windhawk Phoenix customization service for Windows"'
    Pop $0

    ; Write uninstaller and Add/Remove Programs entries
    WriteUninstaller "$INSTDIR\uninstall.exe"

    WriteRegStr HKLM "${UNINST_REG_KEY}" "DisplayName" "${PRODUCT_NAME}"
    WriteRegStr HKLM "${UNINST_REG_KEY}" "DisplayVersion" "${PHOENIX_VERSION}"
    WriteRegStr HKLM "${UNINST_REG_KEY}" "Publisher" "${PRODUCT_PUBLISHER}"
    WriteRegStr HKLM "${UNINST_REG_KEY}" "URLInfoAbout" "${PRODUCT_WEB_SITE}"
    WriteRegStr HKLM "${UNINST_REG_KEY}" "DisplayIcon" "$INSTDIR\windhawk-ui.exe,0"
    WriteRegStr HKLM "${UNINST_REG_KEY}" "InstallLocation" "$INSTDIR"
    WriteRegStr HKLM "${UNINST_REG_KEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
    WriteRegDWORD HKLM "${UNINST_REG_KEY}" "NoModify" 1
    WriteRegDWORD HKLM "${UNINST_REG_KEY}" "NoRepair" 1

    ; Start Menu shortcuts
    CreateDirectory "$SMPROGRAMS\${PRODUCT_NAME}"
    CreateShortCut "$SMPROGRAMS\${PRODUCT_NAME}\${PRODUCT_NAME}.lnk" "$INSTDIR\windhawk.exe" "" "$INSTDIR\windhawk-ui.exe" 0
    CreateShortCut "$SMPROGRAMS\${PRODUCT_NAME}\Uninstall ${PRODUCT_NAME}.lnk" "$INSTDIR\uninstall.exe"

    ; Optional Desktop shortcut
    ${If} $CreateDesktopShortcut == "1"
    ${AndIf} $IsAutoUpdate == "0"
      CreateShortCut "$DESKTOP\${PRODUCT_NAME}.lnk" "$INSTDIR\windhawk.exe" "" "$INSTDIR\windhawk-ui.exe" 0
    ${EndIf}
  ${EndIf}

  ; In auto-update mode, finish page is skipped so relaunch right here
  ${If} $IsAutoUpdate == "1"
    Call LaunchWindhawkPhoenix
  ${EndIf}
SectionEnd

; --- Uninstaller Section ---
Section "Uninstall"
  SetShellVarContext all
  SetRegView 64

  nsExec::ExecToLog 'sc.exe stop Windhawk'
  Pop $0
  Sleep 1000
  nsExec::ExecToLog 'sc.exe delete Windhawk'
  Pop $0

  nsExec::ExecToLog 'taskkill.exe /F /IM windhawk-ui.exe /T'
  Pop $0
  nsExec::ExecToLog 'taskkill.exe /F /IM windhawk.exe /T'
  Pop $0
  Sleep 600

  Delete "$DESKTOP\${PRODUCT_NAME}.lnk"
  RMDir /r "$SMPROGRAMS\${PRODUCT_NAME}"

  Delete /REBOOTOK "$INSTDIR\windhawk.exe"
  Delete /REBOOTOK "$INSTDIR\windhawk-ui.exe"
  Delete /REBOOTOK "$INSTDIR\windhawk-core.dll"
  Delete /REBOOTOK "$INSTDIR\windhawk-cli.exe"
  Delete /REBOOTOK "$INSTDIR\windhawk-mod.exe"
  Delete /REBOOTOK "$INSTDIR\windhawk-mod-elevated.exe"
  Delete /REBOOTOK "$INSTDIR\windhawk-mod-uiaccess.exe"
  Delete "$INSTDIR\windhawk.ini"
  Delete "$INSTDIR\uninstall.exe"

  RMDir /r /REBOOTOK "$INSTDIR\Engine"
  RMDir /r /REBOOTOK "$INSTDIR\ModsRuntime"
  RMDir "$INSTDIR"

  DeleteRegKey HKLM "${UNINST_REG_KEY}"
SectionEnd
