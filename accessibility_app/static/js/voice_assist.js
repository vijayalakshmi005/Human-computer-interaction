let isRecognitionActive = false;

function promptAndRecognize(promptText, fieldId) {
    if (!isRecognitionActive) {
        speak(promptText, () => startRecognition(fieldId));
    }
}

function speak(text, callback = null) {
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'en-US';

    speech.onend = function () {
        if (callback) callback();
    };

    window.speechSynthesis.speak(speech);
}

function startRecognition(fieldId) {
    if (!("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
        alert("Speech recognition is not supported in this browser.");
        return;
    }

    if (isRecognitionActive) return;

    isRecognitionActive = true;
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;

    recognition.onresult = function (event) {
        let transcript = event.results[0][0].transcript.toLowerCase();
        let confidence = event.results[0][0].confidence;

        console.log(`Recognized: ${transcript} (Confidence: ${confidence})`);

        // Use alternate results if confidence is low
        if (confidence < 0.6 && event.results[0].length > 1) {
            transcript = event.results[0][1].transcript.toLowerCase();
            console.log(`Using alternate result: ${transcript}`);
        }

        // **Email Handling: Convert "at" to "@" and "dot" to "." Only in Email Fields**
        let formattedTranscript = transcript;

        if (fieldId === "email") {
            formattedTranscript = formattedTranscript
                .replace(/\bat\b/g, '@')  // Replaces only standalone "at"
                .replace(/\bdot\b/g, '.'); // Replaces only standalone "dot"
        }

        // **Set the recognized text in the input field**
        document.getElementById(fieldId).value = formattedTranscript;
        isRecognitionActive = false;

        // **Voice Feedback After Input**
        if (fieldId === 'password') {
            speak('Password entered. Press Enter to continue.');
        } else if (fieldId === 'email') {
            speak('Email entered. Please check before submitting.');
        } else {
            speak('Input received.');
        }
    };

    recognition.onspeechend = function () {
        console.log("Speech ended. Stopping recognition.");
        recognition.stop();
        isRecognitionActive = false;
    };

    recognition.onerror = function (event) {
        console.error('Speech recognition error:', event.error);
        speak('Could not understand. Please try again.');
        isRecognitionActive = false;
    };

    recognition.start();
}

// Read out error messages from Django (if any)
document.addEventListener("DOMContentLoaded", function () {
    const errorMessagesElement = document.getElementById("error-messages");
    if (errorMessagesElement) {
        try {
            const messages = JSON.parse(errorMessagesElement.getAttribute("data-messages"));
            messages.forEach(msg => speak(msg));
        } catch (e) {
            console.error("Error parsing error messages:", e);
        }
    }
});
