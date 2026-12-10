import { createContext, useContext, useState } from "react";
import BookingForm from "../components/BookingForm";

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [selectedStay, setSelectedStay] = useState(null);

  const openBooking = (stay) => {
    if (!stay || !stay.id) {
      console.error("Invalid accommodation selected for booking.");
      return;
    }

    setSelectedStay(stay);
  };

  const closeBooking = () => {
    setSelectedStay(null);
  };

  return (
    <BookingContext.Provider
      value={{
        selectedStay,
        openBooking,
        closeBooking,
      }}
    >
      {children}

      {selectedStay && (
        <BookingForm stay={selectedStay} onClose={closeBooking} />
      )}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error("useBooking must be used inside BookingProvider");
  }

  return context;
}
