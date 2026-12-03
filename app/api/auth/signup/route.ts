import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface StoredUser {
  username: string;
  [key: string]: unknown;
}

export async function POST(request: Request) {
  try {
    // Ambil data yang dikirim dari form Sign Up
    const body = await request.json();
    
    // Tentukan lokasi file users.json
    const filePath = path.join(process.cwd(), 'data', 'users.json');
    
    // Baca isi file users.json saat ini
    const fileData = fs.readFileSync(filePath, 'utf8');
    const users: StoredUser[] = JSON.parse(fileData);
    
    // Cek apakah username sudah ada
    const userExists = users.some((user) => user.username === body.username);
    if (userExists) {
      return NextResponse.json({ error: 'Username sudah digunakan!' }, { status: 400 });
    }

    // Tambahkan user baru ke dalam array
    users.push(body);
    
    // Simpan kembali array yang sudah diupdate ke dalam users.json
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
    
    return NextResponse.json({ message: 'Akun berhasil dibuat!' }, { status: 201 });
  } catch (error) {
    console.error('Error saving user:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}