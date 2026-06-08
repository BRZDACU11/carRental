import React, { useState } from "react";
import { X, PlusCircle, AlertCircle, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext.tsx";
import { CarCategory } from "../types.ts";

interface AddCarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddCarModal: React.FC<AddCarModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { token } = useAuth();
  
  // Form fields
  const [brand, setBrand] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [pricePerDay, setPricePerDay] = useState("");
  const [category, setCategory] = useState<CarCategory>("SUV");
  const [imageUrl, setImageUrl] = useState("");
  const [transmission, setTransmission] = useState<"manual" | "automatic">("automatic");
  const [fuelType, setFuelType] = useState<"electric" | "petrol" | "diesel" | "hybrid">("petrol");
  const [seats, setSeats] = useState("5");

  // Flow control
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  if (!isOpen) return null;

  const validateForm = () => {
    const tempErrors: { [key: string]: string } = {};
    if (!brand.trim()) tempErrors.brand = "Marka samochodu jest wymagana";
    if (!name.trim()) tempErrors.name = "Nazwa modelu/wersji jest wymagana";
    if (!description.trim()) tempErrors.description = "Opis marketingowy pojazdu jest wymagany";
    
    const price = Number(pricePerDay);
    if (!pricePerDay || isNaN(price) || price <= 0) {
      tempErrors.pricePerDay = "Podaj poprawną dzienną cenę najmu (w PLN, większą niż 0)";
    }

    const seatsNum = Number(seats);
    if (!seats || isNaN(seatsNum) || seatsNum < 2 || seatsNum > 9) {
      tempErrors.seats = "Sprecyzuj liczbę miejsc siedzących (od 2 do 9)";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/cars", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          brand: brand.trim(),
          name: name.trim(),
          description: description.trim(),
          pricePerDay: Number(pricePerDay),
          category,
          imageUrl: imageUrl.trim() || undefined, // fallback will be auto-crafted server-side if empty
          transmission,
          fuelType,
          seats: Number(seats),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        onSuccess();
        // Reset states
        setBrand("");
        setName("");
        setDescription("");
        setPricePerDay("");
        setCategory("SUV");
        setImageUrl("");
        setTransmission("automatic");
        setFuelType("petrol");
        setSeats("5");
        onClose();
      } else {
        setErrorMsg(data.error || "Wystąpił nieoczekiwany błąd zapisu pojazdu");
      }
    } catch (err) {
      console.error("Failed adding auto:", err);
      setErrorMsg("Serwer nie odpowiada. Sprawdź swoje połączenie sieciowe.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="add-car-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="relative bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[92vh] overflow-y-auto transition-all duration-300">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 focus:outline-hidden hover:bg-gray-100 rounded-full p-2 transition-all"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="p-8">
          <div className="flex items-center space-x-2 mb-6">
            <PlusCircle className="h-6 w-6 text-indigo-600" />
            <h3 className="text-xl font-bold text-gray-950 font-sans tracking-tight">
              Dodaj nowy samochód do floty
            </h3>
          </div>

          {errorMsg && (
            <div className="mb-6 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start space-x-2">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Grid 1: Brand and Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Producent / Marka *
                </label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="np. Tesla, Porsche, Mercedes"
                  className={`w-full px-4 py-2 bg-white border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                    errors.brand ? "border-red-300 bg-red-50/20" : "border-gray-300"
                  }`}
                />
                {errors.brand && <p className="text-xs text-red-600 mt-1">{errors.brand}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Model i wersja *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="np. Model S Plaid, 911 Carrera GTS"
                  className={`w-full px-4 py-2 bg-white border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                    errors.name ? "border-red-300 bg-red-50/20" : "border-gray-300"
                  }`}
                />
                {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
              </div>
            </div>

            {/* Grid 2: Segment and Pricing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Segment / Klasa floty
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CarCategory)}
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                >
                  <option value="SUV">SUV</option>
                  <option value="Sedan">Sedan</option>
                  <option value="Sport">Sportowe (Sport)</option>
                  <option value="Electric">Elektryczne (Electric)</option>
                  <option value="Compact">Miejskie (Compact)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Cena za dobę wynajmu (PLN) *
                </label>
                <input
                  type="number"
                  value={pricePerDay}
                  onChange={(e) => setPricePerDay(e.target.value)}
                  placeholder="np. 250"
                  className={`w-full px-4 py-2 bg-white border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                    errors.pricePerDay ? "border-red-300 bg-red-50/20" : "border-gray-300"
                  }`}
                />
                {errors.pricePerDay && <p className="text-xs text-red-600 mt-1">{errors.pricePerDay}</p>}
              </div>
            </div>

            {/* Grid 3: Gears, Fuel, and Seats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Skrzynia biegów
                </label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value as "manual" | "automatic")}
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                >
                  <option value="automatic">Automatyczna (Automat)</option>
                  <option value="manual">Manualna (Ręczna)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Typ zasilania / Paliwo
                </label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value as "electric" | "petrol" | "diesel" | "hybrid")}
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                >
                  <option value="petrol">Benzyna</option>
                  <option value="electric">Elektryczny (EV)</option>
                  <option value="diesel">Olej napędowy (Diesel)</option>
                  <option value="hybrid">Napęd hybrydowy</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Liczba miejsc siedzących *
                </label>
                <input
                  type="number"
                  value={seats}
                  onChange={(e) => setSeats(e.target.value)}
                  placeholder="np. 5"
                  className={`w-full px-4 py-2 bg-white border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                    errors.seats ? "border-red-300 bg-red-50/20" : "border-gray-300"
                  }`}
                />
                {errors.seats && <p className="text-xs text-red-600 mt-1">{errors.seats}</p>}
              </div>
            </div>

            {/* Photo Image Link */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Odnośnik do zdjęcia floty (URL)
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.unsplash.com/... (zostaw puste dla domyślnego)"
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              <p className="text-[10px] text-gray-400 mt-1">
                Zalecane szerokie ujęcia w proporcjach 16:9 z darmowego banku zdjęć Unsplash.
              </p>
            </div>

            {/* Spec descriptions */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Opis marketingowy i specyfikacja *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Opisz unikalne walory auta, pakiety komfortu (np. podgrzewanie foteli, kamery 360, wersja silnikowa)."
                className={`w-full px-4 py-2 bg-white border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                  errors.description ? "border-red-300 bg-red-50/20" : "border-gray-300"
                }`}
              />
              {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description}</p>}
            </div>

            {/* Action Triggers */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold bg-white text-gray-700 hover:bg-gray-50 focus:outline-hidden transition-all cursor-pointer"
              >
                Anuluj
              </button>
              
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-bold text-white shadow-md disabled:opacity-55 flex items-center space-x-1 transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>{submitting ? "Zapisywanie..." : "Zapisz i udostępnij"}</span>
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
};
export default AddCarModal;
