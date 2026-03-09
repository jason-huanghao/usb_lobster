' Lobster Launcher Windows VBScript
' This script runs the Windows launcher without showing the console window

Option Explicit

' Constants
Dim APP_NAME, SCRIPT_DIR, NODE_PATH, DEPLOYMENT_MODE
Dim USB_STATUS, SYSTEM_INFO

APP_NAME = "启动龙虾"
SCRIPT_DIR = Left(WScript.ScriptFullName, InStrRev(WScript.ScriptFullName, "\"))

' Hide console window
CreateObject("WScript.Shell").Run "cmd /c title " & APP_NAME & " && exit", 0, True

' Log function
Sub Log(message)
    On Error Resume Next
    Dim fso, logFile
    Set fso = CreateObject("Scripting.FileSystemObject")
    Set logFile = fso.OpenTextFile(SCRIPT_DIR & "launcher.log", 8, True)
    If Not logFile Is Nothing Then
        logFile.WriteLine Now() & " - " & message
        logFile.Close
    End If
End Sub

' Node.js detection function
Function GetNodePath()
    On Error Resume Next
    Dim shell, nodePath
    
    Set shell = CreateObject("WScript.Shell")
    
    ' Check if Node.js is in PATH
    nodePath = shell.RegRead("HKLM\SOFTWARE\Node.js\InstallPath")
    If Err.Number <> 0 Then
        ' Try default installation paths
        Dim paths
        paths = Array( _
            "C:\Program Files\nodejs\node.exe", _
            "C:\Program Files (x86)\nodejs\node.exe", _
            "C:\nodejs\node.exe" _
        )
        
        For Each path In paths
            If CreateObject("Scripting.FileSystemObject").FileExists(path) Then
                GetNodePath = path
                Exit Function
            End If
        Next
    Else
        GetNodePath = nodePath & "\node.exe"
    End If
    
    If Err.Number <> 0 Then
        Log "Node.js not found"
        GetNodePath = ""
    End If
End Function

' Check if Node.js is available
NODE_PATH = GetNodePath()
If NODE_PATH = "" Then
    Log "Node.js not installed. Cannot proceed."
    ShowError "Node.js is not installed. Please install Node.js to use the Lobster Launcher."
    WScript.Quit 1
End If

' Detect system configuration
Log "Detecting system configuration..."
SYSTEM_INFO = RunNodeCommand("system-detection.js", "detectSystem()")

If InStr(SYSTEM_INFO, "error") > 0 Then
    Log "Error detecting system: " & SYSTEM_INFO
    DEPLOYMENT_MODE = "cloud"
Else
    ' Parse deployment mode (simple JSON parsing)
    Dim pos, startPos, endPos, modeStr
    pos = InStr(SYSTEM_INFO, """deploymentMode"":")
    If pos > 0 Then
        startPos = InStr(pos, SYSTEM_INFO, ":") + 2
        endPos = InStr(startPos, SYSTEM_INFO, ",")
        If endPos = 0 Then endPos = InStr(startPos, SYSTEM_INFO, "}")
        modeStr = Trim(Mid(SYSTEM_INFO, startPos, endPos - startPos))
        If Left(modeStr, 1) = """" Then modeStr = Mid(modeStr, 2, Len(modeStr) - 2)
        DEPLOYMENT_MODE = modeStr
    Else
        DEPLOYMENT_MODE = "cloud"
    End If
End If

Log "Deployment mode: " & DEPLOYMENT_MODE

' Check USB status
Log "Checking USB devices..."
USB_STATUS = RunNodeCommand("usb-manager.js", "scanConnectedDevices()")

' Start the application based on deployment mode
Select Case LCase(DEPLOYMENT_MODE)
    Case "local"
        Log "Starting in local mode..."
        If InStr(USB_STATUS, "hasLauncher") > 0 And InStr(USB_STATUS, "true") > InStr(USB_STATUS, "false") Then
            Log "USB launcher device found, starting local execution..."
            OpenBrowser "http://localhost:3000"
        Else
            Log "No USB launcher device found, starting cloud mode as fallback..."
            StartCloudMode
        End If
        
    Case "hybrid"
        Log "Starting in hybrid mode..."
        If InStr(USB_STATUS, "hasLauncher") > 0 And InStr(USB_STATUS, "true") > InStr(USB_STATUS, "false") Then
            Log "USB launcher device available, enabling local fallback..."
            StartCloudMode
        Else
            Log "No USB launcher device, cloud-only mode..."
            StartCloudMode
        End If
        
    Case "cloud"
        Log "Starting in cloud mode..."
        StartCloudMode
        
    Case Else
        Log "Unknown deployment mode, defaulting to cloud..."
        StartCloudMode
End Select

' Function to run Node.js command
Function RunNodeCommand(scriptName, command)
    On Error Resume Next
    Dim shell, commandLine, result
    
    Set shell = CreateObject("WScript.Shell")
    commandLine = """" & NODE_PATH & """ """ & SCRIPT_DIR & scriptName & """ """ & command & """"
    
    result = shell.Exec(commandLine).StdOut.ReadAll()
    
    If Err.Number <> 0 Then
        Log "Error running Node.js command: " & Err.Description
        RunNodeCommand = "{""error"": ""Node.js execution failed""}"
    Else
        RunNodeCommand = Trim(result)
    End If
End Function

' Function to start cloud mode
Sub StartCloudMode()
    Log "Starting cloud mode..."
    ' Check if server is already running
    Dim shell
    Set shell = CreateObject("WScript.Shell")
    
    ' Try to open browser to localhost
    OpenBrowser "http://localhost:3000"
    
    ' If not accessible, start server first
    On Error Resume Next
    shell.Run "cmd /c node server.js", 0, False
    If Err.Number = 0 Then
        Log "Server started successfully"
        ' Give server a moment to start
        WScript.Sleep 2000
        OpenBrowser "http://localhost:3000"
    Else
        Log "Failed to start server: " & Err.Description
        ShowError "Failed to start the server. Please check if Node.js is properly installed."
    End If
End Sub

' Function to open browser
Sub OpenBrowser(url)
    On Error Resume Next
    Dim shell
    Set shell = CreateObject("WScript.Shell")
    
    ' Try different browsers
    Dim browsers
    browsers = Array( _
        "chrome.exe", _
        "firefox.exe", _
        "msedge.exe", _
        "iexplore.exe" _
    )
    
    Dim browser
    For Each browser In browsers
        On Error Resume Next
        shell.Run """" & browser & """ """ & url & """", 0, False
        If Err.Number = 0 Then
            Log "Opened " & browser & " for " & url
            Exit Sub
        End If
        Err.Clear
    Next
    
    Log "Could not open any browser for URL: " & url
    ShowError "Could not open web browser. Please open manually: " & url
End Sub

' Function to show error message
Sub ShowError(message)
    Dim shell
    Set shell = CreateObject("WScript.Shell")
    shell.Run "msgbox ""Lobster Launcher Error: "" & " & message & ", 16, ""Launch Error""", 0, True
End Sub

' Keep script running (for background mode)
Log "Lobster launcher is running in background..."
WScript.Sleep 60000 ' Sleep for 60 seconds before checking again