let timer = null
let time = null
let wakeLock = null
let reminderTimes
const START_TIME = 21
const SECONDS_IN_A_MINUTE = 60
const startButton = document.querySelector(".start")
const pauseButton = document.querySelector(".pause")
const resumeButton = document.querySelector(".resume")
const timeElement = document.querySelector(".time")

const getNextReminderTime = (start) => {
    return start - (Math.floor(Math.random() * 3) + 1)
}

const generateReminderTimes = () => {
    const reminderTimes = []
    let reminderTime = getNextReminderTime(START_TIME)
    do {
        reminderTimes.push(reminderTime)
        reminderTime = getNextReminderTime(reminderTime)
    } while (reminderTime > 0)

    return reminderTimes
}

const resume = () => {
    speak("Resume your meditation")
    resumeButton.style.visibility = "hidden"
    pauseButton.style.visibility = "visible"

    startTimer()
}

const pause = () => {
    clearInterval(timer)
    speak("Meditation paused")
    pauseButton.style.visibility = "hidden"
    resumeButton.style.visibility = "visible"
}

const startTimer = () => {
    clearInterval(timer)
    timer = setInterval(() => {
        time--
        const minutes = Math.floor(time / SECONDS_IN_A_MINUTE)
        const seconds = time % SECONDS_IN_A_MINUTE
        timeElement.textContent = `${minutes}:${String(seconds).padStart(2, "0")}`
        if (reminderTimes.includes(time / SECONDS_IN_A_MINUTE)) {
            console.log(`Breathe, ${time} remaining`)
            speak(`Breathe, ${time / SECONDS_IN_A_MINUTE} minutes remaining`)
        }
        if (time === 0) {
            clearInterval(timer)
            wakeLock?.release()
            speak(`Breathe, you have finished your meditation`)
            startButton.style.visibility = 'visible'
            resumeButton.style.visibility = 'hidden'
            pauseButton.style.visibility = 'hidden'
        }
    }, 1000)
}

const start = async () => {
    clearInterval(timer)

    try {
        wakeLock = await navigator.wakeLock.request("screen")
    }
    catch (error) {
        alert(`${error.name}: ${error.message}`)
        console.error("Couldn't keep screen awake:", error.name, error.message)
    }
    reminderTimes = generateReminderTimes()
    console.log("🚀 ~ start ~ reminderTimes:", reminderTimes)
    time = START_TIME * SECONDS_IN_A_MINUTE
    speak("Begin your meditation")
    startButton.style.visibility = "hidden"
    pauseButton.style.visibility = "visible"

    startTimer()
}

startButton.addEventListener("click", start)
pauseButton.addEventListener("click", pause)
resumeButton.addEventListener("click", resume)
pauseButton.style.visibility = "hidden"
resumeButton.style.visibility = "hidden"

function speak(message) {
    const utterance = new SpeechSynthesisUtterance(message);

    // Optional voice adjustments (default is 1)
    utterance.rate = 1.0;   // Speed (0.1 to 10)
    utterance.pitch = 1.0;  // Tone (0 to 2)
    utterance.volume = 1.0; // Volume (0 to 1)

    window.speechSynthesis.speak(utterance);
}


