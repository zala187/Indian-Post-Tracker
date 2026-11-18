const u1 = "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFLQCJoZh_-hboVCgFv4NRzxwG2K3bhr7ZPRWPmm9QAvNrpVFT6tQVqf0O4nCSIOYD7P8rnPNJtQyqpGBOagYuE7bC32bGL75TnHa9Kx4GJOet1ARcayogkfxsKxqqWQzy2SZto";
const u2 = "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEPX33-21nSX0W1YiZ1dJSzfMGB6nRUQAn72FkmPfuVFinONHAGDWJqGl7pxWRuN5nYhgdR7lP2-2X63WZUbupv_SnxWHodCQpBVAIrK08HzVGOOFYZ_-ZDzY3l68KSQwNuZYb6Pw8ZLQZ17pAAfxBGgeP3VMh5BUDIxPA=";

Promise.all([
  fetch(u1).then(r => console.log('1 resolved to:', r.url)),
  fetch(u2).then(r => console.log('2 resolved to:', r.url))
]).catch(console.error);
