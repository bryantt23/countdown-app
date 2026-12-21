let timer = null
let time = null
let wakeLock = null
let reminderTimes
const START_TIME = 21
const END_TIME = 120
const SECONDS_IN_A_MINUTE = 60
const startButton = document.querySelector(".start")
const startOpenEndedButton = document.querySelector(".open-ended")
const pauseButton = document.querySelector(".pause")
const resumeButton = document.querySelector(".resume")
const resumeOpenEndedButton = document.querySelector(".resume-open-ended")
const timeElement = document.querySelector(".time")
let timerUp = true;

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

const generateOpenEndedReminderTimes = () => {
    const reminderTimes = []
    let reminderTime = getNextReminderTime(END_TIME)
    do {
        reminderTimes.push(reminderTime)
        reminderTime = getNextReminderTime(reminderTime)
    } while (reminderTime > 0)

    return reminderTimes
}

const resume = () => {
    speak("Resume your meditation")
    resumeButton.style.visibility = "hidden"
    resumeOpenEndedButton.style.visibility = "hidden"
    pauseButton.style.visibility = "visible"

    startTimer()
}

const resumeOpenEnded = () => {
    speak("Resume your meditation")
    resumeButton.style.visibility = "hidden"
    resumeOpenEndedButton.style.visibility = "hidden"
    pauseButton.style.visibility = "visible"

    startOpenEndedTimer()
}

const pause = () => {
    clearInterval(timer)
    speak("Meditation paused")
    if (timerUp) {
        resumeOpenEndedButton.style.visibility = "visible"
    }
    else {
        resumeButton.style.visibility = "visible"
    }
    pauseButton.style.visibility = "hidden"
}

const startTimer = () => {
    timerUp = false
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
            startOpenEndedButton.style.visibility = 'visible'
            resumeButton.style.visibility = 'hidden'
            resumeOpenEndedButton.style.visibility = 'hidden'
            pauseButton.style.visibility = 'hidden'
        }
    }, 1000)
}

const startOpenEnded = async () => {
    timerUp = true
    clearInterval(timer)

    try {
        wakeLock = await navigator.wakeLock.request("screen")
    }
    catch (error) {
        alert(`${error.name}: ${error.message}`)
        console.error("Couldn't keep screen awake:", error.name, error.message)
    }
    reminderTimes = generateOpenEndedReminderTimes()
    console.log("🚀 ~ start ~ reminderTimes:", reminderTimes)
    time = 0
    speak("Begin your meditation")
    startButton.style.visibility = "hidden"
    startOpenEndedButton.style.visibility = "hidden"
    pauseButton.style.visibility = "visible"

    startOpenEndedTimer()
}



const startOpenEndedTimer = () => {
    clearInterval(timer)
    timer = setInterval(() => {
        time++
        const minutes = Math.floor(time / SECONDS_IN_A_MINUTE)
        const seconds = time % SECONDS_IN_A_MINUTE
        timeElement.textContent = `${minutes}:${String(seconds).padStart(2, "0")}`
        if (reminderTimes.includes(time / SECONDS_IN_A_MINUTE)) {
            console.log(`Breathe, ${time} elapsed`)
            speak(`Breathe, ${time / SECONDS_IN_A_MINUTE} minutes elapsed`)
        }
        if (time === END_TIME * SECONDS_IN_A_MINUTE) {
            clearInterval(timer)
            wakeLock?.release()
            speak(`Breathe, you have finished your meditation`)
            startButton.style.visibility = 'visible'
            startOpenEndedButton.style.visibility = 'visible'
            resumeButton.style.visibility = 'hidden'
            resumeOpenEndedButton.style.visibility = 'hidden'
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
    startOpenEndedButton.style.visibility = "hidden"
    pauseButton.style.visibility = "visible"

    startTimer()
}

startButton.addEventListener("click", start)
startOpenEndedButton.addEventListener("click", startOpenEnded)
pauseButton.addEventListener("click", pause)
resumeButton.addEventListener("click", resume)
resumeOpenEndedButton.addEventListener("click", resumeOpenEnded)
pauseButton.style.visibility = "hidden"
resumeButton.style.visibility = "hidden"
resumeOpenEndedButton.style.visibility = "hidden"

function speak(message) {
    const utterance = new SpeechSynthesisUtterance(message);

    // Optional voice adjustments (default is 1)
    utterance.rate = 1.0;   // Speed (0.1 to 10)
    utterance.pitch = 1.0;  // Tone (0 to 2)
    utterance.volume = 1.0; // Volume (0 to 1)

    window.speechSynthesis.speak(utterance);
}


