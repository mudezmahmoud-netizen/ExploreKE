const { db } = require("./firebaseAdmin");

async function findConflictingBookings() {
  const bookingIds = ["JA234KefTa6u9a9gyo2v", "kzfxLaZ1yNV3VMdbKg43"];

  console.log("\nSearching for conflicting bookings...\n");

  const snapshot = await db.collectionGroup("bookings").get();

  const foundBookings = [];

  snapshot.forEach((document) => {
    if (bookingIds.includes(document.id)) {
      const data = document.data();

      const customerId = document.ref.parent.parent?.id;

      const booking = {
        bookingId: document.id,
        customerId,
        status: data.status,
        accommodationId: data.accommodationId,
        accommodationName: data.accommodationName,
        checkIn: data.checkIn,
        checkOut: data.checkOut,
      };

      foundBookings.push(booking);

      console.log("-----------------------------");
      console.log("Booking ID:", booking.bookingId);
      console.log("Customer ID:", booking.customerId);
      console.log("Status:", booking.status);
      console.log("Accommodation:", booking.accommodationName);
      console.log("Accommodation ID:", booking.accommodationId);
      console.log("Check-in:", booking.checkIn);
      console.log("Check-out:", booking.checkOut);
    }
  });

  console.log("\n========== COMPARISON ==========");

  if (foundBookings.length !== 2) {
    console.log("Could not find both bookings.");
  } else if (foundBookings[0].customerId === foundBookings[1].customerId) {
    console.log("Both bookings belong to the SAME customer.");
  } else {
    console.log("The bookings belong to DIFFERENT customers.");
  }
}

findConflictingBookings().catch(console.error);
