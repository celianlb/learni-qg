/**
 * Adaptateur Email avec Resend
 * https://resend.com/docs
 */

import "server-only";

// TODO: Installer Resend
// pnpm add resend

type SendEmailParams = {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
};

/**
 * Envoie un email via Resend
 */
export async function sendEmail(params: SendEmailParams): Promise<{ success: boolean; error?: string }> {
  try {
    // TODO: Implémenter avec Resend quand installé
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // await resend.emails.send({
    //   from: params.from || process.env.EMAIL_FROM || "noreply@skool.com",
    //   to: params.to,
    //   subject: params.subject,
    //   html: params.html,
    // });

    // Temporaire : log en console
    console.log("📧 Email envoyé (simulation):", {
      to: params.to,
      subject: params.subject,
    });

    return { success: true };
  } catch (error) {
    console.error("Erreur envoi email:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erreur inconnue",
    };
  }
}

/**
 * Template d'email pour nouvelle candidature
 */
export function buildApplicationNotificationEmail(data: {
  trainerName: string;
  trainerEmail: string;
  missionTitle: string;
  missionDate: string;
  coverNote?: string;
  applicationUrl: string;
}): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      border-radius: 8px 8px 0 0;
      text-align: center;
    }
    .content {
      background: #f9fafb;
      padding: 30px;
      border-radius: 0 0 8px 8px;
    }
    .card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
      border-left: 4px solid #667eea;
    }
    .button {
      display: inline-block;
      background: #667eea;
      color: white;
      padding: 12px 24px;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 0;
    }
    .footer {
      text-align: center;
      margin-top: 30px;
      color: #6b7280;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🎓 Nouvelle candidature reçue</h1>
  </div>

  <div class="content">
    <p>Bonjour,</p>

    <p>Une nouvelle candidature a été soumise pour une mission :</p>

    <div class="card">
      <h3>📋 Détails de la mission</h3>
      <p><strong>Formation :</strong> ${data.missionTitle}</p>
      <p><strong>Date :</strong> ${data.missionDate}</p>
    </div>

    <div class="card">
      <h3>👤 Formateur</h3>
      <p><strong>Nom :</strong> ${data.trainerName}</p>
      <p><strong>Email :</strong> ${data.trainerEmail}</p>
    </div>

    ${data.coverNote ? `
      <div class="card">
        <h3>💬 Message de motivation</h3>
        <p>${data.coverNote}</p>
      </div>
    ` : ''}

    <center>
      <a href="${data.applicationUrl}" class="button">
        Consulter la candidature
      </a>
    </center>

    <div class="footer">
      <p>Cet email a été envoyé automatiquement par la plateforme Skool</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Template d'email pour acceptation de candidature
 */
export function buildApplicationAcceptedEmail(data: {
  trainerName: string;
  missionTitle: string;
  missionDate: string;
  missionUrl: string;
}): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 30px;
      border-radius: 8px 8px 0 0;
      text-align: center;
    }
    .content {
      background: #f9fafb;
      padding: 30px;
      border-radius: 0 0 8px 8px;
    }
    .success-badge {
      background: #d1fae5;
      color: #065f46;
      padding: 8px 16px;
      border-radius: 20px;
      display: inline-block;
      font-weight: 600;
      margin: 10px 0;
    }
    .card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
    }
    .button {
      display: inline-block;
      background: #10b981;
      color: white;
      padding: 12px 24px;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 0;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>✅ Candidature acceptée !</h1>
  </div>

  <div class="content">
    <p>Bonjour ${data.trainerName},</p>

    <p>Excellente nouvelle ! Votre candidature a été acceptée.</p>

    <center>
      <span class="success-badge">Candidature approuvée</span>
    </center>

    <div class="card">
      <h3>📋 Détails de la mission</h3>
      <p><strong>Formation :</strong> ${data.missionTitle}</p>
      <p><strong>Date :</strong> ${data.missionDate}</p>
    </div>

    <p>Les prochaines étapes vous seront communiquées prochainement par l'équipe administrative.</p>

    <center>
      <a href="${data.missionUrl}" class="button">
        Voir la mission
      </a>
    </center>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Template d'email pour rejet de candidature
 */
export function buildApplicationRejectedEmail(data: {
  trainerName: string;
  missionTitle: string;
  rejectionNote?: string;
}): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
      color: white;
      padding: 30px;
      border-radius: 8px 8px 0 0;
      text-align: center;
    }
    .content {
      background: #f9fafb;
      padding: 30px;
      border-radius: 0 0 8px 8px;
    }
    .card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>Candidature non retenue</h1>
  </div>

  <div class="content">
    <p>Bonjour ${data.trainerName},</p>

    <p>Nous vous remercions pour votre candidature à la formation <strong>${data.missionTitle}</strong>.</p>

    <p>Après étude de votre profil, nous avons le regret de vous informer que votre candidature n'a pas été retenue pour cette mission.</p>

    ${data.rejectionNote ? `
      <div class="card">
        <p><strong>Motif :</strong></p>
        <p>${data.rejectionNote}</p>
      </div>
    ` : ''}

    <p>Nous vous encourageons à postuler à d'autres missions disponibles sur la plateforme.</p>

    <p>Cordialement,<br>L'équipe Skool</p>
  </div>
</body>
</html>
  `.trim();
}
