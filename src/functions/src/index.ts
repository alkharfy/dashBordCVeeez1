import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

const db = admin.firestore();
const auth = admin.auth();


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


export const createManagedUser = functions.https.onCall(async (data, context) => {
  // 1. Authentication & Authorization
  if (!context.auth || context.auth.token.role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'This function can only be called by an admin.');
  }

  // 2. Input Validation
  const { email, password, role, username, first_name, last_name, phone, is_active = true, sendResetEmail = true } = data || {};
  if (!email || !role || !username || !first_name || !last_name) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing required fields.');
  }
  if (!['designer','moderator'].includes(role)) {
    throw new functions.https.HttpsError('invalid-argument', 'Role must be "designer" or "moderator".');
  }

  try {
    // 3. Check for Username and Email Uniqueness
    const uname = String(username).trim();
    const userByEmail = await auth.getUserByEmail(email).catch(() => null);
    if(userByEmail) {
        throw new functions.https.HttpsError('already-exists', 'Email address already in use.');
    }

    const userByUsername = await db.collection('users').where('username', '==', uname).limit(1).get();
    if (!userByUsername.empty) {
      throw new functions.https.HttpsError('already-exists', 'Username already in use.');
    }

    // 4. Create Auth user
    const userRecord = await auth.createUser({
      email,
      password: password && password.length > 0 ? password : Math.random().toString(36).slice(-12),
      displayName: `${first_name} ${last_name}`,
      disabled: !is_active,
    });

    // 5. Set custom claims
    await auth.setCustomUserClaims(userRecord.uid, { role });

    // 6. Create Firestore profile
    const profile = {
      uid: userRecord.uid,
      email,
      username: uname,
      first_name,
      last_name,
      phone: phone ?? null,
      avatar_url: null,
      role,
      is_active,
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    };
    await db.collection('users').doc(userRecord.uid).set(profile);
    
    // 7. Optionally send password reset email
    if (sendResetEmail && !(password && password.length > 0)) {
      const link = await auth.generatePasswordResetLink(email);
      // In a real app, you would use a service like SendGrid or Mailgun to email this link.
      console.log(`Password reset link for ${email}: ${link}`);
    }

    return { success: true, uid: userRecord.uid };

  } catch (error: any) {
    console.error("Error creating managed user:", error);
    if (error.code === 'auth/email-already-exists' || (error.message && error.message.includes('already-exists'))) {
        throw new functions.https.HttpsError('already-exists', 'This email or username is already associated with an account.');
    }
    // Re-throw other errors
    throw new functions.https.HttpsError('internal', error.message || 'An unexpected error occurred.');
  }
});

    