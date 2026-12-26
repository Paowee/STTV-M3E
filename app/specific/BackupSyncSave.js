/*
 * Copyright (c) 2017- Felipe de Leon <fglfgl27@gmail.com>
 *
 * This file is part of SmartTwitchTV <https://github.com/fgl27/SmartTwitchTV>
 *
 * SmartTwitchTV is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * SmartTwitchTV is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with SmartTwitchTV.  If not, see <https://github.com/fgl27/SmartTwitchTV/blob/master/LICENSE>.
 *
 */
/* Modified for STTV Expressive by Paowee on 2026-12-19. */

var GDrivePrompt = 0;
var GDriveAttempt = 0;

function GDriveClosePrompt() {
    GDriveAttempt++;
    Main_clearTimeout(GDriveCheckCodeId);
    GDrivePrompt = Main_CloseNotice(GDrivePrompt);
}

function GDriveShowPrompt(text, close) {
    if (!Settings_NativeActive || !Main_isElementShowing('backup_dialog')) return;
    GDrivePrompt = Main_CloseNotice(GDrivePrompt);
    GDrivePrompt = Main_NativeNotice(STR_BACKUP_ACCOUNT_ADD, text, close ? STR_CLOSE : STR_CANCEL, function () {
        GDrivePrompt = 0;
        if (Settings_NativeActive) Settings_NativeBackupKey({keyCode: KEY_RETURN});
    });
}

function GDriveStart() {
    GDriveClosePrompt();
    GDriveShowPrompt(STR_BACKUP_ACCOUNT_DIALOG_BODY);
    GDriveGetCodes(GDriveGetCodesSuccess, noop_fun, GDriveAttempt, 0);
}

function GDriveGetCodesSuccess(obj, attempt) {
    if (attempt !== GDriveAttempt) return;
    if (obj.status === 200) {
        var data = JSON.parse(obj.responseText);
        GDriveDeviceCode = data.device_code;

        //update instruction on the screen
        var urlDiv = STR_DIV_LINK + DefaultMakeLink(data.verification_url) + '</div>',
            codeDiv = STR_BR + STR_BR + data.user_code.replace(/-/g, '') + STR_BR + STR_BR;

        if (Settings_NativeActive) {
            GDriveShowPrompt(STR_ADD_USER_TEXT.replace('%site', data.verification_url).replace('%code', data.user_code));
        } else Main_innerHTML('backup_body', STR_ADD_USER_TEXT.replace('%site', urlDiv).replace('%code', codeDiv));
        GDriveCheckCode(GDriveDeviceCodeTimeout);
    } else {
        Main_textContent('backup_body', STR_BACKUP_ACCOUNT_DIALOG_CODE_FAIL);
        GDriveShowPrompt(STR_BACKUP_ACCOUNT_DIALOG_CODE_FAIL, true);
    }
}

function GDriveCheckCode(counter) {
    if (counter) {
        Main_textContent('backup_body_checking', STR_ADD_USER_TEXT_COUNTER.replace('%d', counter));

        GDriveCheckCodeId = Main_setTimeout(
            function () {
                GDriveCheckCode(counter - 1);
            },
            1000,
            GDriveCheckCodeId
        );
    } else {
        Main_textContent('backup_body_checking', STR_ADD_USER_TEXT_COUNTER_NOW);
        GDriveCheckDeviceCode(GDriveDeviceCodeSuccess, noop_fun, GDriveAttempt, 0);
    }
}

function GDriveDeviceCodeSuccess(obj, attempt) {
    if (attempt !== GDriveAttempt) return;
    if (obj.status === 200) {
        GDriveSave(JSON.parse(obj.responseText));
    } else if (obj.status === 428) {
        //authorization_pending
        GDriveCheckCode(GDriveDeviceCodeTimeout);
    } else {
        //authorization_fail
        Main_textContent('backup_body', STR_BACKUP_ACCOUNT_DIALOG_CODE_FAIL);
        Main_textContent('backup_body_checking', '');
        GDriveShowPrompt(STR_BACKUP_ACCOUNT_DIALOG_CODE_FAIL, true);
    }
}

function GDriveSave(obj) {
    GDriveConfig.refreshToken = obj.refresh_token;
    GDriveConfig.accessToken = obj.access_token;

    GDriveSetHeader();
    GDriveSetExpires(obj);

    GDriveShowPrompt(STR_BACKUP_ACCOUNT_DIALOG_CODE_SUCCESS);
    Main_textContent('backup_body', STR_BACKUP_ACCOUNT_DIALOG_CODE_SUCCESS);
    Main_textContent('backup_body_checking', '');
    Main_textContent('backup_end_info', '');

    //Used by browser clicks
    GDrivePreventClose = true;

    GDriveBackupAndSync();
    GDriveGetUserInfo();
    GDriveSaveConfig();
}

function GDriveSaveConfig() {
    Main_setItem(GDriveConfigItemName, JSON.stringify(GDriveConfig));
}

function GDriveBackupAndSync() {
    if (!GDriveCanDoBackup()) {
        GDriveShowPrompt(STR_BACKUP_RESTORE_FAIL, true);
        return;
    }

    if (!GDriveConfig.fileID) {
        GDriveBackupAndSyncGetFileInfo();
        return;
    }

    GDriveDownloadBackupFile(GDriveBackupAndSyncSuccess, noop_fun, GDriveAttempt, 0);
}

function GDriveBackupAndSyncSuccess(obj, attempt) {
    if (attempt !== GDriveAttempt) return;
    GDriveBackupAndSyncValidate(obj);
}

var GDriveBackupAndSyncValidateBackup;
function GDriveBackupAndSyncValidate(obj) {
    if (obj.status === 200) {
        GDriveBackupAndSyncValidateBackup = JSON.parse(obj.responseText);

        GDriveClosePrompt();
        Main_HideElement('backup_dialog');
        Settings_DialogShowRestoreBackup(!Main_IsOn_OSInterface);
    } else {
        GDriveShowPrompt(STR_BACKUP_RESTORE_FAIL, true);
        Main_textContent('backup_body', STR_BACKUP_RESTORE_FAIL);
        Main_textContent('backup_end_info', STR_CLOSE_THIS);
    }
}

function GDriveBackupAndSyncRunRestore() {
    var backupObj = GDriveBackupAndSyncValidateBackup,
        doUser = Settings_value.sync_users.defaultValue,
        doHistory = Settings_value.sync_history.defaultValue,
        doSetting = Settings_value.sync_settings.defaultValue,
        refresh;

    if (AddUser_UserIsSet()) {
        GDriveSyncFromBackup(backupObj, doUser, doHistory, doSetting);

        refresh = doSetting;
    } else {
        GDriveRestoreFromBackup(backupObj, doUser, doHistory, doSetting);
        refresh = true;
    }

    if (refresh) {
        OSInterface_showToast(STR_BACKUP_SYNC_RESTORE_SUCCESS);
        GDriveRefresh();
    } else {
        Main_showWarningDialog(STR_BACKUP_SYNC_RESTORE_SUCCESS, 3000, false, 'success');
    }
}

function GDriveBackupAndSyncGetFileInfo() {
    GDriveGetFileByName(GDriveBackupAndSyncGetFileInfoSuccess, noop_fun, GDriveAttempt, 0);
}

function GDriveBackupAndSyncGetFileInfoSuccess(obj, attempt) {
    if (attempt !== GDriveAttempt) return;
    if (obj.status === 200) {
        GDriveSaveFileInfo(obj);
    } else {
        GDriveShowPrompt(STR_BACKUP_RESTORE_FAIL, true);
        return;
    }

    if (GDriveConfig.fileID) {
        GDriveBackupAndSync();
    } else {
        GDriveUploadFile(GDriveBackupFileSuccess, noop_fun, 0, 0);

        var extraSummary = !Settings_Dialog_isVisible() ? STR_BR + STR_BR + STR_BACKUP_NO_BACKUP_FOUND_SUMMARY : '';

        Main_innerHTML('backup_body', STR_BACKUP_NO_BACKUP_FOUND + extraSummary);
        Main_textContent('backup_body_checking', '');
        Main_textContent('backup_end_info', STR_CLOSE_THIS);
        GDrivePreventClose = false;
        GDriveShowPrompt(Main_NativeText(STR_BACKUP_NO_BACKUP_FOUND + extraSummary), true);
    }
}
