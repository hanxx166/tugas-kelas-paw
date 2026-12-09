"use client";

import { useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const KATEGORI = ["akademik", "kegiatan", "beasiswa", "lainnya"];

// TODO 3: textarea, tombol Ringkas (mati saat memuat), teks status dengan perkiraan waktu,
//         tombol Batalkan (AbortController), hasil berlabel "Dibuat AI" yang bisa diedit, pesan galat untuk 502
export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [hasil, setHasil] = useState(null);
  const [memuat, setMemuat] = useState(false);
  const [status, setStatus] = useState("");
  const [galat, setGalat] = useState("");
  const controllerRef = useRef(null);

  async function ringkas(event) {
    event.preventDefault();

    setGalat("");
    setHasil(null);
    setMemuat(true);
    setStatus(
      "AI sedang merangkum. Proses biasanya perlu sekitar 10–30 detik.",
    );

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      const response = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 502) {
          throw new Error(
            "Layanan AI gagal membuat ringkasan valid. Coba lagi.",
          );
        }

        if (response.status === 422) {
          throw new Error("Teks harus berisi 50–4700 karakter.");
        }

        throw new Error(
          data?.detail || `Permintaan gagal (${response.status}).`,
        );
      }

      setHasil(data);
      setStatus("Selesai. Periksa ringkasan sebelum digunakan.");
    } catch (error) {
      if (error.name === "AbortError") {
        setStatus("Permintaan dibatalkan.");
      } else if (error instanceof TypeError) {
        setGalat(
          "Tidak dapat menghubungi server. Pastikan FastAPI sedang berjalan.",
        );
        setStatus("");
      } else {
        setGalat(error.message || "Terjadi kesalahan. Coba lagi.");
        setStatus("");
      }
    } finally {
      setMemuat(false);
      controllerRef.current = null;
    }
  }

  function batalkan() {
    controllerRef.current?.abort();
  }

  function ubahPoin(index, nilaiBaru) {
    setHasil((sebelumnya) => ({
      ...sebelumnya,
      poin: sebelumnya.poin.map((poin, i) => (i === index ? nilaiBaru : poin)),
    }));
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        boxSizing: "border-box",
        margin: 0,
        padding: "2rem 1rem",
        backgroundColor: "#f4f6f8",
        color: "#172033",
        colorScheme: "light",
      }}
    >
      <div
        style={{
          maxWidth: 720,
          margin: "0 auto",
          padding: "1.5rem",
          backgroundColor: "#ffffff",
          borderRadius: 12,
        }}
      >
      <h1>Ringkas pengumuman</h1>

      <form onSubmit={ringkas}>
        <label htmlFor="teks-pengumuman">Teks pengumuman</label>
        <textarea
          id="teks-pengumuman"
          value={teks}
          onChange={(event) => setTeks(event.target.value)}
          minLength={50}
          maxLength={4700}
          required
          rows={8}
          style={{
            display: "block",
            width: "100%",
            margin: "0.5rem 0",
            boxSizing: "border-box",
            padding: "0.75rem",
            color: "#172033",
            backgroundColor: "#ffffff",
            border: "1px solid #aab4c2",
            borderRadius: 8,
            font: "inherit",
          }}
        />

        <p>{teks.length}/4700 karakter</p>

        <button
          type="submit"
          disabled={memuat}
          style={{
            padding: "0.65rem 1rem",
            color: "#ffffff",
            backgroundColor: "#2457a7",
            border: 0,
            borderRadius: 8,
            cursor: memuat ? "not-allowed" : "pointer",
          }}
        >
          {memuat ? "Sedang meringkas..." : "Ringkas"}
        </button>

        {memuat && (
          <button
            type="button"
            onClick={batalkan}
            style={{
              marginLeft: 8,
              padding: "0.65rem 1rem",
              color: "#172033",
              backgroundColor: "#e3e8ef",
              border: 0,
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            Batal
          </button>
        )}
      </form>

      {status && (
        <p role="status" aria-live="polite">
          {status}
        </p>
      )}
      {galat && <p role="alert">{galat}</p>}

      {hasil && (
        <section>
          <h2>Dibuat AI — periksa sebelum digunakan</h2>

          <label htmlFor="kategori-hasil">Kategori</label>
          <select
            id="kategori-hasil"
            value={hasil.kategori}
            onChange={(event) =>
              setHasil({ ...hasil, kategori: event.target.value })
            }
            style={{
              display: "block",
              marginTop: "0.5rem",
              padding: "0.6rem",
              color: "#172033",
              backgroundColor: "#ffffff",
              border: "1px solid #aab4c2",
              borderRadius: 8,
            }}
          >
            {KATEGORI.map((kategori) => (
              <option key={kategori} value={kategori}>
                {kategori}
              </option>
            ))}
          </select>

          <h3>Poin ringkasan</h3>
          {hasil.poin.map((poin, index) => (
            <textarea
              key={index}
              aria-label={`Poin ringkasan ${index + 1}`}
              value={poin}
              onChange={(event) => ubahPoin(index, event.target.value)}
              rows={2}
              style={{
                display: "block",
                width: "100%",
                margin: "0.5rem 0",
                boxSizing: "border-box",
                padding: "0.75rem",
                color: "#172033",
                backgroundColor: "#ffffff",
                border: "1px solid #aab4c2",
                borderRadius: 8,
                font: "inherit",
              }}
            />
          ))}
        </section>
      )}
      </div>
    </main>
  );
}


