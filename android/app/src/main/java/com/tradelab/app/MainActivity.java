package com.tradelab.app;

import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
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

public class MainActivity extends BridgeActivity {

    private static final String APK_MIME_TYPE = "application/vnd.android.package-archive";

    private long pendingDownloadId = -1L;
    private File pendingApkFile = null;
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
        registerDownloadReceiver();
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().addJavascriptInterface(new NativeBridge(), "TradeLabNative");
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        // L'utilisateur revient des réglages « Installer des applications inconnues ».
        if (pendingPermissionUrl != null && canInstallPackages()) {
            String url = pendingPermissionUrl;
            String name = pendingPermissionName;
            pendingPermissionUrl = null;
            pendingPermissionName = null;
            startApkDownload(url, name);
        }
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

    private void startApkDownload(String url, String filename) {
        try {
            if (!canInstallPackages()) {
                pendingPermissionUrl = url;
                pendingPermissionName = filename;
                emitUpdateStatus("permission_required", "Autorisez l’installation depuis TradeLab, puis réessayez.");
                openInstallPermissionSettings();
                return;
            }
            if (pendingDownloadId != -1L) {
                emitUpdateStatus("downloading", "Téléchargement de la mise à jour…");
                return;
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
            pendingDownloadId = manager.enqueue(request);
            emitUpdateStatus("downloading", "Téléchargement de la mise à jour…");
        } catch (Exception error) {
            pendingDownloadId = -1L;
            pendingApkFile = null;
            emitUpdateStatus("failed", "Impossible de lancer le téléchargement de la mise à jour.");
        }
    }

    private void handleDownloadFinished(long downloadId) {
        boolean success = false;
        try {
            DownloadManager manager = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
            if (manager != null) {
                DownloadManager.Query query = new DownloadManager.Query().setFilterById(downloadId);
                try (Cursor cursor = manager.query(query)) {
                    if (cursor != null && cursor.moveToFirst()) {
                        int index = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS);
                        success = index >= 0 && cursor.getInt(index) == DownloadManager.STATUS_SUCCESSFUL;
                    }
                }
            }
        } catch (Exception ignored) {
            success = false;
        }
        File apkFile = pendingApkFile;
        pendingApkFile = null;
        if (!success || apkFile == null || !apkFile.exists() || apkFile.length() == 0L) {
            emitUpdateStatus("failed", "Le téléchargement de la mise à jour a échoué. Réessayez.");
            return;
        }
        installApk(apkFile);
    }

    private void installApk(File apkFile) {
        if (!canInstallPackages()) {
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
            emitUpdateStatus("installing", "Installation de la mise à jour…");
            startActivity(intent);
        } catch (Exception error) {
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

        /**
         * Télécharge l'APK de mise à jour dans l'application puis ouvre l'installateur Android.
         * Renvoie « started », « permission_required » ou « error ».
         */
        @JavascriptInterface
        public String downloadAndInstallApk(String url, String filename) {
            if (url == null || !(url.startsWith("https://") || url.startsWith("http://"))) return "error";
            if (!canInstallPackages()) {
                pendingPermissionUrl = url;
                pendingPermissionName = filename;
                runOnUiThread(MainActivity.this::openInstallPermissionSettings);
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
