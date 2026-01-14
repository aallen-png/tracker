# Creating Extension Icons

The extension needs PNG icons in three sizes. I've created an SVG template (`icon.svg`) that you can convert.

## Option 1: Online Converter (Easiest)

1. Open https://cloudconvert.com/svg-to-png
2. Upload `icon.svg`
3. Convert to PNG at these sizes:
   - 16x16 → Save as `icon16.png`
   - 48x48 → Save as `icon48.png`
   - 128x128 → Save as `icon128.png`
4. Place all three PNG files in this directory

## Option 2: Using Figma/Canva (Free)

1. Create a new design with these sizes
2. Add a blue (#3b82f6) rounded square background
3. Add a 📤 emoji or "DM" text in white
4. Export as PNG at 16x16, 48x48, and 128x128

## Option 3: Command Line (if you have ImageMagick)

```bash
brew install imagemagick
cd /Users/alexisallen/tracker/dm-tracker/extension/icons
magick icon.svg -resize 16x16 icon16.png
magick icon.svg -resize 48x48 icon48.png
magick icon.svg -resize 128x128 icon128.png
```

## Temporary Workaround

The extension will work without icons - Chrome will just show a default puzzle piece icon. You can add icons later!
