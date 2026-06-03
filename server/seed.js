require("dotenv").config();
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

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

// Helper to convert local image to Base64 Data URL
const imageToBase64 = (filePath) => {
  try {
    if (!fs.existsSync(filePath)) {
      return null;
    }
    const ext = path.extname(filePath).toLowerCase();
    let mimeType = "image/jpeg";
    if (ext === ".png") mimeType = "image/png";
    else if (ext === ".gif") mimeType = "image/gif";
    
    const fileData = fs.readFileSync(filePath);
    return `data:${mimeType};base64,${fileData.toString("base64")}`;
  } catch (error) {
    console.error(`Error reading image at ${filePath}:`, error.message);
    return null;
  }
};

// Helper to look for file with various extensions
const findAndConvertImage = (baseName, publicDir) => {
  const extensions = [".jpg", ".jpeg", ".png"];
  for (const ext of extensions) {
    const fullPath = path.join(publicDir, `${baseName}${ext}`);
    if (fs.existsSync(fullPath)) {
      return imageToBase64(fullPath);
    }
  }
  return null;
};

const seedDatabase = async () => {
  try {
    console.log("Connecting to Database...");
    
    // Clear existing data
    await Villa.deleteMany({});
    console.log("Cleared old data.");

    const publicDir = path.join(__dirname, "../client/public");

    // 1. Generic Images
    const gen1 = findAndConvertImage("gen1outside", publicDir);
    const gen2 = findAndConvertImage("gen2outside", publicDir);
    const gen3 = findAndConvertImage("gen3outside", publicDir);
    const genericImages = [gen1, gen2, gen3].filter(Boolean);
    if (genericImages.length === 0) {
      genericImages.push("https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&q=80");
    }

    // 2. Premium Images
    const prem1 = findAndConvertImage("prem1interior", publicDir);
    const prem2 = findAndConvertImage("prem2flooring", publicDir);
    const prem3 = findAndConvertImage("prem3garden", publicDir);
    const premiumImages = [prem1, prem2, prem3].filter(Boolean);
    if (premiumImages.length === 0) {
      premiumImages.push(
        "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1600&q=80",
        "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1600&q=80"
      );
    }

    // 3. Sensitive Images
    const sens1 = findAndConvertImage("sens1blueprint", publicDir);
    const sens2 = findAndConvertImage("sens2cctv", publicDir);
    const sens3 = findAndConvertImage("sens3smartcontrol", publicDir);
    const sensitiveImages = [sens1, sens2, sens3].filter(Boolean);
    if (sensitiveImages.length === 0) {
      sensitiveImages.push(
        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1600&q=80",
        "https://images.unsplash.com/photo-1558002038-1055907df827?w=1600&q=80"
      );
    }

    // 4. Confidential Images
    const conf1 = findAndConvertImage("conf1safe", publicDir);
    const conf2 = findAndConvertImage("conf2valves", publicDir);
    const conf3 = findAndConvertImage("conf3gas", publicDir);
    const confidentialImages = [conf1, conf2, conf3].filter(Boolean);
    if (confidentialImages.length === 0) {
      confidentialImages.push(
        "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1600&q=80",
        "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1600&q=80"
      );
    }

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
        images: genericImages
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
        balconyDesign: "Vertical Garden with Wooden Decking",
        images: premiumImages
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
        vendorDetails: "ABC Interiors Ltd, XYZ Security Systems",
        images: sensitiveImages
      }
    };

    const confidentialData = {
      type: "confidential",
      data: {
        safeLocker: "Behind double-wardrobe panel in master bedroom closet",
        emergencyBypass: "Pantry closet water valve system bypass (Code: 4892#)",
        gasShutoff: "Main supply pipeline valve located under backyard patio deck",
        images: confidentialImages
      }
    };

    await Villa.insertMany([genericData, premiumData, sensitiveData, confidentialData]);
    console.log("Successfully seeded generic, premium, sensitive, and confidential data!");
    
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
