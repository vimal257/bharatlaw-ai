# Telugu Voice Setup Guide for BharatLaw AI

## Current Status
✅ Backend server is running on port 3001
✅ Frontend is running on port 8080
✅ Read-aloud feature is implemented with improved voice detection

## Telugu Voice Issue & Solution

### Why Telugu Voice Doesn't Work
The Telugu read-aloud feature requires the **Telugu Text-to-Speech (TTS)** language pack to be installed on Windows. Without it:
- The app will fall back to English voice
- You'll see a notification about missing voice
- The text will be in Telugu but spoken in English

### How to Install Telugu Voice on Windows

1. **Open Windows Settings**
   - Press `Win + I` or search for "Settings"

2. **Navigate to Language Settings**
   - Go to `Time & Language` → `Language & Region`

3. **Add Telugu Language**
   - Click `Add a language`
   - Search for "Telugu"
   - Select **Telugu (India)** or **తెలుగు (భారతదేశం)**
   - Click `Next`

4. **Install Text-to-Speech Feature** ⚠️ IMPORTANT
   - In the installation options, make sure to check:
     - ✅ **Text-to-speech** (This is critical!)
     - ✅ Speech recognition (optional)
     - ✅ Handwriting (optional)
   - Click `Install`

5. **Wait for Download**
   - The language pack will download (may take a few minutes)
   - You'll see a progress indicator

6. **Restart Your Browser**
   - Close Chrome/Edge completely
   - Reopen the browser
   - Navigate back to the app

### Testing Telugu Voice

After installation:

1. Upload any document
2. Click "Translate" and select "Telugu"
3. Click "Read Aloud" button
4. You should hear Telugu voice (Microsoft Heera or similar)

### Troubleshooting

**Voice still not working?**
- Check if TTS was installed: Settings → Language → Telugu → Options → Speech
- Make sure you restarted the browser (not just refreshed)
- Try logging out and back into Windows
- Check browser console for voice list: `speechSynthesis.getVoices()`

**Which voices work?**
- ✅ Microsoft voices (Heera, Ravi, etc.) - Work perfectly
- ❌ Google voices - Don't produce audio in Chrome
- The app automatically prefers Microsoft voices

### Available Indian Language Voices

| Language | Voice Name | Installation Required |
|----------|------------|----------------------|
| English | Microsoft David/Mark/Zira | Pre-installed |
| Hindi | Microsoft Hemant/Kalpana | Install Hindi TTS |
| Telugu | Microsoft Heera | Install Telugu TTS |
| Tamil | Microsoft Valluvar | Install Tamil TTS |
| Kannada | Microsoft Heera | Install Kannada TTS |

## Technical Details

### Voice Selection Logic
The app uses this priority order:
1. Microsoft/Windows voices for target language
2. Any non-Google voice for target language
3. Fallback to English Microsoft voice
4. Fallback to any available voice

### Why Avoid Google Voices?
Google voices are listed in Chrome but don't produce audio. This is a known Chrome limitation. The app automatically filters them out.

### Console Debugging
Open browser console (F12) and click "Read Aloud" to see:
- Available voices list
- Selected voice for current language
- Speech synthesis status
- Any errors

## Quick Test Commands

Test if Telugu voice is available:
```javascript
// Open browser console (F12) and run:
const voices = speechSynthesis.getVoices();
const teluguVoices = voices.filter(v => v.lang.includes('te'));
console.log('Telugu voices:', teluguVoices);
```

Test Telugu speech:
```javascript
// In browser console:
const utterance = new SpeechSynthesisUtterance('నమస్కారం');
const voices = speechSynthesis.getVoices();
const teluguVoice = voices.find(v => v.lang.includes('te') && v.name.includes('Microsoft'));
if (teluguVoice) {
  utterance.voice = teluguVoice;
  utterance.lang = 'te-IN';
  speechSynthesis.speak(utterance);
} else {
  console.log('No Telugu voice found');
}
```

## Summary

The Telugu read-aloud feature is **fully implemented** in the code. The only requirement is installing the Telugu TTS language pack on Windows. Once installed, it will work seamlessly just like English.

---

**Need Help?** Check the info button (ℹ️) next to the Read Aloud button in the app for quick installation instructions.
