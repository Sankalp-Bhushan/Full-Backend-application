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

rem ==========================================================================================================================
rem Email generation (forgot/reset password)
rem
rem Gmail requires 2-Step Verification and a 16-character Google App Password.
rem Uncomment the credential lines and replace the example values for local use.
rem Do not commit real passwords or secrets to source control.
rem ============================================================================
if not defined MAIL_HOST set "MAIL_HOST=smtp.gmail.com"
if not defined MAIL_PORT set "MAIL_PORT=587"
if not defined MAIL_SMTP_AUTH set "MAIL_SMTP_AUTH=true"
if not defined MAIL_STARTTLS set "MAIL_STARTTLS=true"
rem set "MAIL_USERNAME=your-email@gmail.com"
rem set "MAIL_PASSWORD=your-16-character-google-app-password"
rem set "APP_MAIL_FROM=your-email@gmail.com"
if not defined APP_FRONTEND_URL set "APP_FRONTEND_URL=http://localhost:5173"

rem ============================================================================
rem Google sign in (OAuth2 / OpenID Connect)
rem
rem Create a Google OAuth client of type "Web application" and configure:
rem   Authorized JavaScript origin: http://localhost:5173
rem   Authorized redirect URI:      http://localhost:8080/login/oauth2/code/google
rem Uncomment the lines below and replace the example values for local use.
rem Do not commit real OAuth credentials to source control.
rem ============================================================================
rem set "GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com"
rem set "GOOGLE_CLIENT_SECRET=your-google-client-secret"

rem ============================================================================
REM define password values when running the application from powershell
REM $env:MAIL_USERNAME='your-email@gmail.com'
REM $env:MAIL_PASSWORD='your-google-app-password'
REM $env:APP_MAIL_FROM='your-email@gmail.com'

REM $env:GOOGLE_CLIENT_ID='your-client-id.apps.googleusercontent.com'
REM $env:GOOGLE_CLIENT_SECRET='your-google-client-secret'

REM .\start-all.cmd

rem ==========================================================================================================================

rem Internal worker modes are launched in separate minimized windows.
if /I "%~1"=="--backend" goto run_backend
if /I "%~1"=="--ui" goto run_ui

if not exist "%LOG_DIRECTORY%" mkdir "%LOG_DIRECTORY%"
set "LAUNCHER_LOG=%LOG_DIRECTORY%\launcher.log"
> "%LAUNCHER_LOG%" echo [%date% %time%] Food Delivery Platform launcher started.
>> "%LAUNCHER_LOG%" echo Command: %~nx0 %*

call :validate_prerequisites
if errorlevel 1 (
    >> "%LAUNCHER_LOG%" echo [%date% %time%] Prerequisite validation failed.
    exit /b 1
)
>> "%LAUNCHER_LOG%" echo [%date% %time%] Prerequisite validation passed.

call :validate_ports
if errorlevel 1 (
    >> "%LAUNCHER_LOG%" echo [%date% %time%] Port validation failed.
    exit /b 1
)
>> "%LAUNCHER_LOG%" echo [%date% %time%] Port validation passed.

if /I "%~1"=="--check" (
    echo.
    echo Validation successful. The project is ready to start.
    >> "%LAUNCHER_LOG%" echo [%date% %time%] Check completed successfully; no services were started.
    exit /b 0
)

echo.
echo Starting the Food Delivery Platform...
echo Logs will be written to: %LOG_DIRECTORY%
echo.

rem Install the parent POM and shared library needed by independently run modules.
call :prepare_shared_modules
if errorlevel 1 (
    >> "%LAUNCHER_LOG%" echo [%date% %time%] Shared Maven module preparation failed.
    exit /b 1
)
>> "%LAUNCHER_LOG%" echo [%date% %time%] Shared Maven modules are ready.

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
echo Auth Service:   http://localhost:8092
echo User Service:   http://localhost:8082
echo Restaurant:     http://localhost:8083
echo Menu Service:   http://localhost:8084
echo Order Service:  http://localhost:8085
echo Delivery:       http://localhost:8086
echo Notification:   http://localhost:8087
echo SMS Service:    http://localhost:8088
echo Gateway Swagger: http://localhost:8080/swagger-ui.html
echo Logs:           %LOG_DIRECTORY%
echo ============================================================
echo.
>> "%LAUNCHER_LOG%" echo [%date% %time%] All applications are live.
>> "%LAUNCHER_LOG%" echo ============================================================
>> "%LAUNCHER_LOG%" echo Application endpoints
>> "%LAUNCHER_LOG%" echo ============================================================
>> "%LAUNCHER_LOG%" echo Web UI:          http://localhost:5173
>> "%LAUNCHER_LOG%" echo API Gateway:     http://localhost:8080
>> "%LAUNCHER_LOG%" echo Gateway Swagger: http://localhost:8080/swagger-ui.html
>> "%LAUNCHER_LOG%" echo Eureka:          http://localhost:8761
>> "%LAUNCHER_LOG%" echo Config Service:  http://localhost:8888
>> "%LAUNCHER_LOG%" echo Auth Service:    http://localhost:8092
>> "%LAUNCHER_LOG%" echo Auth Swagger:    http://localhost:8092/swagger-ui/index.html
>> "%LAUNCHER_LOG%" echo User Service:    http://localhost:8082
>> "%LAUNCHER_LOG%" echo Restaurant:      http://localhost:8083
>> "%LAUNCHER_LOG%" echo Menu Service:    http://localhost:8084
>> "%LAUNCHER_LOG%" echo Order Service:   http://localhost:8085
>> "%LAUNCHER_LOG%" echo Delivery:        http://localhost:8086
>> "%LAUNCHER_LOG%" echo Notification:    http://localhost:8087
>> "%LAUNCHER_LOG%" echo SMS Service:     http://localhost:8088
>> "%LAUNCHER_LOG%" echo Logs directory:  %LOG_DIRECTORY%
>> "%LAUNCHER_LOG%" echo ============================================================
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

if not defined MAIL_USERNAME echo WARNING: MAIL_USERNAME is not configured; reset emails will not be sent.
if not defined MAIL_PASSWORD echo WARNING: MAIL_PASSWORD is not configured; reset emails will not be sent.
if not defined GOOGLE_CLIENT_ID echo WARNING: GOOGLE_CLIENT_ID is not configured; Google sign in will not work.
if not defined GOOGLE_CLIENT_SECRET echo WARNING: GOOGLE_CLIENT_SECRET is not configured; Google sign in will not work.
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
>> "%LAUNCHER_LOG%" echo [%date% %time%] Launching %~1 ^(%~2, profile %~3^).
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
    >> "%LAUNCHER_LOG%" echo [%date% %time%] %APPLICATION_NAME% readiness check failed on port %APPLICATION_PORT%.
    exit /b 1
)

echo %APPLICATION_NAME% is ready.
>> "%LAUNCHER_LOG%" echo [%date% %time%] %APPLICATION_NAME% is ready on port %APPLICATION_PORT%.
exit /b 0


:run_backend
set "MODULE_NAME=%~2"
set "ACTIVE_PROFILE_LIST=%~3"

if not defined MODULE_NAME (
    if not exist "%LOG_DIRECTORY%" mkdir "%LOG_DIRECTORY%"
    >> "%LOG_DIRECTORY%\launcher.log" echo [%date% %time%] ERROR: Backend worker started without a module name.
    exit /b 2
)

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
