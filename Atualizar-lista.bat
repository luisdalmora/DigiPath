@echo off
setlocal
pushd "%~dp0"
where py >nul 2>nul
if errorlevel 1 goto python
py -3 -c "import sys;sys.exit(sys.version_info < (3,9))" >nul 2>nul
if errorlevel 1 goto python
py -3 -X utf8 -c "from baixar import atualizar;atualizar();print('Lista atualizada.')"
goto fim
:python
python -c "import sys;sys.exit(sys.version_info < (3,9))" >nul 2>nul
if errorlevel 1 goto falta
python -X utf8 -c "from baixar import atualizar;atualizar();print('Lista atualizada.')"
goto fim
:falta
echo Instale Python 3.9 ou superior em python.org e marque Add Python to PATH.
:fim
pause
popd
