const functions = require("firebase-functions");
const admin = require("firebase-admin");
const twilio = require("twilio");

admin.initializeApp();

// 📱 SMS გაგზავნის ფუნქცია — Twilio-ს გამოყენებით
// გამოიძახება frontend-იდან httpsCallable-ით
exports.sendSMS = functions.https.onCall(async (data, context) => {

  // 🔐 მხოლოდ logged-in მომხმარებლებს შეუძლიათ გამოძახება
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "LOGIN_REQUIRED");
  }

  const { to, message } = data;

  if (!to || !message) {
    throw new functions.https.HttpsError("invalid-argument", "MISSING_FIELDS");
  }

  // Twilio credentials — firebase functions:config:set-ით ინახება
  const client = twilio(
    functions.config().twilio.sid,
    functions.config().twilio.token
  );

  try {
    await client.messages.create({
      body: message,
      from: functions.config().twilio.phone, // შენი Twilio ნომერი
      to: to,                                // მიმღების ნომერი
    });
    return { success: true };
  } catch (e) {
    console.error("Twilio error:", e);
    throw new functions.https.HttpsError("internal", e.message);
  }
});
