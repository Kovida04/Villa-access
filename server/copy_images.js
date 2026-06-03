const fs = require("fs");
const path = require("path");

const srcDir = path.join(__dirname, "../client/public");
const destDir = path.join(__dirname, "public/images");

const filesToCopy = [
  "gen1outside.png",
  "gen2outside.jpg",
  "gen3outside.jpg"
];

// Ensure destination directory exists
if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
  console.log(`Created destination directory: ${destDir}`);
}

filesToCopy.forEach(file => {
  const srcPath = path.join(srcDir, file);
  const destPath = path.join(destDir, file);

  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`Copied: ${file} -> ${destPath}`);
  } else {
    console.warn(`Source file not found: ${srcPath}`);
  }
});

console.log("Image copy task finished!");
