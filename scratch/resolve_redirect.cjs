const u = "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEMaVEu4h_E2VIC0af7A-_Eu8Q_vgiQauzp6uNlTR_t5YDCm4KIiTJG3iFg-wlM8R5tGtETQqkXHKtpjbID6np6DEixwdFFKDLr2Qo2blmbNKztpWvuXefzcQc2zug=";

fetch(u).then(r => console.log('Resolved to:', r.url)).catch(e => console.error(e.message));
