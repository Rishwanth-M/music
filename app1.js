const audio = document.getElementById('audioPlayer');
audio.src = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

audio.addEventListener('canplaythrough', () => {
  console.log("Audio loaded and ready!");
});

audio.play()
  .then(() => console.log("✅ Music is playing!"))
  .catch(err => console.error("❌ Playback error:", err));
