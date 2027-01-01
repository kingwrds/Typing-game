
    const gameContainer = document.querySelector(".game-container");
    const titleDisplay = gameContainer.querySelector("h1");
    const wordDisplay = document.getElementById("word-display");
    const typingInput = document.getElementById("typing-input");
    const startButton = document.getElementById("start-button");
    const stopButton = document.getElementById("stop-button");
    const levelDisplay = document.getElementById("level");
    const scoreDisplay = document.getElementById("score");
    const highScoreDisplay = document.getElementById("high-score");
    const lifelinesDisplay = document.getElementById("lifelines");
    const streakDisplay = document.getElementById("streak");
    const wpmDisplay = document.getElementById("wpm");
    const accuracyDisplay = document.getElementById("accuracy");
    const levelProgress = document.getElementById("level-progress");
    const levelProgressBar = document.getElementById("level-progress-bar");
    const gameSummary = document.getElementById("game-summary");
    const summaryMessage = document.getElementById("summary-message");
    const finalScoreDisplay = document.getElementById("final-score");
    const highestLevelDisplay = document.getElementById("highest-level");
    const finalWpmDisplay = document.getElementById("final-wpm");
    const finalAccuracyDisplay = document.getElementById("final-accuracy");
    const finalWordsDisplay = document.getElementById("final-words");
    const finalMistakesDisplay = document.getElementById("final-mistakes");
    const frequentMistakeDisplay = document.getElementById("frequent-mistake");
    const personalStatsDisplay = document.getElementById("personal-stats");
    const restartButton = document.getElementById("restart-button");
    const averageWordTimeDisplay = document.getElementById("average-word-time");
    const longestStreakDisplay = document.getElementById("longest-streak");
    const sessionImprovementDisplay = document.getElementById("session-improvement");
    const levelUpOverlay = document.getElementById("level-up-overlay");
    const levelUpNumber = document.getElementById("level-up-number");
    const musicToggle = document.getElementById("music-toggle");
    const effectsToggle = document.getElementById("effects-toggle");
    const musicVolume = document.getElementById("music-volume");
    const effectsVolume = document.getElementById("effects-volume");
const muteButton = document.getElementById("mute-button");
    const message = document.getElementById("message");
    const introText = document.getElementById("intro-text");

    let level = 1;
    let score = 0;
    let lifelines = 5;
    let wordsTypedAtLevel = 0;
    let streak = 0;
    let longestStreak = 0;
    let highestLevel = 1;
    let wordStartTime = 0;
    let totalWordTime = 0;
    let highScore = Number(localStorage.getItem("typingGameHighScore") || 0);
    let activeWords = [];
    let wordTimeout;
    let wpmInterval;
    let nextWordId = 1;
    let gameActive = false;
    let gameStartedAt = 0;
    let levelAudioContext = null;
    let gameplayMusicNodes = [];
    let gameplayMusicTimer = null;
    let gameplayMusicGain = null;
    let correctKeystrokes = 0;
    let mistakeKeystrokes = 0;
    let totalWordsTyped = 0;
    let usedWords = new Set();
    let mistakeLetters = {};
    let mistakeWords = {};

    const easyWords = [
        "apple", "ball", "book", "chair", "cloud", "dance", "earth", "fire",
        "flower", "green", "heart", "house", "light", "moon", "music", "ocean",
        "paper", "plant", "river", "stone", "smile", "star", "sun", "tree",
        "water", "world", "write", "young", "zebra", "blue", "bread", "happy"
    ];

    const mediumWords = [
        "beautiful", "adventure", "mysterious", "knowledge", "wonderful",
        "fantastic", "curiosity", "brilliant", "celebration", "imagination",
        "development", "determination", "magnificent", "consequence",
        "opportunity", "intelligence", "creativity", "community", "discovery",
        "education", "friendship", "incredible", "mountain", "notebook",
        "possible", "question", "remember", "strength", "success", "treasure"
    ];

    highScoreDisplay.textContent = highScore;

    const expertWords = [
        "accomplishment", "communication", "concentration", "determination",
        "extraordinary", "international", "misunderstanding", "perseverance",
        "recommendation", "responsibility", "refrigerator", "sophisticated",
        "transformation", "unforgettable", "vulnerability", "characteristic",
        "congratulations", "comprehension", "independence", "investigation",
        "interpretation", "manifestation", "procrastination", "pronunciation",
        "representation", "thermodynamics", "unquestionable", "ventriloquism",
        "counterproductive", "philosophical"
    ];

    const longWords = [
        "extraordinary", "unbelievable", "accomplishment", "communication",
        "concentration", "determination", "enthusiasm", "exploration",
        "imagination", "independence", "information", "inspiration",
        "intelligence", "international", "magnificent", "organization",
        "recommendation", "responsibility", "substantial", "transformation",
        "unforgettable", "characteristic", "congratulations", "misunderstanding",
        "overwhelming", "perseverance", "refrigerator", "sophisticated",
        "understanding", "vulnerability"
    ];

    function getWordPool() {
        if (level <= 3) return easyWords;
        if (level <= 6) return [...easyWords, ...mediumWords];
        if (level <= 9) return mediumWords;
        if (level <= 12) return [...mediumWords, ...longWords];
        return [...longWords, ...expertWords];
    }

    function getFallDuration() {
        return Math.max(3000, 10000 - (level - 1) * 500);
    }

    function getWordCount() {
        if (level >= 10) return 3;
        if (level >= 5) return 2;
        return 1;
    }

    function updateLevelProgress() {
        const progress = Math.min((wordsTypedAtLevel / 10) * 100, 100);
        levelProgressBar.style.width = `${progress}%`;
        levelProgress.setAttribute("aria-valuenow", String(wordsTypedAtLevel));
        levelProgress.setAttribute("aria-valuemax", "10");
        levelProgressBar.classList.remove("progress-pulse");
        void levelProgressBar.offsetWidth;
        levelProgressBar.classList.add("progress-pulse");
    }

    function startGame() {
        clearTimeout(wordTimeout);
        stopGameplayMusic();
        getLevelAudioContext();

        level = 1;
        score = 0;
        lifelines = 5;
        wordsTypedAtLevel = 0;
        streak = 0;
        longestStreak = 0;
        highestLevel = 1;
        wordStartTime = Date.now();
        totalWordTime = 0;
        activeWords = [];
        correctKeystrokes = 0;
        mistakeKeystrokes = 0;
        totalWordsTyped = 0;
        usedWords = new Set();
        mistakeLetters = {};
        mistakeWords = {};
        gameStartedAt = Date.now();
        wordTimeout = null;
        nextWordId = 1;
        gameActive = true;

        levelDisplay.textContent = level;
        scoreDisplay.textContent = score;
        lifelinesDisplay.textContent = lifelines;
        streakDisplay.textContent = streak;
        wpmDisplay.textContent = "0";
        accuracyDisplay.textContent = "100%";
        updateLevelProgress();
        clearInterval(wpmInterval);
        wpmInterval = setInterval(updateWpm, 1000);
        gameSummary.hidden = true;
        gameSummary.classList.remove("summary-enter");
        introText.hidden = true;
        titleDisplay.hidden = true;
        gameContainer.classList.add("is-playing");

        typingInput.value = "";
        typingInput.disabled = false;
        typingInput.focus();

        startButton.disabled = true;
        stopButton.disabled = false;
        startButton.textContent = "Game in Progress";
        message.textContent = "Type the falling word!";

        if (musicToggle.checked) playGameplayMusic();
        fillWordCount();
    }

    function fillWordCount() {
        if (!gameActive) return;

        wordStartTime = Date.now();

        while (activeWords.length < getWordCount()) {
            createFallingWord();
        }
    }


    function createFallingWord() {
        const pool = getWordPool();

        // Find words that haven't been used or are currently falling
        let availablePool = pool.filter(word =>
            !usedWords.has(word) &&
            !activeWords.some(active => active.text === word)
        );

        // If all words have been used, allow previously used words again
        if (availablePool.length === 0) {
            availablePool = pool.filter(word =>
                !activeWords.some(active => active.text === word)
            );
        }

        // Safety check: don't create a word if none are available
        if (availablePool.length === 0) return;

        const text = availablePool[
            Math.floor(Math.random() * availablePool.length)
        ];

        const id = nextWordId++;
        const positions = [50, 25, 75];
        const slot = getWordCount() === 1
            ? 0
            : [0, 1, 2].find(index => !activeWords.some(word => word.slot === index));

        const element = document.createElement("div");
        element.className = "falling-word";
        element.style.animationDuration = `${getFallDuration()}ms`;
        element.style.setProperty(
            "--word-left",
            `${positions[getWordCount() === 1 ? 0 : slot]}%`
        );

        const word = { id, text, element, timeout: null, slot };

        activeWords.push(word);
        wordDisplay.appendChild(element);
        renderActiveWords("");

        word.timeout = setTimeout(() => {
            if (!gameActive) return;

            lifelines--;
            lifelinesDisplay.textContent = lifelines;

            if (lifelines <= 0) {
                endGame("No lifelines left. Game over!");
                return;
            }

            streak = 0;
            streakDisplay.textContent = streak;

            message.textContent =
                `A word crashed! ${lifelines} lifeline${lifelines === 1 ? "" : "s"} left!`;

            resetTypingSlate();
            removeActiveWord(id);
            fillWordCount();

        }, getFallDuration());
    }

    function removeActiveWord(id) {
        const word = activeWords.find(item => item.id === id);
        if (!word) return;

        clearTimeout(word.timeout);
        word.element.remove();
        activeWords = activeWords.filter(item => item.id !== id);
    }

    function getLevelAudioContext() {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return null;

        if (!levelAudioContext) {
            levelAudioContext = new AudioContext();
        }

        if (levelAudioContext.state === "suspended") {
            levelAudioContext.resume();
        }

        return levelAudioContext;
    }

   
function stopGameplayMusic() {
    clearInterval(gameplayMusicTimer);
    gameplayMusicTimer = null;

    const now = levelAudioContext?.currentTime;

    if (gameplayMusicGain && now !== undefined) {
        gameplayMusicGain.gain.cancelScheduledValues(now);

        gameplayMusicGain.gain.setValueAtTime(
            Math.max(gameplayMusicGain.gain.value, 0.0001),
            now
        );

        gameplayMusicGain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + 0.1
        );
    }

    gameplayMusicNodes.forEach(node => {
        try {
            node.stop(now + 0.12);
        } catch (error) {
            // Sound has already stopped.
        }
    });

    const oldGain = gameplayMusicGain;

    gameplayMusicNodes = [];
    gameplayMusicGain = null;

    setTimeout(() => {
        oldGain?.disconnect();
    }, 150);
}


  

function stopGameplayMusic() {
    clearInterval(gameplayMusicTimer);
    gameplayMusicTimer = null;

    const now = levelAudioContext?.currentTime;

    if (gameplayMusicGain && now !== undefined) {
        gameplayMusicGain.gain.cancelScheduledValues(now);
        gameplayMusicGain.gain.setValueAtTime(
            Math.max(gameplayMusicGain.gain.value, 0.0001),
            now
        );
        gameplayMusicGain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + 0.1
        );
    }

    gameplayMusicNodes.forEach(node => {
        try {
            node.stop(now + 0.12);
        } catch (error) {
            // Sound has already stopped.
        }
    });

    const oldGain = gameplayMusicGain;

    gameplayMusicNodes = [];
    gameplayMusicGain = null;

    setTimeout(() => {
        oldGain?.disconnect();
    }, 150);
}


function playGameplayMusic() {
    if (!gameActive || !musicToggle.checked) return;

    const audioContext = getLevelAudioContext();

    if (!audioContext || gameplayMusicTimer) return;

    const startMusic = () => {
        if (!gameActive || !musicToggle.checked || gameplayMusicTimer) return;

        const melody = [
            523.25, 659.25, 783.99, 659.25,
            587.33, 698.46, 880, 783.99,
            523.25, 659.25, 783.99, 1046.50,
            880, 783.99, 659.25, 783.99,
            698.46, 783.99, 880, 1046.50,
            987.77, 880, 783.99, 659.25,
            587.33, 698.46, 783.99, 880,
            783.99, 659.25, 587.33, 523.25
        ];

        const bassNotes = [
            130.81, 130.81, 146.83, 146.83,
            174.61, 174.61, 196, 196
        ];

        let beat = 0;

        gameplayMusicGain = audioContext.createGain();

        const volume = Number(musicVolume.value) / 100;

        gameplayMusicGain.gain.setValueAtTime(
            0.0001,
            audioContext.currentTime
        );

        gameplayMusicGain.gain.exponentialRampToValueAtTime(
            Math.max(0.0001, 0.7 * volume),
            audioContext.currentTime + 0.5
        );

        gameplayMusicGain.connect(audioContext.destination);

        function trackNode(node) {
            gameplayMusicNodes.push(node);

            node.onended = () => {
                gameplayMusicNodes = gameplayMusicNodes.filter(
                    item => item !== node
                );
                node.disconnect();
            };
        }

        function playTone(frequency, type, volume, duration) {
            const now = audioContext.currentTime;

            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = type;
            oscillator.frequency.setValueAtTime(frequency, now);

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
            gain.gain.exponentialRampToValueAtTime(
                0.0001,
                now + duration
            );

            oscillator.connect(gain);
            gain.connect(gameplayMusicGain);

            oscillator.start(now);
            oscillator.stop(now + duration + 0.02);

            trackNode(oscillator);
        }

        function playKick() {
            const now = audioContext.currentTime;
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = "sine";
            oscillator.frequency.setValueAtTime(140, now);
            oscillator.frequency.exponentialRampToValueAtTime(45, now + 0.12);

            gain.gain.setValueAtTime(0.5, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);

            oscillator.connect(gain);
            gain.connect(gameplayMusicGain);

            oscillator.start(now);
            oscillator.stop(now + 0.16);

            trackNode(oscillator);
        }

        function playDrum(volume, duration, frequency) {
            const now = audioContext.currentTime;

            const buffer = audioContext.createBuffer(
                1,
                Math.floor(audioContext.sampleRate * duration),
                audioContext.sampleRate
            );

            const data = buffer.getChannelData(0);

            for (let i = 0; i < data.length; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noise = audioContext.createBufferSource();
            const filter = audioContext.createBiquadFilter();
            const gain = audioContext.createGain();

            noise.buffer = buffer;
            filter.type = "highpass";
            filter.frequency.value = frequency;

            gain.gain.setValueAtTime(volume, now);
            gain.gain.exponentialRampToValueAtTime(
                0.0001,
                now + duration
            );

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(gameplayMusicGain);

            noise.start(now);
            trackNode(noise);
        }

        function playBeat() {
            if (!gameActive || !musicToggle.checked) {
                stopGameplayMusic();
                return;
            }

            const note = melody[beat % melody.length];

            playTone(note, "sawtooth", 0.12, 0.16);

            if (beat % 2 === 0) {
                playTone(note * 2, "triangle", 0.035, 0.12);

                const bass = bassNotes[
                    Math.floor(beat / 4) % bassNotes.length
                ];

                playTone(bass, "triangle", 0.2, 0.25);
            }

            if (beat % 4 === 0) {
                playKick();
            }

            if (beat % 4 === 2) {
                playDrum(0.3, 0.12, 1200);
            }

            playDrum(0.12, 0.04, 7000);

            beat++;
        }

        playBeat();
        gameplayMusicTimer = setInterval(playBeat, 190);
    };

    if (audioContext.state === "suspended") {
        audioContext.resume()
            .then(startMusic)
            .catch(error => console.error("Audio could not start:", error));
    } else {
        startMusic();
    }
}


    function playLevelUpSound() {
        if (!effectsToggle.checked) return;
        const audioContext = getLevelAudioContext();
        if (!audioContext) return;

        const now = audioContext.currentTime;
        const notes = [523.25, 659.25];

        notes.forEach((frequency, index) => {
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = "sine";
            oscillator.frequency.setValueAtTime(frequency, now);

            const startTime = now + index * 0.07;
            gain.gain.setValueAtTime(0.0001, startTime);
            gain.gain.exponentialRampToValueAtTime(0.09 * (effectsVolume.value / 100), startTime + 0.018);
            gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);

            oscillator.connect(gain);
            gain.connect(audioContext.destination);
            oscillator.start(startTime);
            oscillator.stop(startTime + 0.17);
        });
    }

    function updateWpm() {
        if (!gameActive) return;

        const elapsedMinutes = Math.max((Date.now() - gameStartedAt) / 60000, 1 / 60);
        const wpm = Math.round(totalWordsTyped / elapsedMinutes);
        wpmDisplay.textContent = String(wpm);
    }

    function getAccuracy() {
        const totalKeystrokes = correctKeystrokes + mistakeKeystrokes;
        return totalKeystrokes === 0 ? 100 : Math.round((correctKeystrokes / totalKeystrokes) * 100);
    }

    function updateAccuracy() {
        accuracyDisplay.textContent = `${getAccuracy()}%`;
    }

    function resetTypingSlate() {
        typingInput.value = "";
        typingInput.classList.remove("matching", "incorrect");
        renderActiveWords("");
    }

    function renderActiveWords(enteredText) {
        let typedWord = null;

        if (enteredText !== "") {
            typedWord = activeWords.find(word => word.text.startsWith(enteredText));

            if (!typedWord) {
                typedWord = activeWords.find(word => word.text[0] === enteredText[0]);
            }
        }

        activeWords.forEach(word => {
            word.element.replaceChildren();

            for (let index = 0; index < word.text.length; index++) {
                const letter = document.createElement("span");
                letter.className = "letter";
                letter.textContent = word.text[index];

                if (word === typedWord && index < enteredText.length) {
                    letter.classList.add(enteredText[index] === word.text[index] ? "correct" : "incorrect");
                }

                word.element.appendChild(letter);
            }
        });
    }

    typingInput.addEventListener("keydown", function(event) {
        if (event.key === " ") {
            event.preventDefault();
            return;
        }

        if (!gameActive || event.key.length !== 1) return;

        const enteredText = typingInput.value;
        const targetWord = activeWords.find(word =>
            word.text.startsWith(enteredText)
        ) || activeWords.find(word => word.text[0] === enteredText[0]);

        if (!targetWord) return;

        const expectedLetter = targetWord.text[enteredText.length];

        if (event.key === expectedLetter) {
            correctKeystrokes++;
        } else {
            mistakeKeystrokes++;
            mistakeLetters[expectedLetter] = (mistakeLetters[expectedLetter] || 0) + 1;
            if (targetWord) {
                mistakeWords[targetWord.text] = (mistakeWords[targetWord.text] || 0) + 1;
            }
        }

        updateAccuracy();
    });

    typingInput.addEventListener("input", function() {
        if (!gameActive) return;

        if (typingInput.value.includes(" ")) {
            typingInput.value = typingInput.value.replace(/\s/g, "");
        }

        const enteredText = typingInput.value;
        const matchedWord = activeWords.find(word => word.text === enteredText);
        const isPrefix = activeWords.some(word => word.text.startsWith(enteredText));

        typingInput.classList.toggle("matching", isPrefix && enteredText !== "");
        typingInput.classList.toggle("incorrect", enteredText !== "" && !isPrefix);

        if (enteredText !== "" && !isPrefix) {
            streak = 0;
            streakDisplay.textContent = streak;
        }

        renderActiveWords(enteredText);

        if (matchedWord) {
            score++;
            wordsTypedAtLevel++;
            totalWordsTyped++;
            streak++;
            longestStreak = Math.max(longestStreak, streak);
            totalWordTime += (Date.now() - wordStartTime) / 1000;
            wordStartTime = Date.now();
            usedWords.add(matchedWord.text);

            let bonus = 0;
            if (streak % 15 === 0) bonus = 15;
            else if (streak % 10 === 0) bonus = 10;
            else if (streak % 5 === 0) bonus = 5;
            score += bonus;

            scoreDisplay.textContent = score;
            streakDisplay.textContent = streak;
            updateLevelProgress();

            if (bonus > 0) {
                message.textContent = `${streak} word streak! +${bonus} bonus!`;
                message.classList.remove("bonus-pulse");
                void message.offsetWidth;
                message.classList.add("bonus-pulse");
            }

            if (score > highScore) {
                highScore = score;
                highScoreDisplay.textContent = highScore;
                localStorage.setItem("typingGameHighScore", highScore);
            }

            if (totalWordsTyped >= 150) {
                highestLevel = 15;
                level = 15;
                levelDisplay.textContent = level;
                endGame("Congratulations! You completed all 15 levels!");
                return;
            }

            removeActiveWord(matchedWord.id);

            if (wordsTypedAtLevel === 10) {
                level++;
                wordsTypedAtLevel = 0;
                highestLevel = Math.max(highestLevel, level);
                levelDisplay.textContent = level;
                playLevelUpSound();
                showLevelUp(level);
                updateLevelProgress();
                if (bonus === 0) message.textContent = `Level ${level}! Keep going!`;
            } else if (bonus === 0) {
                message.textContent = "Correct! Next word!";
            }

            resetTypingSlate();
            fillWordCount();
        }
    });

    function showLevelUp(newLevel) {
        levelUpNumber.textContent = newLevel;
        levelUpOverlay.hidden = false;
        levelUpOverlay.classList.remove("level-up-enter");
        void levelUpOverlay.offsetWidth;
        levelUpOverlay.classList.add("level-up-enter");

        setTimeout(() => {
            levelUpOverlay.hidden = true;
        }, 1600);
    }

    function getFrequentMistakeWord() {
        let frequentWord = "-";
        let frequentCount = 0;

        Object.entries(mistakeWords).forEach(([word, count]) => {
            if (count > frequentCount) {
                frequentWord = word;
                frequentCount = count;
            }
        });

        return frequentCount > 0 ? `${frequentWord} (${frequentCount})` : "-";
    }

    function getFrequentMistake() {
        let frequentLetter = "-";
        let frequentCount = 0;

        Object.entries(mistakeLetters).forEach(([letter, count]) => {
            if (count > frequentCount) {
                frequentLetter = letter;
                frequentCount = count;
            }
        });

        return frequentCount > 0 ? `${frequentLetter.toUpperCase()} (${frequentCount})` : "-";
    }

    function saveSessionStats() {
        const wpm = totalWordsTyped === 0
            ? 0
            : Math.round(totalWordsTyped / Math.max((Date.now() - gameStartedAt) / 60000, 1 / 60));
        const accuracy = getAccuracy();
        const saved = JSON.parse(localStorage.getItem("typingGameStats") || "{}");
        const sessions = (saved.sessions || 0) + 1;
        const averageWpm = saved.sessions
            ? Math.round(((saved.averageWpm || 0) * saved.sessions + wpm) / sessions)
            : wpm;

        const stats = {
            sessions,
            bestWpm: Math.max(saved.bestWpm || 0, wpm),
            averageWpm,
            bestAccuracy: Math.max(saved.bestAccuracy || 0, accuracy),
            lastWpm: wpm,
            lastAccuracy: accuracy
        };

        localStorage.setItem("typingGameStats", JSON.stringify(stats));
        return stats;
    }

    function endGame(finalMessage) {
        stopGameplayMusic();
        clearInterval(wpmInterval);
        updateWpm();
        activeWords.forEach(word => clearTimeout(word.timeout));
        activeWords = [];
        gameActive = false;

        typingInput.disabled = true;
        typingInput.value = "";
        typingInput.classList.remove("matching", "incorrect");
        wordDisplay.replaceChildren();

        startButton.disabled = false;
        stopButton.disabled = true;
        startButton.textContent = "Play Again";
        message.textContent = finalMessage;
        titleDisplay.hidden = false;
        introText.hidden = false;
        gameContainer.classList.remove("is-playing");

        const previousSession = JSON.parse(localStorage.getItem("typingGameStats") || "{}");
        const sessionStats = saveSessionStats();
        updateWpm();

        summaryMessage.textContent = finalMessage;
        finalScoreDisplay.textContent = score;
        highestLevelDisplay.textContent = highestLevel;
        finalWpmDisplay.textContent = wpmDisplay.textContent;
        finalAccuracyDisplay.textContent = `${getAccuracy()}%`;
        finalWordsDisplay.textContent = totalWordsTyped;
        finalMistakesDisplay.textContent = mistakeKeystrokes;
        const frequentWord = getFrequentMistakeWord();
        frequentMistakeDisplay.textContent = `Most missed letter: ${getFrequentMistake()} | Most missed word: ${frequentWord}`;

        const averageWordTime = totalWordsTyped > 0 ? totalWordTime / totalWordsTyped : 0;
        averageWordTimeDisplay.textContent = `${averageWordTime.toFixed(1)}s`;
        longestStreakDisplay.textContent = longestStreak;

        const improvement = previousSession.lastWpm
            ? Number(wpmDisplay.textContent) - previousSession.lastWpm
            : null;
        sessionImprovementDisplay.textContent = improvement === null
            ? "First session"
            : `${improvement >= 0 ? "+" : ""}${improvement} WPM`;
        personalStatsDisplay.textContent = `Best WPM: ${sessionStats.bestWpm} | Average WPM: ${sessionStats.averageWpm} | Best Accuracy: ${sessionStats.bestAccuracy}%`;
        gameSummary.hidden = false;
        gameSummary.classList.remove("summary-enter");
        void gameSummary.offsetWidth;
        gameSummary.classList.add("summary-enter");
    }

    function stopGame() {
        endGame("Game stopped. Restart when you are ready!");
    }

    const savedSettings = JSON.parse(localStorage.getItem("typingGameSettings") || "{}");
    musicToggle.checked = savedSettings.music !== false;
muteButton.textContent = musicToggle.checked ? "♪" : "♪×";
muteButton.setAttribute("aria-label", musicToggle.checked ? "Mute music" : "Play music");
muteButton.setAttribute("title", musicToggle.checked ? "Mute music" : "Play music");
    effectsToggle.checked = savedSettings.effects !== false;
    musicVolume.value = savedSettings.musicVolume ?? 50;
    effectsVolume.value = savedSettings.effectsVolume ?? 50;

    muteButton.addEventListener("click", () => {
    musicToggle.checked = !musicToggle.checked;
    muteButton.textContent = musicToggle.checked ? "♪" : "♪×";
    muteButton.setAttribute("aria-label", musicToggle.checked ? "Mute music" : "Play music");
    muteButton.setAttribute("title", musicToggle.checked ? "Mute music" : "Play music");
    saveAudioSettings();
});

function saveAudioSettings() {
        localStorage.setItem("typingGameSettings", JSON.stringify({
            music: musicToggle.checked,
            effects: effectsToggle.checked,
            musicVolume: Number(musicVolume.value),
            effectsVolume: Number(effectsVolume.value)
        }));

        if (!musicToggle.checked) {
            stopGameplayMusic();
        } else if (gameplayMusicGain) {
            gameplayMusicGain.gain.setTargetAtTime(0.7 * (musicVolume.value / 100), levelAudioContext.currentTime, 0.08);
        }

        if (gameActive && musicToggle.checked && !gameplayMusicTimer) playGameplayMusic();
    }

    [musicToggle, effectsToggle, musicVolume, effectsVolume].forEach(control => {
        control.addEventListener("change", saveAudioSettings);
        control.addEventListener("input", saveAudioSettings);
    });

    startButton.addEventListener("click", startGame);
    stopButton.addEventListener("click", stopGame);
    restartButton.addEventListener("click", startGame);
