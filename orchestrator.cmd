@echo off
setlocal EnableExtensions

set "APP_NAME=GSK Cold-Chain Warehouse Orchestrator"
set "ROOT_DIR=%~dp0"
set "PID_FILE=%ROOT_DIR%.dev-server.pid"
set "RUNNER_FILE=%ROOT_DIR%.dev-server-runner.cmd"
set "OUT_LOG=%ROOT_DIR%dev-server.log"
set "ERR_LOG=%ROOT_DIR%dev-server.err.log"
set "PORT=3000"

if "%~1"=="" call :menu & exit /b %ERRORLEVEL%

if /I "%~1"=="start" call :start & exit /b %ERRORLEVEL%
if /I "%~1"=="launch" call :app_launch & exit /b %ERRORLEVEL%
if /I "%~1"=="stop" call :stop & exit /b %ERRORLEVEL%
if /I "%~1"=="restart" call :restart & exit /b %ERRORLEVEL%
if /I "%~1"=="status" call :status & exit /b %ERRORLEVEL%
if /I "%~1"=="open" call :open & exit /b %ERRORLEVEL%
if /I "%~1"=="kill-port" call :kill_port & exit /b %ERRORLEVEL%
call :usage
exit /b %ERRORLEVEL%

:start
call :is_running
if "%RUNNING%"=="1" (
  echo %APP_NAME% is already running on http://localhost:%PORT%
  echo PID: %PID%
  exit /b 0
)

call :is_port_busy
if "%PORT_BUSY%"=="1" (
  echo Port %PORT% is already in use by PID %PORT_PID%.
  echo Run "orchestrator.cmd kill-port" only if this is the dev server you want to terminate.
  exit /b 1
)

if not exist "%ROOT_DIR%node_modules\" (
  echo Installing dependencies...
  pushd "%ROOT_DIR%" >nul
  call npm install
  if errorlevel 1 (
    popd >nul
    echo npm install failed.
    exit /b 1
  )
  popd >nul
)

echo Launching %APP_NAME%...
break > "%OUT_LOG%"
break > "%ERR_LOG%"
(
  echo @echo off
  echo cd /d "%ROOT_DIR%"
  echo call npm run dev 1^>^> "%OUT_LOG%" 2^>^> "%ERR_LOG%"
) > "%RUNNER_FILE%"

for /f "usebackq delims=" %%P in (`powershell -NoProfile -ExecutionPolicy Bypass -Command "$runner = (Resolve-Path '%RUNNER_FILE%').Path; $root = (Resolve-Path '%ROOT_DIR%').Path; $arg = '/d /c call ' + [char]34 + $runner + [char]34; $p = Start-Process -FilePath 'cmd.exe' -ArgumentList $arg -WorkingDirectory $root -WindowStyle Hidden -PassThru; $p.Id"`) do set "PID=%%P"

if "%PID%"=="" (
  echo Could not launch the dev server.
  exit /b 1
)

>"%PID_FILE%" echo %PID%
echo Started on http://localhost:%PORT%
echo PID: %PID%
echo Logs: "%OUT_LOG%"
echo Errors: "%ERR_LOG%"
exit /b 0

:app_launch
call :start
if errorlevel 1 (
  pause
  exit /b 1
)
call :open
exit /b 0

:stop
call :is_running
if not "%RUNNING%"=="1" (
  if exist "%PID_FILE%" del "%PID_FILE%" >nul 2>nul
  echo %APP_NAME% is not running from this launcher.
  exit /b 0
)

echo Stopping %APP_NAME%...
taskkill /PID %PID% /T /F >nul 2>nul
if errorlevel 1 (
  echo Could not stop PID %PID%.
  exit /b 1
)

del "%PID_FILE%" >nul 2>nul
del "%RUNNER_FILE%" >nul 2>nul
echo Stopped.
exit /b 0

:restart
call :stop
call :start
exit /b %ERRORLEVEL%

:status
call :is_running
if "%RUNNING%"=="1" (
  echo Running: http://localhost:%PORT%
  echo PID: %PID%
  exit /b 0
)

call :is_port_busy
if "%PORT_BUSY%"=="1" (
  echo Port %PORT% is in use by PID %PORT_PID%, but it was not started by this launcher.
  exit /b 1
)

echo Not running from this launcher.
exit /b 1

:open
start "" "http://localhost:%PORT%"
exit /b 0

:kill_port
call :is_port_busy
if not "%PORT_BUSY%"=="1" (
  echo No process is listening on port %PORT%.
  exit /b 0
)

echo Terminating PID %PORT_PID% on port %PORT%...
taskkill /PID %PORT_PID% /T /F >nul 2>nul
if errorlevel 1 (
  echo Could not terminate PID %PORT_PID%.
  exit /b 1
)
if exist "%PID_FILE%" del "%PID_FILE%" >nul 2>nul
if exist "%RUNNER_FILE%" del "%RUNNER_FILE%" >nul 2>nul
echo Terminated.
exit /b 0

:is_running
set "RUNNING=0"
set "PID="
if not exist "%PID_FILE%" exit /b 0
set /p PID=<"%PID_FILE%"
if "%PID%"=="" exit /b 0
tasklist /FI "PID eq %PID%" 2>nul | findstr /R /C:"^[^ ]" | findstr /C:"%PID%" >nul
if not errorlevel 1 set "RUNNING=1"
exit /b 0

:is_port_busy
set "PORT_BUSY=0"
set "PORT_PID="
for /f "usebackq delims=" %%P in (`powershell -NoProfile -ExecutionPolicy Bypass -Command "$c = Get-NetTCPConnection -LocalPort %PORT% -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1; if ($c) { $c.OwningProcess }"`) do set "PORT_PID=%%P"
if not "%PORT_PID%"=="" set "PORT_BUSY=1"
exit /b 0

:menu
cls
echo.
echo %APP_NAME%
echo.
call :is_running
if "%RUNNING%"=="1" (
  echo Status: Running on http://localhost:%PORT%  PID: %PID%
) else (
  call :is_port_busy
  if "%PORT_BUSY%"=="1" (
    echo Status: Port %PORT% is busy by PID %PORT_PID%
  ) else (
    echo Status: Not running
  )
)
echo.
echo   1. Launch app
echo   2. Stop app
echo   3. Restart app
echo   4. Open browser
echo   5. Show status
echo   6. Kill port %PORT%
echo   0. Exit
echo.
set /p "CHOICE=Choose an option: "
if "%CHOICE%"=="1" (
  call :app_launch
  goto menu_pause
)
if "%CHOICE%"=="2" (
  call :stop
  goto menu_pause
)
if "%CHOICE%"=="3" (
  call :restart
  goto menu_pause
)
if "%CHOICE%"=="4" (
  call :open
  goto menu_pause
)
if "%CHOICE%"=="5" (
  call :status
  goto menu_pause
)
if "%CHOICE%"=="6" (
  call :kill_port
  goto menu_pause
)
if "%CHOICE%"=="0" exit /b 0
echo Invalid option.
goto menu_pause

:menu_pause
echo.
pause
goto menu

:usage
echo.
echo %APP_NAME%
echo.
echo Usage:
echo   orchestrator.cmd          Open the launch/stop menu
echo   orchestrator.cmd launch   Launch app and open the browser
echo   orchestrator.cmd start     Launch npm run dev in the background
echo   orchestrator.cmd stop      Terminate the launched dev server
echo   orchestrator.cmd restart   Stop, then start again
echo   orchestrator.cmd status    Show whether the launcher PID is running
echo   orchestrator.cmd open      Open http://localhost:%PORT%
echo   orchestrator.cmd kill-port Terminate whichever process is listening on port %PORT%
echo.
exit /b 1
