const u = "https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGd2yUok9lo9T58QbwhBG2iN7RgopPoWGEYgItzrt2FtBNtlZzPOXtmUqLiRmDghVxbj9-H1t8CoFWDqC1OOk6EfdD-hCkMckOh-Pm1zeEbN5SSAdepgVyiccN1xvyt81jHlspr7CLst4Y7zRhIgXOqW5kGRfYNj2ek8QtNMn9o6xEpUoKdxNQT8qQTJ1N3gH70Ow7XjsTNdpiujLXemOiA54XbRyDXzJ0VU93xzGNEcmXM--GVrdAKarnW";

async function main() {
  const r = await fetch(u);
  console.log('Edelweiss resolved to:', r.url);
  const text = await r.text();
  console.log('Text length:', text.length);
  const files = text.match(/https?:\/\/[^"'\s<>]+\.(?:xlsx?|csv|pdf)/gi) || [];
  console.log('Files count:', files.length);
  console.log('Samples:', files.slice(0, 10));
}

main().catch(console.error);
