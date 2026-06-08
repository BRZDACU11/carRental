import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { adminDb } from "./src/lib/firebase-admin.ts";
import { requireAuth, requireAdmin, AuthRequest } from "./src/middleware/auth.ts";
import { Car, Booking, UserProfile } from "./src/types.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use JSON parsing middleware
  app.use(express.json());

  // Access the Firestore admin database
  const db = adminDb;

  // Helper: Seed initial vehicles if table is empty
  const seedVehiclesIfEmpty = async () => {
    try {
      const carsCollection = db.collection("cars");
      const snapshot = await carsCollection.limit(1).get();
      if (snapshot.empty) {
        console.log("Cars collection is empty, seeding default car fleet database...");
        const defaultCars: Omit<Car, "id">[] = [
          {
            brand: "Tesla",
            name: "Model 3 Long Range",
            description: "Elektryczny sedan o doskonałym zasięgu, przestronnym wnętrzu i nowoczesnym systemie Autopilota. Idealny na dynamiczne trasy miejskie i komfortowe wycieczki.",
            pricePerDay: 280,
            category: "Electric",
            imageUrl: "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&q=80&w=800",
            transmission: "automatic",
            fuelType: "electric",
            seats: 5,
            isAvailable: true,
            isUnderMaintenance: false,
          },
          {
            brand: "BMW",
            name: "M340i xDrive",
            description: "Klasyka sportowej elegancji. Turbodoładowany, rzędowy sześciocylindrowy silnik o mocy 374 KM, napęd na cztery koła i agresywna stylistyka.",
            pricePerDay: 420,
            category: "Sport",
            imageUrl: "https://images.unsplash.com/photo-1555215695-3004980adbad?auto=format&fit=crop&q=80&w=800",
            transmission: "automatic",
            fuelType: "petrol",
            seats: 5,
            isAvailable: true,
            isUnderMaintenance: false,
          },
          {
            brand: "Audi",
            name: "Q7 S-line",
            description: "Luksusowy, 7-osobowy SUV dający potężną przestrzeń dla całej rodziny. Zaawansowane zawieszenie pneumatyczne i system Quattro.",
            pricePerDay: 380,
            category: "SUV",
            imageUrl: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=800",
            transmission: "automatic",
            fuelType: "diesel",
            seats: 7,
            isAvailable: true,
            isUnderMaintenance: false,
          },
          {
            brand: "Ford",
            name: "Mustang GT",
            description: "Ikona amerykańskiej motoryzacji z potężnym, wolnossącym silnikiem 5.0 V8 o niesamowitym brzmieniu. Legendarny sportowy muscle-car.",
            pricePerDay: 500,
            category: "Sport",
            imageUrl: "https://images.unsplash.com/photo-1611016186353-9af58c69a533?auto=format&fit=crop&q=80&w=800",
            transmission: "automatic",
            fuelType: "petrol",
            seats: 4,
            isAvailable: true,
            isUnderMaintenance: false,
          },
          {
            brand: "Volkswagen",
            name: "Golf GTD",
            description: "Szybki, kompaktowy i niezwykle ekonomiczny hatchback o zacięciu sportowym. Odpowiedni na codzienne dojazdy i ciasne parkingi.",
            pricePerDay: 160,
            category: "Compact",
            imageUrl: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&q=80&w=800",
            transmission: "manual",
            fuelType: "diesel",
            seats: 5,
            isAvailable: true,
            isUnderMaintenance: false,
          },
          {
            brand: "Toyota",
            name: "RAV4 Hybrid",
            description: "Pojemny i niezawodny SUV z nowoczesnym napędem hybrydowym. Niskie spalanie, podwyższony komfort i świetna widoczność na drodze.",
            pricePerDay: 220,
            category: "SUV",
            imageUrl: "https://images.unsplash.com/photo-1621007947382-cc34796683b8?auto=format&fit=crop&q=80&w=800",
            transmission: "automatic",
            fuelType: "hybrid",
            seats: 5,
            isAvailable: true,
            isUnderMaintenance: false,
          },
          {
            brand: "Mercedes-Benz",
            name: "AMG GT Coupé",
            description: "Potężny silnik V8 biturbo o niesamowitym brzmieniu, luksusowe wykończenie i rasowa, sportowa sylwetka. Niezapomniane emocje z jazdy.",
            pricePerDay: 580,
            category: "Sport",
            imageUrl: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&q=80&w=800",
            transmission: "automatic",
            fuelType: "petrol",
            seats: 2,
            isAvailable: true,
            isUnderMaintenance: false,
          },
          {
            brand: "Porsche",
            name: "911 Carrera S",
            description: "Zwieńczenie inżynieryjnej doskonałości. Kultowy, sześciocylindrowy bokser o mocy 450 KM umieszczony z tyłu, precyzyjny układ kierowniczy i niesamowita kontrola.",
            pricePerDay: 690,
            category: "Sport",
            imageUrl: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&q=80&w=800",
            transmission: "automatic",
            fuelType: "petrol",
            seats: 4,
            isAvailable: true,
            isUnderMaintenance: false,
          },
          {
            brand: "Range Rover",
            name: "Sport D300 HSE",
            description: "Luksusowy brytyjski SUV o nadzwyczajnych właściwościach terenowych i szosowych. Skórzana tapicerka, najwyższa wygoda i dynamiczny silnik diesla.",
            pricePerDay: 450,
            category: "SUV",
            imageUrl: "https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&q=80&w=800",
            transmission: "automatic",
            fuelType: "diesel",
            seats: 5,
            isAvailable: true,
            isUnderMaintenance: false,
          },
          {
            brand: "Hyundai",
            name: "Ioniq 5 HTRAC",
            description: "Futurystyczny elektryk o unikalnym designie retro-pixel. Błyskawiczne ładowanie, nowoczesny napęd AWD na cztery koła i niezwykle komfortowa kabina.",
            pricePerDay: 210,
            category: "Electric",
            imageUrl: "https://images.unsplash.com/photo-1668472491953-61b58dfccf37?auto=format&fit=crop&q=80&w=800",
            transmission: "automatic",
            fuelType: "electric",
            seats: 5,
            isAvailable: true,
            isUnderMaintenance: false,
          },
          {
            brand: "Mazda",
            name: "MX-5 Miata RF",
            description: "Czysta radość z jazdy w lekkim, tylnonapędowym roadsterze ze składanym twardym dachem. Precyzyjna manualna skrzynia biegów i idealny rozkład mas.",
            pricePerDay: 180,
            category: "Compact",
            imageUrl: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80&w=800",
            transmission: "manual",
            fuelType: "petrol",
            seats: 2,
            isAvailable: true,
            isUnderMaintenance: false,
          },
          {
            brand: "Audi",
            name: "RS e-tron GT",
            description: "Wyczynowe, elektryczne gran turismo wykonane w całości z dbałością o detale. Zjawiskowe przyspieszenie, sportowe fotele i zaawansowany napęd quattro.",
            pricePerDay: 550,
            category: "Electric",
            imageUrl: "https://images.unsplash.com/photo-1617469767053-d3b508a0d825?auto=format&fit=crop&q=80&w=800",
            transmission: "automatic",
            fuelType: "electric",
            seats: 5,
            isAvailable: true,
            isUnderMaintenance: false,
          }
        ];

        const batch = db.batch();
        defaultCars.forEach((car) => {
          const docRef = carsCollection.doc();
          batch.set(docRef, { ...car, id: docRef.id });
        });
        await batch.commit();
        console.log("Successfully seeded 12 default rental cars.");
      } else {
        // Dynamically update outdated graphics of already seeded database documents to keep existing bookings safe
        const allCarsSnapshot = await carsCollection.get();
        allCarsSnapshot.forEach(async (doc) => {
          const carData = doc.data() as Car;
          let targetImg = carData.imageUrl;

          if (carData.brand === "BMW" && carData.name === "M340i xDrive") {
            targetImg = "https://images.unsplash.com/photo-1555215695-3004980adbad?auto=format&fit=crop&q=80&w=800";
          } else if (carData.brand === "Toyota" && carData.name === "RAV4 Hybrid") {
            targetImg = "https://images.unsplash.com/photo-1621007947382-cc34796683b8?auto=format&fit=crop&q=80&w=800";
          } else if (carData.brand === "Range Rover" && carData.name === "Sport D300 HSE") {
            targetImg = "https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&q=80&w=800";
          } else if (carData.brand === "Hyundai" && carData.name === "Ioniq 5 HTRAC") {
            targetImg = "https://images.unsplash.com/photo-1668472491953-61b58dfccf37?auto=format&fit=crop&q=80&w=800";
          } else if (carData.brand === "Audi" && carData.name === "RS e-tron GT") {
            targetImg = "https://images.unsplash.com/photo-1617469767053-d3b508a0d825?auto=format&fit=crop&q=80&w=800";
          } else if (carData.brand === "Mazda" && carData.name === "MX-5 Miata RF") {
            targetImg = "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80&w=800";
          }

          if (carData.imageUrl !== targetImg) {
            console.log(`Updating image for ${carData.brand} ${carData.name} in DB from ${carData.imageUrl} to ${targetImg}`);
            await carsCollection.doc(doc.id).update({ imageUrl: targetImg });
          }
        });
      }
    } catch (err) {
      console.error("Seeding initial fleet failed:", err);
    }
  };

  // Run automatically on boot
  await seedVehiclesIfEmpty();

  // ==========================================
  // API ROUTING SECTION
  // ==========================================

  // 1. GET ALL CARS (Public access)
  app.get("/api/cars", async (req, res) => {
    try {
      const carsSnapshot = await db.collection("cars").get();
      const carsList: Car[] = [];
      carsSnapshot.forEach((doc) => {
        carsList.push(doc.data() as Car);
      });
      res.json(carsList);
    } catch (error) {
      console.error("Error retrieving cars:", error);
      res.status(500).json({ error: "Błąd podczas pobierania floty samochodowej" });
    }
  });

  // 2. GET SINGLE CAR BY ID (Public access)
  app.get("/api/cars/:id", async (req, res) => {
    try {
      const docRef = db.collection("cars").doc(req.params.id);
      const snapshot = await docRef.get();
      if (!snapshot.exists) {
        return res.status(404).json({ error: "Nie znaleziono wskazanego samochodu" });
      }
      res.json(snapshot.data());
    } catch (error) {
      console.error("Error fetching car detail:", error);
      res.status(500).json({ error: "Wystąpił błąd podczas pobierania danych pojazdu" });
    }
  });

  // 3. ADD NEW CAR (Admin Only)
  app.post("/api/cars", requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { brand, name, description, pricePerDay, category, imageUrl, transmission, fuelType, seats } = req.body;

      if (!brand || !name || !pricePerDay || !category) {
        return res.status(400).json({ error: "Proszę uzupełnić wszystkie wymagane parametry pojazdu" });
      }

      const docRef = db.collection("cars").doc();
      const newCar: Car = {
        id: docRef.id,
        brand,
        name,
        description: description || "",
        pricePerDay: Number(pricePerDay),
        category,
        imageUrl: imageUrl || "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800",
        transmission: transmission || "automatic",
        fuelType: fuelType || "petrol",
        seats: Number(seats) || 5,
        isAvailable: true,
        isUnderMaintenance: false,
      };

      await docRef.set(newCar);
      res.status(201).json(newCar);
    } catch (error) {
      console.error("Error creating vehicle:", error);
      res.status(500).json({ error: "Nie udało się zapisać nowego auta" });
    }
  });

  // 4. UPDATE CAR DETAILS (Admin Only)
  app.patch("/api/cars/:id", requireAdmin, async (req: AuthRequest, res) => {
    try {
      const docRef = db.collection("cars").doc(req.params.id);
      const docSnap = await docRef.get();
      if (!docSnap.exists) {
        return res.status(404).json({ error: "Samochód nie istnieje" });
      }

      const updates = req.body;
      const sanitizedUpdates: Partial<Car> = {};

      if (updates.brand !== undefined) sanitizedUpdates.brand = updates.brand;
      if (updates.name !== undefined) sanitizedUpdates.name = updates.name;
      if (updates.description !== undefined) sanitizedUpdates.description = updates.description;
      if (updates.pricePerDay !== undefined) sanitizedUpdates.pricePerDay = Number(updates.pricePerDay);
      if (updates.category !== undefined) sanitizedUpdates.category = updates.category;
      if (updates.imageUrl !== undefined) sanitizedUpdates.imageUrl = updates.imageUrl;
      if (updates.transmission !== undefined) sanitizedUpdates.transmission = updates.transmission;
      if (updates.fuelType !== undefined) sanitizedUpdates.fuelType = updates.fuelType;
      if (updates.seats !== undefined) sanitizedUpdates.seats = Number(updates.seats);
      if (updates.isAvailable !== undefined) sanitizedUpdates.isAvailable = Boolean(updates.isAvailable);
      if (updates.isUnderMaintenance !== undefined) sanitizedUpdates.isUnderMaintenance = Boolean(updates.isUnderMaintenance);

      await docRef.update(sanitizedUpdates);
      res.json({ id: req.params.id, ...docSnap.data(), ...sanitizedUpdates });
    } catch (error) {
      console.error("Error updating vehicle details:", error);
      res.status(500).json({ error: "Nie udało się zaktualizować statusu/szczegółów pojazdu" });
    }
  });

  // 5. GET OR CREATE USER SELF PROFILE (requires Authentication)
  app.get("/api/users/me", requireAuth, async (req: AuthRequest, res) => {
    try {
      res.json(req.userProfile);
    } catch (error) {
      res.status(500).json({ error: "Nie udało się załadować profilu użytkownika" });
    }
  });

  // 6. CREATE RENTAL BOOKING (requires Authentication)
  app.post("/api/bookings", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { carId, startDate, endDate } = req.body;
      
      if (!carId || !startDate || !endDate) {
        return res.status(400).json({ error: "Proszę uzupełnić dane terminu wynajmu" });
      }

      // Check dates
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end) {
        return res.status(400).json({ error: "Błędne ramy czasowe rezerwacji. Data zakończenia musi występować po dacie rozpoczęcia" });
      }

      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Retrieve associated car from DB
      const carRef = db.collection("cars").doc(carId);
      const carSnap = await carRef.get();
      if (!carSnap.exists) {
        return res.status(404).json({ error: "Samochód o wskazanym ID nie istnieje" });
      }

      const car = carSnap.data() as Car;
      if (!car.isAvailable || car.isUnderMaintenance) {
        return res.status(400).json({ error: "Ten pojazd jest obecnie niedostępny do wypożyczenia" });
      }

      // Date collision check
      const bookingsSnapshot = await db
        .collection("bookings")
        .where("carId", "==", carId)
        .where("status", "in", ["pending", "confirmed"])
        .get();

      let hasCollision = false;
      bookingsSnapshot.forEach((doc) => {
        const booking = doc.data() as Booking;
        const bStart = new Date(booking.startDate);
        const bEnd = new Date(booking.endDate);
        
        // Overlap logic: (start <= bEnd) && (end >= bStart)
        if (start < bEnd && end > bStart) {
          hasCollision = true;
        }
      });

      if (hasCollision) {
        return res.status(400).json({ error: "Samochód jest już zarezerwowany we wskazanym okresie" });
      }

      const totalPrice = diffDays * car.pricePerDay;

      // Compile and write new Booking document
      const bookingDocRef = db.collection("bookings").doc();
      const newBooking: Booking = {
        id: bookingDocRef.id,
        carId,
        carName: `${car.brand} ${car.name}`,
        carImage: car.imageUrl,
        userId: req.userProfile!.uid,
        userEmail: req.userProfile!.email,
        userName: req.userProfile!.name,
        startDate,
        endDate,
        totalPrice,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      await bookingDocRef.set(newBooking);
      res.status(201).json(newBooking);
    } catch (error) {
      console.error("Booking reservation failed:", error);
      res.status(500).json({ error: "Rezerwacja nie powiodła się. Spróbuj ponownie później" });
    }
  });

  // 7. GET BOOKINGS LIST (Authenticated: Clients only see theirs, Admins see all)
  app.get("/api/bookings", requireAuth, async (req: AuthRequest, res) => {
    try {
      let query;
      if (req.userProfile?.role === "admin") {
        query = db.collection("bookings");
      } else {
        query = db.collection("bookings").where("userId", "==", req.userProfile!.uid);
      }

      const bookingsSnapshot = await query.get();
      const bookingsList: Booking[] = [];
      bookingsSnapshot.forEach((doc) => {
        bookingsList.push(doc.data() as Booking);
      });

      // Sort bookings by creation date descending
      bookingsList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      res.json(bookingsList);
    } catch (error) {
      console.error("Error drawing bookings:", error);
      res.status(500).json({ error: "Błąd pobierania wykazu rezerwacji" });
    }
  });

  // 8. UPDATE BOOKING STATUS (Clients can cancel their pending booking, Admins can confirm/cancel everything)
  app.patch("/api/bookings/:id/status", requireAuth, async (req: AuthRequest, res) => {
    try {
      const { status } = req.body;
      if (!status || !["pending", "confirmed", "cancelled"].includes(status)) {
        return res.status(400).json({ error: "Niewłaściwy status rezerwacji" });
      }

      const docRef = db.collection("bookings").doc(req.params.id);
      const docSnap = await docRef.get();
      if (!docSnap.exists) {
        return res.status(404).json({ error: "Rezerwacja nie została znaleziona" });
      }

      const booking = docSnap.data() as Booking;

      // Access control
      if (req.userProfile?.role !== "admin") {
        // Normal client can only cancel their own booking, and only if it is currently pending
        if (booking.userId !== req.userProfile?.uid) {
          return res.status(403).json({ error: "Brak uprawnień do edycji tej rezerwacji" });
        }
        if (status !== "cancelled" || booking.status !== "pending") {
          return res.status(400).json({ error: "Klienci mogą jedynie anulować rezerwacje o statusie 'oczekujący'" });
        }
      }

      await docRef.update({ status });
      res.json({ ...booking, status });
    } catch (error) {
      console.error("Error patching booking status:", error);
      res.status(500).json({ error: "Zmiana statusu rezerwacji zakończyła się niepowodzeniem" });
    }
  });

  // ==========================================
  // VIEW ENGINE & ASSET COMPILER (VITE)
  // ==========================================

  if (process.env.NODE_ENV !== "production") {
    // Development Mode Vite Server
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted cleanly in Express.");
  } else {
    // Production Assets Serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express application active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
