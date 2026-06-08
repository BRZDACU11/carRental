import React, { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar.tsx";
import { AuthModal } from "./components/AuthModal.tsx";
import { CarCard } from "./components/CarCard.tsx";
import { CarDetails } from "./components/CarDetails.tsx";
import { AddCarModal } from "./components/AddCarModal.tsx";
import { BookingList } from "./components/BookingList.tsx";
import { AuthProvider, useAuth } from "./context/AuthContext.tsx";
import { Car, Booking, BookingStatus, CarCategory } from "./types.ts";
import { 
  SlidersHorizontal, 
  Search, 
  PlusCircle, 
  Sparkles, 
  HelpCircle, 
  Info, 
  Calendar,
  CheckCircle,
  AlertTriangle,
  History,
  Car as CarIcon,
  ChevronDown
} from "lucide-react";

function InnerApp() {
  const { user, profile, token, loading: authLoading } = useAuth();
  
  // Navigation
  const [activeTab, setActiveTab] = useState<"home" | "bookings" | "admin">("home");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [addCarModalOpen, setAddCarModalOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);

  // Cars data and filters
  const [cars, setCars] = useState<Car[]>([]);
  const [carsLoading, setCarsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [transmissionFilter, setTransmissionFilter] = useState<string>("all");
  const [fuelFilter, setFuelFilter] = useState<string>("all");
  const [priceMax, setPriceMax] = useState<number>(1000);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Bookings data
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  
  // Admin fleet list inline-edit states
  const [editingPriceCarId, setEditingPriceCarId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState("");

  // Fetch cars catalog from Express API
  const fetchCars = async () => {
    setCarsLoading(true);
    try {
      const response = await fetch("/api/cars");
      if (response.ok) {
        const data = await response.json();
        setCars(data);
        
        // Find maximum price to set sliders
        if (data.length > 0) {
          const max = Math.max(...data.map((c: Car) => c.pricePerDay));
          setPriceMax(max);
        }
      } else {
        console.error("Failed fetching cars list");
      }
    } catch (err) {
      console.error("Network error fetching cars:", err);
    } finally {
      setCarsLoading(false);
    }
  };

  // Fetch bookings based on active role
  const fetchBookings = async () => {
    if (!user || !token) return;
    setBookingsLoading(true);
    try {
      const response = await fetch("/api/bookings", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setBookings(data);
      } else {
        console.error("Failed drawing bookings listings", response.status);
      }
    } catch (err) {
      console.error("Error calling bookings API:", err);
    } finally {
      setBookingsLoading(false);
    }
  };

  // Load initial content on boot
  useEffect(() => {
    fetchCars();
  }, []);

  // Update listings load trigger when logins/role updates or active tab switches
  useEffect(() => {
    if (activeTab === "bookings" || activeTab === "admin") {
      fetchBookings();
    }
  }, [activeTab, user, token]);

  const handleBookingStatusChange = async (id: string, newStatus: BookingStatus) => {
    try {
      const response = await fetch(`/api/bookings/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        // Redraw listings locally
        setBookings((prevBookings) =>
          prevBookings.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
        );
        // If a status was edited, reload cars list to capture availability shifts
        fetchCars();
      } else {
        const data = await response.json();
        alert(data.error || "Nie udało się zmienić statusu rezerwacji.");
      }
    } catch (err) {
      console.error("Error setting booking status:", err);
    }
  };

  // Admin inline car maintenance controls
  const handleToggleMaintenance = async (carId: string, currentVal: boolean) => {
    try {
      const response = await fetch(`/api/cars/${carId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isUnderMaintenance: !currentVal }),
      });

      if (response.ok) {
        setCars((prevCars) =>
          prevCars.map((c) => (c.id === carId ? { ...c, isUnderMaintenance: !currentVal } : c))
        );
      }
    } catch (err) {
      console.error("Error setting maintenance status:", err);
    }
  };

  const handleToggleAvailability = async (carId: string, currentVal: boolean) => {
    try {
      const response = await fetch(`/api/cars/${carId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isAvailable: !currentVal }),
      });

      if (response.ok) {
        setCars((prevCars) =>
          prevCars.map((c) => (c.id === carId ? { ...c, isAvailable: !currentVal } : c))
        );
      }
    } catch (err) {
      console.error("Error setting availability status:", err);
    }
  };

  const handlePriceUpdateSubmit = async (carId: string) => {
    const val = Number(editingPriceValue);
    if (!editingPriceValue || isNaN(val) || val <= 0) {
      alert("Proszę wpisać prawidłową wartość ceny większą od 0.");
      return;
    }

    try {
      const response = await fetch(`/api/cars/${carId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ pricePerDay: val }),
      });

      if (response.ok) {
        setCars((prevCars) =>
          prevCars.map((c) => (c.id === carId ? { ...c, pricePerDay: val } : c))
        );
        setEditingPriceCarId(null);
      } else {
        const data = await response.json();
        alert(data.error || "Wystąpił błąd zapisu ceny.");
      }
    } catch (err) {
      console.error("Error editing price:", err);
    }
  };

  // Filtering Logic
  const filteredCars = cars.filter((car) => {
    const query = searchQuery.toLowerCase().trim();
    // 1. Text Search matching Brand or Model name
    const matchSearch =
      query === "" ||
      car.brand.toLowerCase().includes(query) ||
      car.name.toLowerCase().includes(query) ||
      car.category.toLowerCase().includes(query);

    // 2. Segment Category filter
    const matchCategory = categoryFilter === "all" || car.category === categoryFilter;

    // 3. Transmission filter
    const matchTransmission = transmissionFilter === "all" || car.transmission === transmissionFilter;

    // 4. Fuel Type filter
    const matchFuel = fuelFilter === "all" || car.fuelType === fuelFilter;

    // 5. Pricing Range Slider
    const matchPrice = car.pricePerDay <= priceMax;

    // 6. Available items checking
    const matchAvailable = !onlyAvailable || (car.isAvailable && !car.isUnderMaintenance);

    return matchSearch && matchCategory && matchTransmission && matchFuel && matchPrice && matchAvailable;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col text-gray-900 selection:bg-indigo-600 selection:text-white antialiased">
      {/* Header and Branding Navbar */}
      <Navbar
        onOpenAuth={() => setAuthModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (!user && (tab === "bookings" || tab === "admin")) {
            setAuthModalOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
      />

      {/* Main Container Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* VIEW A: Catalog / Landing page */}
        {activeTab === "home" && (
          <div id="view-home" className="space-y-8">
            
            {/* HERO BANNER SECTION */}
            <div className="bg-gradient-to-r from-indigo-900 to-indigo-950 rounded-3xl overflow-hidden relative shadow-lg text-white p-8 sm:p-12 md:p-16 flex flex-col justify-center min-h-[340px]">
              {/* Abs decoration backdrop */}
              <div className="absolute inset-0 opacity-15 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=1200" 
                  alt="Car illustration backdrop" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale scale-105"
                />
              </div>

              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="py-1 px-3.5 bg-indigo-500/30 backdrop-blur-xs rounded-full text-indigo-300 text-xs font-bold uppercase tracking-widest inline-flex items-center space-x-1 border border-indigo-500/20">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Komfort i Wolność Podróży</span>
                </span>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-sans tracking-tight leading-tight">
                  Wypożycz samochód <br className="hidden sm:inline" /> marzeń w kilka minut
                </h1>
                <p className="text-indigo-200 text-sm sm:text-base leading-relaxed">
                  Przejrzyste warunki, zero ukrytych kosztów i ubezpieczenie AC/OC w cenie. Wybierz auto z naszej elitarnej floty, określ ramy czasowe podróży i zaoszczędź na rezerwacji bezpośredniej.
                </p>
              </div>
            </div>

            {/* SEARCH AND FILTERS BAR */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Search Text Input */}
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                    <Search className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="text"
                    placeholder="Wyszukaj markę lub model (np. Tesla, Audi, Ford)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50/50 border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-gray-800 placeholder:text-gray-400"
                  />
                </div>

                {/* Filter toggle and status */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`px-4 py-3 rounded-xl border text-sm font-semibold flex items-center space-x-1.5 focus:outline-hidden transition-all duration-150 cursor-pointer ${
                      showFilters || categoryFilter !== "all" || transmissionFilter !== "all" || fuelFilter !== "all"
                        ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                        : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    <span>Filtry</span>
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${showFilters ? "rotate-180" : ""}`} />
                  </button>

                  <button
                    onClick={() => setOnlyAvailable(!onlyAvailable)}
                    className={`px-4 py-3 rounded-xl border text-sm font-semibold transition-all duration-150 cursor-pointer ${
                      onlyAvailable
                        ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                        : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    Tylko dostępne
                  </button>
                </div>
              </div>

              {/* Collapsible Advanced Filters Section */}
              {showFilters && (
                <div className="pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fadeIn">
                  {/* Filter: Segment Class */}
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Klasa / Segment</label>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-semibold focus:outline-hidden text-gray-700 focus:border-indigo-500"
                    >
                      <option value="all">Wszystkie klasy</option>
                      <option value="SUV">SUV</option>
                      <option value="Sedan">Sedan</option>
                      <option value="Sport">Sportowe (Sport)</option>
                      <option value="Electric">Elektryczne (EV)</option>
                      <option value="Compact">Miejskie (Compact)</option>
                    </select>
                  </div>

                  {/* Filter: Fuel Type */}
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Zasilanie pojazdu</label>
                    <select
                      value={fuelFilter}
                      onChange={(e) => setFuelFilter(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-semibold focus:outline-hidden text-gray-700 focus:border-indigo-500"
                    >
                      <option value="all">Każde paliwo</option>
                      <option value="petrol">Benzyna</option>
                      <option value="diesel">Olej napędowy (Diesel)</option>
                      <option value="electric">Prąd (Elektryczny)</option>
                      <option value="hybrid">Hybryda</option>
                    </select>
                  </div>

                  {/* Filter: Gearbox */}
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Skrzynia biegów</label>
                    <select
                      value={transmissionFilter}
                      onChange={(e) => setTransmissionFilter(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-semibold focus:outline-hidden text-gray-700 focus:border-indigo-500"
                    >
                      <option value="all">Dowolny rodzaj</option>
                      <option value="automatic">Automatyczna (Automat)</option>
                      <option value="manual">Manualna (Ręczna)</option>
                    </select>
                  </div>

                  {/* Filter: Max Price slide bar */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider">Cena maksymalna</label>
                      <span className="text-xs font-extrabold text-indigo-600">{priceMax} PLN/d</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="1000"
                      step="20"
                      value={priceMax}
                      onChange={(e) => setPriceMax(Number(e.target.value))}
                      className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* FLEET GRID */}
            <div>
              <div className="flex justify-between items-baseline mb-6">
                <h3 className="text-xl font-bold text-gray-950 font-sans tracking-tight">
                  Przegląd floty samochodowej ({filteredCars.length})
                </h3>
                {filteredCars.length === 0 && cars.length > 0 && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setCategoryFilter("all");
                      setTransmissionFilter("all");
                      setFuelFilter("all");
                      setOnlyAvailable(false);
                      if (cars.length > 0) {
                        setPriceMax(Math.max(...cars.map((c) => c.pricePerDay)));
                      }
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    Resetuj filtry
                  </button>
                )}
              </div>

              {carsLoading ? (
                <div id="fleet-loading" className="flex flex-col items-center justify-center py-20 text-gray-500 space-y-3">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                  <p className="text-sm font-semibold">Weryfikowanie floty w bazie danych...</p>
                </div>
              ) : filteredCars.length === 0 ? (
                <div id="fleet-empty" className="text-center py-16 px-4 bg-white border border-gray-200 rounded-2xl max-w-md mx-auto">
                  <SlidersHorizontal className="h-10 w-10 text-gray-300 mx-auto mb-4" />
                  <h4 className="font-bold text-gray-900 text-lg mb-1">Brak pasujących pojazdów</h4>
                  <p className="text-xs text-gray-400 leading-normal">
                    Nie posiadamy aut spełniających wprowadzone kryteria wyszukiwania. Spróbuj poluzować filtry segmentowe lub cenowe.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredCars.map((car) => (
                    <CarCard
                      key={car.id}
                      car={car}
                      onSelect={() => setSelectedCar(car)}
                    />
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* VIEW B: Client booking history */}
        {activeTab === "bookings" && (
          <div id="view-bookings" className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2.5 bg-indigo-50 text-indigo-700 rounded-xl">
                <History className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-950 font-sans tracking-tight">Moje zamówienia i rezerwacje</h2>
                <p className="text-xs text-gray-500 mt-0.5">Tutaj odnajdziesz bieżące rezerwacje, kwoty do uregulowania i decyzje administratorów.</p>
              </div>
            </div>

            <BookingList
              bookings={bookings}
              isAdmin={false}
              onStatusChange={handleBookingStatusChange}
              loading={bookingsLoading}
            />
          </div>
        )}

        {/* VIEW C: Administrative panel console dashboard */}
        {activeTab === "admin" && profile?.role === "admin" && (
          <div id="view-admin" className="space-y-10">
            
            {/* Header with quick creation access */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight font-sans">
                  Panel Administracyjny Floty
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Kontrola zgłoszeń rezerwacyjnych, statusów warsztatowych oraz cen dobowych floty wynajmu.
                </p>
              </div>
              
              <button
                onClick={() => setAddCarModalOpen(true)}
                className="inline-flex justify-center items-center px-4 py-2.5 border border-transparent rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md focus:outline-hidden transition-all duration-150 cursor-pointer"
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                <span>Dodaj nowy pojazd</span>
              </button>
            </div>

            {/* BLOCK 1: Reservation queue log summary */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-950 uppercase tracking-widest flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-red-600"></span>
                  <span>Kolejka rezerwacji klientów</span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">Kliknij 'Potwierdź', aby zatwierdzić wynajem lub 'Odrzuć', aby anulować.</p>
              </div>

              <BookingList
                bookings={bookings}
                isAdmin={true}
                onStatusChange={handleBookingStatusChange}
                loading={bookingsLoading}
              />
            </div>

            {/* BLOCK 2: Fleet administration and list manager */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-950 uppercase tracking-widest flex items-center space-x-2">
                  <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
                  <span>Zarządzanie katalogiem aut i statusem ({cars.length})</span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">Zarządzaj cenami (kliknij kwotę, aby edytować), toggle'uj serwis lub rezerwuj bezpośrednio.</p>
              </div>

              {carsLoading ? (
                <p className="text-sm text-gray-500 text-center py-6">Ładowanie katalogu administracyjnego...</p>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-150">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-150 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        <th className="py-3 px-4">Samochód</th>
                        <th className="py-3 px-4">Segment</th>
                        <th className="py-3 px-4">Typ zasilania</th>
                        <th className="py-3 px-4 text-center">Serwis / Warsztat</th>
                        <th className="py-3 px-4 text-center">Blokada rezerwacji</th>
                        <th className="py-3 px-4 text-right">Dobowa stawka</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-sans text-gray-800">
                      {cars.map((car) => {
                        return (
                          <tr key={car.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center space-x-3">
                                <div className="h-10 w-14 bg-gray-100 rounded-lg overflow-hidden shrink-0 border border-gray-200">
                                  <img
                                    src={car.imageUrl}
                                    alt={car.name}
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                                <div>
                                  <span className="text-[10px] uppercase font-bold text-indigo-600 tracking-wider block">
                                    {car.brand}
                                  </span>
                                  <span className="font-bold text-gray-950">{car.name}</span>
                                </div>
                              </div>
                            </td>
                            
                            <td className="py-3.5 px-4 font-semibold text-gray-600 text-xs">{car.category}</td>
                            
                            <td className="py-3.5 px-4 text-xs font-medium text-gray-500 uppercase">{car.fuelType}</td>
                            
                            <td className="py-3.5 px-4 text-center">
                              <button
                                onClick={() => handleToggleMaintenance(car.id, car.isUnderMaintenance)}
                                className={`inline-flex items-center space-x-1.5 py-1 px-3 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                                  car.isUnderMaintenance
                                    ? "bg-red-50 border-red-200 text-red-700"
                                    : "bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-150"
                                }`}
                              >
                                <span>{car.isUnderMaintenance ? "W serwisie" : "Sprawny"}</span>
                              </button>
                            </td>

                            <td className="py-3.5 px-4 text-center">
                              <button
                                onClick={() => handleToggleAvailability(car.id, car.isAvailable)}
                                className={`inline-flex items-center space-x-1.5 py-1 px-3 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                                  !car.isAvailable
                                    ? "bg-amber-50 border-amber-200 text-amber-800"
                                    : "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                                }`}
                              >
                                <span>{!car.isAvailable ? "Zablokowany" : "Aktywny"}</span>
                              </button>
                            </td>

                            <td className="py-3.5 px-4 text-right">
                              {editingPriceCarId === car.id ? (
                                <div className="flex items-center justify-end space-x-1">
                                  <input
                                    type="number"
                                    value={editingPriceValue}
                                    onChange={(e) => setEditingPriceValue(e.target.value)}
                                    placeholder={String(car.pricePerDay)}
                                    className="w-16 px-1.5 py-1 border border-gray-300 rounded text-xs text-right focus:outline-hidden"
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") handlePriceUpdateSubmit(car.id);
                                      if (e.key === "Escape") setEditingPriceCarId(null);
                                    }}
                                  />
                                  <button
                                    onClick={() => handlePriceUpdateSubmit(car.id)}
                                    className="py-1 px-2 text-[10px] font-bold text-white bg-indigo-600 rounded-sm hover:bg-indigo-700 cursor-pointer"
                                  >
                                    Tak
                                  </button>
                                  <button
                                    onClick={() => setEditingPriceCarId(null)}
                                    className="py-1 px-1.5 text-[10px] font-bold text-gray-700 bg-gray-100 rounded-sm hover:bg-gray-200 cursor-pointer"
                                  >
                                    X
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => {
                                    setEditingPriceCarId(car.id);
                                    setEditingPriceValue(String(car.pricePerDay));
                                  }}
                                  className="text-right group-hover:underline focus:outline-hidden hover:bg-gray-50 py-1 px-2 rounded-lg"
                                  title="Kliknij, aby zmienić cenę"
                                >
                                  <span className="font-extrabold text-indigo-600 text-base">{car.pricePerDay}</span>
                                  <span className="text-xs font-bold text-gray-500"> PLN</span>
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* FOOTER SECTION */}
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-xs text-gray-500 font-medium">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 CarRental Polska Sp. z o.o. Wszystkie prawa zastrzeżone.</p>
          <div className="flex space-x-4 text-gray-400">
            <a href="#rules" className="hover:text-indigo-600 transition-colors">Regulamin wynajmu</a>
            <span>•</span>
            <a href="#privacy" className="hover:text-indigo-600 transition-colors">Polityka prywatności (RODO)</a>
          </div>
        </div>
      </footer>

      {/* GLOBAL DISMISSABLE MODALS */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      <CarDetails
        car={selectedCar}
        isOpen={selectedCar !== null}
        onClose={() => setSelectedCar(null)}
        onOpenAuth={() => {
          setSelectedCar(null);
          setAuthModalOpen(true);
        }}
        onSuccess={() => {
          // Refresh bookings context
          fetchBookings();
        }}
      />

      <AddCarModal
        isOpen={addCarModalOpen}
        onClose={() => setAddCarModalOpen(false)}
        onSuccess={() => {
          // Re-trigger cars catalog refresh
          fetchCars();
        }}
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <InnerApp />
    </AuthProvider>
  );
}
