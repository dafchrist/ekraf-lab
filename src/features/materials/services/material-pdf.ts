const MATERIAL_PDF_FILES: Record<number, string> = {
  1: "Modul_Minggu_01_Pengenalan_Web_Development.pdf",
  2: "Modul_Minggu_02_HTML_Lanjutan.pdf",
  3: "Modul_Minggu_03_CSS_Dasar.pdf",
  4: "Modul_Minggu_04_CSS_Layout.pdf",
  5: "Modul_Minggu_05_JavaScript_Dasar.pdf",
  6: "Modul_Minggu_06_JavaScript_Loop_Function_Array.pdf",
  7: "Modul_Minggu_07_DOM_Manipulation.pdf",
  8: "Modul_Minggu_08_Events_LocalStorage.pdf",
  9: "Modul_Minggu_09_Git_GitHub.pdf",
  10: "Modul_Minggu_10_CSS_Framework.pdf",
  11: "Modul_Minggu_11_API_Fetch.pdf",
  12: "Modul_Minggu_12_Deployment.pdf",
  13: "Modul_Minggu_13_Project_Planning_dan_Design.pdf",
  14: "Modul_Minggu_14_Development_Sprint_1.pdf",
  15: "Modul_Minggu_15_Development_Sprint_2.pdf",
  16: "Modul_Minggu_16_Presentasi_Final.pdf",
};

export function getMaterialPdfFileName(day: number) {
  return MATERIAL_PDF_FILES[day] ?? null;
}

export function getMaterialPdfDownloadPath(day: number) {
  return getMaterialPdfFileName(day) ? `/api/materials/pdf/${day}` : null;
}
