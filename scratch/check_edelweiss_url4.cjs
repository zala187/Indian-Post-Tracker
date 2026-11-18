async function checkEdelweissRedirect4() {
  const redirectUrl = 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQHci5z4iubhAF0rDIx0IpMFdiH7iP0sDvuJktMX0R8cyixSRcB6l7g_J1NYJjsfl9F_lFhLn_4YFccpf09RO0CsdQa--oStDuQfHfZdMz1LUbnphkc7qd0npmuVWc0aJMLHlLQE9E9rvxbqDyq6Ozv5BVCYD9VTSm_Z8pcI3T6Ok1ircZu7';
  const r = await fetch(redirectUrl, { method: 'HEAD', redirect: 'manual' });
  console.log('Status:', r.status);
  console.log('Location:', r.headers.get('location'));
}

checkEdelweissRedirect4().catch(console.error);
