import React from "react";
import { Users, Fuel, Drill, Eye, Wrench } from "lucide-react";
import { Car } from "../types.ts";

interface CarCardProps {
  car: Car;
  onSelect: () => void;
}

export const CarCard: React.FC<CarCardProps> = ({ car, onSelect }) => {
  // Translate fields to Polish
  const fuelTranslation: { [key: string]: string } = {
    electric: "Elektryczny",
    petrol: "Benzyna",
    diesel: "Diesel",
    hybrid: "Hybryda",
  };

  const transmissionTranslation: { [key: string]: string } = {
    manual: "Manualna",
    automatic: "Automat",
  };

  const isRentable = car.isAvailable && !car.isUnderMaintenance;

  return (
    <div
      onClick={onSelect}
      className={`group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-xs hover:shadow-md hover:border-indigo-100 transition-all duration-300 flex flex-col h-full cursor-pointer relative ${
        !isRentable ? "opacity-85" : ""
      }`}
    >
      {/* Category Tag */}
      <span className="absolute top-3.5 left-3.5 z-10 py-1 px-3 bg-white/90 backdrop-blur-xs rounded-full text-xs font-bold text-gray-800 shadow-sm uppercase tracking-wide">
        {car.category}
      </span>

      {/* Availability Indicators */}
      <div className="absolute top-3.5 right-3.5 z-10 flex flex-col space-y-1.5 items-end">
        {car.isUnderMaintenance ? (
          <span className="py-1 px-3 bg-red-100/95 text-red-700 rounded-full text-xs font-bold shadow-sm flex items-center space-x-1 border border-red-200">
            <Wrench className="h-3 w-3" />
            <span>W naprawie</span>
          </span>
        ) : !car.isAvailable ? (
          <span className="py-1 px-3 bg-amber-100/95 text-amber-800 rounded-full text-xs font-bold shadow-sm border border-amber-200">
            Wypożyczony
          </span>
        ) : (
          <span className="py-1 px-3 bg-emerald-100/95 text-emerald-800 rounded-full text-xs font-bold shadow-sm border border-emerald-200">
            Dostępny
          </span>
        )}
      </div>

      {/* Car Image Aspect Frame */}
      <div className="relative aspect-video w-full bg-gray-100 overflow-hidden">
        <img
          src={car.imageUrl}
          alt={`${car.brand} ${car.name}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <span className="bg-indigo-600 text-white rounded-full p-2.5 shadow-md flex items-center space-x-1.5 font-semibold text-sm transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
            <Eye className="h-4.5 w-4.5" />
            <span>Szczegóły</span>
          </span>
        </div>
      </div>

      {/* Info Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block mb-1">
            {car.brand}
          </span>
          <h4 className="text-lg font-bold text-gray-950 tracking-tight leading-tight group-hover:text-indigo-600 transition-colors">
            {car.name}
          </h4>
          <p className="text-gray-500 text-sm mt-2 line-clamp-2 leading-relaxed">
            {car.description}
          </p>
        </div>

        <div className="mt-5">
          {/* Attributes Icons Grid */}
          <div className="grid grid-cols-3 gap-2 py-3.5 border-t border-b border-gray-100 text-gray-600 text-[11px] font-medium uppercase tracking-wider">
            <div className="flex items-center space-x-1">
              <Users className="h-3.5 w-3.5 text-gray-400 shrink-0" />
              <span>{car.seats} os.</span>
            </div>
            <div className="flex items-center space-x-1">
              <Fuel className="h-3.5 w-3.5 text-gray-400 shrink-0" />
              <span className="truncate">{fuelTranslation[car.fuelType] || car.fuelType}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Drill className="h-3.5 w-3.5 text-gray-400 shrink-0" />
              <span className="truncate">{transmissionTranslation[car.transmission] || car.transmission}</span>
            </div>
          </div>

          {/* Pricing Row */}
          <div className="flex items-baseline justify-between mt-4">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Cena za dobę:</span>
            <div className="text-right">
              <span className="text-xl font-extrabold text-indigo-600">{car.pricePerDay}</span>
              <span className="text-sm font-semibold text-gray-900"> PLN</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CarCard;
