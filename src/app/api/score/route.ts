import { NextRequest, NextResponse } from 'next/server';

// In-memory 랭킹 저장소 (MVP 단계)
const rankings: Record<string, Array<{ username: string; score: number; timestamp: number }>> = {
  easy: [],
  medium: [],
  hard: [],
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, difficulty, score } = body;

    if (!username || !difficulty || typeof score !== 'number') {
      return NextResponse.json(
        { success: false, error: 'Invalid request data' },
        { status: 400 }
      );
    }

    const difficultyKey = difficulty as 'easy' | 'medium' | 'hard';
    if (!rankings[difficultyKey]) {
      rankings[difficultyKey] = [];
    }

    // 새 점수 추가
    rankings[difficultyKey].push({
      username,
      score,
      timestamp: Date.now(),
    });

    // 점수 내림차순 정렬, 동점일 경우 먼저 달성한 유저 우선
    rankings[difficultyKey].sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return a.timestamp - b.timestamp;
    });

    // 상위 5명만 유지
    rankings[difficultyKey] = rankings[difficultyKey].slice(0, 5);

    // 랭킹 반환 (username, score만)
    const ranking = rankings[difficultyKey].map((item) => ({
      username: item.username,
      score: item.score,
    }));

    return NextResponse.json({
      success: true,
      ranking,
    });
  } catch (error) {
    console.error('Error saving score:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const difficulty = searchParams.get('difficulty') as 'easy' | 'medium' | 'hard';

    if (!difficulty || !rankings[difficulty]) {
      return NextResponse.json(
        { error: 'Invalid difficulty' },
        { status: 400 }
      );
    }

    const ranking = rankings[difficulty].map((item) => ({
      username: item.username,
      score: item.score,
    }));

    return NextResponse.json(ranking);
  } catch (error) {
    console.error('Error fetching ranking:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

