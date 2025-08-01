import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

const db = admin.firestore();

// A function to set a user's role in custom claims and in Firestore.
export const assignUserRole = functions.https.onCall(
  async (data, context) => {
    
    const { userId, role } = data;
    const allowedRoles = ["admin", "designer", "moderator"];

    // The UID of the user calling the function
    const callerUid = context.auth?.uid;
    if (!callerUid) {
      throw new functions.https.HttpsError(
        "unauthenticated",
        "The function must be called while authenticated."
      );
    }

    // Get the caller's custom claims
    const callerUserRecord = await admin.auth().getUser(callerUid);
    const callerRole = callerUserRecord.customClaims?.["role"];

    if (!allowedRoles.includes(role)) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        `'${role}' is not a valid role.`
      );
    }

    // Only admins can assign roles to other users.
    // Or users can only self-assign the 'designer' role during registration.
    if (callerRole !== 'admin' && (callerUid !== userId || role !== 'designer')) {
        throw new functions.https.HttpsError(
            "permission-denied",
            "You do not have permission to assign this role."
        );
    }
    
    console.log(`Caller ${callerUid} (role: ${callerRole}) is attempting to set role '${role}' for user ${userId}`);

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
