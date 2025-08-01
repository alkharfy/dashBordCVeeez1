import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

const db = admin.firestore();

// A function to set a user's role in custom claims and in Firestore.
export const assignUserRole = functions.https.onCall(
  async (data, context) => {
    // Check if the request is made by an authenticated user.
    if (!context.auth) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "The function must be called while authenticated."
      );
    }

    const { userId, role } = data;
    const allowedRoles = ["admin", "designer", "moderator"];

    if (!allowedRoles.includes(role)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        "The specified role is not valid."
      );
    }

    // For now, we are allowing any authenticated user to call this for any
    // other user. In a production app, you would want to add more checks here,
    // e.g., only admins can assign roles, or users can only self-assign
    // the 'designer' role.
    const callerUid = context.auth.uid;
    console.log(`Caller ${callerUid} is attempting to set role ${role} for user ${userId}`);


    try {
      // Set custom claims
      await admin.auth().setCustomUserClaims(userId, { role });

      // Update the role in the user's Firestore document
      await db.collection("users").doc(userId).update({
        role: role,
        updated_at: admin.firestore.FieldValue.serverTimestamp(),
      });

      return { success: true, message: `Role '${role}' assigned to user ${userId}` };
    } catch (error) {
      console.error("Error assigning role:", error);
      throw new functions.https.HttpsError(
        "internal",
        "An error occurred while trying to assign the role."
      );
    }
  }
);
