import { NextRequest, NextResponse } from 'next/server';

// In-memory 랭킹 저장소 (MVP 단계)
// 이는 서버 재시작 시 초기화되므로, 실제로는 별도의 서버나 파일에서 관리해야 합니다.
const rankings: Record<string, Array<{ username: string; score: number; timestamp: number }>> = {
  easy: [],
  medium: [],
  hard: [],
};

export async function GET(
  request: NextRequest,
  { params }: { params: { difficulty: string } }
) {
  try {
    const difficulty = params.difficulty as 'easy' | 'medium' | 'hard';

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

