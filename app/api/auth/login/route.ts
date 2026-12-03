import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface StoredUser {
  name?: string;
  username: string;
  password?: string;
  role?: string;
  schoolLevel?: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier, password } = body;
    
    const filePath = path.join(process.cwd(), 'data', 'users.json');
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { error: 'Akun tidak ditemukan. Silakan Sign Up terlebih dahulu.' }, 
        { status: 404 }
      );
    }

    const fileData = fs.readFileSync(filePath, 'utf8');
    const users: StoredUser[] = fileData.trim() !== '' ? JSON.parse(fileData) : [];
    
    const foundUser = users.find((user) => user.username === identifier);

    if (!foundUser || foundUser.password !== password) {
      return NextResponse.json(
        { error: 'Username atau Password salah!' }, 
        { status: 401 }
      );
    }

    // Buat response sukses
    const response = NextResponse.json(
      { 
        message: 'Login berhasil!', 
        user: { 
          name: foundUser.name, 
          username: foundUser.username,
          role: foundUser.role,
          schoolLevel: foundUser.schoolLevel
        } 
      }, 
      { status: 200 }
    );

    // Simpan username ke dalam HTTP-Only Cookie untuk sesi server
    response.cookies.set('quizrush_session', foundUser.username, {
      httpOnly: true,
      path: '/',
      maxAge: 60 * 60 * 24, // Berlaku 1 hari (24 jam)
    });

    return response;
    
  } catch (error) {
    console.error('Error saat login:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' }, 
      { status: 500 }
    );
  }
}