import { useState, useEffect } from "react";
import { Detail, ActionPanel, Action, showToast, Toast, Clipboard, getPreferenceValues, open, Icon } from "@raycast/api";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";

const execAsync = promisify(exec);

interface Preferences {
  timeout: string;
  autoOpenUrls: boolean;
  autoCopy: boolean;
}

interface ScanResult {
  success: boolean;
  message: string;
  data?: string;
  is_url?: boolean;
}

export default function ScanQRCode() {
  const [isScanning, setIsScanning] = useState(true);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [progress, setProgress] = useState<string>("Initialisation du scanner...");
  const [scanningStep, setScanningStep] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState<number>(0);
  const preferences = getPreferenceValues<Preferences>();

  useEffect(() => {
    let isMounted = true;
    let progressInterval: NodeJS.Timeout;

    const scanQRCode = async () => {
      try {
        await showToast({
          style: Toast.Style.Animated,
          title: "Scanner QR Code",
          message: "Ouverture de la caméra...",
        });

        const scriptPath = path.join(__dirname, "assets", "qr_scanner.py");
        const timeout = preferences.timeout || "12";
        const autoCopy = preferences.autoCopy ? "true" : "false";
        const autoOpen = preferences.autoOpenUrls ? "true" : "false";

        // Execute the scanner script using pyenv Python
        const pythonPath = "/Users/yohan/.pyenv/versions/3.12.2/bin/python3";
        const command = `"${pythonPath}" "${scriptPath}" "${timeout}" "${autoCopy}" "${autoOpen}"`;

        const { stdout, stderr } = await execAsync(command, {
          timeout: (parseFloat(timeout) + 2) * 1000,
        });

        // Parse the JSON result
        const scanResult: ScanResult = JSON.parse(stdout.trim());

        if (!isMounted) return;

        setResult(scanResult);
        setIsScanning(false);

        if (scanResult.success) {
          await showToast({
            style: Toast.Style.Success,
            title: "QR Code détecté!",
            message: scanResult.message,
          });
        } else {
          await showToast({
            style: Toast.Style.Failure,
            title: "Échec du scan",
            message: scanResult.message,
          });
        }
      } catch (error) {
        if (!isMounted) return;

        const errorMessage = error instanceof Error ? error.message : "Erreur inconnue";

        setResult({
          success: false,
          message: errorMessage,
        });
        setIsScanning(false);

        await showToast({
          style: Toast.Style.Failure,
          title: "Erreur",
          message: errorMessage,
        });
      }
    };

    scanQRCode();

    // Update progress message periodically with visual steps
    let seconds = 0;
    const timeoutSeconds = parseFloat(preferences.timeout || "12");
    progressInterval = setInterval(() => {
      seconds++;
      const remaining = Math.max(0, Math.floor(timeoutSeconds - seconds));
      const elapsed = Math.floor(seconds);

      if (remaining > 0 && isMounted) {
        setElapsedTime(elapsed);

        // Update scanning step for visual animation
        setScanningStep((prev) => (prev + 1) % 4);

        // Different progress messages based on elapsed time
        if (elapsed < 3) {
          setProgress("🔍 Recherche de QR code...");
        } else if (elapsed < 6) {
          setProgress("📷 Analyse de l'image...");
        } else if (elapsed < 9) {
          setProgress("⚡ Détection en cours...");
        } else {
          setProgress("🔄 Scan approfondi...");
        }
      }
    }, 1000);

    return () => {
      isMounted = false;
      if (progressInterval) {
        clearInterval(progressInterval);
      }
    };
  }, []);

  if (isScanning) {
    const scanningDots = ".".repeat(scanningStep + 1);
    const progressBar = "█".repeat(Math.floor((elapsedTime / parseFloat(preferences.timeout || "12")) * 10)) + "░".repeat(10 - Math.floor((elapsedTime / parseFloat(preferences.timeout || "12")) * 10));

    return (
      <Detail
        markdown={`# 📸 Scanner de QR Code

**Placez un QR code devant votre caméra...**

Le scanner détectera automatiquement le QR code.

## Progression du scan
\`\`\`
${progressBar}
\`\`\`

**${progress}**${scanningDots}

---

### Instructions
- 📱 **Positionnez** le QR code dans le champ de la caméra
- ⏱️ **Attendez** la détection automatique
- 📋 Le contenu sera **copié** dans le presse-papier`}
        metadata={
          <Detail.Metadata>
            <Detail.Metadata.Label title="Statut" text="Scan en cours..." icon={Icon.Camera} />
            <Detail.Metadata.Label title="Progression" text={progress} />
            <Detail.Metadata.Label title="Temps écoulé" text={`${elapsedTime}s`} />
            <Detail.Metadata.Separator />
            <Detail.Metadata.Label
              title="Timeout"
              text={`${preferences.timeout || "12"} secondes`}
            />
            <Detail.Metadata.Label
              title="Auto-copie"
              text={preferences.autoCopy ? "Activé" : "Désactivé"}
            />
            <Detail.Metadata.Label
              title="Auto-ouvrir URLs"
              text={preferences.autoOpenUrls ? "Activé" : "Désactivé"}
            />
          </Detail.Metadata>
        }
      />
    );
  }

  if (!result) {
    return <Detail markdown="# Erreur\n\nAucun résultat disponible." />;
  }

  if (!result.success) {
    return (
      <Detail
        markdown={`# ❌ Échec du scan

## Problème détecté
${result.message}

---

### Solutions possibles
- 📷 **Vérifiez les permissions** de la caméra
- 🔄 **Relancez** le scanner
- ⚙️ **Ouvrez les Préférences Système** pour autoriser l'accès caméra

### Instructions
1. Ouvrez **Préférences Système** > **Sécurité et confidentialité** > **Caméra**
2. Assurez-vous que **Raycast** a l'autorisation
3. Relancez le scanner`}
        metadata={
          <Detail.Metadata>
            <Detail.Metadata.Label title="Statut" text="Échec" icon={Icon.XMarkCircle} />
            <Detail.Metadata.Label title="Message" text={result.message} />
            <Detail.Metadata.Separator />
            <Detail.Metadata.Label title="Action requise" text="Vérifier les permissions" icon={Icon.ExclamationMark} />
          </Detail.Metadata>
        }
        actions={
          <ActionPanel>
            <Action.Open
              title="Ouvrir les Préférences Système"
              target="x-apple.systempreferences:com.apple.preference.security?Privacy_Camera"
              icon={Icon.Gear}
            />
          </ActionPanel>
        }
      />
    );
  }

  const qrData = result.data || "";
  const isUrl = result.is_url || false;

  return (
    <Detail
      markdown={`# ✅ QR Code détecté!

## Contenu scanné
\`\`\`
${qrData}
\`\`\`

${isUrl ?
  `## 🔗 URL détectée

**Appuyez sur Entrée pour ouvrir le lien dans votre navigateur**

> ${qrData}` :
  `## 📝 Texte détecté

Le contenu a été copié dans votre presse-papier.`}

---

### Actions disponibles
- **Entrée** : ${isUrl ? "Ouvrir l'URL" : "Copier le texte"}
- **Cmd+C** : Copier dans le presse-papier
- **Cmd+V** : Coller le contenu`}
      metadata={
        <Detail.Metadata>
          <Detail.Metadata.Label title="Statut" text="Succès" icon={Icon.CheckCircle} />
          <Detail.Metadata.Label title="Type" text={isUrl ? "URL" : "Texte"} icon={isUrl ? Icon.Link : Icon.Text} />
          <Detail.Metadata.Separator />
          <Detail.Metadata.Label title="Contenu" text={qrData.length > 50 ? qrData.substring(0, 50) + "..." : qrData} />
          <Detail.Metadata.Separator />
          <Detail.Metadata.Label
            title="Copié"
            text={preferences.autoCopy ? "Oui" : "Non"}
            icon={preferences.autoCopy ? Icon.CheckCircle : Icon.XMarkCircle}
          />
          {isUrl && (
            <Detail.Metadata.Label
              title="Ouvert automatiquement"
              text={preferences.autoOpenUrls ? "Oui" : "Non"}
              icon={preferences.autoOpenUrls ? Icon.CheckCircle : Icon.XMarkCircle}
            />
          )}
        </Detail.Metadata>
      }
      actions={
        <ActionPanel>
          {isUrl ? (
            <>
              <Action.OpenInBrowser url={qrData} title="Ouvrir l'URL" icon={Icon.Globe} />
              <Action.CopyToClipboard content={qrData} title="Copier l'URL" icon={Icon.Clipboard} />
            </>
          ) : (
            <Action.CopyToClipboard content={qrData} title="Copier le texte" icon={Icon.Clipboard} />
          )}
          <Action.Paste content={qrData} title="Coller" icon={Icon.Clipboard} />
        </ActionPanel>
      }
    />
  );
}
