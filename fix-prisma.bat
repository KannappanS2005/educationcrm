@echo off
echo Stopping any running node processes...
taskkill /F /IM node.exe >nul 2>&1

echo Cleaning up project...
rmdir /s /q node_modules
rmdir /s /q .next

echo Reinstalling dependencies...
call npm install

echo Regenerating database client...
call npx prisma generate

echo "Done! Please run 'npm run dev' to start the server."
pause
