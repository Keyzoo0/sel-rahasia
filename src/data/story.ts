// Pemeran, prolog, dan daftar bab. Semua tokoh & latar fiktif — horor-komedi.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import type { Line, Who } from './kit';
import { lines } from './kit';

export const PLAYER = 'Suci Maharani';

export const CAST: Record<Who, { name: string; color: string; role: string }> = {
  zainul: { name: 'Pak Zainul', color: '#7FE3D4', role: 'Direktur (sudah wafat?)' },
  ratna: { name: 'Bu Ratna', color: '#E8833A', role: 'Kepala Admin' },
  dimas: { name: 'Dimas', color: '#3A8DE8', role: 'Staf IT, penakut' },
  jaya: { name: 'Pak Jaya', color: '#B08A5C', role: 'Satpam malam' },
  suci: { name: 'Suci', color: '#2BC37A', role: 'Admin baru (kamu)' },
  narasi: { name: '', color: '#777', role: '' },
};

export const PROLOG: Line[] = lines([
  'N:PT Sentosa Abadi. Gedung gudang tua di ujung jalan yang lampunya suka kedip sendiri.',
  'n:Suci Maharani, admin baru, hari pertama kerja. Jam pulang: 17.00. Jam sekarang: 23.58.',
  'j:Mbak Suci belum pulang? Hati-hati, Mbak. Jam dua belas nanti... Bapak itu suka datang.',
  ['Bapak siapa, Pak?', 'Bapak ojol saya?', 'j:Pak Zainul. Direktur kita. Meninggal tahun 2019 waktu lembur closing. File Excel-nya crash sebelum di-save.', 'j:Bukan, Mbak. Ojol nggak berani ke sini lewat jam sepuluh. Yang datang... Pak Zainul.'],
  'N:Tepat 00.00. Printer di pojok menyala sendiri. Bunyinya: krrrk... krrrk...',
  'Z:LAPORAN... BELUM... DI-SAVE...',
  'z:Kamu anak baru? Bagus. Arwah saya tidak bisa tenang sebelum semua laporan beres. Kerjakan. Pakai RUMUS.',
  'd:(dari balik meja) Mbak... jangan lihat matanya. Saya Dimas, IT. Saya sudah tiga tahun pura-pura tidak lihat beliau.',
  'r:Saya Ratna, kepala admin. Tenang saja, Suci. Dia hantu, saya kepala admin. Yang lebih menakutkan itu saya.',
]);

export const BABS: { title: string; blurb: string }[] = [
  { title: 'Malam Pertama', blurb: 'SUM, AVERAGE, MIN, MAX, rumus dasar, $' },
  { title: 'Bisikan Lantai 3', blurb: 'IF, AND, OR, IF bertingkat' },
  { title: 'Arsip Basement', blurb: 'COUNTIF, SUMIF, AVERAGEIF, ...IFS' },
  { title: 'Absen Para Arwah', blurb: 'LEFT, RIGHT, MID, LEN, &, TRIM' },
  { title: 'Lemari Kunci', blurb: 'VLOOKUP, HLOOKUP, XLOOKUP, INDEX, MATCH' },
  { title: 'Jam Dinding Mati', blurb: 'DATE, YEAR, MONTH, WEEKDAY, DATEDIF' },
  { title: 'Slip Gaji Terkutuk', blurb: 'MEDIAN, LARGE, RANK, ROUNDUP, SUMPRODUCT' },
  { title: 'Tulisan di Dinding', blurb: 'FIND, SUBSTITUTE, SWITCH, CHOOSE, IFS' },
  { title: 'Audit Tengah Malam', blurb: 'IFERROR, ISBLANK, data ganda, persen' },
  { title: 'Closing Terakhir', blurb: 'Gabungan semua jurus' },
];

export const ENDING: Line[] = lines([
  'N:Pukul 05.59. Ctrl+S. Laporan closing 2019 akhirnya tersimpan.',
  'z:Seratus laporan. Tanpa #REF!. Tanpa merge cell. Saya... saya bangga, Suci.',
  'z:Tujuh tahun saya gentayangan gara-gara satu file yang lupa di-save. Sekarang saya bisa pergi dengan tenang.',
  'd:Pak Zainul... Bapak mau ke mana?',
  'z:Cuti tahunan. Abadi. Sudah saya ajukan ke HRD alam sana. Disetujui.',
  'r:Hati-hati di jalan, Pak. Jangan lupa matikan printer.',
  'Z:SATU LAGI... SUCI MAHARANI...',
  'z:...kamu saya angkat jadi Kepala Data. Gaji naik. Lemburnya... tetap.',
  'n:Matahari terbit. Printer diam untuk pertama kalinya dalam tujuh tahun. TAMAT.',
]);
