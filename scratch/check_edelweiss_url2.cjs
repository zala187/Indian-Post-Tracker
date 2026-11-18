async function checkEdelweissRedirect2() {
  const redirectUrl = 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEl7-Qf-yxSxsID8bxr4p9SlYevCNHZWZLwPbFW8uu0F8LUqUdI9l2V7Yexu3ZkzOG0L8ybDYtCEkVYDJTtkHqAOG9JDlauTIB1hEH0aNeR5ta84DHr6cyAUizIeRGGciYygZqyeV43JLNcUmDjyxEmcW5pVMq0IBAID_QGEZoquR62LHwO9DI8RZ3Rc6eyet5bw3RGRioVnLszMDH737gsTW6exh5FiimLzbnjThlUY9YubgnCvqKXJ22W0POO7P0Jvhd0Qq3NFskvXn5wwqvItu2JgXUv';
  const r = await fetch(redirectUrl, { method: 'HEAD', redirect: 'manual' });
  console.log('Status:', r.status);
  console.log('Location:', r.headers.get('location'));
}

checkEdelweissRedirect2().catch(console.error);
