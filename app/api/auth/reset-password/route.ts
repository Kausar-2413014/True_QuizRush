import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, newPassword } = body;
    
    if (!token || !newPassword) {
      return NextResponse.json(
        { error: 'Token dan password baru harus diisi' }, 
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: 'Password minimal 6 karakter' }, 
        { status: 400 }
      );
    }

    // Baca password_reset_tokens.json
    const tokensPath = path.join(process.cwd(), 'data', 'password_reset_tokens.json');
    
    if (!fs.existsSync(tokensPath)) {
      return NextResponse.json(
        { error: 'Token tidak valid atau sudah expired' }, 
        { status: 400 }
      );
    }

    const tokensData = fs.readFileSync(tokensPath, 'utf8');
    let tokens = tokensData.trim() !== '' ? JSON.parse(tokensData) : [];
    
    // Cari token
    const tokenRecord = tokens.find((t: any) => t.token === token);

    if (!tokenRecord) {
      return NextResponse.json(
        { error: 'Token tidak valid' }, 
        { status: 400 }
      );
    }

    // Cek apakah token sudah expired
    if (Date.now() > tokenRecord.expiresAt) {
      // Hapus token expired
      tokens = tokens.filter((t: any) => t.token !== token);
      fs.writeFileSync(tokensPath, JSON.stringify(tokens, null, 2), 'utf8');
      
      return NextResponse.json(
        { error: 'Token sudah expired. Silakan request reset password lagi' }, 
        { status: 400 }
      );
    }

    // Baca users.json
    const usersPath = path.join(process.cwd(), 'data', 'users.json');
    if (!fs.existsSync(usersPath)) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' }, 
        { status: 404 }
      );
    }

    const usersData = fs.readFileSync(usersPath, 'utf8');
    const users = usersData.trim() !== '' ? JSON.parse(usersData) : [];
    
    // Cari user
    const userIndex = users.findIndex((u: any) => u.username === tokenRecord.username);

    if (userIndex === -1) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' }, 
        { status: 404 }
      );
    }

    // Update password user
    users[userIndex].password = newPassword;
    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), 'utf8');

    // Hapus token yang sudah digunakan
    tokens = tokens.filter((t: any) => t.token !== token);
    fs.writeFileSync(tokensPath, JSON.stringify(tokens, null, 2), 'utf8');

    console.log(`Password reset successful for user: ${tokenRecord.username}`);

    return NextResponse.json(
      { message: 'Password berhasil diubah! Silakan login dengan password baru' }, 
      { status: 200 }
    );
    
  } catch (error) {
    console.error('Error reset password:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' }, 
      { status: 500 }
    );
  }
}
