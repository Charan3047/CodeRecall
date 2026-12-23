@echo off
setlocal
cd /d "%~dp0"
set "ROOT=%CD%"
set "J=%ProgramFiles%\Android\Android Studio\jbr\bin"
if defined JAVA_HOME set "J=%JAVA_HOME%\bin"
set "SDK=%USERPROFILE%\AppData\Local\Android\Sdk"
if defined ANDROID_HOME set "SDK=%ANDROID_HOME%"
set "B=%SDK%\build-tools\35.0.0"
set "P=%SDK%\platforms\android-35\android.jar"
set "SRC=%ROOT%\app\src\main"
if not exist "%J%\javac.exe" goto missing
if not exist "%B%\aapt2.exe" goto missing
if not exist "%P%" goto missing
if not exist build mkdir build
cd /d "%ROOT%\build" || goto fail
if not exist classes mkdir classes
echo [1/5] Compiling Android resources
"%B%\aapt2.exe" compile --dir "%SRC%\res" -o res.zip || goto fail
"%B%\aapt2.exe" link --min-sdk-version 24 --target-sdk-version 35 --manifest "%ROOT%\tools\AndroidManifest.xml" -I "%P%" -A "%SRC%\assets" -o unsigned.apk res.zip || goto fail
echo [2/5] Compiling Android activity
"%J%\javac.exe" --release 17 -encoding UTF-8 -classpath "%P%" -d classes "%SRC%\java\com\teja\coderecall\MainActivity.java" || goto fail
"%J%\jar.exe" cf main.jar -C classes . || goto fail
"%J%\java.exe" -cp "%B%\lib\d8.jar" com.android.tools.r8.D8 --lib "%P%" --min-api 24 --output . main.jar || goto fail
echo [3/5] Packaging app
"%J%\jar.exe" uf unsigned.apk classes.dex || goto fail
"%B%\zipalign.exe" -f -p 4 unsigned.apk aligned.apk || goto fail
echo [4/5] Signing a local test APK
if exist "%ROOT%\.local-debug.jks" goto sign
"%J%\keytool.exe" -genkeypair -alias androiddebugkey -keystore "%ROOT%\.local-debug.jks" -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=CodeRecall Local Debug,O=Android,C=IN" || goto fail
:sign
"%J%\java.exe" -jar "%B%\lib\apksigner.jar" sign --ks "%ROOT%\.local-debug.jks" --ks-pass pass:android --key-pass pass:android --v4-signing-enabled false --out "%ROOT%\CodeRecall.apk" aligned.apk || goto fail
echo [5/5] Verifying APK
"%J%\java.exe" -jar "%B%\lib\apksigner.jar" verify --verbose --min-sdk-version 24 "%ROOT%\CodeRecall.apk" || goto fail
"%B%\zipalign.exe" -c 4 "%ROOT%\CodeRecall.apk" || goto fail
echo Ready: "%ROOT%\CodeRecall.apk"
if not defined AUTO_BUILD pause
exit /b 0
:missing
echo Install JDK 17 or 21, Android SDK Platform 35 and Build Tools 35.0.0.
:fail
echo Build stopped. Check the error above before installing.
if not defined AUTO_BUILD pause
exit /b 1
