let formatMappings = null;
const baselineFormat = 'alphanumeric';
let morseAudioContext = null;
let selectedVoice = null;
let voicesLoaded = false;
let selectedVoiceLanguage = 'all';

function playTone(audioContext, startTime, duration, frequency = 650, volume = 0.25) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;

    const safeVolume = Math.min(Math.max(Number(volume) || 0.25, 0.01), 1);

    gainNode.gain.setValueAtTime(0.0001, startTime);
    gainNode.gain.exponentialRampToValueAtTime(safeVolume, startTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
}

function getMorseAudioSettings() {
    const frequencyInput = document.getElementById('audioToneFrequency');
    const unitInput = document.getElementById('audioToneUnit');
    const volumeInput = document.getElementById('audioToneVolume');

    const frequency = Math.min(Math.max(Number(frequencyInput?.value) || 650, 100), 2000);
    const unitMs = Math.min(Math.max(Number(unitInput?.value) || 90, 50), 500);
    const toneVolume = Math.min(Math.max(Number(volumeInput?.value) || 0.5, 0), 1);

    return {
        frequency,
        unitSeconds: unitMs / 1000,
        toneVolume
    };
}

function playMorseAudio(text) {
    const morseText = text.trim();

    if (!morseText) {
        return;
    }

    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;

    if (!AudioContextConstructor) {
        displayError('translationError');
        return;
    }

    if (!morseAudioContext) {
        morseAudioContext = new AudioContextConstructor();
    }

    if (morseAudioContext.state === 'suspended') {
        morseAudioContext.resume();
    }

    const settings = getMorseAudioSettings();
    const unit = settings.unitSeconds;
    const tokens = morseText.split(/\s+/).filter(Boolean);
    let currentTime = morseAudioContext.currentTime + 0.05;

    tokens.forEach((token, tokenIndex) => {
        if (token === '/') {
            return;
        }

        for (let symbolIndex = 0; symbolIndex < token.length; symbolIndex += 1) {
            const symbol = token[symbolIndex];

            if (symbol !== '.' && symbol !== '-') {
                continue;
            }

            const toneDuration = symbol === '.' ? unit : unit * 3;
            playTone(morseAudioContext, currentTime, toneDuration, settings.frequency, settings.toneVolume);
            currentTime += toneDuration;

            if (symbolIndex < token.length - 1) {
                currentTime += unit;
            }
        }

        const nextToken = tokens[tokenIndex + 1];

        if (nextToken === '/') {
            currentTime += unit * 7;
        } else if (nextToken) {
            currentTime += unit * 3;
        }
    });
}

function invokeTranslation() {
    document.getElementById('errorSection').style.display = 'none';
    let inputText = document.getElementById('inputText').value.trim();
    let inputFormat = document.getElementById('inputFormat').value;
    let outputFormat = document.getElementById('outputFormat').value;
    const outputTextArea = document.getElementById('outputText');

    if (inputText.length === 0) {
        outputTextArea.value = '';
        return;
    }

    if (inputFormat == "auto") {
        inputFormat = detectInputFormat(inputText);
    }

    if (inputFormat === outputFormat) {
        outputTextArea.value = inputText;
        return;
    }

    outputTextArea.value = translateText(inputText, inputFormat, outputFormat);

}

function loadFormatMappings() {
    return Promise.all([
        fetch('static/data/alphanumeric_binary.json').then(response => response.json()),
        fetch('static/data/alphanumeric_hex.json').then(response => response.json()),
        fetch('static/data/alphanumeric_keypad.json').then(response => response.json()),
        fetch('static/data/alphanumeric_morse.json').then(response => response.json()),
        fetch('static/data/alphanumeric_nato.json').then(response => response.json())
    ]).then((datasets) => {
        return datasets.reduce((accumulator, dataset) => {
            accumulator[dataset.value] = dataset;
            return accumulator;
        }, {
            [baselineFormat]: {
                name: 'Alphanumeric',
                key: baselineFormat,
                value: baselineFormat,
                translations: {}
            }
        });
    }).catch(() => {
        displayError('translationError');
        return null;
    });
}

function getFormatMap(format) {
    if (format === baselineFormat) {
        return formatMappings[baselineFormat];
    }

    return formatMappings[format];
}

function buildReverseMap(translations, preferredCharacters = []) {
    const preferredOrder = preferredCharacters.reduce((accumulator, character, index) => {
        accumulator[character] = index;
        return accumulator;
    }, {});

    const entries = Object.entries(translations).sort(([firstCharacter], [secondCharacter]) => {
        const firstRank = preferredOrder[firstCharacter] ?? Number.MAX_SAFE_INTEGER;
        const secondRank = preferredOrder[secondCharacter] ?? Number.MAX_SAFE_INTEGER;

        if (firstRank !== secondRank) {
            return firstRank - secondRank;
        }

        return 0;
    });

    return entries.reduce((accumulator, [character, token]) => {
        if (accumulator[token] === undefined) {
            accumulator[token] = character;
        }
        return accumulator;
    }, {});
}

function translateText(inputText, inputFormat, outputFormat) {
    if (!formatMappings) {
        displayError('translationError');
        return '';
    }

    const inputFormatMap = getFormatMap(inputFormat);
    const outputFormatMap = getFormatMap(outputFormat);

    if (!inputFormatMap || !outputFormatMap) {
        displayError('unsupportedFormat');
        return '';
    }

    let baselineCharacters;

    if (inputFormat === baselineFormat) {
        baselineCharacters = inputText.split('');
    } else {
        const keypadPriority = [
            'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
            'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'
        ];
        const preferredCharacters = inputFormat === 'keypad' ? keypadPriority : [];
        const reverseMap = buildReverseMap(inputFormatMap.translations, preferredCharacters);
        const inputTokens = inputText.split(/\s+/).filter(Boolean);
        baselineCharacters = inputTokens.map((token) => reverseMap[token]);

        if (baselineCharacters.some((character) => character === undefined)) {
            displayError('invalidInput');
            return '';
        }
    }

    if (outputFormat === baselineFormat) {
        return baselineCharacters.join('');
    }

    const outputTokens = baselineCharacters.map((character) => outputFormatMap.translations[character]);

    if (outputTokens.some((token) => token === undefined)) {
        displayError('invalidInput');
        return '';
    }

    return outputTokens.join(' ');
}

function displayError(errorKey) {
    fetch('static/data/error_messages.json')
        .then(response => response.json())
        .then(data => {
            const errorMessage = data.errorMessages[errorKey] || 'An unknown error occurred.';
            document.getElementById('errorMessage').textContent = errorMessage;
            document.getElementById('errorSection').style.display = 'block';
        })
        .catch(() => {
            document.getElementById('errorMessage').textContent = 'An error occurred while loading error messages.';
            document.getElementById('errorSection').style.display = 'block';
        });
}

function detectInputFormat(text) {
    const morseCodePattern = /^[.\-\/\s]+$/;
    const binaryPattern = /^[01\s]+$/;
    const hexPattern = /^[0-9A-F\s]+$/i;
    const natoPattern = /^(Alpha|Bravo|Charlie|Delta|Echo|Foxtrot|Golf|Hotel|India|Juliett|Kilo|Lima|Mike|November|Oscar|Papa|Quebec|Romeo|Sierra|Tango|Uniform|Victor|Whiskey|X-ray|Yankee|Zulu|\s)+$/i;
    const keypadPattern = /^[0-9*\s]+$/;

    if (morseCodePattern.test(text)) {
        return 'morse';
    } else if (binaryPattern.test(text)) {
        return 'binary';
    } else if (hexPattern.test(text)) {
        return 'hex';
    } else if (natoPattern.test(text)) {
        return 'nato';
    } else if (keypadPattern.test(text)) {
        return 'keypad';
    } else {
        return 'alphanumeric';
    }
}

function clearInput() {
    document.getElementById('inputText').value = '';
    document.getElementById('outputText').value = '';
    document.getElementById('errorSection').style.display = 'none';
}

function swapFormats() {
    const inputFormatSelect = document.getElementById('inputFormat');
    const outputFormatSelect = document.getElementById('outputFormat');
    const tempFormat = inputFormatSelect.value;
    inputFormatSelect.value = outputFormatSelect.value;
    outputFormatSelect.value = tempFormat;
    document.getElementById('inputText').value = document.getElementById('outputText').value;
    document.getElementById('outputText').value = '';
    invokeTranslation();
}

function playAudio(event) {
    let format = event === 'input' ? document.getElementById('inputFormat').value : document.getElementById('outputFormat').value;
    const text = event === 'input' ? document.getElementById('inputText').value : document.getElementById('outputText').value;

    if (event === 'input' && format === 'auto') {
        format = detectInputFormat(text);
    }

    if (!text.trim()) {
        return;
    }

    speechSynthesis.cancel();
    console.log(`Playing audio for ${format} format: ${text}`);

    if (format === 'morse') {
        playMorseAudio(text);
    } else {
        const utterance = new SpeechSynthesisUtterance(text);
        if (selectedVoiceLanguage !== 'all') {
            utterance.lang = selectedVoiceLanguage;
        }
        if (selectedVoice && selectedVoice !== 'default') {
            const voices = speechSynthesis.getVoices();
            const voice = voices.find(v => v.name === selectedVoice);
            if (voice) {
                utterance.voice = voice;
            }
        }
        utterance.volume = document.getElementById('audioVolume').value;
        utterance.rate = document.getElementById('audioRate').value;
        speechSynthesis.speak(utterance);
    }
    
}

function stopAudio() {
    speechSynthesis.cancel();
    if (morseAudioContext) {
        morseAudioContext.close();
        morseAudioContext = null;
    }
}

function toggleModal(modalName) {
    const modal = document.getElementById(modalName);
    if (modal) {
        const isHidden = modal.getAttribute('aria-hidden') === 'true';
        modal.setAttribute('aria-hidden', isHidden ? 'false' : 'true');
    }
}

function setupAccessibility() {
    const inputTextArea = document.getElementById('inputText');
    const outputTextArea = document.getElementById('outputText');
    const translateBtn = document.getElementById('translateBtn');
    const swapBtn = document.getElementById('swapBtn');
    const clearBtn = document.getElementById('clearBtn');
    const playInputBtn = document.getElementById('playInput');
    const playOutputBtn = document.getElementById('playOutput');
    const stopPlaybackBtn = document.getElementById('stopPlayback');
    const optionsBtn = document.getElementById('optionsBtn');

    inputTextArea.setAttribute('aria-label', 'Input text area for translation');
    outputTextArea.setAttribute('aria-label', 'Output text area for translation result');
    translateBtn.setAttribute('aria-label', 'Translate the input text to the selected output format');
    swapBtn.setAttribute('aria-label', 'Swap the input and output formats and their contents');
    clearBtn.setAttribute('aria-label', 'Clear both input and output text areas');
    playInputBtn.setAttribute('aria-label', 'Play audio representation of the input text');
    playOutputBtn.setAttribute('aria-label', 'Play audio representation of the output text');
    stopPlaybackBtn.setAttribute('aria-label', 'Stop any ongoing audio playback');
    optionsBtn.setAttribute('aria-label', 'Open translation options modal');
}

function populateVoiceListOptions() {
    const voiceSelect = document.getElementById('audioVoice');
    const languageSelect = document.getElementById('audioLanguage');

    if (!voiceSelect || !languageSelect) {
        return;
    }

    const selectedLanguage = languageSelect.value || 'all';
    const voices = speechSynthesis.getVoices().filter((voice) => {
        if (selectedLanguage === 'all') {
            return true;
        }

        return voice.lang === selectedLanguage;
    });
    const previousSelection = voiceSelect.value || 'default';

    voiceSelect.innerHTML = '';

    const defaultOption = document.createElement('option');
    defaultOption.value = 'default';
    defaultOption.textContent = 'Default';
    voiceSelect.appendChild(defaultOption);

    if (voices.length === 0) {
        voicesLoaded = false;
        selectedVoice = 'default';
        return;
    }

    voicesLoaded = true;

    voices.forEach((voice) => {
        const option = document.createElement('option');
        option.value = voice.name;
        option.textContent = `${voice.name} (${voice.lang})${voice.default ? ' - Default' : ''}`;
        voiceSelect.appendChild(option);
    });

    const hasPreviousVoice = voices.some((voice) => voice.name === previousSelection);
    voiceSelect.value = hasPreviousVoice ? previousSelection : 'default';
    selectedVoice = voiceSelect.value;

    console.log('Voice options populated:', voices);
}

function populateLanguageOptions() {
    const languageSelect = document.getElementById('audioLanguage');

    if (!languageSelect) {
        return;
    }

    const voices = speechSynthesis.getVoices();
    const previousSelection = languageSelect.value || 'all';

    languageSelect.innerHTML = '';

    const allOption = document.createElement('option');
    allOption.value = 'all';
    allOption.textContent = 'All Languages';
    languageSelect.appendChild(allOption);

    const languageMap = new Map();

    voices.forEach((voice) => {
        if (!languageMap.has(voice.lang)) {
            languageMap.set(voice.lang, new Intl.DisplayNames([voice.lang], { type: 'language' }).of(voice.lang.split('-')[0]) || voice.lang);
        }
    });

    Array.from(languageMap.entries())
        .sort((firstEntry, secondEntry) => firstEntry[1].localeCompare(secondEntry[1]))
        .forEach(([langCode, languageName]) => {
            const option = document.createElement('option');
            option.value = langCode;
            option.textContent = `${languageName} (${langCode})`;
            languageSelect.appendChild(option);
        });

    const hasPreviousLanguage = Array.from(languageMap.keys()).includes(previousSelection);
    languageSelect.value = hasPreviousLanguage ? previousSelection : 'all';
    selectedVoiceLanguage = languageSelect.value;
}

function setupVoiceLoading() {
    const refreshVoices = () => {
        populateLanguageOptions();
        populateVoiceListOptions();
    };

    refreshVoices();

    if ('onvoiceschanged' in speechSynthesis) {
        speechSynthesis.onvoiceschanged = refreshVoices;
    }

    if (!voicesLoaded) {
        window.setTimeout(refreshVoices, 250);
    }
}

function setupOptionsModal() {
    const optionsModal = document.getElementById('optionsModal');
    const optionsBtn = document.getElementById('optionsBtn');
    const closeBtn = optionsModal.querySelector('.close');

    optionsBtn.addEventListener('click', () => toggleModal('optionsModal'));
    closeBtn.addEventListener('click', () => toggleModal('optionsModal'));

    optionsModal.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            toggleModal('optionsModal');
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('inputText').addEventListener('input', invokeTranslation);
    document.getElementById('translateBtn').addEventListener('click', invokeTranslation);
    document.getElementById('inputFormat').addEventListener('change', invokeTranslation);
    document.getElementById('outputFormat').addEventListener('change', invokeTranslation);
    document.getElementById('swapBtn').addEventListener('click', swapFormats);
    document.getElementById('clearBtn').addEventListener('click', clearInput);
    document.getElementById('playInput').addEventListener('click', () => playAudio('input'));
    document.getElementById('playOutput').addEventListener('click', () => playAudio('output'));
    document.getElementById('stopPlayback').addEventListener('click', stopAudio);
    document.getElementById('audioVoice').addEventListener('change', (event) => {
        selectedVoice = event.target.value;
        console.log(`Selected voice changed to: ${selectedVoice}`);
    });
    document.getElementById('audioLanguage').addEventListener('change', (event) => {
        selectedVoiceLanguage = event.target.value;
        selectedVoice = 'default';
        populateVoiceListOptions();
    });

    console.log('Event listeners attached and application initialized.');
    console.log('Loading format mappings...');
    loadFormatMappings().then((mappings) => {
        if (mappings) {
            formatMappings = mappings;
            console.log('Format mappings loaded successfully:', mappings);
        } else {
            console.error('Failed to load format mappings.');
        }
    });
    setupOptionsModal();
    setupVoiceLoading();
    setupAccessibility();
});