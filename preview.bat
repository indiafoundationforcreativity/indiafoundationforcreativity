@echo off
title IFC website preview - close this window to stop
cd /d "%~dp0"
set PORT=8123

python --version >nul 2>&1
if not errorlevel 1 goto usepython
py --version >nul 2>&1
if not errorlevel 1 goto usepy
where npx >nul 2>&1
if not errorlevel 1 goto usenode

echo Python and Node.js were not found, so the site will open directly from the folder.
start "" "%~dp0index.html"
pause
exit /b

:usepython
call :openbrowser
python -m http.server %PORT% --bind 127.0.0.1
goto done

:usepy
call :openbrowser
py -m http.server %PORT% --bind 127.0.0.1
goto done

:usenode
call :openbrowser
call npx --yes http-server . -p %PORT% -a 127.0.0.1 -c-1
goto done

:openbrowser
echo Opening http://localhost:%PORT%
echo If the page does not load at first, wait a few seconds and refresh.
start "" /min cmd /c "timeout /t 3 >nul & start http://localhost:%PORT%"
exit /b

:done
echo.
echo The preview has stopped.
pause
