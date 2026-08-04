@echo off
setlocal EnableExtensions EnableDelayedExpansion

rem ============================================================================
rem Food Delivery Platform - local shutdown script
rem
rem Usage:
rem   stop-all.cmd          Stop every backend service and the web UI
rem   stop-all.cmd --check  Show the running platform processes without stopping
rem ============================================================================

set "CHECK_ONLY=false"
set "STOPPED_COUNT=0"
set "FAILED_COUNT=0"
set "RUNNING_COUNT=0"

if /I "%~1"=="--check" set "CHECK_ONLY=true"

echo Checking Food Delivery Platform ports...
echo.

rem Infrastructure, business-service, and UI ports used by the local profile.
for %%P in (8761 8888 8080 8092 8082 8083 8084 8085 8086 8087 8088 5173) do (
    call :inspect_port %%P
)

if "%CHECK_ONLY%"=="true" (
    echo.
    if "!RUNNING_COUNT!"=="0" (
        echo No platform applications are currently listening.
    ) else (
        echo !RUNNING_COUNT! platform process^(es^) are currently listening.
        echo Run stop-all.cmd without --check to stop them.
    )
    exit /b 0
)

if "!RUNNING_COUNT!"=="0" (
    echo No platform applications were running.
    exit /b 0
)

echo.
echo Waiting for processes to release their ports...
powershell.exe -NoProfile -Command "Start-Sleep -Seconds 3"

call :verify_ports_released
if errorlevel 1 exit /b 1

echo.
echo ============================================================
echo All Food Delivery Platform applications have been stopped.
echo Process trees stopped: !STOPPED_COUNT!
echo ============================================================
exit /b 0


:inspect_port
set "TARGET_PORT=%~1"
set "PORT_FOUND=false"

for /F "tokens=5" %%I in ('netstat.exe -ano -p tcp ^| findstr.exe /R /C:":%TARGET_PORT% .*LISTENING"') do (
    set "PORT_FOUND=true"
    call :handle_process %%I %TARGET_PORT%
)

exit /b 0


:handle_process
set "TARGET_PID=%~1"
set "TARGET_PORT=%~2"
set "PROCESS_NAME="

rem IPv4 and IPv6 listeners can report the same PID. Process each PID only once.
if defined SEEN_PID_%TARGET_PID% exit /b 0
set "SEEN_PID_%TARGET_PID%=true"
set /A RUNNING_COUNT+=1

for /F "tokens=1 delims=," %%N in ('tasklist.exe /FI "PID eq %TARGET_PID%" /FO CSV /NH') do (
    set "PROCESS_NAME=%%~N"
)

if not defined PROCESS_NAME set "PROCESS_NAME=unknown process"

if "%CHECK_ONLY%"=="true" (
    echo Port %TARGET_PORT%: !PROCESS_NAME! ^(PID %TARGET_PID%^)
    exit /b 0
)

echo Stopping port %TARGET_PORT%: !PROCESS_NAME! ^(PID %TARGET_PID%^)...
taskkill.exe /PID %TARGET_PID% /T /F >nul 2>&1

if errorlevel 1 (
    echo ERROR: Could not stop PID %TARGET_PID% on port %TARGET_PORT%.
    set /A FAILED_COUNT+=1
) else (
    set /A STOPPED_COUNT+=1
)

exit /b 0


:verify_ports_released
set "PORTS_STILL_ACTIVE=0"

for %%P in (8761 8888 8080 8092 8082 8083 8084 8085 8086 8087 8088 5173) do (
    netstat.exe -ano -p tcp | findstr.exe /R /C:":%%P .*LISTENING" >nul
    if not errorlevel 1 (
        echo ERROR: Port %%P is still listening.
        set /A PORTS_STILL_ACTIVE+=1
    )
)

if not "!FAILED_COUNT!"=="0" (
    echo ERROR: !FAILED_COUNT! process tree^(s^) could not be stopped.
    exit /b 1
)

if not "!PORTS_STILL_ACTIVE!"=="0" (
    echo ERROR: !PORTS_STILL_ACTIVE! platform port^(s^) remain active.
    exit /b 1
)

exit /b 0
