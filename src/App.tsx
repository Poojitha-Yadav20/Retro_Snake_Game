/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

const TRACKS = [
  { id: 1, title: 'ERR_0x0000000A', artist: 'UNKNOWN_PROCESS', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { id: 2, title: 'SEGMENTATION_FAULT', artist: 'DAEMON_THREAD', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 3, title: 'KERNEL_PANIC', artist: 'SYS_ADMIN', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
];

function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isStarted, setIsStarted] = useState(false);

  const directionRef = useRef(INITIAL_DIRECTION);
  const lastProcessedDirectionRef = useRef(INITIAL_DIRECTION);

  const handleDirection = (newDir: { x: number; y: number }) => {
    const lastDir = lastProcessedDirectionRef.current;
    if (newDir.x !== 0 && lastDir.x !== 0) return;
    if (newDir.y !== 0 && lastDir.y !== 0) return;
    
    directionRef.current = newDir;
    if (!isStarted && !gameOver) setIsStarted(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key)) {
        e.preventDefault();
      }
      switch (e.key) {
        case 'ArrowUp': case 'w': case 'W': handleDirection({ x: 0, y: -1 }); break;
        case 'ArrowDown': case 's': case 'S': handleDirection({ x: 0, y: 1 }); break;
        case 'ArrowLeft': case 'a': case 'A': handleDirection({ x: -1, y: 0 }); break;
        case 'ArrowRight': case 'd': case 'D': handleDirection({ x: 1, y: 0 }); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isStarted, gameOver]);

  useEffect(() => {
    if (!isStarted || gameOver) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const currentDir = directionRef.current;
        lastProcessedDirectionRef.current = currentDir;

        const newHead = {
          x: prevSnake[0].x + currentDir.x,
          y: prevSnake[0].y + currentDir.y,
        };

        if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
          setGameOver(true);
          return prevSnake;
        }

        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => s + 16); // 16 bytes
          let newFood;
          while (true) {
            newFood = {
              x: Math.floor(Math.random() * GRID_SIZE),
              y: Math.floor(Math.random() * GRID_SIZE),
            };
            if (!newSnake.some((s) => s.x === newFood.x && s.y === newFood.y)) break;
          }
          setFood(newFood);
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const interval = setInterval(moveSnake, 80); // faster, more erratic
    return () => clearInterval(interval);
  }, [isStarted, gameOver, food]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    directionRef.current = INITIAL_DIRECTION;
    lastProcessedDirectionRef.current = INITIAL_DIRECTION;
    setFood({ x: 5, y: 5 });
    setGameOver(false);
    setScore(0);
    setIsStarted(false);
  };

  return (
    <div className="border-4 border-[#00ffff] bg-black p-4 relative screen-tear shadow-[8px_8px_0px_#ff00ff] w-full max-w-[400px]">
      <div className="flex justify-between items-end mb-4 border-b-2 border-[#ff00ff] pb-2">
        <div className="text-[#ff00ff] text-xl glitch" data-text="PROCESS:SNAKE.EXE">PROCESS:SNAKE.EXE</div>
        <div className="text-[#00ffff] text-lg">MEM_ALLOC: {score.toString().padStart(4, '0')}B</div>
      </div>

      <div
        className="bg-black border-2 border-[#00ffff] relative scanlines"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          aspectRatio: '1/1',
          width: '100%',
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const isSnake = snake.some((s) => s.x === x && s.y === y);
          const isHead = snake[0].x === x && snake[0].y === y;
          const isFood = food.x === x && food.y === y;

          return (
            <div
              key={i}
              className={`w-full h-full ${
                isHead
                  ? 'bg-[#ff00ff]'
                  : isSnake
                  ? 'bg-[#00ffff]'
                  : isFood
                  ? 'bg-[#ffff00] animate-ping'
                  : 'bg-transparent'
              }`}
            />
          );
        })}

        {!isStarted && !gameOver && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20 cursor-pointer" onClick={() => setIsStarted(true)}>
            <div className="text-[#00ffff] text-2xl text-center glitch" data-text="AWAITING_INPUT...">
              AWAITING_INPUT...
            </div>
          </div>
        )}
        {gameOver && (
          <div className="absolute inset-0 bg-[#ff00ff]/20 flex flex-col items-center justify-center z-20">
            <div className="bg-black border-4 border-[#ff00ff] p-6 text-center shadow-[4px_4px_0px_#00ffff]">
              <div className="text-[#ff00ff] text-3xl mb-4 glitch" data-text="FATAL_ERROR">
                FATAL_ERROR
              </div>
              <button
                onClick={resetGame}
                className="btn-glitch px-6 py-2 border-2 border-[#00ffff] text-[#00ffff] text-xl uppercase"
              >
                [ EXECUTE_REBOOT ]
              </button>
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-4 text-[#00ffff] text-sm flex justify-between">
        <span>CTRL: W/A/S/D</span>
        <span className="animate-pulse">STATUS: {isStarted && !gameOver ? 'ACTIVE' : 'IDLE'}</span>
      </div>
    </div>
  );
}

function MusicPlayer() {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      audioRef.current?.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.error("Audio playback failed:", err);
        setIsPlaying(false);
      });
    }
  };

  const nextTrack = () => setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrack((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(err => {
        console.error("Audio playback failed:", err);
        setIsPlaying(false);
      });
    }
  }, [currentTrack, isPlaying]);

  return (
    <div className="border-4 border-[#ff00ff] bg-black p-4 relative shadow-[8px_8px_0px_#00ffff] w-full max-w-[400px]">
      <div className="flex justify-between items-end mb-4 border-b-2 border-[#00ffff] pb-2">
        <div className="text-[#00ffff] text-xl glitch" data-text="AUDIO_FEED">AUDIO_FEED</div>
        <div className="text-[#ff00ff] text-lg animate-pulse">
          {isPlaying ? 'STREAMING...' : 'OFFLINE'}
        </div>
      </div>

      <div className="bg-black border-2 border-[#ff00ff] p-4 mb-6 relative scanlines">
        <div className="text-[#00ffff] text-sm mb-2">
          &gt; CURRENT_NODE: 0x0{TRACKS[currentTrack].id}
        </div>
        <div className="text-[#ff00ff] text-2xl truncate glitch" data-text={TRACKS[currentTrack].title}>
          {TRACKS[currentTrack].title}
        </div>
        <div className="text-[#00ffff] text-lg truncate mt-1">
          SRC: {TRACKS[currentTrack].artist}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 mb-4">
        <button onClick={prevTrack} className="btn-glitch flex-1 py-2 border-2 border-[#00ffff] text-[#00ffff] text-center">
          &lt;&lt; PREV
        </button>
        <button onClick={togglePlay} className="btn-glitch flex-1 py-2 border-2 border-[#ff00ff] text-[#ff00ff] text-center font-bold">
          {isPlaying ? '[ PAUSE ]' : '[ PLAY ]'}
        </button>
        <button onClick={nextTrack} className="btn-glitch flex-1 py-2 border-2 border-[#00ffff] text-[#00ffff] text-center">
          NEXT &gt;&gt;
        </button>
      </div>

      <div className="flex items-center gap-4 border-t-2 border-[#00ffff] pt-4">
        <button onClick={() => setIsMuted(!isMuted)} className="btn-glitch px-4 py-1 border-2 border-[#ff00ff] text-[#ff00ff]">
          {isMuted ? 'MUTE: ON' : 'MUTE: OFF'}
        </button>
        <div className="flex-1 h-4 border-2 border-[#00ffff] relative overflow-hidden">
          <div
            className="absolute top-0 left-0 h-full bg-[#ff00ff] transition-all"
            style={{ width: isMuted ? '0%' : '100%' }}
          />
        </div>
      </div>

      <audio ref={audioRef} src={TRACKS[currentTrack].url} onEnded={nextTrack} muted={isMuted} />
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-black text-[#00ffff] font-mono p-4 sm:p-8 relative overflow-hidden flex flex-col items-center justify-center">
      <div className="static-noise"></div>
      
      <div className="z-10 w-full max-w-5xl flex flex-col items-center gap-12">
        <div className="text-center screen-tear relative">
          <h1 className="text-5xl sm:text-7xl font-black text-[#ff00ff] glitch uppercase" data-text="SYSTEM.OVERRIDE">
            SYSTEM.OVERRIDE
          </h1>
          <div className="text-[#00ffff] text-xl mt-2 border-t-2 border-[#00ffff] pt-2 inline-block">
            WARNING: UNAUTHORIZED ACCESS DETECTED
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-12 w-full justify-center">
          <SnakeGame />
          <MusicPlayer />
        </div>
      </div>
    </div>
  );
}
