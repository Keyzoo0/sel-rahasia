# 👻 Sel Rahasia — Lembur Bareng Hantu

**Game web belajar Excel bergenre horor-komedi.** 10 bab, 100 level, satu hantu bos yang belum rela pensiun.

**▶ Main sekarang: https://sel-rahasia.expo.app** · gratis, tanpa daftar, jalan di browser HP

Author : Zainul - Engineer PT. Elmecon Multikencana

<p align="center">
  <img src="docs/screenshots/02-zainul-marah.png" width="300" alt="Hantu Pak Zainul membentak Suci: LAPORAN... BELUM... DI-SAVE..." />
</p>
<p align="center"><i>Tengah malam. Printer menyala sendiri. Pak Zainul muncul: "LAPORAN... BELUM... DI-SAVE..." — dan Suci gemetar.</i></p>

![Cuplikan layar Sel Rahasia](docs/banner.png)

---

## Daftar isi
- [Ceritanya](#ceritanya)
- [Cara main](#cara-main)
- [Fitur](#fitur)
- [Tangkapan layar](#tangkapan-layar)
- [Daftar 100 level](#daftar-100-level)
- [Fungsi Excel yang didukung](#fungsi-excel-yang-didukung)
- [Menjalankan di komputer](#menjalankan-di-komputer)
- [Struktur proyek](#struktur-proyek)
- [Menambah level baru](#menambah-level-baru)
- [Pengujian](#pengujian)
- [Build & deploy](#build--deploy)

## Ceritanya

**Suci Maharani** baru diterima sebagai admin data di **PT Sentosa Abadi**, gudang tua di ujung jalan yang
lampunya suka kedip sendiri. Hari pertama, jam pulang 17.00 — tapi jam sudah 23.58 dan laporan belum beres.

Tepat pukul 00.00 printer di pojok menyala sendiri. Muncullah **Pak Zainul**, direktur yang meninggal tahun 2019
saat lembur closing — file Excel-nya *crash* sebelum di-*save*. Arwahnya tidak bisa tenang sampai **100 laporan**
selesai. Pakai **rumus**. Bukan ketik manual.

| Tokoh | Peran |
|---|---|
| **Suci Maharani** | Pemain. Admin baru, pemberani (kadang). |
| **Pak Zainul** | Hantu direktur. Menyeramkan, galak, tapi diam-diam lucu dan sayang karyawan. Sedikit. |
| **Bu Ratna** | Kepala admin. "Dia hantu, saya kepala admin. Yang lebih menakutkan itu saya." |
| **Dimas** | Staf IT penakut, tiga tahun pura-pura tidak melihat Pak Zainul. |
| **Pak Jaya** | Satpam malam, penjaga gosip gedung. |

Sepanjang 10 bab, Suci membongkar pencurian stok di gudang — kartu akses kembar, barang yang "dikirim ke Malang",
dan para tersangka yang selalu punya alibi bakso. Semua tokoh, perusahaan, dan kejadian **fiktif**.

## Cara main

1. Baca misi di kartu atas (siapa yang menyuruh dan sel mana yang harus diisi). Sel target berwarna kuning berkedip.
2. Susun rumus dengan **keyboard chip**: tekan fungsi (`SUM(`), **ketuk atau seret sel** di grid untuk memasukkan
   alamat/rentang, lalu tutup kurung dan tekan ✓.
3. Rumus salah → nyawa ♥ berkurang dan Pak Zainul menyembul mengejek. Tiga kali salah → ulang level.
4. Butuh bantuan? 💡 memberi 3 tingkat petunjuk: penjelasan fungsi → pola rumus → jawaban.
5. Bintang: ★★★ tanpa salah & tanpa petunjuk.

Di HP Android: buka di Chrome → menu ⋮ → **Tambahkan ke layar utama** supaya tampil layar penuh seperti aplikasi.

## Fitur

- **100 level** dalam 10 bab, dari `SUM` sampai `INDEX/MATCH`, `SUMIFS` dengan tanggal, dan `IFERROR` bertingkat
- **Mesin rumus sendiri** (tanpa library) — perilakunya meniru Excel: pemisah `,` atau `;`, kurung tutup otomatis,
  wildcard `*` `?` di kriteria, tanggal sebagai nomor seri Excel, pesan error yang menjelaskan sebabnya
  (`#NAME?`, `#REF!`, `#DIV/0!`, `#N/A`, `#VALUE!`)
- **F4 seperti Excel**: `B2 → $B$2 → B$2 → $B2 → B2`
- **Isi ↓** (fill down) yang menggeser referensi relatif dan mempertahankan yang ber-`$`
- **Chip pengecoh** (mis. `SUM` di samping `AVERAGE`) supaya pemain benar-benar berpikir
- **Avatar beranimasi** digambar dari kode: berkedip, bernapas, mulut bergerak saat bicara; Zainul melayang dan
  berkedip-kedip; Suci gemetar dan berkeringat saat dimarahi
- **Efek horor**: layar bergetar + kilat merah, lampu padam-nyala, debu melayang, desah hantu, getar HP
- **Konfeti** dan bintang berputar saat menang
- **Peta bab** dengan level terbuka berurutan; progres tersimpan di browser (tanpa akun, tanpa server)
- Ringan: ±220 KB JavaScript terkompresi; ditata untuk layar 360 dp (Samsung A32) ke atas
- PWA: bisa dipasang ke layar utama, mode layar penuh, warna tema gelap

## Tangkapan layar

| Beranda | Dimarahi Zainul | Salah rumus |
|---|---|---|
| <img src="docs/screenshots/01-beranda.png" width="240"/> | <img src="docs/screenshots/02-zainul-marah.png" width="240"/> | <img src="docs/screenshots/03-salah-rumus.png" width="240"/> |
| **Menang** | **Peta bab** | **F4 + Isi ↓** |
| <img src="docs/screenshots/04-menang.png" width="240"/> | <img src="docs/screenshots/05-peta-bab.png" width="240"/> | <img src="docs/screenshots/06-f4-isi.png" width="240"/> |

## Daftar 100 level

> ⚠️ Kolom terakhir berisi **kunci jawaban** — buka hanya kalau benar-benar buntu.

<details><summary><b>Bab 1 · Malam Pertama</b> — SUM, AVERAGE, MIN, MAX, rumus dasar, $</summary>

| Level | Judul | Materi | Kunci jawaban |
|---|---|---|---|
| 1-1 | Lembur Pertama | SUM | `B5: =SUM(B2:B4)` |
| 1-2 | Selisih Stok | Rumus & Isi ke bawah | `D2: =B2-C2` |
| 1-3 | Rata-rata Lembur | AVERAGE | `B7: =AVERAGE(B2:B6)` |
| 1-4 | Paling Lama di Kantor | MAX | `B7: =MAX(B2:B6)` |
| 1-5 | Yang Paling Sedikit | MIN | `B7: =MIN(B2:B6)` |
| 1-6 | Hitung Kardus | COUNT | `B8: =COUNT(B2:B7)` |
| 1-7 | Total Harga | Perkalian + Isi ↓ | `D2: =B2*C2` |
| 1-8 | Pajak dari Alam Lain | Persen % | `C2: =B2*11%` |
| 1-9 | Kunci Dolar | Referensi absolut $ | `C2: =B2*$E$2` |
| 1-10 | Laporan Malam Pertama | ROUND + AVERAGE | `B7: =ROUND(AVERAGE(B2:B6),1)` |

</details>

<details><summary><b>Bab 2 · Bisikan Lantai 3</b> — IF, AND, OR, IF bertingkat</summary>

| Level | Judul | Materi | Kunci jawaban |
|---|---|---|---|
| 2-1 | Pulang atau Lembur | IF | `C2: =IF(B2>8,"LEMBUR","PULANG")` |
| 2-2 | Bonus Gaib | IF angka | `C2: =IF(B2>=100,50000,0)` |
| 2-3 | Jangan ke Lantai 3 | IF teks | `C2: =IF(B2="Lantai 3","JANGAN","AMAN")` |
| 2-4 | Syarat Ganda | AND | `D2: =IF(AND(B2>=70,C2="Ya"),"LOLOS","GAGAL")` |
| 2-5 | Daftar Mencurigakan | OR | `D2: =IF(OR(B2="Malam",C2>10),"CURIGA","-")` |
| 2-6 | Nilai Rapor Hantu | IF bertingkat | `C2: =IF(B2>=80,"A",IF(B2>=60,"B","C"))` |
| 2-7 | Upah Lembur | IF + hitungan | `C2: =IF(B2>8,(B2-8)*25000,0)` |
| 2-8 | Pintu Mana yang Dibuka | AND + OR | `D2: =IF(AND(C2>5,OR(B2="Gudang",B2="Basement")),"SELIDIKI","OK")` |
| 2-9 | Naik atau Turun | IF tiga hasil | `D2: =IF(C2>B2,"NAIK",IF(C2<B2,"TURUN","SAMA"))` |
| 2-10 | Laporan ke Atas | IF + SUM | `B7: =IF(SUM(B2:B6)>30,"LAPOR","AMAN")` |

</details>

<details><summary><b>Bab 3 · Arsip Basement</b> — COUNTIF, SUMIF, AVERAGEIF, ...IFS</summary>

| Level | Judul | Materi | Kunci jawaban |
|---|---|---|---|
| 3-1 | Turun ke Basement | COUNTIF | `E2: =COUNTIF(C2:C7,"Hilang")` |
| 3-2 | Kardus Berat | COUNTIF angka | `D2: =COUNTIF(B2:B7,">20")` |
| 3-3 | Total per Rak | SUMIF | `E2: =SUMIF(B2:B7,"B",C2:C7)` |
| 3-4 | Rata-rata Shift Malam | AVERAGEIF | `E2: =AVERAGEIF(B2:B7,"Malam",C2:C7)` |
| 3-5 | Kartu Misterius | COUNTIF wildcard * | `D2: =COUNTIF(A2:A7,"Z-*")` |
| 3-6 | Dua Syarat Sekaligus | COUNTIFS | `E2: =COUNTIFS(A2:A7,"Gudang",B2:B7,">22")` |
| 3-7 | Total Barang K-07 | SUMIFS | `F2: =SUMIFS(D2:D7,B2:B7,"K-07",C2:C7,"Malam")` |
| 3-8 | Rekap per Ruang | COUNTIF + $ + Isi ↓ | `E2: =COUNTIF($A$2:$A$8,D2)` |
| 3-9 | Syarat dari Sel | COUNTIF + & | `E3: =COUNTIF(B2:B7,">"&E2)` |
| 3-10 | Laporan Basement | SUMIF + COUNTIF | `E2: =SUMIF(B2:B7,"Hilang",C2:C7)` |

</details>

<details><summary><b>Bab 4 · Absen Para Arwah</b> — LEFT, RIGHT, MID, LEN, &, TRIM</summary>

| Level | Judul | Materi | Kunci jawaban |
|---|---|---|---|
| 4-1 | Nama Berteriak | UPPER | `B2: =UPPER(A2)` |
| 4-2 | Nama yang Sopan | PROPER | `B2: =PROPER(A2)` |
| 4-3 | Spasi Hantu | TRIM | `B2: =TRIM(A2)` |
| 4-4 | Kode Gudang | LEFT | `B2: =LEFT(A2,3)` |
| 4-5 | Nomor Urut | RIGHT | `B2: =RIGHT(A2,4)` |
| 4-6 | Kode Tengah | MID | `B2: =MID(A2,5,2)` |
| 4-7 | Password Terlalu Pendek | LEN | `B2: =LEN(A2)` |
| 4-8 | Nama Lengkap | & (gabung teks) | `C2: =A2&" "&B2` |
| 4-9 | Email Kantor | LOWER + & | `B2: =LOWER(A2)&"@sentosa.id"` |
| 4-10 | Kartu Kembar | LEFT, RIGHT, UPPER, & | `C2: =UPPER(LEFT(A2,3))&"-"&RIGHT(B2,2)` |

</details>

<details><summary><b>Bab 5 · Lemari Kunci</b> — VLOOKUP, HLOOKUP, XLOOKUP, INDEX, MATCH</summary>

| Level | Judul | Materi | Kunci jawaban |
|---|---|---|---|
| 5-1 | Kunci Siapa Ini | VLOOKUP | `E2: =VLOOKUP(D2,A2:B7,2,FALSE)` |
| 5-2 | Ruangan Terkunci | VLOOKUP kolom 3 | `F2: =VLOOKUP(E2,A2:C6,3,FALSE)` |
| 5-3 | Jadwal Mendatar | HLOOKUP | `B5: =HLOOKUP(B4,B1:E2,2,FALSE)` |
| 5-4 | Pencarian Modern | XLOOKUP | `E2: =XLOOKUP(D2,B2:B6,A2:A6)` |
| 5-5 | Urutan ke Berapa | MATCH | `E2: =MATCH(D2,A2:A7,0)` |
| 5-6 | Ambil dari Posisi | INDEX | `D2: =INDEX(A2:A7,4)` |
| 5-7 | Duet Maut | INDEX + MATCH | `F2: =INDEX(B2:B6,MATCH(E2,A2:A6,0))` |
| 5-8 | Tabel Denda | VLOOKUP TRUE (perkiraan) | `C2: =VLOOKUP(B2,$E$2:$F$5,2,TRUE)` |
| 5-9 | Nama yang Tidak Ada | IFERROR + VLOOKUP | `B2: =IFERROR(VLOOKUP(A2,$D$2:$E$5,2,FALSE),"HANTU")` |
| 5-10 | Daftar Tersangka | XLOOKUP + $ | `C2: =XLOOKUP(A2,$E$2:$E$6,$F$2:$F$6)` |

</details>

<details><summary><b>Bab 6 · Jam Dinding Mati</b> — DATE, YEAR, MONTH, WEEKDAY, DATEDIF</summary>

| Level | Judul | Materi | Kunci jawaban |
|---|---|---|---|
| 6-1 | Tahun Kematian | YEAR | `B2: =YEAR(A2)` |
| 6-2 | Bulan Keramat | MONTH | `B2: =MONTH(A2)` |
| 6-3 | Tanggal Gajian | DAY | `B2: =DAY(A2)` |
| 6-4 | Berapa Hari Lagi | Selisih tanggal | `D2: =C2-B2` |
| 6-5 | Merakit Tanggal | DATE | `D2: =DATE(A2,B2,C2)` |
| 6-6 | Hari Apa Itu | WEEKDAY | `B2: =WEEKDAY(A2,2)` |
| 6-7 | Kontrak Berakhir | EDATE | `C2: =EDATE(A2,B2)` |
| 6-8 | Akhir Bulan | EOMONTH | `B2: =EOMONTH(A2,0)` |
| 6-9 | Masa Kerja | DATEDIF | `C2: =DATEDIF(B2,DATE(2026,12,31),"y")` |
| 6-10 | Malam Kejadian | IF + WEEKDAY | `C2: =IF(WEEKDAY(B2,2)>5,"LIBUR","KERJA")` |

</details>

<details><summary><b>Bab 7 · Slip Gaji Terkutuk</b> — MEDIAN, LARGE, RANK, ROUNDUP, SUMPRODUCT</summary>

| Level | Judul | Materi | Kunci jawaban |
|---|---|---|---|
| 7-1 | Gaji yang Wajar | MEDIAN | `B8: =MEDIAN(B2:B7)` |
| 7-2 | Juara Dua | LARGE | `B8: =LARGE(B2:B7,2)` |
| 7-3 | Yang Terendah Kedua | SMALL | `B8: =SMALL(B2:B7,2)` |
| 7-4 | Papan Peringkat | RANK + $ | `C2: =RANK(B2,$B$2:$B$6)` |
| 7-5 | Bulatkan ke Atas | ROUNDUP | `C2: =ROUNDUP(B2/24,0)` |
| 7-6 | Bulatkan ke Bawah | ROUNDDOWN | `D2: =ROUNDDOWN(B2/C2,-3)` |
| 7-7 | Total Belanja | SUMPRODUCT | `C7: =SUMPRODUCT(B2:B6,C2:C6)` |
| 7-8 | Gaji Tertinggi Gudang | MAXIFS | `F2: =MAXIFS(C2:C6,B2:B6,"Gudang")` |
| 7-9 | Rata-rata Bersyarat | AVERAGEIFS | `F2: =AVERAGEIFS(C2:C6,B2:B6,"Malam",C2:C6,">5")` |
| 7-10 | Jam Lembur Rudi | INT, MOD, & | `C2: =INT(B2/60)&" jam "&MOD(B2,60)&" menit"` |

</details>

<details><summary><b>Bab 8 · Tulisan di Dinding</b> — FIND, SUBSTITUTE, SWITCH, CHOOSE, IFS</summary>

| Level | Judul | Materi | Kunci jawaban |
|---|---|---|---|
| 8-1 | Posisi Tanda | FIND | `B2: =FIND("-",A2)` |
| 8-2 | Cari Tanpa Peduli | SEARCH | `B2: =SEARCH("hantu",A2)` |
| 8-3 | Ganti Kata | SUBSTITUTE | `B2: =SUBSTITUTE(A2,"hilang","dicuri")` |
| 8-4 | Sensor Nomor HP | REPLACE | `B2: =REPLACE(A2,6,4,"****")` |
| 8-5 | Nama Depan Saja | LEFT + FIND | `B2: =LEFT(A2,FIND(" ",A2)-1)` |
| 8-6 | Angka yang Menyamar | VALUE + SUBSTITUTE | `B2: =VALUE(SUBSTITUTE(A2,"Rp",""))` |
| 8-7 | Kode Divisi | SWITCH | `B2: =SWITCH(A2,"G","Gudang","K","Keamanan","S","Sales","?")` |
| 8-8 | Pilih Shift | CHOOSE | `B2: =CHOOSE(A2,"Pagi","Siang","Malam")` |
| 8-9 | Tingkat Bahaya | IFS | `C2: =IFS(B2<15,"MERAH",B2<22,"KUNING",TRUE,"HIJAU")` |
| 8-10 | Daftar Tersangka | TEXTJOIN | `B7: =TEXTJOIN(", ",TRUE,A2:A6)` |

</details>

<details><summary><b>Bab 9 · Audit Tengah Malam</b> — IFERROR, ISBLANK, data ganda, persen</summary>

| Level | Judul | Materi | Kunci jawaban |
|---|---|---|---|
| 9-1 | Pembagian Gaib | IFERROR | `D2: =IFERROR(B2/C2,0)` |
| 9-2 | Belum Diisi | IF + ISBLANK | `C2: =IF(ISBLANK(B2),"BELUM","OK")` |
| 9-3 | Sel Kosong | COUNTBLANK | `B8: =COUNTBLANK(B2:B7)` |
| 9-4 | Yang Terisi | COUNTA | `B8: =COUNTA(B2:B7)` |
| 9-5 | Data Kembar | COUNTIF + $ (duplikat) | `B2: =IF(COUNTIF($A$2:$A$7,A2)>1,"GANDA","-")` |
| 9-6 | Angka atau Bukan | IF + ISNUMBER | `C2: =IF(ISNUMBER(B2),"VALID","CEK")` |
| 9-7 | Genap Ganjil | MOD | `B2: =IF(MOD(A2,2)=0,"GENAP","GANJIL")` |
| 9-8 | Selisih Mutlak | ABS | `D2: =ABS(B2-C2)` |
| 9-9 | Pemilik Tidak Dikenal | IFNA + VLOOKUP | `B2: =IFNA(VLOOKUP(A2,$D$2:$E$4,2,FALSE),"TIDAK DIKENAL")` |
| 9-10 | Porsi Kerugian | Persen dari total + $ | `C2: =B2/SUM($B$2:$B$6)` |

</details>

<details><summary><b>Bab 10 · Closing Terakhir</b> — Gabungan semua jurus</summary>

| Level | Judul | Materi | Kunci jawaban |
|---|---|---|---|
| 10-1 | Transaksi Malam Itu | SUMIFS + DATE | `E2: =SUMIFS(B2:B6,A2:A6,">="&DATE(2019,7,1))` |
| 10-2 | Siapa Paling Banyak | INDEX + MATCH + MAX | `D2: =INDEX(A2:A5,MATCH(MAX(B2:B5),B2:B5,0))` |
| 10-3 | Pola Kartu | COUNTIFS + wildcard | `E2: =COUNTIFS(A2:A7,"K-0*",B2:B7,">1000")` |
| 10-4 | Gudang dari Kode | VLOOKUP + LEFT + $ | `B2: =VLOOKUP(LEFT(A2,3),$D$2:$E$4,2,FALSE)` |
| 10-5 | Status Bertingkat | IF + AND + OR | `D2: =IF(AND(C2>4000,OR(B2="Malam",A2="Rudi")),"TANGKAP","AWASI")` |
| 10-6 | Tiga Besar | IF + RANK + $ | `C2: =IF(RANK(B2,$B$2:$B$6)<=3,"TOP 3","-")` |
| 10-7 | Rekap Kas | SUM, AVERAGE, MAX | `B8: =SUM(B2:B7)` |
| 10-8 | Cari yang Aman | IFERROR + INDEX + MATCH + $ | `B2: =IFERROR(INDEX($E$2:$E$4,MATCH(A2,$D$2:$D$4,0)),"KELUAR")` |
| 10-9 | Laporan Final | Teks + angka + & | `B4: ="Total hilang: "&SUM(B2:B3)&" ribu"` |
| 10-10 | Closing Terakhir | IF + SUM + ABS + & | `B7: =IF(SUM(B2:B6)=B8,"SEIMBANG","SELISIH "&ABS(SUM(B2:B6)-B8))` |

</details>

## Fungsi Excel yang didukung

**75 fungsi:** `ABS`, `AND`, `AVERAGE`, `AVERAGEIF`, `AVERAGEIFS`, `CHOOSE`, `CONCAT`, `CONCATENATE`, `COUNT`, `COUNTA`, `COUNTBLANK`, `COUNTIF`, `COUNTIFS`, `DATE`, `DATEDIF`, `DAY`, `DAYS`, `EDATE`, `EOMONTH`, `FIND`, `HLOOKUP`, `IF` (juga `JIKA`), `IFERROR`, `IFNA`, `IFS`, `INDEX`, `INT`, `ISBLANK`, `ISERROR`, `ISEVEN`, `ISNUMBER`, `ISODD`, `ISTEXT`, `LARGE`, `LEFT`, `LEN`, `LOWER`, `MATCH`, `MAX`, `MAXIFS`, `MEDIAN`, `MID`, `MIN`, `MINIFS`, `MOD`, `MONTH`, `NOT`, `OR`, `POWER`, `PROPER`, `RANK`, `REPLACE`, `REPT`, `RIGHT`, `ROUND`, `ROUNDDOWN`, `ROUNDUP`, `SEARCH`, `SMALL`, `SQRT`, `SUBSTITUTE`, `SUM`, `SUMIF`, `SUMIFS`, `SUMPRODUCT`, `SWITCH`, `TEXTJOIN`, `TRIM`, `UPPER`, `VALUE`, `VLOOKUP`, `WEEKDAY`, `XLOOKUP`, `YEAR`

Operator: `+ - * / ^ & %`, perbandingan `= <> < > <= >=`, rentang `A1:B5`, referensi absolut/campuran `$A$1 A$1 $A1`.
Format tampilan: angka ribuan Indonesia (`1.250.000`), Rupiah, tanggal `dd/mm/yyyy`, persen (`15,5%`).

## Menjalankan di komputer

Butuh Node.js 20+.

```bash
git clone https://github.com/Keyzoo0/sel-rahasia.git
cd sel-rahasia
npm install
npx expo start --web      # buka http://localhost:8081
```

## Struktur proyek

```
App.tsx                  alur layar: beranda → cerita → main → cerita menang → … → epilog → tamat
src/engine/formula.ts    mesin rumus: tokenizer, parser Pratt, evaluator, 75 fungsi, format tampilan
src/data/kit.ts          DSL level: target, chip keyboard, dan 3 tingkat petunjuk dihitung otomatis
src/data/story.ts        tokoh, prolog, judul bab, epilog
src/data/bab1.ts … bab10.ts   10 level per bab (data + rumus jawaban + dialog)
src/screens/             Home (beranda, peta bab, tamat), Story (dialog), Play (grid & keyboard)
src/ui/                  Avatar (tokoh beranimasi), kit (warna, tombol, suara & getar)
assets/sfx/              efek suara WAV hasil Program/gen_sfx.py
Program/                 gen_sfx.py (sintesis suara), postbuild_web.py (manifest PWA & ikon)
tests/                   uji mesin rumus + validasi seluruh 100 level
```

## Menambah level baru

Level ditulis ringkas; target nilai, tombol chip, dan petunjuk **dihitung otomatis** dari rumus jawaban.

```ts
// src/data/bab1.ts — level 1-1 apa adanya
{
  t: 'Lembur Pertama', k: 'SUM', by: 'zainul',            // judul, label materi, pemberi tugas
  g: 'Isi B5 dengan total barang masuk Senin–Rabu.',       // misi
  d: [['Hari', 'Masuk'], ['Senin', 120], ['Selasa', 95], ['Rabu', 130], ['Total', null]], w: [1.3, 1],
  s: { B5: '=SUM(B2:B4)' },                                // rumus jawaban → target otomatis 345
  h: 'SUM menjumlahkan banyak sel sekaligus. ...',         // petunjuk 1 (opsional)
  i: ['z:Total barang masuk. Di B5. Jangan pakai kalkulator HP...',          // dialog pembuka
      ['Siap, Pak.', 'Pak, ini lembur dibayar?', 'z:Bagus...', 'z:Dibayar. Pakai pahala.']],
  v: ['z:345. Benar. Kamu boleh hidup... maksud saya, boleh lanjut.'],       // dialog menang
}
```

Kolom lain: `fill: 'D2:D5'` (wajib Isi ↓), `f: { C2: 'rp' }` (format), `x: ['MIN']` (chip pengecoh tambahan),
`any: true` (boleh fungsi apa saja).

Awalan dialog: `z:` Zainul · `Z:` Zainul + kejut · `r:` Ratna · `d:` Dimas · `j:` Jaya · `s:` Suci ·
`n:` narasi · `N:` narasi + lampu berkedip. Pilihan jawaban: `['opsi A', 'opsi B', 'balasan A', 'balasan B']`.
Tanggal ditulis `'D:2026-12-31'`. Lalu jalankan `npm test` — level yang tidak valid akan ketahuan.

## Pengujian

```bash
npm test             # 117 tes: mesin rumus + setiap level (100 level, id unik, jawaban valid, muat di layar)
npx tsc --noEmit     # typecheck
npx expo lint        # lint
```

Uji tiap level memastikan: sel jawaban awalnya kosong, rumus jawaban bisa di-parse, target tidak error/kosong,
semua fungsi yang dipakai tersedia, grid ≤ 6 kolom × 10 baris, ≤ 16 chip, dan misi menyebut sel target.

## Build & deploy

```bash
npm run build:web    # expo export -p web + Program/postbuild_web.py (manifest PWA, ikon, meta HP)
eas deploy --prod    # EAS Hosting (gratis) → https://sel-rahasia.expo.app
```

Folder `dist/` juga bisa diunggah ke hosting statis lain (Cloudflare Pages, Netlify, GitHub Pages).

---

Dibuat dengan Expo SDK 58 (React Native Web) + TypeScript. Semua cerita, tokoh, gambar, dan suara buatan sendiri.

Author : Zainul - Engineer PT. Elmecon Multikencana
