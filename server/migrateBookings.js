const { db } = require("./firebaseAdmin");
const { FieldValue } = require("firebase-admin/firestore");

// Convert date strings into individual nights.
// The checkout date is not reserved.
function getReservedDates(checkIn, checkOut) {
  const start = new Date(`${checkIn}T00:00:00.000Z`);
  const end = new Date(`${checkOut}T00:00:00.000Z`);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    start >= end
  ) {
    return null;
  }

  const dates = [];

  for (
    let current = new Date(start);
    current < end;
    current.setUTCDate(current.getUTCDate() + 1)
  ) {
    dates.push(current.toISOString().slice(0, 10));
  }

  return dates;
}

async function migrateBookings() {
  console.log("Starting existing booking migration...");

  // Retrieve existing bookings from all customer accounts.
  const snapshot = await db.collectionGroup("bookings").get();

  console.log(`Found ${snapshot.size} existing bookings.`);

  const activeBookings = [];
  const skipped = [];

  for (const bookingDoc of snapshot.docs) {
    const booking = bookingDoc.data();
    const pathParts = bookingDoc.ref.path.split("/");

    // Only process customer booking documents.
    if (
      pathParts.length !== 4 ||
      pathParts[0] !== "users" ||
      pathParts[2] !== "bookings"
    ) {
      continue;
    }

    const status = String(booking.status || "").toLowerCase();

    // Cancelled bookings must not reserve dates.
    if (!["pending", "confirmed"].includes(status)) {
      skipped.push({
        bookingId: bookingDoc.id,
        reason: `Status is ${status || "missing"}`,
      });
      continue;
    }

    const accommodationId = String(booking.accommodationId || "");
    const userId = pathParts[1];

    if (!accommodationId) {
      skipped.push({
        bookingId: bookingDoc.id,
        reason: "Missing accommodationId",
      });
      continue;
    }

    const dates = getReservedDates(booking.checkIn, booking.checkOut);

    if (!dates || dates.length === 0 || dates.length > 450) {
      skipped.push({
        bookingId: bookingDoc.id,
        reason: "Invalid booking dates or too many nights",
      });
      continue;
    }

    activeBookings.push({
      bookingId: bookingDoc.id,
      userId,
      accommodationId,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      status,
      dates,
    });
  }

  console.log(
    `Pending and confirmed bookings to process: ${activeBookings.length}`,
  );

  // Group bookings by accommodation and date.
  const dateOwners = new Map();

  for (const booking of activeBookings) {
    for (const date of booking.dates) {
      const key = `${booking.accommodationId}/${date}`;

      if (!dateOwners.has(key)) {
        dateOwners.set(key, []);
      }

      dateOwners.get(key).push(booking.bookingId);
    }
  }

  // Detect conflicts between existing bookings.
  const conflictingBookings = new Set();

  for (const [key, bookingIds] of dateOwners.entries()) {
    const uniqueIds = [...new Set(bookingIds)];

    if (uniqueIds.length > 1) {
      uniqueIds.forEach((id) => conflictingBookings.add(id));

      console.log(
        `DATE CONFLICT: ${key} is claimed by bookings: ${uniqueIds.join(", ")}`,
      );
    }
  }

  // Check reservations that may already exist from an earlier migration.
  for (const [key, bookingIds] of dateOwners.entries()) {
    const [accommodationId, date] = key.split("/");

    const reservationRef = db.doc(
      `accommodationReservations/${accommodationId}/dates/${date}`,
    );

    const reservationSnapshot = await reservationRef.get();

    if (reservationSnapshot.exists) {
      const existingBookingId = reservationSnapshot.data().bookingId;

      const uniqueIds = [...new Set(bookingIds)];

      if (!uniqueIds.includes(existingBookingId)) {
        uniqueIds.forEach((id) => conflictingBookings.add(id));

        console.log(
          `EXISTING RESERVATION CONFLICT: ${key} belongs to ${existingBookingId}`,
        );
      }
    }
  }

  // Write only bookings that have no date conflicts.
  let migrated = 0;

  for (const booking of activeBookings) {
    if (conflictingBookings.has(booking.bookingId)) {
      continue;
    }

    const batch = db.batch();

    for (const date of booking.dates) {
      const reservationRef = db.doc(
        `accommodationReservations/${booking.accommodationId}/dates/${date}`,
      );

      batch.set(reservationRef, {
        accommodationId: booking.accommodationId,
        bookingId: booking.bookingId,
        userId: booking.userId,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        status: booking.status,
        createdAt: FieldValue.serverTimestamp(),
      });
    }

    await batch.commit();

    migrated++;

    console.log(
      `Migrated booking ${booking.bookingId} (${booking.dates.length} nights).`,
    );
  }

  console.log("\nMigration summary:");
  console.log(`Total bookings found: ${snapshot.size}`);
  console.log(`Active bookings processed: ${activeBookings.length}`);
  console.log(`Successfully migrated: ${migrated}`);
  console.log(`Conflicting bookings: ${conflictingBookings.size}`);
  console.log(`Skipped bookings: ${skipped.length}`);

  if (skipped.length > 0) {
    console.log("\nSkipped bookings:", skipped);
  }

  if (conflictingBookings.size > 0) {
    console.log("\nWARNING: Existing booking conflicts need manual review.");
  } else {
    console.log("\nMigration completed without detected conflicts.");
  }
}

migrateBookings().catch((error) => {
  console.error("Migration failed:", error);
  process.exitCode = 1;
});
