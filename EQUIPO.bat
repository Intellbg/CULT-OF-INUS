@echo off
setlocal EnableExtensions EnableDelayedExpansion
title CULT INC. - Equipo
rem Instala todo la primera vez y despues ofrece un menu: jugar, empezar tarea, entregar y actualizar.

rem Se ejecuta desde una copia temporal: git puede cambiar este archivo mientras corre.
if not "%~1"=="--copia" (
  copy /y "%~f0" "%TEMP%\culto-equipo.bat" >nul
  "%TEMP%\culto-equipo.bat" --copia "%~dp0."
)
set "WEB=https://github.com/Intellbg/CULT-OF-INUS"
if not defined CULTO_REPO set "CULTO_REPO=%WEB%.git"
if not defined CULTO_DIR set "CULTO_DIR=%USERPROFILE%\culto"
if exist "%~2\shared\config.js" set "CULTO_DIR=%~2"
set "PATH=%PATH%;%ProgramFiles%\nodejs;%ProgramFiles%\Git\cmd;%LOCALAPPDATA%\Programs\Microsoft VS Code\bin"

echo.
echo  === CULT INC. - preparando ===
call :need git Git.Git || goto :fail
call :need node OpenJS.NodeJS.LTS || goto :fail
call :need code Microsoft.VisualStudioCode || goto :fail

git config --global user.name >nul || (
  set /p "N= Tu nombre: "
  git config --global user.name "!N!"
)
git config --global user.email >nul || (
  set /p "M= Tu correo de GitHub: "
  git config --global user.email "!M!"
)

if not exist "%CULTO_DIR%\.git" (
  echo  Descargando el juego. Si se abre GitHub, inicia sesion.
  git clone "%CULTO_REPO%" "%CULTO_DIR%" || (
    echo  No se pudo descargar. Has aceptado la invitacion de GitHub que llego por correo?
    goto :fail
  )
  call code --install-extension anthropic.claude-code
)
cd /d "%CULTO_DIR%" || goto :fail
if not exist node_modules\ws ( call npm install || goto :fail )

:menu
set "BR="
for /f "delims=" %%b in ('git branch --show-current') do set "BR=%%b"
echo.
echo  === CULT INC. === carpeta: %CULTO_DIR%
echo  Rama actual: !BR!
echo.
echo   1. Jugar / probar
echo   2. Empezar mi siguiente tarea
echo   3. Entregar mi tarea
echo   4. Traer lo ultimo de los demas a mi tarea
echo   5. Avisarme cuando alguien suba algo
echo   6. Salir
set "OP="
set /p "OP= Elige un numero: "
if "!OP!"=="1" goto :play
if "!OP!"=="2" goto :begin
if "!OP!"=="3" goto :deliver
if "!OP!"=="4" goto :update
if "!OP!"=="5" goto :watch
if "!OP!"=="6" exit
if not defined OP exit
goto :menu

:play
if defined CULTO_TEST goto :menu
start "CULT INC. - cierra esta ventana para parar" cmd /k npm run dev
timeout /t 3 >nul
start "" http://localhost:3456
goto :menu

:begin
git config culto.persona >nul && goto :prepare
set "P="
set /p "P= Eres A, B o C? Solo lo pregunto una vez: "
for %%x in (A B C) do if /i "!P!"=="%%x" git config culto.persona %%x
git config culto.persona >nul || ( echo  Escribe solo A, B o C. & goto :menu )
:prepare
chcp 65001 >nul
node scripts\tarea.mjs || goto :menu
call npm install
if defined CULTO_TEST goto :menu
<nul set /p "=/siguiente" | clip
echo.
echo  LISTO. En VS Code abre un chat NUEVO de Claude, pulsa Ctrl+V y Enter.
echo  Para las siguientes no hace falta este menu: chat nuevo y escribe /siguiente
call code "%CULTO_DIR%"
goto :menu

:watch
start "CULT INC. - avisos de GitHub" cmd /k "chcp 65001 >nul & node scripts\tarea.mjs vigila"
goto :menu

:deliver
if /i "!BR!"=="QA" ( echo  QA es la partida publica: no se toca. Empieza una tarea con la opcion 2. & goto :menu )
if "!BR!"=="main" ( echo  Estas en main. Primero empieza una tarea con la opcion 2. & goto :menu )
echo  Archivos cambiados:
git status --short
echo.
set "D="
set /p "D= Has probado el juego? Escribe que has hecho (vacio = cancelar): "
if not defined D goto :menu
set "D=!D:"=!"
git add -A
git diff --cached --quiet
if errorlevel 1 ( git commit -q -m "!BR!: !D!" || goto :menu )
git fetch origin || goto :menu
git merge --no-edit origin/main
if errorlevel 1 (
  echo  Hay un conflicto. Dile a Claude: resuelve el conflicto conservando ambos cambios y explicamelo.
  goto :menu
)
call npm install
echo  Pasando las pruebas con lo ultimo de todos...
call npm test > "%TEMP%\culto-pruebas.txt" 2>&1
if errorlevel 1 (
  findstr /b /c:"not ok" "%TEMP%\culto-pruebas.txt"
  echo  Hay pruebas que fallan: no se ha subido nada. Dile a Claude: pasa npm test y arregla lo que falla.
  goto :menu
)
git push origin HEAD:main || ( echo  No se pudo subir. Si alguien subio a la vez, repite la opcion 3. & goto :menu )
echo.
echo  ENTREGADO: ya esta en main. Avisa al grupo.
goto :menu

:update
call :clean || goto :menu
git fetch origin || goto :menu
git merge origin/main
if errorlevel 1 (
  echo  Hay un conflicto. Dile a Claude: resuelve el conflicto conservando ambos cambios y explicamelo.
  goto :menu
)
call npm install
echo  Al dia.
goto :menu

:need
where %1 >nul 2>nul && exit /b 0
echo  Instalando %2...
winget install -e --id %2 --accept-source-agreements --accept-package-agreements
where %1 >nul 2>nul && exit /b 0
echo  Falta %1. Si se acaba de instalar, cierra esta ventana y vuelve a abrir el archivo.
exit /b 1

:clean
set "SUCIO="
for /f "delims=" %%s in ('git status --porcelain') do set "SUCIO=1"
if not defined SUCIO exit /b 0
echo  Tienes cambios sin entregar. Usa antes la opcion 3.
exit /b 1

:fail
echo.
echo  No se ha podido terminar. Haz una foto de esta ventana y pide ayuda.
pause
exit
