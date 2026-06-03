require("dotenv").config();
const mongoose = require("mongoose");

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/villa_data", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});


// Define the schema as it is in the controller
const VillaSchema = new mongoose.Schema({
  type: String,
  data: Object,
});

const Villa = mongoose.model("Villa", VillaSchema);

const seedDatabase = async () => {
  try {
    console.log("Connecting to Database...");
    
    // Clear existing data
    await Villa.deleteMany({});
    console.log("Cleared old data.");

    // Insert new data
    const genericData = {
      type: "generic",
      data: {
        villaName: "The Azure Residence",
        welcomeMessage: "Welcome to our new home! We are thrilled to celebrate this special day with you.",
        eventDate: "2026-08-15T18:00:00",
        mainEntrance: "North Gate, Phase 2",
        livingRoomTheme: "Minimalist White & Oak",
        commonRooms: ["Grand Hall", "Dining Room", "Open Kitchen", "Guest Lounge"],
        plotSize: "5,000 sq ft",
        floorLayoutDescription: "Open concept ground floor with centralized courtyard.",
        images: [
          "http://localhost:5000/images/gen1outside.png",
          "http://localhost:5000/images/gen2outside.jpg",
          "http://localhost:5000/images/gen3outside.jpg"
        ]
      }
    };

    const premiumData = {
      type: "premium",
      data: {
        interiorConcept: "Modern Scandinavian with warm accents",
        paintBrand: "Asian Paints Royale Atmos (Shade: Morning Glory)",
        flooring: "Italian Marble (Statuario)",
        furniture: "Custom Teakwood & Pepperfry",
        ceilingDesign: "Gypsum False Ceiling with Cove Lighting",
        lightingTheme: "Warm White (3000K) LED Profiles",
        balconyDesign: "Vertical Garden with Wooden Decking"
      }
    };

    const sensitiveData = {
      type: "sensitive",
      data: {
        roomDimensions: "Master: 15x20, Guest: 12x15",
        interiorCost: "$150,000",
        smartHomeDevices: "Control4 automation, Philips Hue, August Smart Locks",
        securityLocations: "CCTV at Main Gate, Backyard, and Hallway",
        privateStorage: "Basement Level 2 Storage Room",
        ownerContact: "John Doe (+1 234 567 8900)",
        vendorDetails: "ABC Interiors Ltd, XYZ Security Systems"
      }
    };

    const confidentialData = {
      type: "confidential",
      data: {
        safeLocker: "Behind wardrobe panel in master dressing room",
        emergencyBypass: "Pantry closet (Code: 4892#)"
      }
    };

    await Villa.insertMany([genericData, premiumData, sensitiveData, confidentialData]);
    console.log("Successfully seeded generic, premium, and sensitive data!");
    
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
