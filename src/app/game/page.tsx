'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

type Difficulty = 'easy' | 'medium' | 'hard';
type BugType = 'mosquito' | 'malaria' | 'bee';

interface Bug {
  id: string;
  type: BugType;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
}

const BUG_CONFIG: Record<BugType, { emoji: string; score: number; probability: number }> = {
  mosquito: { emoji: '🦟', score: 1, probability: 70 },
  malaria: { emoji: '🦟', score: 3, probability: 20 },
  bee: { emoji: '🐝', score: 5, probability: 10 },
};

const DIFFICULTY_CONFIG: Record<Difficulty, { speed: number; moveInterval: number }> = {
  easy: { speed: 50, moveInterval: 2000 },
  medium: { speed: 100, moveInterval: 1500 },
  hard: { speed: 200, moveInterval: 1000 },
};

const GAME_DURATION = 60; // 1분

export default function GamePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const username = searchParams?.get('username') || 'Unknown';
  const difficulty = (searchParams?.get('difficulty') || 'easy') as Difficulty;

  const [gameStarted, setGameStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [gameEnded, setGameEnded] = useState(false);
  const [ranking, setRanking] = useState<Array<{ username: string; score: number }>>([]);

  const gameAreaRef = useRef<HTMLDivElement>(null);
  const bugIdCounter = useRef(0);
  const moveIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 게임 시작
  const startGame = () => {
    setGameStarted(true);
    setTimeLeft(GAME_DURATION);
    setScore(0);
    setBugs([]);
    setGameEnded(false);
    bugIdCounter.current = 0;
  };

  // 벌레 생성
  const spawnBug = () => {
    if (!gameAreaRef.current || !gameStarted || gameEnded) return;

    const gameArea = gameAreaRef.current;
    const rect = gameArea.getBoundingClientRect();
    const maxX = rect.width - 60;
    const maxY = rect.height - 60;

    // 벌레 타입 결정 (확률 기반)
    const rand = Math.random() * 100;
    let bugType: BugType = 'mosquito';
    if (rand < 10) bugType = 'bee';
    else if (rand < 30) bugType = 'malaria';

    const bug: Bug = {
      id: `bug-${bugIdCounter.current++}`,
      type: bugType,
      x: Math.random() * maxX,
      y: Math.random() * maxY,
      targetX: Math.random() * maxX,
      targetY: Math.random() * maxY,
    };

    setBugs((prev) => [...prev, bug]);
  };

  // 벌레 이동
  useEffect(() => {
    if (!gameStarted || gameEnded) return;

    const config = DIFFICULTY_CONFIG[difficulty];
    moveIntervalRef.current = setInterval(() => {
      setBugs((prevBugs) =>
        prevBugs.map((bug) => {
          const dx = bug.targetX - bug.x;
          const dy = bug.targetY - bug.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 5) {
            // 목표 도달, 새로운 목표 설정
            if (!gameAreaRef.current) return bug;
            const gameArea = gameAreaRef.current;
            const rect = gameArea.getBoundingClientRect();
            const maxX = rect.width - 60;
            const maxY = rect.height - 60;
            return {
              ...bug,
              targetX: Math.random() * maxX,
              targetY: Math.random() * maxY,
            };
          }

          const moveDistance = config.speed / 60; // 60fps 기준
          const moveX = (dx / distance) * moveDistance;
          const moveY = (dy / distance) * moveDistance;

          return {
            ...bug,
            x: Math.max(0, Math.min(bug.x + moveX, gameAreaRef.current ? gameAreaRef.current.clientWidth - 60 : 0)),
            y: Math.max(0, Math.min(bug.y + moveY, gameAreaRef.current ? gameAreaRef.current.clientHeight - 60 : 0)),
          };
        })
      );
    }, 1000 / 60); // 60fps

    return () => {
      if (moveIntervalRef.current) {
        clearInterval(moveIntervalRef.current);
      }
    };
  }, [gameStarted, gameEnded, difficulty]);

  // 벌레 생성 주기
  useEffect(() => {
    if (!gameStarted || gameEnded) return;

    const spawnInterval = setInterval(spawnBug, 1000); // 1초마다 생성

    return () => clearInterval(spawnInterval);
  }, [gameStarted, gameEnded]);

  // 타이머
  useEffect(() => {
    if (!gameStarted || gameEnded) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameStarted, gameEnded]);

  // 벌레 클릭 처리
  const handleBugClick = (bugId: string) => {
    if (!gameStarted || gameEnded) return;

    const bug = bugs.find((b) => b.id === bugId);
    if (!bug) return;

    // 점수 추가
    setScore((prev) => prev + BUG_CONFIG[bug.type].score);

    // 벌레 제거
    setBugs((prev) => prev.filter((b) => b.id !== bugId));
  };

  // 게임 종료
  const endGame = async () => {
    setGameEnded(true);
    setGameStarted(false);

    // 랭킹 저장 및 조회 (백엔드 API 연결 전까지는 로컬 스토리지 사용)
    try {
      const response = await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          difficulty,
          score,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.ranking) {
          setRanking(data.ranking);
        }
      }
    } catch (error) {
      console.error('Failed to save score:', error);
      // API가 없을 경우 로컬 스토리지에 저장
      const localRanking = JSON.parse(localStorage.getItem(`ranking-${difficulty}`) || '[]');
      localRanking.push({ username, score, timestamp: Date.now() });
      localRanking.sort((a: any, b: any) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.timestamp - b.timestamp;
      });
      localStorage.setItem(`ranking-${difficulty}`, JSON.stringify(localRanking.slice(0, 5)));
      setRanking(localRanking.slice(0, 5));
    }
  };

  // 다시 시작
  const handleRestart = () => {
    router.push('/');
  };

  const difficultyLabel = {
    easy: '🟢 Easy',
    medium: '🟡 Medium',
    hard: '🔴 Hard',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-6xl mx-auto h-screen flex flex-col">
        {/* 게임 정보 바 */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-4">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-sm text-gray-600 dark:text-gray-400">플레이어</span>
                <p className="font-bold text-lg text-gray-800 dark:text-white">{username}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600 dark:text-gray-400">난이도</span>
                <p className="font-bold text-lg">{difficultyLabel[difficulty]}</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">남은 시간</span>
                <p className="font-bold text-2xl text-blue-600 dark:text-blue-400">{timeLeft}초</p>
              </div>
              <div className="text-center">
                <span className="text-sm text-gray-600 dark:text-gray-400">점수</span>
                <p className="font-bold text-2xl text-green-600 dark:text-green-400">{score}점</p>
              </div>
            </div>
          </div>
        </div>

        {/* 게임 영역 */}
        <div className="flex-1 relative bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          {!gameStarted && !gameEnded && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-10">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-8 text-center">
                <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">게임 준비 완료!</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-6">1분 동안 벌레를 잡아보세요!</p>
                <button
                  onClick={startGame}
                  className="px-6 py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition-colors"
                >
                  게임 시작
                </button>
              </div>
            </div>
          )}

          {gameEnded && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-10">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-8 max-w-md w-full mx-4">
                <h2 className="text-3xl font-bold mb-4 text-center text-gray-800 dark:text-white">게임 종료!</h2>
                <div className="text-center mb-6">
                  <p className="text-lg text-gray-600 dark:text-gray-400 mb-2">최종 점수</p>
                  <p className="text-4xl font-bold text-green-600 dark:text-green-400">{score}점</p>
                </div>

                {/* 랭킹 */}
                {ranking.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-bold mb-3 text-gray-800 dark:text-white">랭킹 (Top 5)</h3>
                    <div className="space-y-2">
                      {ranking.map((item, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center p-2 bg-gray-100 dark:bg-gray-700 rounded"
                        >
                          <span className="text-gray-800 dark:text-white">
                            {index + 1}. {item.username}
                          </span>
                          <span className="font-bold text-gray-800 dark:text-white">{item.score}점</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={handleRestart}
                  className="w-full py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition-colors"
                >
                  다시 시작
                </button>
              </div>
            </div>
          )}

          {/* 벌레 표시 */}
          <div ref={gameAreaRef} className="w-full h-full relative">
            {bugs.map((bug) => (
              <button
                key={bug.id}
                onClick={() => handleBugClick(bug.id)}
                className="absolute text-4xl cursor-pointer hover:scale-110 transition-transform active:scale-95"
                style={{
                  left: `${bug.x}px`,
                  top: `${bug.y}px`,
                  transition: 'none',
                }}
              >
                {BUG_CONFIG[bug.type].emoji}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

