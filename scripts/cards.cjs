// macOS: install sharp with npm install --no-save sharp, then run node scripts/cards.cjs before Eleventy.
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const sharp = require("sharp");
const {execFileSync} = require("node:child_process");
async function render() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "dispatch-"));
  try {
    // Decode AVIFs even when the original upload has a .jpg extension.
    for (const file of fs.readdirSync("src/assets/images/articles")) {
      if (!/\.(jpg|jpeg|png|webp|avif)$/i.test(file)) continue;
      await sharp(path.join("src/assets/images/articles", file)).rotate()
        .resize(1500, null, {withoutEnlargement:true}).png().toFile(path.join(temp, file+".png"));
    }
    execFileSync("swift", ["-module-cache-path", path.join(os.tmpdir(),"dispatch-modules"), "scripts/cards.swift",temp],{stdio:"inherit"});
  } finally {
    fs.rmSync(temp, {recursive:true,force:true});
  }
}
render().catch(error => {console.error(error);process.exitCode=1});
