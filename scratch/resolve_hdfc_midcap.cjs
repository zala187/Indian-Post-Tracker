const u = 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGdJEkohRCOscOXiqhipcyoOdwJ5ve7htEPyJiQDNqIK20nx0sLy1W29itewI4R2yjA6qjttkd5l8TwWeL4SSBXWfQwFEl9-gn91ybKzfZV4ttHKNZtdRo2ZgIRv9HvUb1Wn6BVzcN4eSlYeZqNNXZTNddyW-Pus3pS2KKcSCh_sH0YVcsntmKlkkNPFlVDHr8cdgYQlm5Fs2WjsFSRVq_YWjyn20JXnwR9lp4eLxTx_B09clJc99G9bUSE';

async function resolve() {
  const res = await fetch(u, { method: 'HEAD', redirect: 'follow' });
  console.log('Resolved HDFC Midcap URL:', res.url);
}
resolve();
