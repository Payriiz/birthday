/**
 * BIRTHDAY LETTER CONFIGURATION
 * ----------------------------
 * Edit file ini untuk mengganti nama, ucapan, foto, lagu, dan video.
 * Simpan file foto/lagu/video kamu di dalam folder `assets/`.
 */
window.BIRTHDAY_DATA = {
  recipientName: "Special One",
  senderName: "From Someone Who Adores You",

  // Page 1: Cover / Sealed Envelope
  cover: {
    topScript: "Made For",
    bottomScript: "Special One",
    prompt: "tap the envelope",
    polaroidPhoto: "assets/IMG_2051.jpg",
    polaroidAlt: "Birthday keepsake portrait"
  },

  // Page 2: Birthday Letter & Photobooth
  letter: {
    heading: "Happy Birthday!",
    paragraphs: [
      "Aku masih inget waktu pertama kali kenal kamu, everything felt so effortless and warm. Dari obrolan kecil yang nggak pernah ada habisnya, sampai ketawa bareng soal hal-hal random.",
      "Di hari ulang tahun kamu ini, I just want you to know how grateful I am to have you around. Semoga tahun ini bawa lebih banyak kebahagiaan, hal-hal baik, dan semua mimpi yang lagi kamu kejar.",
      "Stay as bright, kind, and wonderful as you always are. Happy birthday, favorite person."
    ],
    photoboothImage: "assets/IMG_2067.jpg",
    photoboothAlt: "Four-frame birthday photobooth memories",
    chatCaption: "Happy Birthday! Semoga panjang umur, sehat selalu, dan semua yang kamu impikan tercapai."
  },

  // Page 3: Soundtrack
  // Isi `audioSrc` dengan file MP3 kamu (contoh: "assets/lagu-1.mp3").
  // Jika dikosongkan (""), website akan memutar melodi bawaan yang lembut.
  music: {
    scriptTitle: "The Song",
    serifTitle: "REMIND ME OF YOU",
    backgroundPhoto: "assets/211057a1-c69f-4ed1-bbc6-b44570e22f41.png",
    tracks: [
      {
        id: "track-1",
        theme: "maroon",
        title: "Best Part",
        artist: "Daniel Caesar & H.E.R.",
        duration: "3:31",
        cover: "assets/mr129799_2018722_13622511311.jpg",
        audioSrc: "assets/Best Part (feat. H.E.R.) - Daniel Caesar, H.E.R.flac"
      },
      {
        id: "track-2",
        theme: "green",
        title: "About You",
        artist: "The 1975",
        duration: "5:27",
        cover: "assets/https___images.genius.com_60ba63411598b6a0f4c140fdfe0e63e2.1000x1000x1.png",
        audioSrc: "assets/About You - The 1975.flac"
      }
    ]
  },

  // Page 4: A Million Tiny Reasons
  reasons: {
    titleLine1: "a Million Tiny",
    titleLine2: "Reason",
    items: [
      {
        number: "(1)",
        caption: "first date on my birthday",
        photo: "assets/WhatsApp Image 2026-08-25 at 09.20.04.jpeg",
        tilt: "-4deg"
      },
      {
        number: "(2)",
        caption: "first time photobooth with u",
        photo: "assets/WhatsApp Image 2026-09-03 at 15.28.56.jpeg",
        tilt: "3.5deg"
      },
      {
        number: "(3)",
        caption: "date with matching colour outfit",
        photo: "assets/IMG_2144.JPG",
        tilt: "4deg"
      },
      {
        number: "(4)",
        caption: "rainy with u",
        photo: "assets/IMG-20261126-WA0021.jpg",
        tilt: "-3.5deg"
      }
    ]
  },

  // Page 5: Birthday Video
  // Bisa pakai link YouTube (`youtubeUrl`) atau file video lokal (`videoSrc`).
  video: {
    scriptTitle: "A Little Video",
    serifTitle: "MADE FOR YOU",
    youtubeUrl: "https://youtu.be/3InlXiyY7AY",
    videoSrc: "",
    poster: "assets/IMG_2144.JPG",
    caption: "Watch this whenever you need a reminder of how special you are.",
    footer: "TO BE CONTINUE . . ."
  },

  // Page 6: Finale
  finale: {
    backgroundPhoto: "assets/IMG_2385.jpg",
    questionLine1: "So... ready to make",
    questionLine2: "a birthday wish ?",
    yesLabel: "yes, make a wish!",
    altLabel: "uhm, blow the candle?",
    celebrationTitle: "Happy Birthday!",
    celebrationMessage: "May this new chapter bring you endless laughter, soft mornings, and every single thing you quietly wished for."
  }
};
