<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Translator - Translate to multiple formats</title>
    <link rel="stylesheet" href="static/css/master.css">
    <script src="static/js/main.js"></script>
</head>
<body>
    <header>
        <h1>Translator</h1>
        <p>Translate text between 17 different formats</p>
        <p>Supported formats: Alphanumeric, Binary, HEX, Morse Code, NATO Phonetic Alphabet, Keypad Numerics, Base64, URL Encoding, ROT13, Caesar Cipher, Leetspeak, Roman Numerals, Pig Latin, Braille Unicode, Emoji Alphabet, Tap Code, and QWERTY→Dvorak Shift.</p>
        <p>Use <strong>auto-detection</strong> to automatically identify your input format, or manually select it for more control. Translate bidirectionally between any two formats.</p>
        <p>Features include audio playback (Morse code tones and text-to-speech), voice selection with multiple languages, and customizable audio parameters via the Options menu.</p>
    </header>
    <div class="input-section container">
        <h2>Input</h2>
        <select name="inputFormat" id="inputFormat" class="format-select">
            <option value="auto">Auto-detect</option>
            <option value="alphanumeric">Alphanumeric</option>
            <option value="binary">Binary</option>
            <option value="hex">HEX</option>
            <option value="morse">Morse Code</option>
            <option value="nato">NATO Phonetic Alphabet</option>
            <option value="keypad">Keypad Numerics</option>
            <option value="base64">Base64</option>
            <option value="url">URL Encoding</option>
            <option value="rot13">ROT13</option>
            <option value="caesar">Caesar (Shift 3)</option>
            <option value="leetspeak">Leetspeak</option>
            <option value="roman">Roman Numerals</option>
            <option value="piglatin">Pig Latin</option>
            <option value="braille">Braille Unicode</option>
            <option value="emoji">Emoji Alphabet</option>
            <option value="tapcode">Tap Code</option>
            <option value="qwerty_dvorak">QWERTY→Dvorak Shift</option>
        </select>
        <textarea name="inputText" id="inputText" placeholder="Enter text to translate..."></textarea>
    </div>
    <div class="control-section container">
        <div class="btn-group">
            <p>Translation Controls</p>
            <button id="translateBtn">Translate</button>
            <button id="swapBtn">Swap</button>
            <button id="clearBtn">Clear</button>
            <button id="optionsBtn">Options</button>
        </div>
        <div class="btn-group">
            <p>Audio Playback</p>
            <button id="playInput">Play Input</button>
            <button id="playOutput">Play Output</button>
            <button id="stopPlayback">Stop Playback</button>
        </div>
    </div>
    <div class="output-section container">
        <h2>Output</h2>
        <select name="outputFormat" id="outputFormat" class="format-select">
            <option value="alphanumeric">Alphanumeric</option>
            <option value="binary">Binary</option>
            <option value="hex">HEX</option>
            <option value="morse">Morse Code</option>
            <option value="nato">NATO Phonetic Alphabet</option>
            <option value="keypad">Keypad Numerics</option>
            <option value="base64">Base64</option>
            <option value="url">URL Encoding</option>
            <option value="rot13">ROT13</option>
            <option value="caesar">Caesar (Shift 3)</option>
            <option value="leetspeak">Leetspeak</option>
            <option value="roman">Roman Numerals</option>
            <option value="piglatin">Pig Latin</option>
            <option value="braille">Braille Unicode</option>
            <option value="emoji">Emoji Alphabet</option>
            <option value="tapcode">Tap Code</option>
            <option value="qwerty_dvorak">QWERTY→Dvorak Shift</option>
        </select>
        <textarea name="outputText" id="outputText" placeholder="Translated text will appear here..." readonly></textarea>
    </div>
    <div id="errorSection" class="error-section container" style="display: none;">
        <p id="errorMessage"></p>
    </div>
    <footer class="footer container">
        <p>&copy; <?= date("Y") ?> Translator - Oscar Freij. All rights reserved. <a href="https://github.com/OscarFreij/translator" target="_blank" rel="noopener noreferrer">GitHub Repository</a></p>
    </footer>
    <div id="optionsModal" class="modal" aria-hidden="true" role="dialog" aria-labelledby="optionsModalTitle" aria-describedby="optionsModalDesc">
        <div class="modal-content">
            <span class="close">&times;</span>
            <h2 id="optionsModalTitle">Translation Options</h2>
            <p id="optionsModalDesc">Here you can configure additional translation settings and preferences.</p>
            <div>
                <h3>Speech settings</h3>
                <label for="audioRate">Audio Rate:</label>
                <input type="range" id="audioRate" name="audioRate" min="0.5" max="2" value="1" step="0.1">
                <label for="audioVolume">Volume:</label>
                <input type="range" id="audioVolume" name="audioVolume" min="0" max="1" value="0.5" step="0.1">
                <label for="audioLanguage">Language:</label>
                <select id="audioLanguage" name="audioLanguage">
                    <option value="all" selected>All Languages</option>
                </select>
                <label for="audioVoice">Voice:</label>
                <select id="audioVoice" name="audioVoice">
                    <option value="default" selected>Default</option>
                </select>
            </div>
            <div>
                <h3>Morse code settings</h3>
                <label for="audioToneFrequency">Tone Frequency (Hz):</label>
                <input type="number" id="audioToneFrequency" name="audioToneFrequency" min="100" max="2000" value="650">
                <label for="audioToneUnit">Unit Duration (ms):</label>
                <input type="number" id="audioToneUnit" name="audioToneUnit" min="50" max="500" value="90">
                <label for="audioToneVolume">Tone Volume:</label>
                <input type="range" id="audioToneVolume" name="audioToneVolume" min="0" max="1" value="0.5" step="0.1">
            </div>

        </div>
    </div>
</body>
</html>