import React, { useState } from "react";
import { Calendar, CircleDot, AlertOctagon, Euro, CheckCircle, Ban, ArrowRight, UserCircle, CarFront } from "lucide-react";
import { Booking, BookingStatus } from "../types.ts";

interface BookingListProps {
  bookings: Booking[];
  isAdmin: boolean;
  onStatusChange: (id: string, newStatus: BookingStatus) => Promise<void>;
  loading: boolean;
}

export const BookingList: React.FC<BookingListProps> = ({ bookings, isAdmin, onStatusChange, loading }) => {
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleAction = async (id: string, newStatus: BookingStatus) => {
    setUpdatingId(id);
    try {
      await onStatusChange(id, newStatus);
    } catch (err) {
      console.error("Action error:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case "confirmed":
        return (
          <span className="inline-flex items-center space-x-1 py-1 px-3.5 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold font-sans">
            <CheckCircle className="h-3.5 w-3.5" />
            <span>Potwierdzona</span>
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center space-x-1 py-1 px-3.5 bg-red-100 text-red-800 border border-red-200 rounded-full text-xs font-bold font-sans">
            <Ban className="h-3.5 w-3.5" />
            <span>Anulowana</span>
          </span>
        );
      case "pending":
      default:
        return (
          <span className="inline-flex items-center space-x-1 py-1 px-3.5 bg-amber-100 text-amber-800 border border-amber-200 rounded-full text-xs font-bold font-sans">
            <CircleDot className="h-3.5 w-3.5 animate-pulse" />
            <span>Oczekująca</span>
          </span>
        );
    }
  };

  if (loading) {
    return (
      <div id="booking-loading" className="flex flex-col items-center justify-center p-12 text-gray-500 space-y-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <p className="text-sm font-medium">Ładowanie wykazu rezerwacji...</p>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div id="bookings-empty" className="text-center py-12 px-6 bg-white border border-gray-150 rounded-2xl p-8 max-w-lg mx-auto">
        <CarFront className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h4 className="font-bold text-gray-950 text-lg mb-1">Brak rezerwacji w systemie</h4>
        <p className="text-sm text-gray-500 leading-normal">
          {isAdmin 
            ? "Klienci nie zgłosili jeszcze żadnych rezerwacji we flocie." 
            : "Twoja historia rezerwacji jest pusta. Przejrzyj naszą flotę i zarezerwuj swój pierwszy samochód!"}
        </p>
      </div>
    );
  }

  // Format dates helper (YYYY-MM-DD -> DD.MM.YYYY)
  const formatDateString = (iso: string) => {
    try {
      const parts = iso.split("-");
      if (parts.length === 3) {
        return `${parts[2]}.${parts[1]}.${parts[0]}`;
      }
      return iso;
    } catch {
      return iso;
    }
  };

  return (
    <div id="booking-list" className="space-y-4">
      {bookings.map((booking) => {
        const isPending = booking.status === "pending";
        const isUpdating = updatingId === booking.id;

        return (
          <div
            key={booking.id}
            className="bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all duration-200 p-5 sm:p-6"
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              
              {/* Box 1: Car image & details info */}
              <div className="flex items-center space-x-4">
                <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-xl bg-gray-50 overflow-hidden shrink-0 border border-gray-100">
                  <img
                    src={booking.carImage}
                    alt={booking.carName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-0.5">
                    ID: {booking.id}
                  </span>
                  <h4 className="text-base sm:text-lg font-bold text-gray-950 leading-snug">
                    {booking.carName}
                  </h4>
                  
                  {/* For admin: displaying customer info */}
                  {isAdmin && (
                    <div className="mt-1.5 flex items-center space-x-1.5 text-xs text-gray-500">
                      <UserCircle className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-gray-700">{booking.userName}</span>
                      <span className="text-gray-300">|</span>
                      <span className="truncate max-w-[140px] sm:max-w-xs">{booking.userEmail}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Box 2: Time frames and Dates */}
              <div className="flex flex-wrap items-center gap-2 text-sm text-gray-700 bg-gray-50/50 px-4 py-3 rounded-xl border border-gray-100">
                <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                <span className="font-bold text-gray-800">{formatDateString(booking.startDate)}</span>
                <ArrowRight className="h-3 w-3 text-gray-400 mx-1" />
                <span className="font-bold text-gray-800">{formatDateString(booking.endDate)}</span>
              </div>

              {/* Box 3: Total Cost and Status */}
              <div className="flex items-center justify-between lg:justify-end lg:space-x-8 gap-4 border-t lg:border-t-0 pt-4 lg:pt-0">
                <div className="lg:text-right">
                  <p className="text-[10px] uppercase font-bold tracking-wide text-gray-400">Kwota do zapłaty</p>
                  <p className="text-lg font-extrabold text-indigo-600 text-left lg:text-right">
                    {booking.totalPrice} <span className="text-xs font-semibold text-gray-700">PLN</span>
                  </p>
                </div>

                <div className="flex flex-col items-end space-y-2">
                  {getStatusBadge(booking.status)}
                </div>
              </div>

              {/* Box 4: Command controls context */}
              <div className="flex items-center justify-end space-x-2 border-t lg:border-t-0 pt-4 lg:pt-0 shrink-0">
                {isAdmin ? (
                  isPending && (
                    <div className="flex space-x-2 w-full sm:w-auto">
                      <button
                        onClick={() => handleAction(booking.id, "cancelled")}
                        disabled={isUpdating}
                        className="flex-1 sm:flex-initial inline-flex justify-center items-center px-3.5 py-1.5 border border-red-300 rounded-lg text-xs font-bold text-red-700 bg-white hover:bg-red-50 focus:outline-hidden disabled:opacity-50 transition-all cursor-pointer"
                      >
                        Odrzuć
                      </button>
                      <button
                        onClick={() => handleAction(booking.id, "confirmed")}
                        disabled={isUpdating}
                        className="flex-1 sm:flex-initial inline-flex justify-center items-center px-4 py-1.5 border border-transparent rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-hidden disabled:opacity-50 transition-all cursor-pointer"
                      >
                        Potwierdź
                      </button>
                    </div>
                  )
                ) : (
                  isPending && (
                    <button
                      onClick={() => handleAction(booking.id, "cancelled")}
                      disabled={isUpdating}
                      className="w-full sm:w-auto inline-flex justify-center items-center px-3.5 py-1.5 border border-gray-300 rounded-lg text-xs font-bold text-red-600 bg-white hover:bg-red-50 focus:outline-hidden disabled:opacity-50 transition-all cursor-pointer"
                    >
                      {isUpdating ? "Odwoływanie..." : "Anuluj rezerwację"}
                    </button>
                  )
                )}

                {/* Confirm cancelled or confirmed items can be noted */}
                {!isPending && (
                  <span className="text-xs text-gray-400 font-medium italic">Rezerwacja zamknięta</span>
                )}
              </div>

            </div>
          </div>
        );
      })}
    </div>
  );
};
export default BookingList;
