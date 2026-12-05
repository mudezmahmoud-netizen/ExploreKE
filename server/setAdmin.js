const { auth } = require("./firebaseAdmin");

const adminUid = "hPkoDhtdCbSVs7rpF23CiVRRkhy2";
const adminEmail = "mudezmahmoud@gmail.com";
async function setAdmin() {
  try {
    // Verify that the UID belongs to the intended account
    const user = await auth.getUser(adminUid);

    if (user.email?.toLowerCase() !== adminEmail.toLowerCase()) {
      throw new Error("The account email does not match.");
    }

    // Preserve any existing custom claims
    await auth.setCustomUserClaims(adminUid, {
      ...user.customClaims,
      admin: true,
    });

    console.log("Administrator permissions assigned successfully!");
    console.log(`Admin account: ${user.email}`);
  } catch (error) {
    console.error("Failed to assign administrator permissions:", error);
    process.exitCode = 1;
  }
}

setAdmin();
