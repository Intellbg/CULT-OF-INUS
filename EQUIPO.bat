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
echo   2. Empezar una tarea
echo   3. Entregar mi tarea
echo   4. Traer lo ultimo de los demas a mi tarea
echo   5. Salir
set "OP="
set /p "OP= Elige un numero: "
if "!OP!"=="1" goto :play
if "!OP!"=="2" goto :begin
if "!OP!"=="3" goto :deliver
if "!OP!"=="4" goto :update
if "!OP!"=="5" exit
if not defined OP exit
goto :menu

:play
if defined CULTO_TEST goto :menu
start "CULT INC. - cierra esta ventana para parar" cmd /k npm start
timeout /t 3 >nul
start "" http://localhost:3456
goto :menu

:begin
call :clean || goto :menu
git switch main || goto :menu
git pull --ff-only || goto :menu
if not exist TAREAS.md (
  echo  La base todavia no esta en GitHub. Pide al anfitrion que la suba.
  goto :menu
)
echo.
echo  Tareas pendientes:
for /f "tokens=2 delims=:." %%c in ('chcp') do set "CP=%%c"
chcp 65001 >nul
for /f "tokens=2 delims=*" %%t in ('findstr /c:"- [ ]" TAREAS.md') do echo    %%t
chcp !CP! >nul
set "T="
set /p "T= Que tarea haces? Ejemplo B1: "
set "OK="
for %%x in (A1 A2 A3 B1 B2 B3 C1 C2 C3) do if /i "!T!"=="%%x" set "OK=%%x"
if not defined OK ( echo  Esa tarea no existe. & goto :menu )
set "T=!OK!"
set "P=!T:~0,1!"
call npm install
git show-ref --verify --quiet "refs/heads/tarea-!T!"
if errorlevel 1 ( git switch -c "tarea-!T!" || goto :menu ) else ( git switch "tarea-!T!" || goto :menu )
(
  echo Soy la persona !P!. Lee CLAUDE.md, DISENO.md y TAREAS.md.
  echo Haz solo la tarea !T!, en la rama en la que estoy.
  echo Toca solo los archivos de !P!. Si necesitas otro, para y dimelo.
  echo Antes de programar, explicame el plan en 5 lineas sencillas.
  echo Al acabar, pasa npm test y dime como probarlo jugando.
) > "%TEMP%\culto-mensaje.txt"
clip < "%TEMP%\culto-mensaje.txt"
echo.
echo  LISTO. En VS Code abre un chat NUEVO de Claude y pulsa Ctrl+V: el mensaje ya esta copiado.
call code "%CULTO_DIR%"
goto :menu

:deliver
if "!BR!"=="main" ( echo  Estas en main. Primero empieza una tarea con la opcion 2. & goto :menu )
echo  Pasando las pruebas...
call npm test > "%TEMP%\culto-pruebas.txt" 2>&1
if errorlevel 1 (
  findstr /b /c:"not ok" "%TEMP%\culto-pruebas.txt"
  echo  Hay pruebas que fallan: no se ha subido nada. Dile a Claude: pasa npm test y arregla lo que falla.
  goto :menu
)
echo  Pruebas correctas. Archivos cambiados:
git status --short
echo.
set "D="
set /p "D= Has probado el juego? Escribe que has hecho (vacio = cancelar): "
if not defined D goto :menu
set "D=!D:"=!"
git add -A
git diff --cached --quiet
if errorlevel 1 ( git commit -q -m "!BR!: !D!" || goto :menu )
git push -u origin HEAD || ( echo  No se pudo subir. Copia el error y pegaselo a Claude. & goto :menu )
echo.
echo  SUBIDO. En la pagina que se abre pulsa Create pull request y avisa al grupo.
if not defined CULTO_TEST start "" "%WEB%/compare/main...!BR!?expand=1"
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
