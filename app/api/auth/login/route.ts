import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier, password } = body;
    
    // Tentukan path ke file users.json
    const filePath = path.join(process.cwd(), 'data', 'users.json');
    
    // 1. Cek apakah file users.json sudah ada
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Akun tidak ditemukan. Silakan Sign Up terlebih dahulu.' }, { status: 404 });
    }

    // 2. Baca isi file users.json
    const fileData = fs.readFileSync(filePath, 'utf8');
    let users = [];
    if (fileData.trim() !== '') {
      users = JSON.parse(fileData);
    }
    
    // 3. Cari user berdasarkan username (karena di form Sign Up kita menggunakan username)
    const foundUser = users.find((user: any) => user.username === identifier);

    // 4. Validasi: Jika user tidak ada ATAU password tidak cocok
    if (!foundUser || foundUser.password !== password) {
      return NextResponse.json({ error: 'Username atau Password salah!' }, { status: 401 });
    }

    // 5. Jika lolos validasi, login berhasil
    return NextResponse.json({ 
      message: 'Login berhasil!', 
      user: { name: foundUser.name, role: foundUser.role } 
    }, { status: 200 });
    
  } catch (error) {
    console.error('Error saat login:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}