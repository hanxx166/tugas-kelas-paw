-- Ganti nama/NIM bila menggunakan query ini untuk mahasiswa lain.
-- Semester 5, dengan tiga mata kuliah yang tersedia pada seed.sql.

BEGIN;

-- Tambahkan mahasiswa. Jika query dijalankan ulang, data mahasiswa diperbarui
-- tanpa membuat baris duplikat karena nim memiliki constraint UNIQUE.
INSERT INTO mahasiswa (nim, nama)
VALUES ('124140217', 'Erhan Kurniawan')
ON CONFLICT (nim) DO UPDATE
SET nama = EXCLUDED.nama;

-- Ambil tiga mata kuliah berdasarkan kode, tanpa mengandalkan nilai id SERIAL.
INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, mk.id, 5
FROM mahasiswa AS m
CROSS JOIN matkul AS mk
WHERE m.nim = '124140217'
  AND mk.kode IN ('IF25-22014', 'IF25-21012', 'IF25-21020')
ON CONFLICT (mahasiswa_id, matkul_id, semester) DO NOTHING;

COMMIT;

-- Verifikasi: harus tampil tiga baris untuk Erhan pada semester 5.
SELECT m.nim, m.nama, k.semester, mk.kode, mk.nama AS mata_kuliah, mk.sks
FROM krs AS k
JOIN mahasiswa AS m ON m.id = k.mahasiswa_id
JOIN matkul AS mk ON mk.id = k.matkul_id
WHERE m.nim = '124140217'
  AND k.semester = 5
ORDER BY mk.kode;

-- Todo 1.3: tampilkan KRS semester 3 dengan data mahasiswa dan mata kuliah.
SELECT m.nim,
       m.nama AS nama_mahasiswa,
       k.semester,
       mk.kode AS kode_mata_kuliah,
       mk.nama AS nama_mata_kuliah,
       mk.sks
FROM krs AS k
JOIN mahasiswa AS m ON m.id = k.mahasiswa_id
JOIN matkul AS mk ON mk.id = k.matkul_id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;

-- Todo 1.4: jumlahkan SKS semua KRS tiap mahasiswa, tampilkan yang lebih dari 6.
SELECT m.nim,
       m.nama AS nama_mahasiswa,
       SUM(mk.sks) AS total_sks
FROM mahasiswa AS m
JOIN krs AS k ON k.mahasiswa_id = m.id
JOIN matkul AS mk ON mk.id = k.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC, m.nim;
