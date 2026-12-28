package com.tradelab.app;

import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.content.pm.SigningInfo;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.core.content.FileProvider;
import androidx.core.content.pm.PackageInfoCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;

public class MainActivity extends BridgeActivity {

    private static final String APK_MIME_TYPE = "application/vnd.android.package-archive";
    private static final String PREFS_NAME = "tradelab_native";
    private static final String PREF_PENDING_DOWNLOAD_ID = "pending_download_id";
    private static final String PREF_PENDING_APK_PATH = "pending_apk_path";
    private static final String PREF_READY_APK_PATH = "ready_apk_path";
    private static final String PREF_LAST_VERSION_CODE = "last_version_code";
    private static final String PREF_PENDING_PERMISSION_URL = "pending_permission_url";
    private static final String PREF_PENDING_PERMISSION_NAME = "pending_permission_name";

    private long pendingDownloadId = -1L;
    private File pendingApkFile = null;
    /** APK téléchargé et vérifié, prêt à être installé (conservé entre deux lancements). */
    private File readyApkFile = null;
    /** Ouvre l'installateur au prochain retour au premier plan (une seule fois). */
    private boolean autoInstallReadyOnResume = false;
    private boolean activityResumed = false;
    private boolean installerLaunched = false;
    private long installerLaunchVersionCode = -1L;
    private String pendingPermissionUrl = null;
    private String pendingPermissionName = null;
    private BroadcastReceiver downloadReceiver = null;
    private boolean receiverRegistered = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        applyLightSystemBars();
        applySystemBarInsets();
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new NativeBridge(), "TradeLabNative");
        }
        clearOldWebCachesAfterUpdate();
        restoreUpdateState();
        registerDownloadReceiver();
    }

    @Override
    public void onResume() {
        super.onResume();
        activityResumed = true;

        // 1. Retour de l'installateur système : on remet l'interface à jour sans rouvrir
        //    l'installateur (sinon l'utilisateur qui annule serait bloqué en boucle).
        if (installerLaunched) {
            installerLaunched = false;
            autoInstallReadyOnResume = false;
            ensureReadyApk();
            if (currentVersionCode() > installerLaunchVersionCode) {
                clearReadyApk();
                emitUpdateStatus("up_to_date", "");
            } else {
                // Retour de l'installateur sans mise à jour appliquée : le bouton redevient actif.
                emitUpdateStatus("idle", "");
            }
        }

        // 2. Retour des réglages « Installer des applications inconnues » : le téléchargement reprend.
        if (pendingPermissionUrl != null) {
            String url = pendingPermissionUrl;
            String name = pendingPermissionName;
            pendingPermissionUrl = null;
            pendingPermissionName = null;
            clearRememberedPermission();
            if (canInstallPackages()) {
                startApkDownload(url, name);
            } else {
                emitUpdateStatus("permission_required", "Autorisez l’installation depuis TradeLab, puis touchez « Mettre à jour ».");
            }
            return;
        }

        // 3. Un APK vérifié attend (téléchargement terminé en arrière-plan ou permission
        //    accordée) : l'installateur s'ouvre au retour dans l'application, une seule fois.
        if (readyApkFile != null && autoInstallReadyOnResume) {
            autoInstallReadyOnResume = false;
            if (ensureReadyApk()) {
                if (canInstallPackages()) {
                    installApk(readyApkFile);
                    return;
                }
                emitUpdateStatus("permission_required", "Autorisez l’installation depuis TradeLab, puis touchez « Mettre à jour ».");
            }
        }

        resumePendingDownloadIfNeeded();
    }

    @Override
    public void onPause() {
        activityResumed = false;
        super.onPause();
    }

    @Override
    public void onDestroy() {
        if (receiverRegistered && downloadReceiver != null) {
            try {
                unregisterReceiver(downloadReceiver);
            } catch (Exception ignored) {
                // Récepteur déjà retiré.
            }
        }
        receiverRegistered = false;
        downloadReceiver = null;
        super.onDestroy();
    }

    /**
     * Thème clair Material You : icônes sombres sur les barres système transparentes.
     */
    private void applyLightSystemBars() {
        WindowInsetsControllerCompat controller = new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        controller.setAppearanceLightStatusBars(true);
        controller.setAppearanceLightNavigationBars(true);
    }

    /**
     * Réserve l'espace des barres système (statut, encoche, navigation) autour de la WebView.
     * Sans cela, en plein écran, la barre du haut de TradeLab passe sous la barre d'état
     * et ses boutons deviennent difficiles à atteindre.
     */
    private void applySystemBarInsets() {
        View content = findViewById(android.R.id.content);
        if (content == null) return;
        ViewCompat.setOnApplyWindowInsetsListener(content, (view, windowInsets) -> {
            Insets bars = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
            );
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            return windowInsets;
        });
        ViewCompat.requestApplyInsets(content);
    }

    // ── Version installée et nettoyage après mise à jour ─────────────────────

    private PackageInfo currentPackageInfo() throws PackageManager.NameNotFoundException {
        PackageManager manager = getPackageManager();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            return manager.getPackageInfo(getPackageName(), PackageManager.PackageInfoFlags.of(0));
        }
        //noinspection deprecation
        return manager.getPackageInfo(getPackageName(), 0);
    }

    private long currentVersionCode() {
        try {
            return PackageInfoCompat.getLongVersionCode(currentPackageInfo());
        } catch (Exception error) {
            return 0L;
        }
    }

    private PackageInfo archivePackageInfo(File apkFile) {
        try {
            PackageManager manager = getPackageManager();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                return manager.getPackageArchiveInfo(apkFile.getAbsolutePath(), PackageManager.PackageInfoFlags.of(0));
            }
            //noinspection deprecation
            return manager.getPackageArchiveInfo(apkFile.getAbsolutePath(), 0);
        } catch (Exception error) {
            return null;
        }
    }

    /**
     * Signature de l'APK (installé ou archivé) : utilise l'API moderne quand elle
     * existe, sinon l'ancienne liste de signatures.
     */
    @SuppressWarnings("deprecation")
    private Signature[] signersOf(PackageInfo info) {
        if (info == null) return null;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            SigningInfo signingInfo = info.signingInfo;
            return signingInfo == null ? null : signingInfo.getApkContentsSigners();
        }
        return info.signatures;
    }

    /**
     * Vérifie que l'APK téléchargé est signé par le même certificat que l'application
     * installée : sinon Android refuserait l'installation (« Application non installée »).
     * Renvoie true si la signature n'a pas pu être lue (l'installateur système tranche).
     */
    @SuppressWarnings("deprecation")
    private boolean updateSignatureMatches(File apkFile) {
        try {
            PackageManager manager = getPackageManager();
            int flags = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                ? PackageManager.GET_SIGNING_CERTIFICATES
                : PackageManager.GET_SIGNATURES;
            PackageInfo installed;
            PackageInfo archive;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                PackageManager.PackageInfoFlags infoFlags = PackageManager.PackageInfoFlags.of(flags);
                installed = manager.getPackageInfo(getPackageName(), infoFlags);
                archive = manager.getPackageArchiveInfo(apkFile.getAbsolutePath(), infoFlags);
            } else {
                installed = manager.getPackageInfo(getPackageName(), flags);
                archive = manager.getPackageArchiveInfo(apkFile.getAbsolutePath(), flags);
            }
            Signature[] installedSigners = signersOf(installed);
            Signature[] archiveSigners = signersOf(archive);
            if (installedSigners == null || archiveSigners == null
                || installedSigners.length == 0 || archiveSigners.length == 0) {
                return true;
            }
            if (installedSigners.length != archiveSigners.length) return false;
            for (Signature archiveSigner : archiveSigners) {
                boolean found = false;
                for (Signature installedSigner : installedSigners) {
                    if (Arrays.equals(archiveSigner.toByteArray(), installedSigner.toByteArray())) {
                        found = true;
                        break;
                    }
                }
                if (!found) return false;
            }
            return true;
        } catch (Exception error) {
            return true;
        }
    }

    /**
     * Après une mise à jour de l'APK, purge le cache WebView et les éventuels restes
     * de service worker/caches de l'ancienne version web, sans toucher aux données
     * locales (IndexedDB).
     */
    private void clearOldWebCachesAfterUpdate() {
        try {
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
            long lastCode = prefs.getLong(PREF_LAST_VERSION_CODE, 0L);
            long currentCode = currentVersionCode();
            if (currentCode != lastCode) {
                // Première installation ou mise à jour : purge le cache WebView et les
                // éventuels restes de l'ancienne version web (sans toucher à IndexedDB).
                WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                if (webView != null) {
                    // Le cache HTTP de la WebView est vidé ici ; les restes de service worker
                    // et de caches PWA sont nettoyés côté web, une seule fois par session.
                    webView.clearCache(true);
                }
                prefs.edit().putLong(PREF_LAST_VERSION_CODE, currentCode).apply();
            }
        } catch (Exception ignored) {
            // Nettoyage facultatif : ne bloque jamais le démarrage.
        }
    }

    // ── Téléchargement et installation de l'APK ───────────────────────────────

    private boolean canInstallPackages() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            return getPackageManager().canRequestPackageInstalls();
        }
        return true;
    }

    private void openInstallPermissionSettings() {
        try {
            Intent intent = new Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + getPackageName())
            );
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        } catch (Exception first) {
            try {
                Intent fallback = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(fallback);
            } catch (Exception ignored) {
                emitUpdateStatus("permission_required", "Autorisez l’installation depuis TradeLab dans les réglages du téléphone.");
            }
        }
    }

    private void rememberPendingDownload() {
        try {
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
            prefs.edit()
                .putLong(PREF_PENDING_DOWNLOAD_ID, pendingDownloadId)
                .putString(PREF_PENDING_APK_PATH, pendingApkFile != null ? pendingApkFile.getAbsolutePath() : null)
                .apply();
        } catch (Exception ignored) {
            // Préférences indisponibles : le téléchargement reste suivi en mémoire.
        }
    }

    private void clearRememberedDownload() {
        try {
            getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit()
                .remove(PREF_PENDING_DOWNLOAD_ID)
                .remove(PREF_PENDING_APK_PATH)
                .apply();
        } catch (Exception ignored) {
            // Préférences indisponibles.
        }
    }

    /** Mémorise l'URL en attente de l'autorisation « Installer des applications inconnues ». */
    private void rememberPendingPermission() {
        try {
            getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit()
                .putString(PREF_PENDING_PERMISSION_URL, pendingPermissionUrl)
                .putString(PREF_PENDING_PERMISSION_NAME, pendingPermissionName)
                .apply();
        } catch (Exception ignored) {
            // Préférences indisponibles : la reprise reste en mémoire.
        }
    }

    private void clearRememberedPermission() {
        try {
            getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit()
                .remove(PREF_PENDING_PERMISSION_URL)
                .remove(PREF_PENDING_PERMISSION_NAME)
                .apply();
        } catch (Exception ignored) {
            // Préférences indisponibles.
        }
    }

    /** Restaure le téléchargement en cours et l'APK prêt à installer après un redémarrage. */
    private void restoreUpdateState() {
        try {
            SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
            long savedId = prefs.getLong(PREF_PENDING_DOWNLOAD_ID, -1L);
            String savedPath = prefs.getString(PREF_PENDING_APK_PATH, null);
            if (savedId != -1L && savedPath != null && pendingDownloadId == -1L) {
                pendingDownloadId = savedId;
                pendingApkFile = new File(savedPath);
            }
            String savedPermissionUrl = prefs.getString(PREF_PENDING_PERMISSION_URL, null);
            if (savedPermissionUrl != null && pendingPermissionUrl == null) {
                // Permission demandée avant un redémarrage du processus : la reprise se fera au retour.
                pendingPermissionUrl = savedPermissionUrl;
                pendingPermissionName = prefs.getString(PREF_PENDING_PERMISSION_NAME, null);
            }
            String savedReadyPath = prefs.getString(PREF_READY_APK_PATH, null);
            if (savedReadyPath != null) {
                File savedReady = new File(savedReadyPath);
                if (savedReady.exists() && savedReady.length() > 0L) {
                    readyApkFile = savedReady;
                } else {
                    prefs.edit().remove(PREF_READY_APK_PATH).apply();
                }
            }
        } catch (Exception ignored) {
            // Préférences indisponibles : l'état reste en mémoire pour la session.
        }
        if (readyApkFile != null) {
            // APK téléchargé lors d'une session précédente : ne le garde que s'il est encore
            // plus récent que l'application installée (sinon la mise à jour a déjà eu lieu).
            ensureReadyApk();
        }
    }

    /** Mémorise l'APK vérifié pour ne pas le perdre si le processus est recréé. */
    private void rememberReadyApk(File apkFile) {
        readyApkFile = apkFile;
        try {
            getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit()
                .putString(PREF_READY_APK_PATH, apkFile.getAbsolutePath())
                .apply();
        } catch (Exception ignored) {
            // Préférences indisponibles : le fichier reste prêt en mémoire.
        }
    }

    private void clearReadyApk() {
        readyApkFile = null;
        autoInstallReadyOnResume = false;
        try {
            getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit()
                .remove(PREF_READY_APK_PATH)
                .apply();
        } catch (Exception ignored) {
            // Préférences indisponibles.
        }
    }

    /** Vérifie que le fichier prêt existe toujours et qu'il s'agit d'une version plus récente. */
    private boolean ensureReadyApk() {
        File file = readyApkFile;
        if (file == null) return false;
        if (!file.exists() || file.length() == 0L) {
            clearReadyApk();
            return false;
        }
        PackageInfo archive = archivePackageInfo(file);
        if (archive == null || archive.packageName == null || !getPackageName().equals(archive.packageName)) {
            //noinspection ResultOfMethodCallIgnored
            file.delete();
            clearReadyApk();
            return false;
        }
        if (PackageInfoCompat.getLongVersionCode(archive) <= currentVersionCode()) {
            // Mise à jour déjà installée : on efface l'APK devenu inutile.
            //noinspection ResultOfMethodCallIgnored
            file.delete();
            clearReadyApk();
            return false;
        }
        if (!updateSignatureMatches(file)) {
            // APK signé par une autre clé : l'installateur système le refuserait.
            //noinspection ResultOfMethodCallIgnored
            file.delete();
            clearReadyApk();
            return false;
        }
        return true;
    }

    private void registerDownloadReceiver() {
        if (receiverRegistered) return;
        downloadReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (intent == null || !DownloadManager.ACTION_DOWNLOAD_COMPLETE.equals(intent.getAction())) return;
                long id = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L);
                if (id == -1L || id != pendingDownloadId) return;
                pendingDownloadId = -1L;
                handleDownloadFinished(id);
            }
        };
        IntentFilter filter = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                registerReceiver(downloadReceiver, filter, Context.RECEIVER_EXPORTED);
            } else {
                registerReceiver(downloadReceiver, filter);
            }
            receiverRegistered = true;
        } catch (Exception ignored) {
            receiverRegistered = false;
            downloadReceiver = null;
        }
    }

    private void resumePendingDownloadIfNeeded() {
        if (pendingDownloadId == -1L) return;
        long id = pendingDownloadId;
        int status = queryDownloadStatus(id);
        if (status == DownloadManager.STATUS_SUCCESSFUL) {
            pendingDownloadId = -1L;
            handleDownloadFinished(id);
        } else if (status == DownloadManager.STATUS_FAILED) {
            pendingDownloadId = -1L;
            pendingApkFile = null;
            clearRememberedDownload();
            emitUpdateStatus("failed", "Le téléchargement de la mise à jour a échoué. Réessayez.");
        } else if (status == DownloadManager.STATUS_RUNNING || status == DownloadManager.STATUS_PAUSED || status == DownloadManager.STATUS_PENDING) {
            emitUpdateStatus("downloading", "Téléchargement de la mise à jour…");
        }
    }

    private int queryDownloadStatus(long downloadId) {
        try {
            DownloadManager manager = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            if (manager == null) return DownloadManager.STATUS_FAILED;
            DownloadManager.Query query = new DownloadManager.Query().setFilterById(downloadId);
            try (Cursor cursor = manager.query(query)) {
                if (cursor != null && cursor.moveToFirst()) {
                    int index = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS);
                    if (index >= 0) return cursor.getInt(index);
                }
            }
        } catch (Exception ignored) {
            // Statut inconnu.
        }
        return DownloadManager.STATUS_FAILED;
    }

    private void startApkDownload(String url, String filename) {
        try {
            if (!canInstallPackages()) {
                pendingPermissionUrl = url;
                pendingPermissionName = filename;
                rememberPendingPermission();
                emitUpdateStatus("permission_required", "Autorisez l’installation depuis TradeLab, puis réessayez.");
                openInstallPermissionSettings();
                return;
            }
            if (readyApkFile != null) {
                // APK déjà téléchargé et vérifié : on l'installe sans le retélécharger.
                if (ensureReadyApk()) {
                    installApk(readyApkFile);
                    return;
                }
            }
            if (pendingDownloadId != -1L) {
                int status = queryDownloadStatus(pendingDownloadId);
                if (status == DownloadManager.STATUS_RUNNING || status == DownloadManager.STATUS_PAUSED || status == DownloadManager.STATUS_PENDING) {
                    emitUpdateStatus("downloading", "Téléchargement de la mise à jour…");
                    return;
                }
                if (status == DownloadManager.STATUS_SUCCESSFUL) {
                    handleDownloadFinished(pendingDownloadId);
                    return;
                }
                // Téléchargement précédent échoué ou disparu : on repart de zéro.
                pendingDownloadId = -1L;
                pendingApkFile = null;
                clearRememberedDownload();
            }
            String safeName = (filename == null || filename.trim().isEmpty())
                ? "tradelab-update.apk"
                : filename.replaceAll("[^A-Za-z0-9._-]", "_");
            if (!safeName.toLowerCase().endsWith(".apk")) safeName = safeName + ".apk";
            File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            if (dir == null) {
                emitUpdateStatus("failed", "Téléchargement impossible : stockage indisponible.");
                return;
            }
            if (!dir.exists() && !dir.mkdirs()) {
                emitUpdateStatus("failed", "Téléchargement impossible : stockage indisponible.");
                return;
            }
            File apkFile = new File(dir, safeName);
            if (apkFile.exists()) {
                // DownloadManager refuse d'écraser un fichier existant.
                //noinspection ResultOfMethodCallIgnored
                apkFile.delete();
            }
            DownloadManager manager = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            if (manager == null) {
                emitUpdateStatus("failed", "Téléchargement indisponible sur cet appareil.");
                return;
            }
            DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
            request.setTitle("Mise à jour TradeLab");
            request.setDescription("Téléchargement de la nouvelle version");
            request.setMimeType(APK_MIME_TYPE);
            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setDestinationInExternalFilesDir(MainActivity.this, Environment.DIRECTORY_DOWNLOADS, safeName);
            pendingApkFile = apkFile;
            clearReadyApk();
            pendingDownloadId = manager.enqueue(request);
            rememberPendingDownload();
            emitUpdateStatus("downloading", "Téléchargement de la mise à jour…");
        } catch (Exception error) {
            pendingDownloadId = -1L;
            pendingApkFile = null;
            clearRememberedDownload();
            emitUpdateStatus("failed", "Impossible de lancer le téléchargement de la mise à jour.");
        }
    }

    private void handleDownloadFinished(long downloadId) {
        int status = queryDownloadStatus(downloadId);
        File apkFile = pendingApkFile;
        pendingDownloadId = -1L;
        pendingApkFile = null;
        clearRememberedDownload();
        if (status != DownloadManager.STATUS_SUCCESSFUL || apkFile == null || !apkFile.exists() || apkFile.length() == 0L) {
            emitUpdateStatus("failed", "Le téléchargement de la mise à jour a échoué. Réessayez.");
            return;
        }
        // Vérifie que le fichier est bien un APK TradeLab plus récent que la version installée.
        PackageInfo archive = archivePackageInfo(apkFile);
        if (archive == null || archive.packageName == null || !getPackageName().equals(archive.packageName)) {
            emitUpdateStatus("failed", "Le fichier téléchargé n’est pas une mise à jour valide de TradeLab. Réessayez.");
            return;
        }
        if (PackageInfoCompat.getLongVersionCode(archive) <= currentVersionCode()) {
            emitUpdateStatus("up_to_date", "TradeLab est déjà à jour.");
            return;
        }
        if (!updateSignatureMatches(apkFile)) {
            //noinspection ResultOfMethodCallIgnored
            apkFile.delete();
            emitUpdateStatus(
                "failed",
                "Cette mise à jour ne correspond pas à l’application installée. Téléchargez-la depuis la page de la release."
            );
            return;
        }
        rememberReadyApk(apkFile);
        if (activityResumed) {
            installApk(apkFile);
        } else {
            // L'installateur s'ouvrira au retour dans l'application.
            autoInstallReadyOnResume = true;
        }
    }

    private void installApk(File apkFile) {
        if (apkFile == null || !apkFile.exists() || apkFile.length() == 0L) {
            clearReadyApk();
            emitUpdateStatus("failed", "Le fichier de mise à jour est introuvable. Réessayez.");
            return;
        }
        if (!canInstallPackages()) {
            rememberReadyApk(apkFile);
            autoInstallReadyOnResume = true;
            emitUpdateStatus("permission_required", "Autorisez l’installation depuis TradeLab, puis réessayez.");
            openInstallPermissionSettings();
            return;
        }
        try {
            Uri apkUri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fileprovider", apkFile);
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(apkUri, APK_MIME_TYPE);
            intent.setClipData(ClipData.newRawUri("apk", apkUri));
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            installerLaunchVersionCode = currentVersionCode();
            installerLaunched = true;
            autoInstallReadyOnResume = false;
            emitUpdateStatus("installing", "Installation de la mise à jour…");
            startActivity(intent);
        } catch (Exception error) {
            installerLaunched = false;
            emitUpdateStatus("failed", "Impossible d’ouvrir l’installateur Android. Réessayez.");
        }
    }

    /** Envoie l'état de la mise à jour à l'interface web (événement window « tradelab:update »). */
    private void emitUpdateStatus(String status, String message) {
        if (getBridge() == null || getBridge().getWebView() == null) return;
        WebView webView = getBridge().getWebView();
        String js = "window.dispatchEvent(new CustomEvent('tradelab:update',{detail:{status:"
            + JSONObject.quote(status == null ? "" : status)
            + ",message:"
            + JSONObject.quote(message == null ? "" : message)
            + "}}));";
        webView.post(() -> {
            try {
                webView.evaluateJavascript(js, null);
            } catch (Exception ignored) {
                // Page en cours de rechargement.
            }
        });
    }

    /** Fonctions natives exposées à l'application web : ouverture externe, export et mise à jour. */
    public class NativeBridge {

        @JavascriptInterface
        public void openExternal(String url) {
            if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) return;
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(intent);
                } catch (Exception ignored) {
                    // Aucun navigateur disponible : rien à faire de plus.
                }
            });
        }

        /** VersionName de l'APK réellement installé (ex. « 2.1.1 »). */
        @JavascriptInterface
        public String getAppVersion() {
            try {
                PackageInfo info = currentPackageInfo();
                return info.versionName == null ? "" : info.versionName;
            } catch (Exception error) {
                return "";
            }
        }

        /**
         * Télécharge l'APK de mise à jour dans l'application puis ouvre l'installateur Android.
         * Renvoie « started », « permission_required » ou « error ».
         */
        @JavascriptInterface
        public String downloadAndInstallApk(String url, String filename) {
            if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) return "error";
            if (!canInstallPackages()) {
                runOnUiThread(() -> {
                    if (readyApkFile != null) {
                        autoInstallReadyOnResume = true;
                    } else {
                        pendingPermissionUrl = url;
                        pendingPermissionName = filename;
                        rememberPendingPermission();
                    }
                    openInstallPermissionSettings();
                });
                return "permission_required";
            }
            runOnUiThread(() -> startApkDownload(url, filename));
            return "started";
        }

        @JavascriptInterface
        public boolean saveTextFile(String filename, String mimeType, String content) {
            if (filename == null || filename.isEmpty() || content == null) return false;
            String safeName = filename.replaceAll("[^A-Za-z0-9._-]", "_");
            String mime = (mimeType == null || mimeType.isEmpty()) ? "text/plain" : mimeType;
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.MediaColumns.DISPLAY_NAME, safeName);
                    values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                    values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) return false;
                    try (OutputStream stream = getContentResolver().openOutputStream(uri)) {
                        if (stream == null) return false;
                        stream.write(content.getBytes(StandardCharsets.UTF_8));
                    }
                    runOnUiThread(() -> Toast.makeText(MainActivity.this, "Enregistré dans Téléchargements", Toast.LENGTH_LONG).show());
                    return true;
                }
                // Android 8–9 : fichier dans le cache puis feuille de partage.
                File dir = new File(getCacheDir(), "exports");
                if (!dir.exists() && !dir.mkdirs()) return false;
                File file = new File(dir, safeName);
                try (FileOutputStream stream = new FileOutputStream(file)) {
                    stream.write(content.getBytes(StandardCharsets.UTF_8));
                }
                Uri uri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fileprovider", file);
                runOnUiThread(() -> {
                    Intent send = new Intent(Intent.ACTION_SEND);
                    send.setType(mime);
                    send.putExtra(Intent.EXTRA_STREAM, uri);
                    send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(send, "Enregistrer le fichier"));
                });
                return true;
            } catch (Exception error) {
                return false;
            }
        }
    }
}
