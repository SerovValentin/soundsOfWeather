import "./index.css";

class WeatherSoundApp {
  constructor() {
    this.audioElements = {};
    this.currentAudio = null;
    this.currentWeather = null;
    this.isPlaying = false;

    this.init();
  }
  init() {
    this.createDOM();
    this.createAudioElements();
    this.setupEventListener();
    this.setVolume(0.5);
  }

  createDOM() {
    const container = document.createElement("div");
    container.classList.add("container");

    const title = document.createElement("h1");
    title.textContent = "Sounds of weather";
    container.appendChild(title);

    const buttonsContainer = document.createElement("div");
    buttonsContainer.className = "weather-buttons";

    const weatherData = [
      {
        type: "summer",
        icon: "sun.svg",
        label: "Summer",
        pauseIcon: "pause.svg",
      },
      {
        type: "rain",
        icon: "cloud-rain.svg",
        label: "Rain",
        pauseIcon: "pause.svg",
      },
      {
        type: "winter",
        icon: "cloud-snow.svg",
        label: "Winter",
        pauseIcon: "pause.svg",
      },
    ];
    weatherData.forEach((weather) => {
      const button = document.createElement("button");
      button.className = "weather-button";
      button.dataset.type = weather.type;

      const icon = document.createElement("img");
      icon.src = `/icons/${weather.icon}`;
      icon.alt = weather.label;
      icon.width = 50;
      icon.className = "weather-icon";
      button.appendChild(icon);

      const pauseIcon = document.createElement("img");
      pauseIcon.src = `/icons/${weather.pauseIcon}`;
      pauseIcon.className = "pause-icon";
      pauseIcon.alt = "Pause";
      pauseIcon.width = 50;
      pauseIcon.style.display = "none";
      button.appendChild(pauseIcon);

      const label = document.createElement("span");
      label.textContent = weather.label;
      button.appendChild(label);

      buttonsContainer.appendChild(button);
    });

    container.appendChild(buttonsContainer);

    const volumeControl = document.createElement("div");
    volumeControl.className = "volume-control";

    const volumeLabel = document.createElement("label");
    volumeLabel.textContent = "Volume:";
    volumeLabel.htmlFor = "volume";
    volumeControl.appendChild(volumeLabel);

    const volumeSlider = document.createElement("input");
    volumeSlider.type = "range";
    volumeSlider.id = "volume";
    volumeSlider.min = 0;
    volumeSlider.max = 1;
    volumeSlider.step = 0.01;
    volumeSlider.value = 0.5;
    volumeControl.appendChild(volumeSlider);

    container.appendChild(volumeControl);

    document.body.appendChild(container);
  }

  createAudioElements() {
    const audioFiles = [
      { type: "summer", src: "/sounds/summer.mp3" },
      { type: "rain", src: "/sounds/rain.mp3" },
      { type: "winter", src: "/sounds/winter.mp3" },
    ];
    audioFiles.forEach((file) => {
      const audio = new Audio(file.src);
      audio.preload = "auto";
      this.audioElements[file.type] = audio;
    });
  }

  setupEventListener() {
    document.querySelectorAll(".weather-button").forEach((button) => {
      button.addEventListener("click", (e) => {
        const weather = e.currentTarget.dataset.type;
        this.playSound(weather);
      });
    });

    const volumeSlider = document.getElementById("volume");
    volumeSlider.addEventListener("input", (e) => {
      const volume = parseFloat(e.target.value);
      this.setVolume(volume);
    });

    window.addEventListener("load", () => {
      this.preLoadAudio();
    });
  }

  async preLoadAudio() {
    try {
      const loadPromises = Object.values(this.audioElements).map((audio) => {
        return new Promise((resolve, reject) => {
          audio.addEventListener("canplay", resolve);
          audio.addEventListener("error", reject);
          audio.load();
        });
      });
      await Promise.all(loadPromises);
    } catch (err) {
      console.log("Audio failed to load", err);
    }
  }

  playSound(weather) {
    if (this.currentWeather === weather) {
      this.togglePlayPause();
    } else {
      this.stopCurrentAudio();
      this.playWeather(weather);
    }
  }

  playWeather(weather) {
    this.currentWeather = weather;
    this.currentAudio = this.audioElements[weather];

    this.currentAudio
      .play()
      .then(() => {
        this.isPlaying = true;
        this.updateInterface();
        this.changeBackground(weather);
      })
      .catch((err) => {
        console.log("Audio failed to play", err);
        this.isPlaying = false;
        this.updateInterface();
      });
  }

  stopCurrentAudio() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
    }
    this.isPlaying = false;
  }

  togglePlayPause() {
    if (!this.currentAudio) return;
    if (this.isPlaying) {
      this.currentAudio.pause();

      this.isPlaying = false;
    } else {
      this.currentAudio
        .play()
        .then(() => {
          this.isPlaying = true;
          this.updateInterface();
          this.changeBackground(this.currentWeather);
        })
        .catch((err) => {
          console.log("Audio failed to play", err);
          this.isPlaying = false;
        });
    }
    this.updateInterface();
  }

  setVolume(volume) {
    Object.values(this.audioElements).forEach((audio) => {
      audio.volume = volume;
    });
  }

  changeBackground(weather) {
    const backgroundImage = `url("/images/${weather}-bg.jpg")`;
    document.body.style.backgroundImage = backgroundImage;
  }

  updateInterface() {
    document.querySelectorAll(".weather-button").forEach((button) => {
      const weatherType = button.dataset.type;
      const weatherIcon = button.getElementsByClassName("weather-icon")[0];
      const pauseIcon = button.getElementsByClassName("pause-icon")[0];

      if (weatherType === this.currentWeather && this.isPlaying) {
        weatherIcon.style.display = "none";
        pauseIcon.style.display = "inline";
      } else {
        weatherIcon.style.display = "inline";
        pauseIcon.style.display = "none";
      }

      if (weatherType === this.currentWeather) {
        button.classList.add("active");
      } else {
        button.classList.remove("active");
      }
    });
  }
}
document.addEventListener("DOMContentLoaded", () => {
  new WeatherSoundApp();
});

export default WeatherSoundApp;
