'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Difficulty = 'easy' | 'medium' | 'hard';

export default function Home() {
  const [username, setUsername] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const router = useRouter();

  const handleStartGame = () => {
    if (!username.trim()) {
      alert('이름을 입력해주세요!');
      return;
    }
    // 게임 화면으로 이동 (다음 단계에서 구현)
    router.push(`/game?username=${encodeURIComponent(username)}&difficulty=${difficulty}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 space-y-6">
        {/* 제목 */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            🧩 순발력 테스트 게임
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            벌레를 잡고 점수를 획득하세요!
          </p>
        </div>

        {/* 게임 설명 */}
        <div className="bg-blue-50 dark:bg-gray-700 rounded-lg p-4 space-y-2">
          <h2 className="font-semibold text-gray-800 dark:text-white mb-2">
            📖 게임 방법
          </h2>
          <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
            <li>• 1분 동안 화면에 나타나는 벌레를 클릭하세요</li>
            <li>• 일반모기: 1점 (70% 확률)</li>
            <li>• 말라리아모기: 3점 (20% 확률)</li>
            <li>• 벌: 5점 (10% 확률)</li>
            <li>• 최대한 높은 점수를 획득하세요!</li>
          </ul>
        </div>

        {/* 유저 이름 입력 */}
        <div className="space-y-2">
          <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            이름 입력
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="이름을 입력하세요"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white dark:bg-gray-700 text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
            maxLength={20}
          />
        </div>

        {/* 난이도 선택 */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            난이도 선택
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`py-3 px-4 rounded-lg font-medium transition-all ${
                  difficulty === diff
                    ? 'bg-blue-500 text-white shadow-md scale-105'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {diff === 'easy' && '🟢 Easy'}
                {diff === 'medium' && '🟡 Medium'}
                {diff === 'hard' && '🔴 Hard'}
              </button>
            ))}
          </div>
        </div>

        {/* 게임 시작 버튼 */}
        <button
          onClick={handleStartGame}
          className="w-full py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold rounded-lg shadow-lg hover:from-blue-600 hover:to-indigo-700 transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          🎮 게임 시작
        </button>
      </div>
    </div>
  );
}
