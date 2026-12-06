// TODO 1.2: tampilkan 3 + (A mod 3) KartuMatkul dengan map dan key
"use client";

import { useEffect, useState } from "react";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [pesan, setPesan] = useState("");
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    kode: "",
    nama: "",
    sks: "",
  });

  async function muatMatkul() {
    try {
      const respons = await fetch("http://localhost:8000/matkul");
      if (!respons.ok) {
        throw new Error(`HTTP ${respons.status}`);
      }

      setMatkul(await respons.json());
    } catch (error) {
      setPesan(`Gagal memuat mata kuliah: ${error.message}`);
    }
  }

  useEffect(() => {
    muatMatkul();
  }, []);

  function ubahForm(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function kirimForm(event) {
    event.preventDefault();
    setPesan("");
    setErrors({});

    try {
      const respons = await fetch("http://localhost:8000/matkul", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, sks: Number(form.sks) }),
      });

      const hasil = await respons.json();

      if (respons.status === 201) {
        setPesan("Mata kuliah berhasil ditambahkan.");
        setForm({ kode: "", nama: "", sks: "" });
        await muatMatkul();
      } else if (respons.status === 422) {
        const detail = hasil.detail?.[0];
        const field = detail?.loc?.at(-1);

        if (field && ["kode", "nama", "sks"].includes(field)) {
          setErrors({ [field]: detail.msg });
        } else {
          setPesan(detail?.msg ?? "Data tidak valid.");
        }
      }
    } catch (error) {
      setPesan(`Tidak bisa menghubungi API: ${error.message}`);
    }
  }

  return (
    <main>
      <h1>Mata kuliah</h1>

      {pesan && <p>{pesan}</p>}

      <ul>
        {matkul.map((item) => (
          <li key={item.kode}>
            {item.kode} — {item.nama} ({item.sks} SKS)
          </li>
        ))}
      </ul>

      <h2>Tambah mata kuliah</h2>
      <form onSubmit={kirimForm}>
        <label>
          Kode
          <input
            name="kode"
            value={form.kode}
            onChange={ubahForm}
            placeholder="IF25-22014"
            required
          />
          {errors.kode && <small role="alert">{errors.kode}</small>}
        </label>

        <label>
          Nama
          <input name="nama" value={form.nama} onChange={ubahForm} required />
          {errors.nama && <small role="alert">{errors.nama}</small>}
        </label>

        <label>
          SKS
          <input
            name="sks"
            type="number"
            min="1"
            max="6"
            value={form.sks}
            onChange={ubahForm}
            required
          />
          {errors.sks && <small role="alert">{errors.sks}</small>}
        </label>

        <button type="submit">Tambah</button>
      </form>
    </main>
  );
}

// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS (butuh "use client")
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, teks memuat, pesan gagal)
