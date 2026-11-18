const u1 = "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQH9WSpBiCWZCd5ApM0WDwhKorZtlg2g7soGYyQWz_WJ2fsPx6QKfb5PgMoi6pl5nzA9BjVjYm0SkuIdOUIF76XWMA7rCVsgHSyg4DZ6MENE8JrLMcGgWvEyhA==";
const u2 = "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGyYtYGHfMg7iW_ibR4wwOu2QWu4zL9MJxPZofHVe5Fd3kbbEyIHRPDPZeat4dHnXS9aD3utiRMgeNPLT-Z9O8d0KLU8OlJ8lzeorvmQ7wlftMh_5Vbm6AdQft8nSd4iH1CoQ6HpMgPSHSHUpg=";

Promise.all([
  fetch(u1).then(r => console.log('1 resolved to:', r.url)),
  fetch(u2).then(r => console.log('2 resolved to:', r.url))
]).catch(console.error);
