const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

const playlist = $(".playlist");
const cd = $(".cd");
const cdWidth = cd.offsetWidth;
const playBtn = $(".btn-toggle-play");
const player = $(".player");
const heading = $("header h2");
const cdThumb = $(".cd-thumb");
const audio = $("#audio");
const progress = $(".progress");
const nextBtn = $(".btn-next");
const prevBtn = $(".btn-prev");
const randomBtn = $(".btn-random");
const repeatBtn = $(".btn-repeat");
const volume = $(".volume");
const volumeIcon = $(".volume-icon");

const PLAYER_STORAGE_KEY = "MUSIC-PLAYER";

const app = {
    currentIndex: 0,
    isPlaying: false,
    isRandom: false,
    isRepeat: false,
    playedSongs: [],
    config: JSON.parse(localStorage.getItem(PLAYER_STORAGE_KEY)) || {},
    setConfig: function (key, value) {
        this.config[key] = value;
        localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(this.config));
    },
    songs: [
        {
            name: "blue",
            singer: "yung kai",
            path: "./assets/music/song1.mp3",
            image: "./assets/img/img1.jpg",
        },
        {
            name: "LDR",
            singer: "Shoti",
            path: "./assets/music/song2.mp3",
            image: "./assets/img/img2.jpg",
        },
        {
            name: "Cupid (Twin Version)",
            singer: "FIFTY FIFTY",
            path: "./assets/music/song3.mp3",
            image: "./assets/img/img3.jpg",
        },
        {
            name: "LDR",
            singer: "Shoti",
            path: "./assets/music/song2.mp3",
            image: "./assets/img/img2.jpg",
        },
        {
            name: "blue",
            singer: "yung kai",
            path: "./assets/music/song1.mp3",
            image: "./assets/img/img1.jpg",
        },
        {
            name: "LDR",
            singer: "Shoti",
            path: "./assets/music/song2.mp3",
            image: "./assets/img/img2.jpg",
        },
        {
            name: "blue",
            singer: "yung kai",
            path: "./assets/music/song1.mp3",
            image: "./assets/img/img1.jpg",
        },
        {
            name: "LDR",
            singer: "Shoti",
            path: "./assets/music/song2.mp3",
            image: "./assets/img/img2.jpg",
        },
        {
            name: "blue",
            singer: "yung kai",
            path: "./assets/music/song1.mp3",
            image: "./assets/img/img1.jpg",
        },
        {
            name: "LDR",
            singer: "Shoti",
            path: "./assets/music/song2.mp3",
            image: "./assets/img/img2.jpg",
        },
    ],
    defineProperties: function () {
        Object.defineProperty(this, "currentSong", {
            get: function () {
                return this.songs[this.currentIndex];
            },
        });
    },
    handleEvents: function () {
        const _this = this;

        document.onscroll = function () {
            const scrollTop = window.scrollY;
            const newWidth = Math.max(cdWidth - scrollTop, 0);
            cd.style.width = newWidth + "px";
            cd.style.opacity = newWidth / cdWidth;
        };

        playBtn.onclick = function () {
            if (_this.isPlaying) {
                audio.pause();
            } else {
                audio.play();
            }
        };

        audio.onplay = function () {
            _this.isPlaying = true;
            player.classList.add("playing");
            cdThumbAnimate.play();
        };

        audio.onpause = function () {
            _this.isPlaying = false;
            player.classList.remove("playing");
            cdThumbAnimate.pause();
        };

        audio.ontimeupdate = function () {
            if (audio.duration) {
                const progressPercent =
                    (audio.currentTime / audio.duration) * 100;
                progress.value = progressPercent;
            }
        };

        progress.oninput = function (e) {
            const seekTime = (audio.duration / 100) * e.target.value;
            audio.currentTime = seekTime;
        };

        const cdThumbAnimate = cdThumb.animate(
            [
                {
                    transform: "rotate(360deg)",
                },
            ],
            {
                duration: 10000,
                iterations: Infinity,
            },
        );
        cdThumbAnimate.pause();

        nextBtn.onclick = function () {
            if (_this.isRandom) {
                _this.randomSong();
            } else {
                _this.nextSong();
            }
            audio.play();
            _this.updateActiveSong();
            _this.scrollToActiveSong();
        };

        prevBtn.onclick = function () {
            if (_this.isRandom) {
                _this.randomSong();
            } else {
                _this.prevSong();
            }
            audio.play();
            _this.updateActiveSong();
            _this.scrollToActiveSong();
        };

        randomBtn.onclick = function () {
            _this.isRandom = !_this.isRandom;
            _this.setConfig("isRandom", _this.isRandom);
            randomBtn.classList.toggle("active", _this.isRandom);
        };

        repeatBtn.onclick = function () {
            _this.isRepeat = !_this.isRepeat;
            _this.setConfig("isRepeat", _this.isRepeat);
            repeatBtn.classList.toggle("active", _this.isRepeat);
        };

        audio.onended = function () {
            if (_this.isRepeat) {
                audio.play();
            } else {
                nextBtn.click();
            }
        };

        playlist.onclick = function (e) {
            const songNode = e.target.closest(".song:not(.active)");

            if (songNode) {
                _this.currentIndex = Number(songNode.dataset.index);
                _this.loadCurrentSong();
                _this.updateActiveSong();
                audio.play();
            }

            if (e.target.closest(".option")) {
                console.log("option click");
            }
        };

        volume.oninput = function () {
            audio.volume = this.value / 100;
            _this.setConfig("volume", this.value);
            _this.updateVolumeIcon();
        };
    },
    loadCurrentSong: function () {
        heading.textContent = this.currentSong.name;
        cdThumb.style.backgroundImage = `url(${this.currentSong.image})`;
        audio.src = this.currentSong.path;
        this.setConfig("saveSong", this.currentIndex);
    },
    nextSong: function () {
        this.currentIndex++;
        if (this.currentIndex >= this.songs.length) {
            this.currentIndex = 0;
        }
        this.loadCurrentSong();
    },
    prevSong: function () {
        this.currentIndex--;
        if (this.currentIndex < 0) {
            this.currentIndex = this.songs.length - 1;
        }
        this.loadCurrentSong();
    },
    randomSong: function () {
        if (this.playedSongs.length === this.songs.length) {
            this.playedSongs = [];
        }

        let newIndex;
        do {
            newIndex = Math.floor(Math.random() * this.songs.length);
        } while (this.playedSongs.includes(newIndex));

        this.playedSongs.push(newIndex);
        this.currentIndex = newIndex;
        this.loadCurrentSong();
    },
    scrollToActiveSong: function () {
        setTimeout(() => {
            $(".song.active").scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
        }, 300);
    },
    loadConfig: function () {
        this.isRandom = this.config.isRandom || false;
        this.isRepeat = this.config.isRepeat || false;
        this.volume = this.config.volume || 100;
        this.currentIndex = this.config.saveSong || 0;
    },
    updateVolumeIcon: function () {
        if (audio.volume === 0) {
            volumeIcon.className = "fas fa-volume-mute volume-icon";
        } else if (audio.volume <= 0.5) {
            volumeIcon.className = "fas fa-volume-down volume-icon";
        } else {
            volumeIcon.className = "fas fa-volume-up volume-icon";
        }
    },
    updateActiveSong: function () {
        const currentActive = $(".song.active");
        if (currentActive) {
            currentActive.classList.remove("active");
        }

        const songs = $$(".song");
        if (songs[this.currentIndex]) {
            songs[this.currentIndex].classList.add("active");
        }
    },
    render: function () {
        const html = this.songs.map((song, index) => {
            return `
                <div class="song ${index === this.currentIndex ? "active" : ""}" data-index="${index}">
                    <div class="thumb" style="background-image: url(${song.image})">
                    </div>
                    <div class="body">
                        <h3 class="title">${song.name}</h3>
                        <p class="author">${song.singer}</p>
                    </div>
                    <div class="option">
                        <i class="fas fa-ellipsis-h"></i>
                    </div>
                </div>
            `;
        });
        playlist.innerHTML = html.join("");
    },
    start: function () {
        this.loadConfig();
        this.defineProperties();
        this.handleEvents();
        this.loadCurrentSong();
        this.render();
        randomBtn.classList.toggle("active", this.isRandom);
        repeatBtn.classList.toggle("active", this.isRepeat);

        volume.value = this.config.volume || 100;
        audio.volume = (this.config.volume || 100) / 100;
        this.updateVolumeIcon();

        this.currentIndex = this.config.saveSong || 0;
    },
};

app.start();
