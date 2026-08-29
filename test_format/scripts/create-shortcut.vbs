' create-shortcut.vbs
' Creates a desktop shortcut for Exam Formatter
' Usage: double-click or run: cscript create-shortcut.vbs

Dim shell, fso, desktopPath, shortcutPath, targetPath, iconPath

Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

desktopPath = shell.SpecialFolders("Desktop")
shortcutPath = desktopPath & "\ExamFormatter.lnk"

' Try to locate start.bat relative to this script
targetPath = fso.GetAbsolutePathName(".\start.bat")
If Not fso.FileExists(targetPath) Then
    targetPath = fso.GetAbsolutePathName("..\scripts\start.bat")
End If
If Not fso.FileExists(targetPath) Then
    targetPath = fso.BuildPath(fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName)), "scripts\start.bat")
End If

Dim shortcut
Set shortcut = shell.CreateShortcut(shortcutPath)

shortcut.TargetPath = targetPath
shortcut.WorkingDirectory = fso.GetParentFolderName(fso.GetParentFolderName(targetPath))
shortcut.WindowStyle = 1
shortcut.Description = "Exam Formatter - Upload Word docs and format with templates"
shortcut.HotKey = ""

' Use icon.ico from the same folder as this script
iconPath = fso.BuildPath(fso.GetParentFolderName(WScript.ScriptFullName), "icon.ico")
If fso.FileExists(iconPath) Then
    shortcut.IconLocation = iconPath & ", 0"
End If

shortcut.Save

MsgBox "Shortcut created on desktop: " & shortcutPath, vbInformation, "Exam Formatter"
