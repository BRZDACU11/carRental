import React, { useState, useEffect } from "react";
import { X, Calendar, CalendarDays, Wallet, User as UserIcon, CheckCircle, AlertOctagon, HelpCircle, Users, Fuel, Drill } from "lucide-react";
import { useAuth } from "../context/AuthContext.tsx";
import { Car } from "../types.ts";

interface CarDetailsProps {
  car: Car | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
  onSuccess: () => void;
}

export const CarDetails: React.FC<CarDetailsProps> = ({ car, isOpen, onClose, onOpenAuth, onSuccess }) => {
  const { user, profile, token } = useAuth();
  
  // Date and reserving states
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [daysCount, setDaysCount] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Synchronize state resets when model selection swaps
  useEffect(() => {
    if (isOpen) {
      // Set tomorrow as default start date
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfterTomorrow = new Date();
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 3);

      const toIsoString = (d: Date) => d.toISOString().split("T")[0];

      setStartDate(toIsoString(tomorrow));
      setEndDate(toIsoString(dayAfterTomorrow));
      setErrorMsg("");
      setBookingSuccess(false);
    }
  }, [isOpen, car]);

  // Recalculate duration and pricing estimates
  useEffect(() => {
    if (startDate && endDate && car) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (start < end) {
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        setDaysCount(days);
        setTotalCost(days * car.pricePerDay);
        setErrorMsg("");
      } else {
        setDaysCount(0);
        setTotalCost(0);
        if (startDate === endDate) {
          setErrorMsg("MINIMUM: Wynajem musi trwać co najmniej 1 dobę.");
        } else {
          setErrorMsg("Data zwrotu musi wypaść po dacie rozpoczęcia wynajmu.");
        }
      }
    } else {
      setDaysCount(0);
      setTotalCost(0);
    }
  }, [startDate, endDate, car]);

  if (!isOpen || !car) return null;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    if (!user) {
      setSubmitting(false);
      onOpenAuth();
      return;
    }

    if (daysCount <= 0) {
      setErrorMsg("Wprowadź prawidłowy okres wynajmu przed wysłaniem rezerwacji.");
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          carId: car.id,
          startDate,
          endDate,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setBookingSuccess(true);
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 2200);
      } else {
        setErrorMsg(data.error || "Wystąpił nieoczekiwany błąd. Rezerwacja nie powiodła się.");
      }
    } catch (err) {
      console.error("Booking error:", err);
      setErrorMsg("Brak połączenia z serwerem. Spróbuj ponownie później.");
    } finally {
      setSubmitting(false);
    }
  };

  const isRentable = car.isAvailable && !car.isUnderMaintenance;

  // Formatting strings
  const fuelTranslation: { [key: string]: string } = {
    electric: "Elektryczny",
    petrol: "Benzyna",
    diesel: "Olej napędowy (Diesel)",
    hybrid: "Hybryda",
  };

  const transmissionTranslation: { [key: string]: string } = {
    manual: "Manualna skrzynia biegów",
    automatic: "Automatyczna skrzynia biegów",
  };

  // Get minimum start date (today / tomorrow to avoid locking users)
  const getMinStartDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    return today.toISOString().split("T")[0];
  };

  return (
    <div id="car-details-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto relative transition-all duration-300">
        
        {/* Close Button Trigger */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-600 focus:outline-hidden hover:bg-gray-100 rounded-full p-2 transition-colors border border-gray-100 bg-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          
          {/* LEFT: Photo and description detail */}
          <div className="lg:col-span-7 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-gray-100">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block mb-1">
              PRODUCENT: {car.brand}
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-gray-950 font-sans tracking-tight">
              {car.name}
            </h3>
            
            {/* Category tag bubble */}
            <div className="flex items-center space-x-2 mt-2">
              <span className="py-0.5 px-3 bg-indigo-50 border border-indigo-100 rounded-full text-xs font-semibold text-indigo-700">
                Segment: {car.category}
              </span>
              {car.isUnderMaintenance ? (
                <span className="py-0.5 px-3 bg-red-100 border border-red-200 text-red-700 rounded-full text-xs font-bold">
                  Warsztat (Niedostępny)
                </span>
              ) : !car.isAvailable ? (
                <span className="py-0.5 px-3 bg-amber-100 border border-amber-200 text-amber-800 rounded-full text-xs font-bold">
                  Wynajęty na inne terminy
                </span>
              ) : (
                <span className="py-0.5 px-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-full text-xs font-bold">
                  Flota: Gotowy do drogi
                </span>
              )}
            </div>

            {/* Photo illustration aspect frame */}
            <div className="mt-6 aspect-video rounded-xl bg-gray-100 overflow-hidden relative border border-gray-200 shadow-xs">
              <img
                src={car.imageUrl}
                alt={`${car.brand} ${car.name}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Specefication parameters dashboard */}
            <div className="mt-6">
              <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                Specyfikacja techniczna
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-gray-50 rounded-xl flex items-center space-x-3 border border-gray-100">
                  <Users className="h-5 w-5 text-indigo-600 shrink-0" />
                  <div>
                    <p className="text-[10px] uppercase font-bold tracking-wide text-gray-400">Pojemność</p>
                    <p className="text-xs font-semibold text-gray-800">{car.seats} Miejsc siedzących</p>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl flex items-center space-x-3 border border-gray-100">
                  <Fuel className="h-5 w-5 text-indigo-600 shrink-0" />
                  <div>
                    <p className="text-[10px] uppercase font-bold tracking-wide text-gray-400">Silnik</p>
                    <p className="text-xs font-semibold text-gray-800">{fuelTranslation[car.fuelType] || car.fuelType}</p>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl flex items-center space-x-3 border border-gray-100">
                  <Drill className="h-5 w-5 text-indigo-600 shrink-0" />
                  <div>
                    <p className="text-[10px] uppercase font-bold tracking-wide text-gray-400">Skrzynia</p>
                    <p className="text-xs font-semibold text-gray-800 truncate">{transmissionTranslation[car.transmission] || car.transmission}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mt-6">
              <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-2">
                Opis pojazdu
              </h4>
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                {car.description || "Brak dodatkowego opisu dla wybranego samochodu floty. Pojazd sprawny, czysty, po przeglądzie i umyty."}
              </p>
            </div>
          </div>

          {/* RIGHT: Booking calendar & checkout total price calculator */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-gray-50 flex flex-col justify-between rounded-r-2xl">
            <div>
              <h3 className="text-lg font-bold text-gray-950 uppercase tracking-wider mb-1.5 flex items-center space-x-1.5">
                <CalendarDays className="h-5 w-5 text-indigo-600" />
                <span>Rezerwacja pojazdu</span>
              </h3>
              <p className="text-xs text-gray-500 mb-6">
                Zadeklaruj planowane ramy czasowe podróży, aby zweryfikować dostępność i poznać szacowany koszt wynajmu.
              </p>

              {bookingSuccess ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-center space-y-3 shadow-xs animate-pulse">
                  <CheckCircle className="h-12 w-12 text-emerald-600 mx-auto" />
                  <h4 className="font-bold text-base">Zgłoszono Rezerwację!</h4>
                  <p className="text-xs leading-normal">
                    Twoje zgłoszenie wpłynęło do systemu. Możesz śledzić status w panelu "Moje rezerwacje".
                  </p>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  {errorMsg && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-start space-x-2">
                      <AlertOctagon className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Data rozpoczęcia wynajmu
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                        <Calendar className="h-4 w-4" />
                      </span>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        min={getMinStartDate()}
                        disabled={!isRentable}
                        className="w-full pl-9 pr-4 py-2 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all disabled:opacity-55"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Planowana data zwrotu auta
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                        <Calendar className="h-4 w-4" />
                      </span>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        min={startDate || getMinStartDate()}
                        disabled={!isRentable}
                        className="w-full pl-9 pr-4 py-2 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all disabled:opacity-55"
                      />
                    </div>
                  </div>

                  {/* Summary calculations */}
                  {isRentable && daysCount > 0 && (
                    <div className="p-4 bg-white rounded-xl border border-gray-100 text-sm text-gray-700 space-y-2 mt-4 shadow-2xs">
                      <div className="flex justify-between items-center text-xs">
                        <span>Liczba dób hotelowych:</span>
                        <span className="font-bold">{daysCount} dób</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span>Cena za dobę:</span>
                        <span className="font-bold">{car.pricePerDay} PLN</span>
                      </div>
                      <div className="border-t border-gray-100 pt-2 flex justify-between items-center text-base font-extrabold text-gray-950">
                        <span className="flex items-center space-x-1">
                          <Wallet className="h-4 w-4 text-indigo-600" />
                          <span>Razem brutto:</span>
                        </span>
                        <span className="text-xl text-indigo-600">{totalCost} PLN</span>
                      </div>
                    </div>
                  )}

                  {/* Booking actions */}
                  <div className="pt-2">
                    {user ? (
                      <button
                        type="submit"
                        disabled={submitting || !isRentable || daysCount <= 0}
                        className="w-full inline-flex justify-center items-center py-3 px-4 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 disabled:bg-gray-300 disabled:opacity-60 transition-all cursor-pointer shadow-sm"
                      >
                        {submitting
                          ? "Weryfikacja dostępności & rezerwacja..."
                          : isRentable
                          ? "Rezerwuj samochód"
                          : "Obecnie niedostępny"}
                      </button>
                    ) : (
                      <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl text-center">
                        <p className="text-xs text-indigo-950 font-medium mb-3 flex items-center justify-center space-x-1">
                          <UserIcon className="h-3.5 w-3.5 text-indigo-600" />
                          <span>Zaloguj się, aby złożyć rezerwację</span>
                        </p>
                        <button
                          type="button"
                          onClick={onOpenAuth}
                          className="py-2 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all cursor-pointer"
                        >
                          Zarejestruj / Zaloguj
                        </button>
                      </div>
                    )}
                  </div>
                </form>
              )}
            </div>

            {/* Assistance parameters footer */}
            <div className="mt-8 pt-4 border-t border-gray-200">
              <div className="flex items-start space-x-2.5 text-[11px] text-gray-500 leading-normal">
                <HelpCircle className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-gray-700">Polityka bezpłatnej modyfikacji</p>
                  <p>Rezerwację możesz bezpłatnie odwołać w panelu klienta, dopóki administrator nie potwierdzi zamówionego pojazdu.</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
export default CarDetails;
