"use client";

import { useState, useRef, useEffect } from "react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [musicDataURL, setMusicDataURL] = useState("");
  const [loading, setLoading] = useState(false);
  const [audioKey, setAudioKey] = useState(0);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const handleGenerateMusic = async () => {
    setLoading(true);
    setMusicDataURL("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();
      if (data.dataURL) {
        setMusicDataURL(data.dataURL);
        // Update the key to force remount
        setAudioKey(audioKey + 1);
      } else {
        alert(
          data.error ||
            "Failed to generate music. The model might still be loading. Please try again."
        );
      }
    } catch (error) {
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds === Infinity) {
      return ""; // Return empty string if seconds is NaN or Infinity
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const handlePlayPause = () => {
    if (audioRef.current.paused) {
      audioRef.current.play();
    } else {
      audioRef.current.pause();
    }
  };

  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    const updateTime = () => {
      setCurrentTime(audioElement.currentTime);

      // Calculate and update progress
      const progress = (audioElement.currentTime / audioElement.duration) * 100;
      const progressBar = document.getElementById("progress-bar");
      if (progressBar) {
        progressBar.style.width = `${progress}%`;
      }
    };

    const setAudioDuration = () => {
      setDuration(audioElement.duration);
    };

    const onEnded = () => setIsPlaying(false);

    audioElement.addEventListener("timeupdate", updateTime);
    audioElement.addEventListener("loadedmetadata", setAudioDuration);
    audioElement.addEventListener("ended", onEnded);
    audioElement.addEventListener("play", () => setIsPlaying(true));
    audioElement.addEventListener("pause", () => setIsPlaying(false));

    return () => {
      audioElement.removeEventListener("timeupdate", updateTime);
      audioElement.removeEventListener("loadedmetadata", setAudioDuration);
      audioElement.removeEventListener("ended", onEnded);
      audioElement.removeEventListener("play", () => setIsPlaying(true));
      audioElement.removeEventListener("pause", () => setIsPlaying(false));
    };
  }, [audioKey]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-5xl font-bold mb-8 text-center font-sans">
        AI Music Generator
      </h1>

      <div className="w-full max-w-xl">
        <div className="mb-6">
          <label htmlFor="prompt" className="block mb-2 text-lg font-medium">
            Describe the music you want:
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter your prompt here..."
            className="w-full p-4 text-gray-900 bg-gray-100 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <button
          onClick={handleGenerateMusic}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 ease-in-out transform hover:-translate-y-1"
          disabled={loading}
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-white"></div>
              <span className="ml-2">Generating...</span>
            </div>
          ) : (
            "Generate Music"
          )}
        </button>

        {musicDataURL && (
          <div className="mt-8 bg-white p-2 rounded-lg flex items-center justify-between w-full max-w-xs relative">
            {/* Play/Pause Button */}
            <button
              onClick={handlePlayPause}
              className="bg-black rounded-full p-2 hover:bg-gray-800 z-10"
            >
              {isPlaying ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 10v4a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                </svg>
              )}
            </button>

            {/* Progress Bar and Time Display */}
            <div className="flex flex-col ml-3 w-full">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-600">
                  {formatTime(currentTime)}
                </span>
                <span className="text-xs text-gray-600">
                  {formatTime(duration)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1 relative overflow-hidden">
                <div
                  id="progress-bar"
                  className="bg-black h-full"
                  style={{ width: "0%" }}
                ></div>
              </div>
            </div>

            {/* Audio Element */}
            <audio
              ref={audioRef}
              src={musicDataURL}
              key={audioKey}
              className="hidden"
            />
          </div>
        )}
      </div>
    </div>
  );
}
