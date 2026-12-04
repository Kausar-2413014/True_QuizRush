import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionUsername = cookieStore.get('quizrush_session')?.value;

    if (!sessionUsername) {
      return NextResponse.json({ error: 'Belum login' }, { status: 401 });
    }

    const filePath = path.join(process.cwd(), 'data', 'users.json');
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Database user tidak ditemukan' }, { status: 404 });
    }

    const fileData = fs.readFileSync(filePath, 'utf8');
    const users = (
      fileData.trim() !== '' ? JSON.parse(fileData) : []
    ) as Array<{
      name: string;
      username: string;
      schoolLevel: string;
      role: string;
      coins?: number;
    }>;

    const currentUser = users.find((u) => u.username === sessionUsername);

    if (!currentUser) {
      return NextResponse.json({ error: 'User tidak valid' }, { status: 404 });
    }

    // Kembalikan data lengkap tanpa menyertakan password
    return NextResponse.json({
      name: currentUser.name,
      username: currentUser.username,
      schoolLevel: currentUser.schoolLevel,
      role: currentUser.role,
      coins: Number(currentUser.coins || 0),
    }, { status: 200 });

  } catch (error) {
    console.error('Error mengambil sesi:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan server' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ message: 'Logout berhasil' }, { status: 200 });
  response.cookies.delete('quizrush_session');
  return response;
}