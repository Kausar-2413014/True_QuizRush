import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier } = body; // email atau username
    
    if (!identifier) {
      return NextResponse.json(
        { error: 'Email atau Username harus diisi' }, 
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
    
    // Cari user berdasarkan username
    const foundUser = users.find((user: any) => user.username === identifier);

    if (!foundUser) {
      // Jangan beritahu user tidak ada untuk security (prevent user enumeration)
      // Tapi tetap return success message
      return NextResponse.json(
        { message: 'Jika akun ditemukan, link reset password telah dikirim' }, 
        { status: 200 }
      );
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + 30 * 60 * 1000; // 30 menit dari sekarang

    // Baca password_reset_tokens.json
    const tokensPath = path.join(process.cwd(), 'data', 'password_reset_tokens.json');
    let tokens: any[] = [];
    
    if (fs.existsSync(tokensPath)) {
      const tokensData = fs.readFileSync(tokensPath, 'utf8');
      tokens = tokensData.trim() !== '' ? JSON.parse(tokensData) : [];
    }

    // Hapus token lama untuk user ini jika ada
    tokens = tokens.filter((t: any) => t.username !== foundUser.username);

    // Tambah token baru
    tokens.push({
      username: foundUser.username,
      token: resetToken,
      expiresAt,
      createdAt: Date.now()
    });

    // Simpan ke file
    fs.writeFileSync(tokensPath, JSON.stringify(tokens, null, 2), 'utf8');

    // Generate reset URL
    const resetUrl = `${process.env.APP_URL || 'http://localhost:3000'}/Login/ResetPassword?token=${resetToken}`;

    // Log ke console (development mode)
    console.log('\n=================================');
    console.log('PASSWORD RESET REQUEST');
    console.log('=================================');
    console.log(`User: ${foundUser.name} (${foundUser.username})`);
    console.log(`Reset Link: ${resetUrl}`);
    console.log(`Expires: ${new Date(expiresAt).toLocaleString()}`);
    console.log('=================================\n');

    return NextResponse.json(
      { 
        message: 'Link reset password telah dikirim. Cek terminal/console untuk link reset.',
        // Hanya untuk development - hapus di production
        resetUrl: process.env.NODE_ENV === 'development' ? resetUrl : undefined
      }, 
      { status: 200 }
    );
    
  } catch (error) {
    console.error('Error forgot password:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' }, 
      { status: 500 }
    );
  }
}
