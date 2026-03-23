# Translator

A comprehensive web-based text translator supporting 17 different encoding and cipher formats. Translate between alphanumeric text and specialized encoding schemes with bidirectional conversion, automatic format detection, and audio playback capabilities.

## Features

- **17 Supported Formats**: Translate between multiple encoding systems and ciphers
- **Auto-Detection**: Automatically identify input format with smart pattern matching
- **Bidirectional Translation**: Convert between any two supported formats in either direction
- **Audio Playback**:
  - Morse code tones with configurable frequency, duration, and volume
  - Text-to-speech synthesis with multiple languages and voices
- **Voice Customization**: Select from available system voices filtered by language
- **Accessible UI**: ARIA labels and keyboard navigation support
- **No Dependencies**: Pure vanilla JavaScript and HTML5

## Supported Formats

| Format | Description | Example |
|--------|-------------|---------|
| Alphanumeric | Plain text | `hello` |
| Binary | 8-bit binary representation | `01101000 01100101 01101100 01101100 01101111` |
| HEX | Hexadecimal encoding | `68 65 6c 6c 6f` |
| Morse Code | International Morse code | `.... . .-.. .-.. ---` |
| NATO Phonetic Alphabet | NATO phonetic spelling | `Hotel Echo Lima Lima Oscar` |
| Keypad Numerics | Phone keypad (T9) style | `4 3 5 5 6` |
| Base64 | Base64 encoding | `aGVsbG8=` |
| URL Encoding | Percent-encoded URLs | `hello world` → `hello%20world` |
| ROT13 | ROT13 cipher | `uryyb` |
| Caesar Cipher | Caesar shift (+3) | `khoor` |
| Leetspeak | Internet slang encoding | `h3ll0` |
| Roman Numerals | Roman numeral conversion | `XII` (for numeric input) |
| Pig Latin | Pig Latin transformation | `ellohay` |
| Braille Unicode | Braille character representation | `⠓⠑⠇⠇⠕` |
| Emoji Alphabet | Regional indicator emoji | `🇭 🇪 🇱 🇱 🇴` |
| Tap Code | Tap code grid system | `23 15 31 31 34` |
| QWERTY→Dvorak | Keyboard layout conversion | `khyyi` |

## Installation

1. **Clone or download the repository**
   ```bash
   git clone <repository-url>
   cd translator
   ```

2. **Serve the files via a web server**
   
   The project requires a web server to function (for JSON file loading). You can use:
   
   ```bash
   # Using Python 3
   python3 -m http.server 8000
   
   # Using PHP (if available)
   php -S localhost:8000
   
   # Or use any other web server (Apache, Nginx, etc.)
   ```

3. **Access the application**
   
   Open your browser and navigate to: `http://localhost:8000/public_html/`

## Project Structure

```
translator/
├── public_html/                       # Frontend application
│   ├── index.php                      # Main HTML template
│   └── static/
│       ├── css/
│       │   └── master.css             # Application stylesheet
│       ├── js/
│       │   └── main.js                # Core application logic (850+ lines)
│       └── data/                      # Format mapping data
│           ├── alphanumeric_binary.json
│           ├── alphanumeric_hex.json
│           ├── alphanumeric_morse.json
│           ├── alphanumeric_nato.json
│           ├── alphanumeric_keypad.json
│           ├── alphanumeric_rot13.json
│           ├── alphanumeric_caesar.json
│           ├── alphanumeric_leetspeak.json
│           ├── alphanumeric_braille.json
│           ├── alphanumeric_emoji.json
│           ├── alphanumeric_tapcode.json
│           ├── alphanumeric_qwerty_dvorak.json
│           └── error_messages.json    # Error message translations
├── .gitignore                         # Git ignore rules
├── README.md                          # This file
└── .git/                              # Git repository
```

## Usage

### Basic Translation

1. **Enter text** in the input area
2. **Select input format** (or use "Auto-detect")
3. **Choose output format**
4. **Click "Translate"** or the translation happens automatically

### Swap Formats

Use the **"Swap"** button to exchange input/output formats and contents, then re-translate in reverse direction.

### Audio Playback

- **Play Input/Output**: Convert text to audio based on the selected format
  - Morse code outputs as tones
  - Other formats use text-to-speech
- **Stop Playback**: Cancel any ongoing audio

### Options Menu

Configure audio settings:
- **Speech**: Rate, volume, language, and voice selection
- **Morse Code**: Frequency (Hz), unit duration (ms), and tone volume

## Technologies

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: PHP (for header management)
- **APIs Used**:
  - Web Audio API (Morse code tone generation)
  - Web Speech Synthesis API (text-to-speech)
- **Data Format**: JSON (for format mappings)

## How It Works

1. **Format Loading**: JSON files contain character-to-token mappings for each format
2. **Detection**: Input format is identified using regex patterns and validation functions
3. **Translation Pipeline**:
   - Decode from input format → baseline alphanumeric
   - Encode from alphanumeric → output format
4. **Bidirectional Support**: Reverse maps automatically generated with format-specific logic

## Keyboard Shortcuts

- **Input/Output Selection**: Use `Tab` to navigate between dropdowns
- **Modal Navigation**: Press `Esc` to close the options modal
- **Button Activation**: `Enter` or `Space` to activate focused buttons

## Browser Compatibility

- Modern browsers with support for:
  - Web Audio API
  - Web Speech Synthesis API
  - ECMAScript 2015+
  - Fetch API

Tested on: Chrome, Firefox, Safari, Edge (latest versions)

## Features in Detail

### Auto-Detection

The translator intelligently detects the input format by testing against patterns:
- Morse: regex for dots, dashes, and slashes
- Binary: binary digits only
- HEX: hexadecimal characters
- Emoji: strict Unicode code-point validation
- Base64: requires padding or special characters
- And more...

### Bidirectional Translation

All formats support both directions:
- Text → Format (encoding)
- Format → Text (decoding)

Some formats (like algorithms) may have directional limitations but are handled gracefully.

### Reverse Map Prioritization

For formats with ambiguous reverse mappings (like Keypad), the system prioritizes letter characters over digits to produce more intuitive results.

## Known Limitations

- **Roman Numerals**: Numbers >3999 are represented using M-repetition (not vinculum notation)
- **Pig Latin Reverse**: Uses heuristic matching, not dictionary-based
- **Voice Support**: Available voices depend on the operating system

## Credits

Created by Oscar Freij  
© 2026

## License

Open-source project. Feel free to use and modify as needed.

---

**Enjoy translating!** 🚀
