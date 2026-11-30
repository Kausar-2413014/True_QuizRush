import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

interface StoredUser {
  name: string;
  username: string;
  password?: string;
  schoolLevel: string;
  role: string;
  [key: string]: unknown;
}

const VALID_LEVELS = new Set(['SD', 'SMP', 'SMA']);

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body.username || '').trim();
    const name = String(body.name || '').trim();
    const schoolLevel = String(body.schoolLevel || '').trim().toUpperCase();

    if (!username || !name) {
      return NextResponse.json(
        { error: 'Nama lengkap tidak boleh kosong.' },
        { status: 400 }
      );
    }

    if (!VALID_LEVELS.has(schoolLevel)) {
      return NextResponse.json(
        { error: 'Jenjang sekolah harus SD, SMP, atau SMA.' },
        { status: 400 }
      );
    }

    const raw = await fs.readFile(USERS_FILE, 'utf-8');
    const users = JSON.parse(raw) as StoredUser[];

    const userIndex = users.findIndex(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );

    if (userIndex === -1) {
      return NextResponse.json(
        { error: 'Data pengguna tidak ditemukan.' },
        { status: 404 }
      );
    }

    users[userIndex].name = name;
    users[userIndex].schoolLevel = schoolLevel;

    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');

    const updatedSafeUser = {
      name: users[userIndex].name,
      username: users[userIndex].username,
      schoolLevel: users[userIndex].schoolLevel,
      role: users[userIndex].role,
    };

    // Sinkronkan juga jika sesi disimpan sebagai JSON di cookie
    const cookieStore = await cookies();
    for (const c of cookieStore.getAll()) {
      try {
        const parsed = JSON.parse(c.value);
        if (
          parsed &&
          typeof parsed === 'object' &&
          parsed.username === updatedSafeUser.username
        ) {
          cookieStore.set(
            c.name,
            JSON.stringify({
              ...parsed,
              name: updatedSafeUser.name,
              schoolLevel: updatedSafeUser.schoolLevel,
            }),
            { path: '/' }
          );
        }
      } catch {
        // Abaikan cookie yang bukan JSON (seperti token/username string biasa)
      }
    }

    return NextResponse.json({
      message: 'Profil akun berhasil diperbarui!',
      user: updatedSafeUser,
    });
  } catch (error) {
    console.error('PATCH /api/account error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui profil.' },
      { status: 500 }
    );
  }
}