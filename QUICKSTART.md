# ⚡ Quick Start - Universal File Converter

Get up and running in 60 seconds!

## 🚀 Installation

```bash
# 1. Navigate to project
cd universal-converter

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open browser
# Visit: http://localhost:3000
```

## 🎯 Your First Conversion

### Option 1: Translation Files
1. Click **"Translation Files"** card
2. Drag your `en.ts` or `translations.json` file
3. Select **Excel (.xlsx)** as output
4. Click **"Convert Now"**
5. File downloads automatically!

### Option 2: Spreadsheets
1. Click **"Spreadsheets"** card
2. Upload your `.xlsx` or `.csv` file
3. Choose **JSON** for API use
4. Convert and download!

### Option 3: Data Exchange
1. Click **"Data Exchange"** card
2. Upload `.json`, `.yaml`, or `.csv`
3. Pick your target format
4. Instant conversion!

## 💡 Tips

- **Drag & Drop**: Just drag files anywhere on the upload area
- **Auto-detect**: App automatically detects file types
- **Quick Switch**: Click category cards to change converter type
- **History**: Check recent conversions at the bottom

## 🎨 What You See

### Main Screen
- **6 Category Cards** - Choose your conversion type
- **Upload Area** - Drag & drop or click to browse
- **Format Selector** - Pick output format
- **Convert Button** - Big blue button to convert
- **Quick Stats** - See categories, formats, and conversions
- **Recent History** - Track your last 5 conversions

### After Upload
- File name and size displayed
- Available output formats shown
- Click any format to select
- Convert button activates

### After Conversion
- Success message appears
- File downloads automatically
- Added to conversion history
- Ready for next file!

## 🛠️ Common Tasks

### Convert TypeScript to Excel
**Use Case:** Send translations to translators
```
1. Click "Translation Files"
2. Upload: en.ts
3. Select: Excel (.xlsx)
4. Convert → Share Excel with translators
```

### Convert Excel to TypeScript
**Use Case:** Get translations back
```
1. Click "Translation Files"
2. Upload: translations.xlsx
3. Select: TypeScript (.ts)
4. Convert → Use in your project
```

### Convert JSON to YAML
**Use Case:** Configuration files
```
1. Click "Data Exchange"
2. Upload: config.json
3. Select: YAML (.yaml)
4. Convert → Use in Docker/K8s
```

### Export Spreadsheet to JSON
**Use Case:** API data
```
1. Click "Spreadsheets"
2. Upload: data.xlsx
3. Select: JSON (.json)
4. Convert → Feed to API
```

### Convert Markdown to HTML
**Use Case:** Documentation
```
1. Click "Markdown"
2. Upload: README.md
3. Select: HTML (.html)
4. Convert → Publish to web
```

## 🎯 Keyboard Users

While in upload area:
- **Space/Enter** - Open file browser
- **Escape** - Clear selection
- **Tab** - Navigate formats

## 🐛 Quick Fixes

### "Module not found"
```bash
rm -rf node_modules
npm install
```

### "Port 3000 in use"
```bash
npx kill-port 3000
# or use different port
npm run dev -- -p 3001
```

### "Build failed"
```bash
rm -rf .next
npm run build
```

### File won't convert
- Check it's a supported format
- Try smaller file first
- Check file isn't corrupted
- Look at error message details

## 📱 Mobile Use

Works great on mobile!
- Tap category card
- Tap upload area
- Select file from device
- Choose format
- Convert!

## 🌟 Best Practices

1. **Start Small** - Test with sample files first
2. **Check Format** - Verify output matches your needs
3. **Keep Originals** - Always backup source files
4. **Use History** - Track what you've converted
5. **Auto-detect** - Let the app detect file types

## 🎨 Customization

Want to match your brand?

**Change Colors:** Edit `tailwind.config.js`
```javascript
colors: {
  primary: { /* your colors */ },
  accent: { /* your colors */ }
}
```

**Change Layout:** Edit `app/page.tsx`
- Modify grid columns
- Adjust spacing
- Update text

**Add Formats:** Edit `lib/config.ts`
- Add to CONVERSION_OPTIONS
- Implement in converter.ts

## 📦 Production Deploy

### Quick Deploy to Vercel
```bash
npm i -g vercel
vercel
```

Follow prompts, done in 30 seconds!

### Manual Deploy
```bash
npm run build
npm start
# App runs on port 3000
```

## 🎯 Success Checklist

- [ ] App running on localhost:3000
- [ ] Can see 6 category cards
- [ ] Drag & drop works
- [ ] Can select formats
- [ ] Convert button works
- [ ] Files download
- [ ] History updates

## 🚀 Next Steps

1. **Try Each Category** - Explore all converters
2. **Test Your Files** - Upload real files
3. **Check Output** - Verify conversions
4. **Customize** - Match your brand
5. **Deploy** - Share with team
6. **Add Features** - Extend functionality

## 💬 Need Help?

Check the full `README.md` for:
- Complete feature list
- All supported formats
- Technical details
- Troubleshooting guide
- Configuration options

## 🎉 You're Ready!

Open http://localhost:3000 and start converting! 

**Pro Tip:** Bookmark the page for quick access.

---

**Quick Command Reference**
```bash
npm install      # Setup
npm run dev     # Start dev
npm run build   # Build prod
npm start       # Run prod
```

Happy Converting! 🚀
