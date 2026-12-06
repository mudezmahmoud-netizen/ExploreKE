const { db } = require("./firebaseAdmin");
const { FieldValue } = require("firebase-admin/firestore");
const readline = require("readline/promises");
const { stdin, stdout } = require("process");

async function resolveConflict() {
  const firstBookingId = "kzfxLaZ1yNV3VMdbKg43";
  const laterBookingId = "JA234KefTa6u9a9gyo2v";

  const firstCustomerId = "hPkoDhtdCbSVs7rpF23CiVRRkhy2";
  const laterCustomerId = "JvwrGQHIF7Qzc959U3IHMIVJ41H2";

  const accommodationId = "1";

  const dates = ["2026-12-10", "2026-12-11", "2026-12-12"];

  const firstRef = db.doc(
    `users/${firstCustomerId}/bookings/${firstBookingId}`,
  );

  const laterRef = db.doc(
    `users/${laterCustomerId}/bookings/${laterBookingId}`,
  );

  const reservationRefs = dates.map((date) =>
    db.doc(`accommodationReservations/${accommodationId}/dates/${date}`),
  );

  console.log("Checking booking records...");

  const firstSnapshot = await firstRef.get();
  const laterSnapshot = await laterRef.get();

  if (!firstSnapshot.exists || !laterSnapshot.exists) {
    throw new Error("One or both bookings could not be found.");
  }

  const firstBooking = firstSnapshot.data();
  const laterBooking = laterSnapshot.data();

  if (firstBooking.status !== "pending" || laterBooking.status !== "pending") {
    throw new Error("Both bookings must still be pending. No changes made.");
  }

  if (
    String(firstBooking.accommodationId) !== accommodationId ||
    String(laterBooking.accommodationId) !== accommodationId
  ) {
    throw new Error("Accommodation IDs do not match.");
  }

  if (
    firstBooking.checkIn !== "2026-12-10" ||
    firstBooking.checkOut !== "2026-12-13" ||
    laterBooking.checkIn !== "2026-12-10" ||
    laterBooking.checkOut !== "2026-12-12"
  ) {
    throw new Error("Booking dates differ from the expected dates.");
  }

  const rl = readline.createInterface({ input: stdin, output: stdout });

  const answer = await rl.question(
    "\nThis will cancel the later booking and reserve December 10–12 for the first booking.\nType YES to continue: ",
  );

  rl.close();

  if (answer.trim() !== "YES") {
    console.log("Cancelled. No changes were made.");
    return;
  }

  await db.runTransaction(async (transaction) => {
    const first = await transaction.get(firstRef);
    const later = await transaction.get(laterRef);

    const reservationSnapshots = [];

    for (const ref of reservationRefs) {
      reservationSnapshots.push(await transaction.get(ref));
    }

    if (
      !first.exists ||
      !later.exists ||
      first.data().status !== "pending" ||
      later.data().status !== "pending"
    ) {
      throw new Error("Booking status changed. No changes made.");
    }

    for (let i = 0; i < reservationSnapshots.length; i++) {
      const reservation = reservationSnapshots[i];

      if (
        reservation.exists &&
        reservation.data().bookingId !== firstBookingId
      ) {
        throw new Error(
          `Date ${dates[i]} is already reserved by another booking.`,
        );
      }
    }

    transaction.update(laterRef, {
      status: "cancelled",
      cancelledAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      cancellationReason: "Overlapping booking; first booking takes priority",
    });

    dates.forEach((date, index) => {
      transaction.set(reservationRefs[index], {
        accommodationId,
        bookingId: firstBookingId,
        userId: firstCustomerId,
        checkIn: "2026-12-10",
        checkOut: "2026-12-13",
        status: "pending",
        createdAt: FieldValue.serverTimestamp(),
      });
    });
  });

  console.log("\nConflict resolved successfully.");
  console.log("First booking retained.");
  console.log("Later booking cancelled.");
  console.log("Three reservation dates created.");
}

resolveConflict().catch((error) => {
  console.error("\nERROR:", error.message);
});
