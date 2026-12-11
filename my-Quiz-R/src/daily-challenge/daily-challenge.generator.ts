import { SchoolLevel } from '@prisma/client';

export interface GeneratedDailyQuestion {
  id: string;
  category: string;
  prompt: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  funFact: string;
}

type RngFn = () => number;

function randInt(rng: RngFn, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pickOne<T>(rng: RngFn, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

/**
 * Membangun tepat 4 opsi unik [A, B, C, D] dengan posisi jawaban benar yang sudah diacak.
 */
function buildNumericOptions(
  correctValue: number,
  candidateDistractors: number[],
  rng: RngFn,
  formatter: (val: number) => string = (v) => String(v),
  allowNegative = false,
): { options: [string, string, string, string]; correctOptionIndex: number } {
  const chosen = new Set<number>([correctValue]);

  for (const d of candidateDistractors) {
    if (chosen.size >= 4) break;
    if (d !== correctValue && (allowNegative || d >= 0)) {
      chosen.add(d);
    }
  }

  let step = 1;
  while (chosen.size < 4) {
    const candidate =
      step % 2 === 1 ? correctValue + step : correctValue - step;
    if (allowNegative || candidate >= 0) {
      chosen.add(candidate);
    }
    step += 1;
  }

  const values = Array.from(chosen);
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }

  const correctOptionIndex = values.indexOf(correctValue);
  return {
    options: values.map((v) => formatter(v)) as [
      string,
      string,
      string,
      string,
    ],
    correctOptionIndex,
  };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function genSdQuestion(
  slot: number,
  dateKey: string,
  rng: RngFn,
): GeneratedDailyQuestion {
  const id = `dyn_${dateKey}_sd_${slot}`;
  const variant = slot % 4;

  if (variant === 0) {
    const boxes = randInt(rng, 4, 9);
    const perBox = randInt(rng, 4, 9);
    const bonus = randInt(rng, 2, 8);
    const ans = boxes * perBox + bonus;
    const item = pickOne(rng, ['kelereng', 'pensil warna', 'stiker', 'permen']);
    const name = pickOne(rng, ['Dito', 'Sari', 'Bima', 'Nadia', 'Raka']);
    const { options, correctOptionIndex } = buildNumericOptions(
      ans,
      [boxes + perBox + bonus, boxes * perBox, ans - 2, ans + 4],
      rng,
      (v) => `${v} ${item}`,
    );
    return {
      id,
      category: 'Matematika Kilat',
      prompt: `${name} punya ${boxes} kantong ${item} berisi masing-masing ${perBox} buah, lalu diberi ${bonus} ${item} lagi. Berapa total ${item} ${name} sekarang?`,
      options,
      correctOptionIndex,
      funFact: `Kalikan lebih dulu: ${boxes} × ${perBox} = ${boxes * perBox}, lalu tambah ${bonus} menjadi ${ans} ${item}!`,
    };
  }

  if (variant === 1) {
    const startHour = randInt(rng, 6, 11);
    const startMin = pickOne(rng, [0, 15, 30, 45]);
    const addMins = pickOne(rng, [35, 45, 50, 75, 90]);
    const totalStart = startHour * 60 + startMin;
    const totalEnd = totalStart + addMins;
    const formatTime = (mins: number) => {
      const h = Math.floor(mins / 60) % 24;
      const m = mins % 60;
      return `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`;
    };
    const { options, correctOptionIndex } = buildNumericOptions(
      totalEnd,
      [totalEnd - 15, totalEnd + 15, totalEnd + 30, totalEnd - 10],
      rng,
      formatTime,
    );
    return {
      id,
      category: 'Logika Waktu',
      prompt: `Jika sekarang pukul ${formatTime(totalStart)}, pukul berapa ${addMins} menit lagi?`,
      options,
      correctOptionIndex,
      funFact: `1 jam sama dengan 60 menit. Menambahkan ${addMins} menit dari pukul ${formatTime(totalStart)} menghasilkan pukul ${formatTime(totalEnd)}.`,
    };
  }

  if (variant === 2) {
    const p = randInt(rng, 6, 15);
    const l = randInt(rng, 4, p - 1);
    const askPerimeter = rng() > 0.5;
    if (askPerimeter) {
      const ans = 2 * (p + l);
      const { options, correctOptionIndex } = buildNumericOptions(
        ans,
        [p + l, p * l, ans + 4, ans - 2],
        rng,
        (v) => `${v} cm`,
      );
      return {
        id,
        category: 'Geometri Dasar',
        prompt: `Sebuah persegi panjang memiliki panjang ${p} cm dan lebar ${l} cm. Berapakah kelilingnya?`,
        options,
        correctOptionIndex,
        funFact: `Keliling persegi panjang = 2 × (panjang + lebar) = 2 × (${p} + ${l}) = ${ans} cm.`,
      };
    }
    const ans = p * l;
    const { options, correctOptionIndex } = buildNumericOptions(
      ans,
      [2 * (p + l), p + l, ans + l, ans - p],
      rng,
      (v) => `${v} cm²`,
    );
    return {
      id,
      category: 'Geometri Dasar',
      prompt: `Sebuah papan tulis berbentuk persegi panjang berukuran ${p} cm × ${l} cm. Berapakah luasnya?`,
      options,
      correctOptionIndex,
      funFact: `Luas persegi panjang = panjang × lebar = ${p} × ${l} = ${ans} cm².`,
    };
  }

  // Konversi satuan panjang/massa
  const kg = randInt(rng, 2, 8);
  const extraGrams = pickOne(rng, [250, 500, 750]);
  const ans = kg * 1000 + extraGrams;
  const { options, correctOptionIndex } = buildNumericOptions(
    ans,
    [kg * 100 + extraGrams, kg * 1000 + extraGrams / 10, ans + 500, ans - 250],
    rng,
    (v) => `${v} gram`,
  );
  return {
    id,
    category: 'Pengukuran',
    prompt: `Ibu membeli ${kg} kg ${extraGrams} gram buah jeruk. Berapa berat total jeruk tersebut dalam gram?`,
    options,
    correctOptionIndex,
    funFact: `1 kg = 1.000 gram, sehingga ${kg} kg = ${kg * 1000} gram. Ditambah ${extraGrams} gram hasilnya ${ans} gram.`,
  };
}

function genSmpQuestion(
  slot: number,
  dateKey: string,
  rng: RngFn,
): GeneratedDailyQuestion {
  const id = `dyn_${dateKey}_smp_${slot}`;
  const variant = slot % 4;

  if (variant === 0) {
    // Pola barisan bertingkat: diff bertambah `step` tiap suku
    const start = randInt(rng, 2, 9);
    const firstDiff = randInt(rng, 2, 5);
    const step = pickOne(rng, [2, 3]);
    const seq = [start];
    let diff = firstDiff;
    for (let i = 0; i < 4; i++) {
      seq.push(seq[seq.length - 1] + diff);
      diff += step;
    }
    const ans = seq[seq.length - 1] + diff;
    const { options, correctOptionIndex } = buildNumericOptions(
      ans,
      [ans - step, ans + step, seq[seq.length - 1] + diff - step, ans + 4],
      rng,
    );
    return {
      id,
      category: 'Matematika Logika',
      prompt: `Tentukan bilangan selanjutnya dari pola berikut: ${seq.join(', ')}, ...`,
      options,
      correctOptionIndex,
      funFact: `Selisih antar sukunya bertambah ${step} setiap langkah, sehingga penambahan berikutnya adalah +${diff} → ${seq[seq.length - 1]} + ${diff} = ${ans}.`,
    };
  }

  if (variant === 1) {
    // Diskon harga belanja
    const baseHundreds = randInt(rng, 8, 25); // 80.000 - 250.000
    const price = baseHundreds * 10000;
    const discountPct = pickOne(rng, [10, 20, 25, 30, 50]);
    const finalPrice = price - (price * discountPct) / 100;
    const formatRp = (v: number) => `Rp${v.toLocaleString('id-ID')}`;
    const { options, correctOptionIndex } = buildNumericOptions(
      finalPrice,
      [
        (price * discountPct) / 100,
        finalPrice + 10000,
        finalPrice - 10000,
        price - discountPct * 1000,
      ],
      rng,
      formatRp,
    );
    return {
      id,
      category: 'Aritmatika Sosial',
      prompt: `Sebuah tas berharga ${formatRp(price)} sedang didiskon ${discountPct}%. Berapakah harga yang harus dibayar setelah diskon?`,
      options,
      correctOptionIndex,
      funFact: `Potongan ${discountPct}% dari ${formatRp(price)} adalah ${formatRp((price * discountPct) / 100)}, jadi sisa bayarnya ${formatRp(finalPrice)}.`,
    };
  }

  if (variant === 2) {
    // Konversi biner -> desimal
    const val = randInt(rng, 9, 30);
    const bin = val.toString(2);
    const { options, correctOptionIndex } = buildNumericOptions(
      val,
      [val + 1, val - 1, val + 2, val + 4],
      rng,
    );
    return {
      id,
      category: 'Teknologi',
      prompt: `Dalam sistem bilangan biner komputer, bilangan biner ${bin} bernilai desimal...`,
      options,
      correctOptionIndex,
      funFact: `Setiap digit biner mewakili pangkat 2 dari kanan (1, 2, 4, 8, 16). Biner ${bin} setara dengan ${val}.`,
    };
  }

  // KPK jadwal bertemu
  const pairs: [number, number][] = [
    [4, 6],
    [6, 8],
    [6, 9],
    [8, 12],
    [5, 6],
    [9, 12],
  ];
  const [a, b] = pickOne(rng, pairs);
  const ans = lcm(a, b);
  const { options, correctOptionIndex } = buildNumericOptions(
    ans,
    [a + b, a * b, gcd(a, b), ans + a],
    rng,
    (v) => `Setiap ${v} hari`,
  );
  return {
    id,
    category: 'Bilangan',
    prompt: `Andi berlatih renang setiap ${a} hari sekali dan Bagas setiap ${b} hari sekali. Jika hari ini mereka berlatih bersama, berapa hari lagi mereka bertemu kembali?`,
    options,
    correctOptionIndex,
    funFact: `Gunakan Kelipatan Persekutuan Terkecil (KPK) dari ${a} dan ${b}, yaitu ${ans} hari.`,
  };
}

function genSmaQuestion(
  slot: number,
  dateKey: string,
  rng: RngFn,
): GeneratedDailyQuestion {
  const id = `dyn_${dateKey}_sma_${slot}`;
  const variant = slot % 4;

  if (variant === 0) {
    // Logaritma & eksponen
    const expLog = randInt(rng, 2, 4);
    const basePow = randInt(rng, 2, 4);
    const expPow = randInt(rng, 2, 3);
    const logArg = Math.pow(10, expLog);
    const ans = expLog + Math.pow(basePow, expPow);
    const { options, correctOptionIndex } = buildNumericOptions(
      ans,
      [ans + 2, ans - 2, expLog + basePow * expPow, ans + 4],
      rng,
    );
    return {
      id,
      category: 'Matematika Cepat',
      prompt: `Nilai dari log₁₀(${logArg.toLocaleString('id-ID')}) + ${basePow}^${expPow} adalah...`,
      options,
      correctOptionIndex,
      funFact: `log₁₀(${logArg}) = ${expLog} karena 10^${expLog} = ${logArg}, sedangkan ${basePow}^${expPow} = ${Math.pow(basePow, expPow)}. Jadi totalnya ${ans}.`,
    };
  }

  if (variant === 1) {
    // Energi Kinetik Ek = 1/2 m v^2
    const mass = pickOne(rng, [2, 4, 6, 8]);
    const vel = pickOne(rng, [3, 4, 5, 6, 10]);
    const ans = 0.5 * mass * vel * vel;
    const { options, correctOptionIndex } = buildNumericOptions(
      ans,
      [mass * vel, mass * vel * vel, 0.5 * mass * vel, ans + mass * 2],
      rng,
      (v) => `${v} Joule`,
    );
    return {
      id,
      category: 'Fisika Konseptual',
      prompt: `Sebuah benda bermassa ${mass} kg bergerak dengan kecepatan ${vel} m/s. Berapakah energi kinetiknya?`,
      options,
      correctOptionIndex,
      funFact: `Energi kinetik dirumuskan Ek = ½ × m × v² = ½ × ${mass} × ${vel}² = ${ans} Joule.`,
    };
  }

  if (variant === 2) {
    // Barisan aritmatika Un = a + (n-1)b
    const a = randInt(rng, 3, 12);
    const b = randInt(rng, 3, 7);
    const n = randInt(rng, 10, 18);
    const ans = a + (n - 1) * b;
    const { options, correctOptionIndex } = buildNumericOptions(
      ans,
      [a + n * b, ans - b, ans + b, a + (n - 2) * b],
      rng,
    );
    return {
      id,
      category: 'Matematika Cepat',
      prompt: `Diketahui barisan aritmatika dengan suku pertama a = ${a} dan beda b = ${b}. Berapakah nilai suku ke-${n}?`,
      options,
      correctOptionIndex,
      funFact: `Rumus suku ke-n: Uₙ = a + (n − 1)b = ${a} + (${n} − 1)×${b} = ${ans}.`,
    };
  }

  // Peluang terambil bola merah/biru
  const red = randInt(rng, 3, 7);
  const blue = randInt(rng, 3, 8);
  const total = red + blue;
  const div = gcd(red, total);
  const num = red / div;
  const den = total / div;
  const correctStr = `${num}/${den}`;
  const wrongCandidates = [
    `${blue / gcd(blue, total)}/${total / gcd(blue, total)}`,
    `${red}/${blue}`,
    `1/${total}`,
    `${Math.max(1, red - 1)}/${total}`,
  ];
  const rawOpts = Array.from(new Set([correctStr, ...wrongCandidates])).slice(
    0,
    4,
  );
  while (rawOpts.length < 4) {
    rawOpts.push(`${rawOpts.length}/${total + 1}`);
  }
  for (let i = rawOpts.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [rawOpts[i], rawOpts[j]] = [rawOpts[j], rawOpts[i]];
  }
  return {
    id,
    category: 'Peluang',
    prompt: `Sebuah kotak berisi ${red} bola merah dan ${blue} bola biru. Jika diambil 1 bola secara acak, berapakah peluang terambil bola merah?`,
    options: rawOpts as [string, string, string, string],
    correctOptionIndex: rawOpts.indexOf(correctStr),
    funFact: `Total bola adalah ${red} + ${blue} = ${total}. Peluang terambil merah = ${red}/${total}${div > 1 ? ` = ${correctStr}` : ''}.`,
  };
}

function genPtQuestion(
  slot: number,
  dateKey: string,
  rng: RngFn,
): GeneratedDailyQuestion {
  const id = `dyn_${dateKey}_pt_${slot}`;
  const variant = slot % 4;

  if (variant === 0) {
    // Sisi graf lengkap K_n: n(n-1)/2
    const n = randInt(rng, 6, 15);
    const ans = (n * (n - 1)) / 2;
    const { options, correctOptionIndex } = buildNumericOptions(
      ans,
      [n * (n - 1), n * n, n - 1, ans + n],
      rng,
      (v) => `${v} sisi`,
    );
    return {
      id,
      category: 'Matematika Diskrit',
      prompt: `Sebuah jaringan mesh menghubungkan ${n} server secara langsung satu sama lain (graf lengkap K_${n}). Berapa jumlah kabel (sisi) yang dibutuhkan?`,
      options,
      correctOptionIndex,
      funFact: `Pada graf lengkap dengan ${n} simpul, jumlah sisi = n(n − 1)/2 = ${n}×${n - 1}/2 = ${ans} sisi.`,
    };
  }

  if (variant === 1) {
    // Aritmatika Modulo (kriptografi & hashing)
    const mod = pickOne(rng, [7, 11, 13, 17]);
    const mult = randInt(rng, 5, 14);
    const rem = randInt(rng, 1, mod - 1);
    const value = mult * mod + rem;
    const { options, correctOptionIndex } = buildNumericOptions(
      rem,
      [mod - rem, (rem + 2) % mod, (rem + 3) % mod, 0],
      rng,
    );
    return {
      id,
      category: 'Algoritma & Komputasi',
      prompt: `Berapakah hasil operasi modulo ${value} mod ${mod}?`,
      options,
      correctOptionIndex,
      funFact: `${value} = ${mult} × ${mod} + ${rem}, sehingga sisa pembagiannya modulo ${mod} adalah ${rem}.`,
    };
  }

  if (variant === 2) {
    // Kompleksitas Binary Search log2(N)
    const exp = randInt(rng, 10, 16);
    const n = Math.pow(2, exp);
    const { options, correctOptionIndex } = buildNumericOptions(
      exp,
      [exp * 2, exp - 2, n / 2, exp + 4],
      rng,
      (v) => `${v} perbandingan`,
    );
    return {
      id,
      category: 'Algoritma & Komputasi',
      prompt: `Dengan algoritma Binary Search pada ${n.toLocaleString('id-ID')} data terurut (2^${exp}), sekitar berapa maksimal langkah perbandingan yang dibutuhkan?`,
      options,
      correctOptionIndex,
      funFact: `Binary Search memiliki kompleksitas O(log₂ n). Karena log₂(${n.toLocaleString('id-ID')}) = ${exp}, maksimal hanya butuh ~${exp} langkah!`,
    };
  }

  // Konversi subnet / bit IP (2^hostBits - 2)
  const hostBits = pickOne(rng, [4, 5, 6, 7]);
  const usableHosts = Math.pow(2, hostBits) - 2;
  const { options, correctOptionIndex } = buildNumericOptions(
    usableHosts,
    [
      Math.pow(2, hostBits),
      Math.pow(2, hostBits) - 1,
      Math.pow(2, hostBits - 1) - 2,
      usableHosts + 4,
    ],
    rng,
    (v) => `${v} host`,
  );
  return {
    id,
    category: 'Jaringan Komputer',
    prompt: `Sebuah subnet IPv4 menyisakan ${hostBits} bit untuk bagian host. Berapa banyak alamat IP host yang dapat digunakan (dikurangi network & broadcast)?`,
    options,
    correctOptionIndex,
    funFact: `Rumus host IPv4 yang dapat dipakai adalah 2^h − 2 = 2^${hostBits} − 2 = ${usableHosts} alamat host.`,
  };
}

function genPublicQuestion(
  slot: number,
  dateKey: string,
  rng: RngFn,
): GeneratedDailyQuestion {
  const id = `dyn_${dateKey}_pub_${slot}`;
  const variant = slot % 3;

  if (variant === 0) {
    // Teka-teki hari setelah N hari
    const days = [
      'Senin',
      'Selasa',
      'Rabu',
      'Kamis',
      'Jumat',
      'Sabtu',
      'Minggu',
    ];
    const startIdx = randInt(rng, 0, 6);
    const offset = randInt(rng, 10, 45);
    const ansIdx = (startIdx + offset) % 7;
    const { options, correctOptionIndex } = buildNumericOptions(
      ansIdx,
      [
        (ansIdx + 1) % 7,
        (ansIdx + 2) % 7,
        (ansIdx + 5) % 7,
        (ansIdx + 4) % 7,
      ],
      rng,
      (idx) => days[((idx % 7) + 7) % 7],
    );
    return {
      id,
      category: 'Logika Cepat',
      prompt: `Jika hari ini adalah hari ${days[startIdx]}, maka ${offset} hari lagi adalah hari...`,
      options,
      correctOptionIndex,
      funFact: `${offset} dibagi 7 bersisa ${offset % 7}. Menghitung ${offset % 7} hari setelah ${days[startIdx]} membawa kita ke hari ${days[ansIdx]}.`,
    };
  }

  if (variant === 1) {
    // Teka-teki kecepatan & jarak sederhana
    const speed = pickOne(rng, [40, 50, 60, 80]);
    const hours = randInt(rng, 2, 5);
    const dist = speed * hours;
    const { options, correctOptionIndex } = buildNumericOptions(
      dist,
      [speed + hours, dist - speed, dist + speed / 2, speed * (hours + 1)],
      rng,
      (v) => `${v} km`,
    );
    return {
      id,
      category: 'Logika Sehari-hari',
      prompt: `Sebuah kereta melaju dengan kecepatan konstan ${speed} km/jam selama ${hours} jam tanpa berhenti. Berapa total jarak yang ditempuh?`,
      options,
      correctOptionIndex,
      funFact: `Jarak = Kecepatan × Waktu = ${speed} × ${hours} = ${dist} km.`,
    };
  }

  // Persentase baterai / pengisian
  const pct = pickOne(rng, [20, 25, 40, 50, 75]);
  const cap = pickOne(rng, [4000, 5000, 6000]);
  const mah = Math.round((pct / 100) * cap);
  const { options, correctOptionIndex } = buildNumericOptions(
    mah,
    [cap - mah, mah + 500, Math.max(200, mah - 500), cap / 2],
    rng,
    (v) => `${v.toLocaleString('id-ID')} mAh`,
  );
  return {
    id,
    category: 'Teknologi Sehari-hari',
    prompt: `Baterai ponsel berkapasitas ${cap.toLocaleString('id-ID')} mAh saat ini tersisa ${pct}%. Kira-kira berapa daya yang masih tersimpan?`,
    options,
    correctOptionIndex,
    funFact: `${pct}% × ${cap.toLocaleString('id-ID')} mAh = ${mah.toLocaleString('id-ID')} mAh.`,
  };
}

/**
 * Menghasilkan `count` soal prosedural unik & deterministik untuk hari ini (dateKey + username),
 * sehingga setiap hari selalu ada soal baru yang berbeda meski pengguna bermain ratusan hari.
 */
export function generateDynamicDailyQuestions(
  schoolLevel: SchoolLevel,
  dateKey: string,
  count: number,
  rng: RngFn,
): GeneratedDailyQuestion[] {
  const results: GeneratedDailyQuestion[] = [];
  for (let i = 0; i < count; i++) {
    switch (schoolLevel) {
      case SchoolLevel.SD:
        results.push(genSdQuestion(i + 1, dateKey, rng));
        break;
      case SchoolLevel.SMP:
        results.push(genSmpQuestion(i + 1, dateKey, rng));
        break;
      case SchoolLevel.SMA:
        results.push(genSmaQuestion(i + 1, dateKey, rng));
        break;
      case SchoolLevel.PERGURUAN_TINGGI:
        results.push(genPtQuestion(i + 1, dateKey, rng));
        break;
      case SchoolLevel.PUBLIC:
      default:
        results.push(genPublicQuestion(i + 1, dateKey, rng));
        break;
    }
  }
  return results;
}
