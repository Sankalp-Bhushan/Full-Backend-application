@echo off
setlocal EnableExtensions

rem ============================================================================
rem Food Delivery Platform - local startup script
rem
rem Usage:
rem   start-all.cmd          Start every backend service and the web UI
rem   start-all.cmd --check  Validate prerequisites and ports without starting
rem ============================================================================

set "PROJECT_ROOT=%~dp0"
set "JAVA_HOME=%PROJECT_ROOT%tools\jdk-21.0.11"
set "MAVEN_HOME=%PROJECT_ROOT%tools\apache-maven-3.9.16"
set "PATH=%JAVA_HOME%\bin;%MAVEN_HOME%\bin;%PATH%"
set "MAVEN_COMMAND=%MAVEN_HOME%\bin\mvn.cmd"
set "LOG_DIRECTORY=%PROJECT_ROOT%logs"
set "SCRIPT_FILE=%~f0"

rem Internal worker modes are launched in separate minimized windows.
if /I "%~1"=="--backend" goto run_backend
if /I "%~1"=="--ui" goto run_ui

call :validate_prerequisites
if errorlevel 1 exit /b 1

call :validate_ports
if errorlevel 1 exit /b 1

if /I "%~1"=="--check" (
    echo.
    echo Validation successful. The project is ready to start.
    exit /b 0
)

echo.
echo Starting the Food Delivery Platform...
echo Logs will be written to: %LOG_DIRECTORY%
echo.

rem Install the parent POM and shared library needed by independently run modules.
call :prepare_shared_modules
if errorlevel 1 exit /b 1

rem Infrastructure services must be ready before dependent services start.
call :start_backend "Config Service" "config-service" "native,local"
call :wait_ready "Config Service" 8888 180 "/actuator/health"
if errorlevel 1 exit /b 1

call :start_backend "Discovery Service" "discovery-service" "local"
call :wait_ready "Discovery Service" 8761 180 "/actuator/health"
if errorlevel 1 exit /b 1

call :start_backend "API Gateway" "api-gateway" "local"
call :wait_ready "API Gateway" 8080 180 "/actuator/health"
if errorlevel 1 exit /b 1

rem Business services can boot concurrently after the infrastructure is ready.
call :start_backend "Auth Service" "auth-service" "local"
call :start_backend "User Service" "user-service" "local"
call :start_backend "Restaurant Service" "restaurant-service" "local"
call :start_backend "Menu Service" "menu-service" "local"
call :start_backend "Order Service" "order-service" "local"
call :start_backend "Delivery Service" "delivery-service" "local"
call :start_backend "Notification Service" "notification-service" "local"
call :start_backend "SMS Service" "sms-service" "local"

call :wait_ready "Auth Service" 8092 180 "/actuator/health"
if errorlevel 1 exit /b 1
call :wait_ready "User Service" 8082 180 "/actuator/health"
if errorlevel 1 exit /b 1
call :wait_ready "Restaurant Service" 8083 180 "/actuator/health"
if errorlevel 1 exit /b 1
call :wait_ready "Menu Service" 8084 180 "/actuator/health"
if errorlevel 1 exit /b 1
call :wait_ready "Order Service" 8085 180 "/actuator/health"
if errorlevel 1 exit /b 1
call :wait_ready "Delivery Service" 8086 180 "/actuator/health"
if errorlevel 1 exit /b 1
call :wait_ready "Notification Service" 8087 180 "/actuator/health"
if errorlevel 1 exit /b 1
call :wait_ready "SMS Service" 8088 180 "/actuator/health"
if errorlevel 1 exit /b 1

call :start_ui
call :wait_ready "Web UI" 5173 120 "/"
if errorlevel 1 exit /b 1

echo.
echo ============================================================
echo All applications are live.
echo ============================================================
echo Web UI:         http://localhost:5173
echo API Gateway:    http://localhost:8080
echo Eureka:         http://localhost:8761
echo Config Service: http://localhost:8888
echo Logs:           %LOG_DIRECTORY%
echo ============================================================
echo.
exit /b 0


:validate_prerequisites
echo Validating local development tools...

if not exist "%JAVA_HOME%\bin\java.exe" (
    echo ERROR: Bundled Java was not found at "%JAVA_HOME%".
    exit /b 1
)

if not exist "%MAVEN_COMMAND%" (
    echo ERROR: Bundled Maven was not found at "%MAVEN_HOME%".
    exit /b 1
)

if not exist "%PROJECT_ROOT%web-ui\package.json" (
    echo ERROR: Web UI package.json was not found.
    exit /b 1
)

where node.exe >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not available on PATH.
    exit /b 1
)

where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm is not available on PATH.
    exit /b 1
)

if not exist "%LOG_DIRECTORY%" mkdir "%LOG_DIRECTORY%"

echo Java: %JAVA_HOME%
echo Maven: %MAVEN_HOME%
echo Node and npm: available
exit /b 0


:validate_ports
echo Checking that application ports are available...

for %%P in (8761 8888 8080 8092 8082 8083 8084 8085 8086 8087 8088 5173) do (
    call :require_port_free %%P
    if errorlevel 1 exit /b 1
)

echo Required ports: available
exit /b 0


:require_port_free
netstat -ano -p tcp | findstr /R /C:":%~1 .*LISTENING" >nul
if not errorlevel 1 (
    echo ERROR: Port %~1 is already in use. Stop the existing process and retry.
    exit /b 1
)
exit /b 0


:start_backend
echo Starting %~1...
start "%~1" /min "%ComSpec%" /d /c ""%SCRIPT_FILE%" --backend "%~2" "%~3""
exit /b 0


:prepare_shared_modules
set "BUILD_LOG=%LOG_DIRECTORY%\startup-build.log"

echo Preparing shared Maven modules...
call "%MAVEN_COMMAND%" -q -Plocal -f "%PROJECT_ROOT%pom.xml" -pl platform-common -am install -DskipTests > "%BUILD_LOG%" 2>&1

if errorlevel 1 (
    echo ERROR: Shared Maven modules could not be prepared.
    echo Review "%BUILD_LOG%".
    exit /b 1
)

echo Shared Maven modules are ready.
exit /b 0


:start_ui
echo Starting Web UI...
start "Web UI" /min "%ComSpec%" /d /c ""%SCRIPT_FILE%" --ui"
exit /b 0


:wait_ready
set "APPLICATION_NAME=%~1"
set "APPLICATION_PORT=%~2"
set "TIMEOUT_SECONDS=%~3"
set "HEALTH_PATH=%~4"

echo Waiting for %APPLICATION_NAME% on port %APPLICATION_PORT%...
powershell.exe -NoProfile -Command "$deadline = (Get-Date).AddSeconds(%TIMEOUT_SECONDS%); while ((Get-Date) -lt $deadline) { try { $response = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:%APPLICATION_PORT%%HEALTH_PATH%' -TimeoutSec 2; if ($response.StatusCode -ge 200) { exit 0 } } catch { if ($null -ne $_.Exception.Response) { exit 0 } }; Start-Sleep -Milliseconds 750 }; exit 1"

if errorlevel 1 (
    echo ERROR: %APPLICATION_NAME% did not become ready within %TIMEOUT_SECONDS% seconds.
    echo Review its log in "%LOG_DIRECTORY%".
    exit /b 1
)

echo %APPLICATION_NAME% is ready.
exit /b 0


:run_backend
set "MODULE_NAME=%~2"
set "ACTIVE_PROFILE_LIST=%~3"
set "MODULE_LOG=%LOG_DIRECTORY%\%MODULE_NAME%.log"

if not exist "%LOG_DIRECTORY%" mkdir "%LOG_DIRECTORY%"

echo [%date% %time%] Starting %MODULE_NAME% with profile %ACTIVE_PROFILE_LIST% > "%MODULE_LOG%"
call "%MAVEN_COMMAND%" -q -Plocal -f "%PROJECT_ROOT%%MODULE_NAME%\pom.xml" spring-boot:run "-Dspring-boot.run.profiles=%ACTIVE_PROFILE_LIST%" >> "%MODULE_LOG%" 2>&1
set "BACKEND_EXIT_CODE=%ERRORLEVEL%"

if not "%BACKEND_EXIT_CODE%"=="0" (
    echo [%date% %time%] %MODULE_NAME% exited with code %BACKEND_EXIT_CODE%. >> "%MODULE_LOG%"
)

exit /b %BACKEND_EXIT_CODE%


:run_ui
set "UI_LOG=%LOG_DIRECTORY%\web-ui.log"

if not exist "%LOG_DIRECTORY%" mkdir "%LOG_DIRECTORY%"
pushd "%PROJECT_ROOT%web-ui"

echo [%date% %time%] Starting Web UI > "%UI_LOG%"

if not exist "node_modules" (
    echo Installing Web UI dependencies... >> "%UI_LOG%"
    call npm.cmd install >> "%UI_LOG%" 2>&1
    if errorlevel 1 (
        echo Web UI dependency installation failed. >> "%UI_LOG%"
        popd
        exit /b 1
    )
)

call npm.cmd run dev -- --host 0.0.0.0 >> "%UI_LOG%" 2>&1
set "UI_EXIT_CODE=%ERRORLEVEL%"
popd
exit /b %UI_EXIT_CODE%
